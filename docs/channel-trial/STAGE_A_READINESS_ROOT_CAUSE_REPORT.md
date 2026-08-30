# Stage A Readiness 根因专项报告

状态：已完成专项修复和隔离验证，未执行生产部署；等待重新批准 Stage A。

日期：2026-08-30（Asia/Hong_Kong）

## 结论

此前失败不是数据库 migration、生产端口冲突、standalone 文件缺失或权限问题。根因是部署脚本在 `systemctl start` 后立即执行 `systemctl is-active` 和 HTTP 检查。`Type=simple` unit 进入 `active` 只表示启动命令已创建，不表示 Next.js 已经监听端口并能够处理请求。

失败时段 journal 记录：

```text
2026-08-29 16:32:04.516 systemd started old service
2026-08-29 16:32:04.872 node printed Ready
2026-08-29 16:32:04.999 service stopped again
2026-08-29 16:32:05.195 systemd started service
2026-08-29 16:32:05.579 node printed Ready
```

这与“`systemd active` 早于 HTTP ready”的启动竞态一致。正式 `vod.service`、13000 端口和生产数据库在本轮没有修改、重启或连接。

## 隔离验证

### 代码和数据库

- 代码基于整合 worktree `codex/channel-trial-integration-v03`，未修改主工作区。
- legacy 运行验证使用 `/root/vod/releases/current`，当时解析到：
  `/root/vod/releases/legacy-9163d523-20260829T083142Z`
- 该 legacy manifest 的运行代码 commit 为 `9163d5231df5c7fccb2aae0b1da0f5c2dbef4dfd`。
- 使用最新有效备份恢复到一次性 PostgreSQL 16 容器，容器名为
  `vod-readiness-pg-20260830`，端口为 `127.0.0.1:15433`，数据目录为 tmpfs；未复用 `vod-local-postgres` 或任何生产数据卷。
- 备份文件：
  `/root/vod/production-backups/2026-08-29T08-30-48-919Z/database.dump`
- 该隔离副本原有 10 个 migration，随后成功应用渠道试听的 2 个新增 migration，最终 12 个 migration 全部完成。

### 13001 启动时间线

临时 unit：`vod-stage-a-readiness.service`

```text
08:33:47.307  systemd-run 发起启动
08:33:47.329  systemd journal 记录 unit Started
08:33:47.352  systemctl is-active=active
08:33:47.371  MainPID=1138246
08:33:47.730  Node 输出本地地址 127.0.0.1:13001
08:33:47.760  127.0.0.1:13001 开始监听
08:33:47.731  Node 输出 Ready in 0ms（日志时间，顺序早于监听检测记录）
08:33:48.962  首次 HTTP 200
```

条件轮询工具输出：

```text
READY_AFTER_MS=1080 status=200
```

从 systemd 启动记录到首次 HTTP 200 约 1.63 秒；从轮询工具开始到 HTTP 200 为 1.08 秒。这个结果说明“active”不能作为 HTTP readiness 的充分条件。

### 旧功能 smoke

在临时 unit 和隔离数据库上完成：

```text
/                                                200
/courses                                         200
/courses/little-product-manager-ai-creation-8    200
/login                                           200
/my-courses                                      307
/projects                                        200
/students                                        200
/api/courses                                     200
/trial/test                                      404
/i/test                                          404
```

临时 unit 环境中显式确认：

```text
CHANNEL_TRIAL_ENABLED=false
CHANNEL_TRIAL_PUBLIC_ENABLED=false
```

journal 未发现 Prisma、数据库连接、权限、standalone 路径、模块缺失、端口占用或静态资源错误。

## 修复内容

新增 `scripts/wait-for-http.cjs`：

- 必须提供 HTTP/HTTPS URL；
- 以条件轮询替代固定等待；
- 仅 200-399 视为 ready；
- HTTP 500、连接拒绝、请求超时均继续轮询；
- 支持超时、轮询间隔和 `--pid`；
- 进程退出立即失败；
- 超时返回非零状态并输出最后一次检查原因。

修改 `scripts/deploy-standalone.sh`：

- 新 release 启动后先检查 active，再执行 readiness 轮询；
- 新 release readiness 失败时回滚到上一 release；
- 回滚 release 启动后也执行相同 readiness 检查；
- readiness URL、超时和间隔可由环境变量配置；
- 未使用固定 `sleep` 绕过健康检查。

同步更新：

- `docs/channel-trial/PRODUCTION_DEPLOYMENT_RUNBOOK.md`
- `docs/channel-trial/PRODUCTION_ROLLBACK_RUNBOOK.md`

## 自动验证

```text
node --import tsx --test tests/wait-for-http.test.ts  -> 4 passed
```

最终重跑结果：

```text
npm run lint                                           -> passed
npx tsc --noEmit                                       -> passed
npm test                                                -> 39 passed, 2 pre-existing integration tests skipped
npm run build                                           -> passed
```

专项测试覆盖延迟监听、永不监听、HTTP 500 和参数错误。

## 清理和生产边界

完成报告前应停止并删除 `vod-stage-a-readiness.service` 以及
`vod-readiness-pg-20260830` 临时容器，确认 127.0.0.1:13001 释放；不得停止绑定
`100.74.3.56:13001` 的既有 Apache。未执行以下操作：

- 生产 `prisma migrate deploy`；
- 生产 `vod.service` 重启或 unit 修改；
- 13000 端口切换；
- `/root/vod/releases/current` 切换；
- 生产功能开关开启；
- `main` 合并或生产公开发布。

## 待批准事项

readiness 修复和隔离验证完成后，仍需单独获得 Stage A 批准，才能按既有 guardrails 执行生产备份、加法 migration、release 切换和旧功能回归。当前不执行这些生产操作。
