# 渠道试听系统 V0.2 预部署报告

日期：2026-08-29  
工作分支：`codex/channel-trial-v02`  
基础 HEAD：`9163d5231df5c7fccb2aae0b1da0f5c2dbef4dfd`  
当前功能提交：`e6e3b9f`、`f11f308`、`209c93c`、`458b3ea`

## 部署边界

本报告只代表独立 worktree 的预发布完成状态。没有连接生产数据库，没有执行生产迁移，没有复用生产 PostgreSQL 容器或数据卷，没有重启生产服务，也没有开启生产功能开关。

开发路径：

```text
/root/vod/vod-channel-trial
```

主工作区 `/root/vod/vod` 的未提交修改未被清理、覆盖、stash 或带入本分支。

## 隔离数据库

验证期间使用：

- 容器：`vod-channel-trial-postgres`
- 镜像：`postgres:16-alpine`
- 数据库：`vod_channel_trial_test`
- 用户：`vod_channel_trial`
- 宿主端口：`127.0.0.1:55432`
- 数据卷：`vod-channel-trial-postgres-data`
- 网络：`vod-channel-trial-network`

独立测试容器已在验证结束后停止，独立数据卷保留。现有 `vod-local-postgres` 和 `vod-local-redis` 未停止、未重启、未复用。

## 已实现范围

### P0-A：班级与支付桥接

- 增加 `CourseOffering`、`Enrollment`。
- `Order` 增加可空的班级、试听报名、渠道快照、孩子快照和人工付款字段。
- 增加人工付款渠道，但公开订单接口仍只接受微信/支付宝。
- 威富通回调、订单查询补偿、mock-pay、管理员人工付款统一调用幂等入班服务。
- 旧 paid 订单没有 `offeringId` 时不创建 `Enrollment`。
- 增加 `npm run channel-trial:reconcile-enrollments` 补偿命令。
- 保留原 `ensurePurchaseEntitlement()` 的有效期延长行为。

### P0-B：试听报名

- 增加 `TrialTheme`、`TrialSession`、`TrialRegistration`。
- 公开报名无需登录。
- 使用随机 token 的成功页和管理页，数据库只保存 token hash。
- 事务内使用 PostgreSQL advisory lock 校验孩子、旁听和场地容量。
- 同一手机号、孩子和场次的重复报名会被阻止。
- 支持取消和申请改期。

### P0-C：来源归因

- 增加 `Channel`、`InviteLink`。
- `/i/{shortCode}` 记录站内点击后跳转试听页。
- 后台可创建渠道、邀请链接，并生成首轮 1 条公众号加群 A-E 共 6 条链接。
- 报名保存来源快照，历史记录不依赖后续渠道改名。
- 新后台导航受 `CHANNEL_TRIAL_ENABLED` 保护。

### P0-D：课堂与简报

- 增加 `TrialObservation`。
- 课堂页面一屏展示孩子，提供“已开口、已表达创意、已完成主创发布、已形成方向”四个节点。
- 增加 `ChannelReportSnapshot`、`EmailDeliveryLog`、`AdminAuditLog`。
- 渠道简报支持预览、版本快照和 SMTP 发送日志。
- 公开摘要使用聚合数据和匿名反馈，PII 检查阻止手机号、家长/孩子称呼等个人信息进入公开区域。
- SMTP 未配置时，报名、支付、后台和构建不失败，发送只返回可重试错误。

## 功能开关

生产默认保持：

```dotenv
CHANNEL_TRIAL_ENABLED=false
CHANNEL_TRIAL_PUBLIC_ENABLED=false
```

只有同时开启两个开关，公开试听主题页、报名页和短链入口才开放。数据库迁移可以先执行，出现问题时可单独关闭公开入口。

## 验证结果

以下结果均在独立测试数据库或不依赖数据库的本地测试环境完成：

- `npx prisma migrate deploy`：通过，10 个迁移全部应用，无 pending migration。
- `npx prisma format`：通过。
- `npx prisma validate`：通过。
- `npx prisma generate`：通过。
- `npm test`：通过，18 个测试套件、36 个测试全部通过；包含 PostgreSQL 并发容量和入班幂等测试。
- `npx tsc --noEmit`：通过。
- `npm run lint`：通过。
- `npm run build`：通过。
- `git diff --check`：通过。
- 功能开关开启后的本地 smoke test：试听不存在主题返回 `404`，未登录后台 API 返回登录跳转，报名 API 成功创建安全 token，token 查询返回 `200`。

完整日志保存在：

```text
docs/channel-trial/verification/
```

## 生产前仍需业务配置

以下配置不能由代码安全推断，必须由业务方确认后写入生产环境：

- 首场试听日期、开始/结束时间和报名截止时间。
- 南极圈会议室地址、交通、`venueCapacity`、`observerCapacity`。
- 首期游戏正式课程的实际 `Course`/slug。
- 首期及后续 `CourseOffering` 的时间、地点、容量和插班策略。
- Watson 报告收件邮箱及 SMTP 发件配置。
- Watson 微信号和二维码地址。
- 生产环境两个功能开关的最终值。

## 批准前不能执行的操作

在收到明确生产批准前，不执行：

- 生产数据库迁移；
- 生产服务部署或重启；
- 合并到 `main`；
- 开启生产试听功能开关；
- 生成并发布南极圈正式报名链接。

当前状态：**预发布完成，等待明确生产批准。**
