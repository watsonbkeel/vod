# 生产回滚手册

状态：仅供获得明确生产批准后执行。当前未执行。  
审计日期：2026-08-29

## 当前回滚能力和限制

现有生产部署使用固定目录 `/root/vod/vod/.next/standalone`，没有版本化 release 目录、原子 symlink 和自动回滚。回滚前必须保留当前运行版本的 `.next`、`public`、当前 commit 记录和数据库备份。

数据库 migration 是加法结构，应用回滚优先保留新表和新 nullable 字段，不执行反向删除 migration。渠道试听可以通过：

```dotenv
CHANNEL_TRIAL_ENABLED=false
CHANNEL_TRIAL_PUBLIC_ENABLED=false
```

快速停用，不会影响旧课程、旧订单和既有权益。

## 新功能快速停用

在确认获得生产操作授权后：

```bash
cd /root/vod/vod
cp .env ".env.rollback-$(date +%Y%m%d-%H%M%S)"
```

编辑生产环境变量，将两个渠道开关设为 `false`，然后：

```bash
systemctl restart vod
systemctl is-active vod
curl --fail --silent --show-error --max-time 10 -I http://127.0.0.1:13000/
```

这会关闭公开试听、短链入口和渠道后台模块；不会删除报名、订单、入班或报告数据。

## 应用版本回滚

只有在已确认主工作区有干净、可恢复的旧 release 或旧构建备份时执行。先记录当前状态：

```bash
cd /root/vod/vod
git rev-parse HEAD
systemctl show vod --property=MainPID --property=ExecMainStartTimestamp --no-pager
cp -a .next "/root/vod/vod/.next.before-rollback-$(date +%Y%m%d-%H%M%S)"
cp -a public "/root/vod/vod/public.before-rollback-$(date +%Y%m%d-%H%M%S)"
```

不要在 dirty 主工作区执行 `git reset --hard` 或 `git checkout --`。应由发布负责人准备旧版本干净目录，再按现有 `deploy-standalone.sh` 的构建、静态文件复制和 systemd 重启流程切换。切换后执行：

```bash
systemctl restart vod
systemctl is-active vod
curl --fail --silent --show-error --max-time 10 -I http://127.0.0.1:13000/
journalctl -u vod.service -n 100 --no-pager
```

当前仓库没有安全的“一条命令回到旧构建”脚本；未经发布负责人准备旧构建，不得凭 commit 猜测并覆盖生产目录。

## 数据库处置

不执行反向 migration，不删除新增表，不删除新增字段，不删除 `PaymentChannel.manual`。原因：

- 可能已有渠道报名、订单、入班或报告写入；
- 反向删除会损坏历史数据；
- 关闭功能开关已经可以阻断新入口；
- 后续重新部署新代码仍可使用加法 schema。

如发生数据异常，应从生产前经验证的数据库备份恢复到独立副本分析；不得直接把旧备份覆盖生产数据库。只有在独立副本确认恢复点和业务影响后，才由负责人制定单独的数据恢复方案。

## 回滚后旧功能验收

- 首页、课程列表和课程详情可访问；
- 旧登录、已购课程、学习进度和作业可访问；
- 微信/支付宝旧订单查询和回调日志没有新增异常；
- `/trial/<themeSlug>`、`/i/<shortCode>` 在开关关闭时返回 404；
- `journalctl -u vod.service` 没有连续重启或数据库连接错误。
