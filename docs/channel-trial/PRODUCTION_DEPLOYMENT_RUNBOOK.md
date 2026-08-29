# 生产部署手册

状态：仅供获得明确生产批准后执行。当前未批准，本文档中的命令没有执行。  
审计日期：2026-08-29

## 当前真实部署方式

- 生产目录：`/root/vod/vod`
- 当前运行分支：`main`
- 当前运行 HEAD：`9163d5231df5c7fccb2aae0b1da0f5c2dbef4dfd`
- 当前候选 commit：`caf39d9543397ae22e6470ae335eab751c30b613`
- 进程管理：`systemd`，服务名 `vod.service`
- 服务入口：`/root/vod/vod/.next/standalone/server.js`
- 监听：`127.0.0.1:13000`
- 部署脚本：`/root/vod/vod/scripts/deploy-standalone.sh`

当前脚本在生产目录直接构建、删除并复制 `.next/standalone` 下的静态目录，然后执行 `systemctl restart vod`。它没有 release 目录、原子 symlink 切换或自动回滚机制。不能把现有脚本描述为原子部署；这属于生产运维残余风险。

## 执行前硬性条件

1. 已收到明确的“批准生产部署”。
2. 主工作区 dirty 内容已完成单独审查，不得用候选分支覆盖。
3. 已修复备份任务并取得当前生产数据库的非空 dump。
4. 当前生产副本迁移演练已用该最新 dump 重做并通过。
5. 已确认生产 `Course.slug`、试听场次、容量、场地、SMTP 和微信配置。
6. 先保持：

```dotenv
CHANNEL_TRIAL_ENABLED=false
CHANNEL_TRIAL_PUBLIC_ENABLED=false
```

## 预部署检查

```bash
cd /root/vod/vod
git status --short --branch
git rev-parse HEAD
systemctl is-active vod
systemctl show vod --property=MainPID --property=ExecMainStartTimestamp --no-pager
curl --fail --silent --show-error --max-time 10 -I http://127.0.0.1:13000/
```

如果 `git status` 仍包含未审查的业务修改，停止部署。不要执行 `git reset`、`git checkout --`、`git clean` 或用 worktree 复制覆盖主目录。

## 数据库备份和迁移

在生产目录按实际环境执行备份，并验证文件不是空文件。当前备份脚本会根据环境选择数据库目标；执行失败或 dump 为 0 字节必须停止：

```bash
cd /root/vod/vod
BACKUP_ENV_FILE=/root/vod/vod/.env npm run backup
latest_dump="$(find /root/vod/vod/.backups -mindepth 2 -maxdepth 2 -type f -name database.dump -size +0c -printf '%T@ %p\n' | sort -nr | head -1 | cut -d' ' -f2-)"
test -n "$latest_dump"
stat -c '%s %n' "$latest_dump"
sha256sum "$latest_dump"
```

必须使用最新有效 dump 完成独立恢复演练后，再在生产执行：

```bash
cd /root/vod/vod
npx prisma migrate deploy
npx prisma migrate status
```

不要执行 `prisma db seed`，不要在生产执行 `migrate reset`。

## 构建和当前方式切换

候选构建应先在 `/root/vod/vod-channel-trial` 完成验证。得到批准且主工作区已形成可部署的干净 release 后，才执行现有部署脚本：

```bash
cd /root/vod/vod
npm run build
rm -rf .next/standalone/.next/static
cp -a .next/static .next/standalone/.next/static
rm -rf .next/standalone/public
cp -a public .next/standalone/public
systemctl restart vod
systemctl is-active vod
systemctl show vod --property=MainPID --property=ExecMainStartTimestamp --no-pager
```

这一步不是原子切换，会有短暂重启窗口。若业务方要求零停机或原子 release 切换，应先单独批准并实施部署结构改造，不得在本次渠道试听发布时临时引入第二套进程管理。

## 部署后健康和 smoke test

```bash
curl --fail --silent --show-error --max-time 10 -I http://127.0.0.1:13000/
curl --fail --silent --show-error --max-time 10 -I https://v.bkeel.com/
journalctl -u vod.service -n 100 --no-pager
```

保持两个渠道开关关闭时，验证：

- 原首页、课程列表、课程详情、登录、我的课程仍可访问；
- `/trial/<themeSlug>` 和 `/i/<shortCode>` 返回 404；
- 未登录访问 `/admin/offerings`、`/admin/trials`、`/admin/channel-reports` 不泄露数据；
- 旧的微信/支付宝下单和已购课程访问链路不回归。

## 内部开启顺序

1. 在生产环境设置 `CHANNEL_TRIAL_ENABLED=true`，重启 `vod.service`。
2. 管理员登录后台创建并检查正式课程 `CourseOffering`、试听主题、场次、容量、地点和六条 InviteLink。
3. 用内部测试数据验证报名、取消、改期、mock/人工付款、重复回调、入班幂等和报告失败降级。
4. 报名和报告接收人、SMTP、微信联系方式确认无误后，设置 `CHANNEL_TRIAL_PUBLIC_ENABLED=true` 并重启。
5. 先访问一条内部短链，再发布正式南极圈入口。

## 补偿命令

发现订单已支付但入班状态不是 `enrolled` 时，在确认数据库和业务范围后执行：

```bash
cd /root/vod/vod
npm run channel-trial:reconcile-enrollments
```

该命令只处理有 `offeringId` 且未完成入班的已付款订单；旧的无班级 paid 订单应保持 no-op。执行前后应记录受影响订单数量，并检查后台审计日志。不要用它批量改变历史旧订单的课程权益。
