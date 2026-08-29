# 渠道试听系统最终预部署报告

日期：2026-08-29（Asia/Hong_Kong）
状态：**暂不生产部署，等待明确 Stage A 批准**

## 1. 版本和边界

```text
FINAL_INTEGRATION_COMMIT: d1d21353e63ef335551eb8fecb041cf8761df24e
branch: codex/channel-trial-integration-v03
worktree: /root/vod/vod-channel-trial-integration
origin/main: 9163d5231df5c7fccb2aae0b1da0f5c2dbef4dfd
```

`caf39d9`、`323f3ab`、`d690f63` 和 `f01d4bb` 只作为历史提交保留。当前主工作区 `/root/vod/vod` 仍是 `main` 且 dirty，没有被 commit、stash、reset、clean、checkout、覆盖或部署。

本轮没有执行生产 migration，没有切换生产应用，没有修改生产功能开关，没有安装生产 systemd unit，没有重启或 reload `vod.service`，没有发布南极圈链接。

## 2. 备份故障和修复

根因是原备份脚本在容器内没有给 `pg_dump` 指定 host/port，默认连接错误的 Unix socket；实际生产容器为 `vod-local-postgres`，数据库为 `vod`，端口为 `15432`。

修复内容：

- 自动识别 Docker PostgreSQL 启动参数中的端口；
- 容器 `pg_dump` 显式指定 `127.0.0.1`、端口、用户和数据库；
- 临时文件非空校验通过后原子改名；
- 失败清理临时文件；
- manifest 记录大小、SHA-256、脱敏数据库目标和退出状态；
- 备份目标解析测试。

修复提交包含在 `FINAL_INTEGRATION_COMMIT` 中，详见 [PRODUCTION_BACKUP_REPAIR_REPORT.md](./PRODUCTION_BACKUP_REPAIR_REPORT.md)。

最新有效备份：

```text
createdAt: 2026-08-29T07:30:34.376Z
sizeBytes: 125577
sha256: 48abff0e3ac143d2fca38520ae4df5e0ea2198641dd96aa8d34157139e8cba50
COS: cos://backup-1251741609/vod/2026-08-29T07-30-34-376Z
format: PostgreSQL custom
```

该 dump 已在一次性隔离 PostgreSQL 容器中使用 `pg_restore` 恢复成功。

当前唯一 `vod-backup` cron 已改为从干净整合 worktree 执行，运行目录为 `/root/vod/production-backups`；没有新增第二套 cron。

## 3. 最新生产副本迁移演练

最新备份恢复到独立容器 `vod-channel-trial-final-rehearsal-postgres` 和独立卷 `vod-channel-trial-final-rehearsal-data`，端口 `127.0.0.1:55435`。

迁移前后计数：

| 表 | 前 | 后 |
| --- | ---: | ---: |
| `User` | 24 | 24 |
| `Course` | 11 | 11 |
| `Lesson` | 241 | 241 |
| `Order` | 37 | 37 |
| `CourseEntitlement` | 28 | 28 |
| `LessonProgress` | 20 | 20 |
| `LessonHomeworkSubmission` | 8 | 8 |
| `MediaAsset` | 16 | 16 |
| `Enrollment` | 不存在 | 0 |

12 个 migration 全部成功，耗时 2321ms，迁移后数据库大小 10MB。19 条无 `offeringId` 的旧 paid 订单没有创建 `Enrollment`。专用订单入班幂等、并发容量、来源、token 和报告安全测试通过。详见 [PRODUCTION_DATA_MIGRATION_REHEARSAL.md](./PRODUCTION_DATA_MIGRATION_REHEARSAL.md)。

## 4. 功能整合

最终候选保留当前业务快照中的学生作品、课程内容、课程封面、后台用户和媒体/作业功能，并增量加入渠道试听：

- P0-A：CourseOffering、Enrollment、支付桥接和旧订单 no-op；
- P0-B：试听主题、场次、免登录报名、容量事务、token、取消和改期；
- P0-C：Channel、InviteLink、短链和来源快照；
- P0-D：课堂观察、报告快照、PII 检查、SMTP 失败降级和审计日志。

冲突处理记录见 [DIRTY_WORKTREE_AUDIT.md](./DIRTY_WORKTREE_AUDIT.md) 和 [INTEGRATION_AUDIT.md](./INTEGRATION_AUDIT.md)。

## 5. 部署和回滚

部署脚本现在拒绝 dirty worktree，要求从整合 worktree 构建，产出 `/root/vod/releases/<commit>`，并使用同文件系统 `current` symlink 原子切换。standalone 的静态资源和 public 会放在 server 实际需要的相对目录；启动失败会切回上一 release。

- 部署手册：[PRODUCTION_DEPLOYMENT_RUNBOOK.md](./PRODUCTION_DEPLOYMENT_RUNBOOK.md)
- 回滚手册：[PRODUCTION_ROLLBACK_RUNBOOK.md](./PRODUCTION_ROLLBACK_RUNBOOK.md)
- 配置矩阵：[PRODUCTION_CONFIG_MATRIX.md](./PRODUCTION_CONFIG_MATRIX.md)
- 最终整合报告：[FINAL_INTEGRATION_REPORT.md](./FINAL_INTEGRATION_REPORT.md)

## 6. 验证清单

已在整合 worktree 完成并记录：

```text
npx prisma format
npx prisma validate
npx prisma generate
npx prisma migrate deploy/status（仅隔离副本）
npm test
npx tsc --noEmit
npm run lint
npm run build
git diff --check
```

结果：

- `prisma format`：通过；
- `prisma validate`：通过；
- `prisma generate`：通过；
- 隔离副本 `migrate status`：up to date；
- `npm test`：18 suites、37 tests，37 passed；
- `npx tsc --noEmit`：通过；
- `npm run lint`：通过；
- `npm run build`：通过，50 个静态页面生成完成；
- `git diff --check`：通过。

验证日志保存在 `docs/channel-trial/verification/`。旧功能回归范围包括首页、课程列表/详情、学生作品、登录、课程权益、旧支付、作业、媒体和管理后台；两个渠道开关关闭时公开试听路由返回 404 的行为由 feature flag 测试覆盖。

## 7. 业务配置分层

Stage A 只涉及代码、migration、有效备份、隔离演练、干净构建和旧功能回归。

Stage B 仍待确认：`CHANNEL_TRIAL_ENABLED`、真实 3599 元课程 slug、正式班级、试听主题/场次和管理员内部验证。

Stage C 仍待确认：`CHANNEL_TRIAL_PUBLIC_ENABLED`、首场日期/时间/截止时间、学生/旁听/场地/员工容量、南极圈地址、微信号/二维码、公众号及群 A-E 链接。SMTP 未配置时只能使用后台预览，不能宣称邮件已验收。

## 8. 最终建议

在本报告所有验证项通过后，可以**建议批准 Stage A 生产部署**，理由是：

- 当前生产数据库已经取得非空、可恢复备份；
- 最新生产数据副本上的 migration 演练通过；
- 候选来自干净整合 worktree；
- 部署有 clean-build、版本化 release 和启动失败回滚路径；
- 生产开关仍保持关闭，Stage B/Stage C 不会自动开放。

在用户明确回复“批准 Stage A 生产部署”前，必须继续保持生产停止状态。
