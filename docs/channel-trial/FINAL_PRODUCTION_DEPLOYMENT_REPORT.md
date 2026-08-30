# 最终生产部署报告

状态：已完成生产代码发布、加法 migration 和内部渠道试听后台发布；公开试听入口仍关闭。

部署日期：2026-08-30（Asia/Hong_Kong）

## 1. 最终版本

```text
FINAL_PRODUCTION_COMMIT=3fe177f208bdade1d29cef6dae844c3c9df45bc0
FINAL_PRODUCTION_TAG=channel-trial-production-final-20260830
source_worktree=/root/vod/vod-production-final
```

最终代码从精确 detached worktree 构建。最终生产 tag 指向
`3fe177f208bdade1d29cef6dae844c3c9df45bc0`，此前 readiness tag 未移动。

## 2. 发布前验证

使用最新非空生产备份恢复到独立 PostgreSQL 16 临时容器，未复用生产数据库
容器或数据卷。

```text
backup=/root/vod/production-backups/2026-08-29T16-10-01-345Z/database.dump
isolated_port=127.0.0.1:15436
```

隔离数据库成功应用全部 12 个 migration。

验证结果：

```text
npm test             41 passed, 0 failed, 0 skipped
npx tsc --noEmit     passed
npm run lint         passed
npm run build        passed
git diff --check     passed
```

此前曾跳过的两个 PostgreSQL integration tests 已显式执行并通过：

```text
keeps legacy paid orders outside enrollment and makes class enrollment idempotent
does not oversell child capacity under concurrent registrations
```

Readiness 专项此前已完成 100/100；本轮最终候选在 13001 再次真实运行。

## 3. 13001 候选预运行

Preview release：

```text
/root/vod/releases/final-preflight-3fe177f208bdade1d29cef6dae844c3c9df45bc0
```

manifest commit：

```text
3fe177f208bdade1d29cef6dae844c3c9df45bc0
```

临时 unit `vod-final-preflight.service` 运行在
`127.0.0.1:13001`：

```text
systemd active elapsed=40ms
listen elapsed=480ms
HTTP ready elapsed=1513ms
READY_AFTER_MS=903
```

页面结果：

```text
/                                      200
/courses                               200
/courses/little-product-manager-ai-creation-8  200
/login                                 200
/projects                              200
/students                              200
/admin/login                           200
/api/courses                           200
/trial/test                            404
/i/test                                404
```

临时 unit journal 无 Prisma、Redis、静态资源、模块、权限或数据库连接错误。
预运行 unit 和隔离数据库已清理。

## 4. Migration 前生产备份

备份时间：

```text
2026-08-30T06:55:55.068Z
```

本地备份：

```text
/root/vod/production-backups/2026-08-30T06-55-55-068Z
```

备份信息：

```text
database.dump size=125577 bytes
format=PostgreSQL custom database dump
sha256=607b845b7e13df5c0b054b2778a576d26fa56a2ad9ceb4cc683f36713569ce0a
pg_restore --list=124 entries
COS=cos://backup-1251741609/vod/2026-08-30T06-55-55-068Z
```

manifest 完整，备份脚本记录的 git commit 为最终
`3fe177f208bdade1d29cef6dae844c3c9df45bc0`。

## 5. 新版 unit 运行 legacy

在 `current` 仍指向 legacy 时安装最终候选的新版 unit。

```text
legacy_release=/root/vod/releases/legacy-9163d523-20260829T083142Z
ready_elapsed=1654ms
READY_AFTER_MS=1388
```

新版 unit 使用：

```text
WorkingDirectory=/root/vod/releases/current
ExecStart=/usr/bin/node /root/vod/releases/current/.next/standalone/server.js
```

本阶段 `current` 未切换，legacy 本地和公网访问均为 HTTP 200。

## 6. Production migration

生产 migration 已成功执行：

```text
12 migrations found
20260829004943_channel_trial_v02 applied
20260829005153_order_enrollment_state applied
Database schema is up to date
```

migration 前后关键数据：

```text
User=24
Course=11
Lesson=241
Order before=37
Order after=39
paid_orders=19
CourseEntitlement=28
legacy_paid_without_offering=19
enrollments=0
manual_orders=0
```

新增的 2 条 Order 是支付 smoke 产生的测试订单，随后均已关闭；没有创建
Enrollment、manual 订单、试听主题、场次、InviteLink 或其他试听业务数据。

两条 migration 已检查为加法结构，没有 DROP、TRUNCATE 或 DELETE。

## 7. 原子 release 切换

生产 release：

```text
/root/vod/releases/3fe177f208bdade1d29cef6dae844c3c9df45bc0
```

部署脚本从最终 detached worktree 构建并原子切换 `current`。

```text
current=/root/vod/releases/3fe177f208bdade1d29cef6dae844c3c9df45bc0
deploy READY_AFTER_MS=1400
```

生产服务：

```text
service=vod.service
MainPID=1274056
ExecMainStartTimestamp=Sun 2026-08-30 15:03:50 HKT
ActiveState=active
WorkingDirectory=/root/vod/releases/current
```

正式 unit 使用 readiness-aware 启动检查。未发生自动回滚或人工回滚，
legacy release 保留完整。

## 8. 旧功能回归

生产本地和公网验证通过：

```text
/                                      200
/courses                               200
/courses/little-product-manager-ai-creation-8  200
/login                                 200
/projects                              200
/students                              200
/admin/login                           200
/api/courses                           200
```

已登录内部账号回归：

```text
/my-courses                            200
/learn/<已购课程>                       200
/api/lessons/play-url                   200
/api/lessons/<lessonId>/homework       200
```

实际媒体播放接口返回 relay 播放地址，历史课程权益可正常读取。

手机号/密码登录使用内部测试账号验证成功，短信接口未触发真实短信发送，
仅验证无效验证码返回 400，避免产生外部短信费用或影响真实用户。

未授权管理后台访问仍被重定向或拒绝，未泄露后台数据。

## 9. 微信和支付宝 pending smoke

使用内部测试账号和已发布课程完成真实威富通网关下单请求，未使用生产
mock-pay，未进行真实扣款。

微信订单：

```text
orderId=cmtfgmvr800009fjqtvcsdvzn
merchantOrderNo=VOD1788073231934KIb4Ww
channel=wechat
amountCents=371800
create_status=pending
gateway_mode=weifutong
GET_status=pending
final_status=closed
closedAt=present
```

支付宝订单：

```text
orderId=cmtfgmwfl00019fjqk30lyykw
merchantOrderNo=VOD1788073232814h0DzTB
channel=alipay
amountCents=371800
create_status=pending
gateway_mode=weifutong
GET_status=pending
final_status=closed
closedAt=present
```

历史 19 条 paid 订单和 28 条课程权益保持可读取，未产生 Enrollment。

## 10. 内部渠道试听后台

生产环境最终开关：

```dotenv
CHANNEL_TRIAL_ENABLED=true
CHANNEL_TRIAL_PUBLIC_ENABLED=false
```

内部后台路由在开关打开后可达，未登录访问仍受 admin auth 保护：

```text
/admin/offerings       307 unauthenticated redirect
/admin/trials          307 unauthenticated redirect
/admin/channel-reports 307 unauthenticated redirect
```

由于本轮没有安全可用的管理员密码，不猜测或重置管理员凭据，未伪造
管理员 session。后台路由和未授权保护已验证，需 Watson 使用现有管理员账号
手工登录确认三个空状态页面。

公开入口保持关闭：

```text
/trial/test            404
/i/test                404
```

没有创建真实课程班级、试听场次、渠道链接、报名或 manual 订单，也没有
发布南极圈链接。

## 11. 部署后备份复验

备份时间：

```text
2026-08-30T07:04:37.121Z
```

本地备份：

```text
/root/vod/production-backups/2026-08-30T07-04-37-121Z
```

备份信息：

```text
database.dump size=164875 bytes
format=PostgreSQL custom database dump
sha256=4ff6a1228d41fbe20d811f9a3c0a9069ec3cf0c01f6acc55d75a1ead61ad05e5
pg_restore --list=215 entries
COS=cos://backup-1251741609/vod/2026-08-30T07-04-37-121Z
```

备份 manifest 完整，记录 commit 为最终
`3fe177f208bdade1d29cef6dae844c3c9df45bc0`。

root crontab 中实际只有一条 vod backup 命令：

```text
10 0 * * * cd /root/vod/vod-channel-trial-integration && BACKUP_ENV_FILE=/root/vod/vod/.env BACKUP_WORK_DIR=/root/vod/production-backups /usr/bin/node /root/vod/vod-channel-trial-integration/scripts/backup-vod.cjs >> /var/log/vod-backup/backup.log 2>&1
```

## 12. 最终生产状态

```text
vod.service=active
MainPID=1274056
current=/root/vod/releases/3fe177f208bdade1d29cef6dae844c3c9df45bc0
127.0.0.1:13000=production release
100.74.3.56:13001=existing Apache, unchanged
CHANNEL_TRIAL_ENABLED=true
CHANNEL_TRIAL_PUBLIC_ENABLED=false
```

最近服务 journal 只有受控重启和正常 Next.js ready 日志，没有 Prisma、
Redis、静态资源、模块、权限、端口或数据库连接错误。

## 13. 未完成业务配置

后续不需要新的技术开发轮次，但仍需业务方在后台完成：

- CourseOffering 课程班级配置；
- 试听主题和正式场次；
- 日期、时间、场地和容量；
- 渠道 A-E 和公众号文章链接；
- SMTP 如需发送家长报告，还需单独业务验收；
- Watson 管理员登录确认后台空状态和权限。

公开报名开关仍保持关闭，不发布南极圈链接。

## 14. 本轮结论

生产代码、数据库 migration 和内部管理后台已发布；公开试听入口仍关闭。
本轮未发生自动回滚或人工回滚，dirty 主工作区和 `main` 未修改。
