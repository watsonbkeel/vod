# 生产部署手册

状态：仅在收到明确的 Stage A 生产部署批准后执行。当前未执行。

日期：2026-08-29（Asia/Hong_Kong）
FINAL_INTEGRATION_COMMIT：`d1d21353e63ef335551eb8fecb041cf8761df24e`

## 目标版本和路径

```text
候选分支：codex/channel-trial-integration-v03
候选 worktree：/root/vod/vod-channel-trial-integration
候选运行代码：d1d21353e63ef335551eb8fecb041cf8761df24e
生产目录：/root/vod/vod
release 根目录：/root/vod/releases
current 链接：/root/vod/releases/current
服务：vod.service
监听：127.0.0.1:13000
```

当前生产 `vod.service` 仍指向 `/root/vod/vod/.next/standalone/server.js`。在获得批准前不得修改 unit、执行 `daemon-reload` 或重启服务。

## Stage A 批准前检查

发布负责人必须确认：

1. 已明确批准 Stage A；
2. [PRODUCTION_BACKUP_REPAIR_REPORT.md](./PRODUCTION_BACKUP_REPAIR_REPORT.md) 中的当前非空备份仍可读取；
3. [PRODUCTION_DATA_MIGRATION_REHEARSAL.md](./PRODUCTION_DATA_MIGRATION_REHEARSAL.md) 使用最新备份演练通过；
4. `CHANNEL_TRIAL_ENABLED` 和 `CHANNEL_TRIAL_PUBLIC_ENABLED` 仍为 false 或未配置；
5. 业务方接受本次候选只开启代码能力，不自动创建班级、试听场次或公开入口。

## 预构建核验

在候选 worktree 执行，不能在 dirty 主工作区构建：

```bash
cd /root/vod/vod-channel-trial-integration
test -z "$(git status --porcelain)"
test "$(git rev-parse d1d21353e63ef335551eb8fecb041cf8761df24e)" = "d1d21353e63ef335551eb8fecb041cf8761df24e"
git diff --quiet d1d21353e63ef335551eb8fecb041cf8761df24e..HEAD -- . ':(exclude)docs/channel-trial'
npx prisma validate
DATABASE_URL='postgresql://vod:***@127.0.0.1:55435/vod?schema=public' npm test
DATABASE_URL='postgresql://vod:***@127.0.0.1:55435/vod?schema=public' npx tsc --noEmit
DATABASE_URL='postgresql://vod:***@127.0.0.1:55435/vod?schema=public' npm run lint
DATABASE_URL='postgresql://vod:***@127.0.0.1:55435/vod?schema=public' npm run build
git diff --check
```

上面的 `55435` 只是本轮隔离副本示例。实际构建必须显式提供可访问的验证数据库；不能让 Next.js 构建隐式退回 `::1:5432`。获得生产批准后，生产构建可以在已确认的生产环境变量中运行，但只能在批准的操作窗口内执行。

正式切换前再次执行：

```bash
cd /root/vod/vod-channel-trial-integration
test -z "$(git status --porcelain)"
git rev-parse HEAD
git diff --quiet d1d21353e63ef335551eb8fecb041cf8761df24e..HEAD -- . ':(exclude)docs/channel-trial'
```

## 一次性安装版本化 systemd unit

这一步只在批准后执行一次。它不新增进程管理体系，仍然使用现有 `vod.service`：

```bash
install -m 0644 /root/vod/vod-channel-trial-integration/deploy/vod.service /etc/systemd/system/vod.service
systemctl daemon-reload
```

确认 unit 使用：

```text
WorkingDirectory=/root/vod/releases/current
ExecStart=/usr/bin/node /root/vod/releases/current/.next/standalone/server.js
EnvironmentFile=-/root/vod/vod/.env
```

不要在这一步打开渠道试听功能开关。

## 数据库备份和迁移

先使用已经修复的唯一备份任务生成并验证新备份：

```bash
cd /root/vod/vod-channel-trial-integration
BACKUP_ENV_FILE=/root/vod/vod/.env \
BACKUP_WORK_DIR=/root/vod/production-backups \
npm run backup
```

检查最新非空 dump：

```bash
latest_dump="$(find /root/vod/production-backups -mindepth 2 -maxdepth 2 -type f -name database.dump -size +0c -printf '%T@ %p\n' | sort -nr | head -1 | cut -d' ' -f2-)"
test -n "$latest_dump"
stat -c '%s %n' "$latest_dump"
sha256sum "$latest_dump"
```

确认备份后，且只在生产批准下执行：

```bash
cd /root/vod/vod-channel-trial-integration
npx prisma migrate deploy
npx prisma migrate status
```

不要执行 `prisma db seed`、`prisma migrate reset` 或任何反向 migration。

## 构建、原子切换和健康检查

`scripts/deploy-standalone.sh` 只接受干净 worktree，构建后把 standalone、静态资源和 public 组装到 `/root/vod/releases/<commit>`，再以同一文件系统内的 `current` symlink 原子切换。它会保留上一 release，并在新服务启动失败时切回旧 release。

批准后从候选 worktree执行：

```bash
cd /root/vod/vod-channel-trial-integration
DEPLOY_ENV_FILE=/root/vod/vod/.env \
DEPLOY_PRODUCTION_ROOT=/root/vod/vod \
DEPLOY_RELEASE_ROOT=/root/vod/releases \
DATABASE_URL='<approved-build-database-url>' \
npm run deploy:standalone
```

脚本成功后核验：

```bash
systemctl is-active vod.service
systemctl show vod.service --property=MainPID --property=ExecMainStartTimestamp --no-pager
curl --fail --silent --show-error --max-time 10 -I http://127.0.0.1:13000/
curl --fail --silent --show-error --max-time 10 -I https://v.bkeel.com/
journalctl -u vod.service -n 100 --no-pager
```

## 旧功能和新功能 smoke test

在开关保持关闭时检查：

- 首页、课程列表、课程详情、登录和我的课程；
- 学生作品列表、作品详情和管理后台原有模块；
- 旧课程微信/支付宝下单、订单查询、课程权益和学习进度；
- 作业和媒体播放；
- `/trial/<themeSlug>` 与 `/i/<shortCode>` 返回 404；
- 未登录访问试听后台不泄露数据。

之后由管理员在后台内部配置并验证 `CourseOffering`、试听主题、场次、容量和渠道链接。只有完成 Stage B 确认后，才可单独设置 `CHANNEL_TRIAL_ENABLED=true` 并按负责人要求重启服务；公开入口还需要 Stage C 确认。

## 补偿命令

只在确认影响范围后执行：

```bash
cd /root/vod/vod-channel-trial-integration
npm run channel-trial:reconcile-enrollments
```

该命令只处理有 `offeringId` 且尚未完成入班的已付款订单。没有 `offeringId` 的旧 paid 订单必须保持 no-op。
