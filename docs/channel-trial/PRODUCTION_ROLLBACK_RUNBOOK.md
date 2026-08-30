# 生产回滚手册

状态：仅在获得生产操作批准且出现需要回滚的情况时执行。当前未执行。

日期：2026-08-29（Asia/Hong_Kong）
FINAL_INTEGRATION_COMMIT：`d1d21353e63ef335551eb8fecb041cf8761df24e`

## 回滚原则

- 应用回滚只切换到已验证的上一 release，不从 dirty 主工作区构建；
- 数据库只保留新增结构，不执行反向 migration；
- 渠道试听先通过开关停用，不删除报名、订单、入班、报告和审计数据；
- 所有操作前记录当前 release、服务状态、数据库备份和日志。

## 自动启动失败回滚

`scripts/deploy-standalone.sh` 在切换 `current` 后启动服务并执行 `systemctl is-active`，随后以条件轮询等待 HTTP readiness。启动进程退出、HTTP 返回非 2xx/3xx 或在超时内没有真正响应时，会把 `current` 原子切回上一 release，并使用同一个 readiness 检查确认旧 release 恢复。不要以 `systemd active` 作为 HTTP 已可用的替代条件，也不要加入固定 `sleep`。

检查：

```bash
readlink -f /root/vod/releases/current
systemctl is-active vod.service
journalctl -u vod.service -n 100 --no-pager
```

可以用以下命令复核 HTTP 和 MainPID：

```bash
node /root/vod/vod-channel-trial-integration/scripts/wait-for-http.cjs \
  --url http://127.0.0.1:13000/ \
  --timeout-ms 30000 \
  --interval-ms 250 \
  --pid "$(systemctl show vod.service -p MainPID --value)"
```

如果自动回滚未完成，按以下手工步骤处理。

## 应用版本手工回滚

先列出 release 和 manifest：

```bash
find /root/vod/releases -mindepth 1 -maxdepth 2 -name RELEASE_MANIFEST -print
readlink -f /root/vod/releases/current
```

确认目标 release 的 `RELEASE_MANIFEST` 来自已验证 commit 后执行：

```bash
systemctl stop vod.service
ln -s /root/vod/releases/<verified-commit> /root/vod/releases/current.rollback.$$
mv -Tf /root/vod/releases/current.rollback.$$ /root/vod/releases/current
systemctl start vod.service
systemctl is-active vod.service
node /root/vod/vod-channel-trial-integration/scripts/wait-for-http.cjs \
  --url http://127.0.0.1:13000/ \
  --timeout-ms 30000 \
  --interval-ms 250 \
  --pid "$(systemctl show vod.service -p MainPID --value)"
```

不要删除现有 release、不要覆盖 `/root/vod/vod`、不要使用 `git reset --hard` 或 `git checkout --`。

## 新功能快速停用

只有在已批准的生产操作窗口内修改生产环境变量：

```dotenv
CHANNEL_TRIAL_ENABLED=false
CHANNEL_TRIAL_PUBLIC_ENABLED=false
```

随后按现有服务管理流程重启并检查：

```bash
systemctl restart vod.service
systemctl is-active vod.service
node /root/vod/vod-channel-trial-integration/scripts/wait-for-http.cjs \
  --url http://127.0.0.1:13000/ \
  --timeout-ms 30000 \
  --interval-ms 250 \
  --pid "$(systemctl show vod.service -p MainPID --value)"
```

这会关闭公开试听、短链入口和试听后台，不会删除已经产生的业务数据。

## 数据库处置

不要对生产执行反向 migration、`DROP TABLE`、`TRUNCATE` 或 `migrate reset`。本轮 migration 是加法结构，旧应用可以继续读取既有业务数据；如果发生数据异常，先把已验证备份恢复到新的隔离副本分析。

只有在单独审批、独立副本确认恢复点和业务影响后，才能制定生产数据恢复方案。不要用旧备份直接覆盖生产数据库。

## 回滚后验收

- 首页、课程列表、课程详情、登录、我的课程和学生作品可访问；
- 旧课程支付、订单查询、权益、学习进度、作业和媒体可用；
- 两个渠道开关关闭时，试听公开路由返回 404；
- `journalctl -u vod.service` 无连续重启或数据库连接错误；
- 记录回滚前后 commit、release、服务 MainPID 和健康检查结果。
