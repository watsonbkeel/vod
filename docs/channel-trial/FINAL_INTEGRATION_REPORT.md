# 最终整合报告

日期：2026-08-29（Asia/Hong_Kong）
FINAL_INTEGRATION_COMMIT：`d1d21353e63ef335551eb8fecb041cf8761df24e`
分支：`codex/channel-trial-integration-v03`
worktree：`/root/vod/vod-channel-trial-integration`

## 版本口径

`origin/main` 当前仍为 `9163d5231df5c7fccb2aae0b1da0f5c2dbef4dfd`。最终运行代码候选是干净整合提交 `d1d21353e63ef335551eb8fecb041cf8761df24e`，它包含当前业务快照与渠道试听功能，以及 clean-build 部署、版本化 release 和备份 cron 修复。

`caf39d9`、`323f3ab`、`d690f63` 和 `f01d4bb` 均保留在历史提交中，但不再作为生产候选。当前主工作区 `/root/vod/vod` 仍为 `main` 且 dirty，没有被修改。

本报告及相关运行手册是候选提交后的审计材料补件，不改变 `FINAL_INTEGRATION_COMMIT` 所代表的运行代码内容。

## 已完成

- 业务快照与渠道试听分支完成语义整合；
- P0-A 班级/支付桥接；
- P0-B 试听报名、容量、token 和改期/取消；
- P0-C 渠道归因和邀请链接；
- P0-D 课堂观察、聚合报告、PII 防护和邮件失败降级；
- 生产备份目标修复并取得当前非空 dump；
- 用最新生产 dump 的隔离副本完成 12 个 migration 演练；
- 部署脚本拒绝 dirty worktree，构建版本化 release，并使用原子 current symlink；
- 保持两个渠道试听开关默认关闭。

## 验证结论

- 最新生产副本恢复成功；
- 迁移前后 `User`、`Course`、`Lesson`、`Order`、`CourseEntitlement`、`LessonProgress`、`LessonHomeworkSubmission`、`MediaAsset` 数量保持；
- 19 条无 `offeringId` 的历史 paid 订单没有创建 `Enrollment`；
- 新班级入班幂等、容量并发、token、PII、邮件失败降级等测试通过；
- 生产 PostgreSQL 容器、Redis、`vod.service` 和主工作区未被切换或重启。

## 结果

当前只具备 Stage A 代码和 migration 预部署候选资格，不代表已经批准生产部署。生产环境仍需业务方明确批准后，按部署手册执行；Stage B、Stage C 配置仍需分别确认。

