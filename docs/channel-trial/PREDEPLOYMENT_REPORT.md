# 渠道试听系统 V0.2 预部署报告

日期：2026-08-29  
工作分支：`codex/channel-trial-v02`  
代码候选基线：`caf39d9543397ae22e6470ae335eab751c30b613`
最终代码候选 commit：`323f3abc5764685ec06374840d5c4c217147a5eb`
本轮补件提交：`323f3abc5764685ec06374840d5c4c217147a5eb`

## 部署边界

本报告只代表独立 worktree 的预发布状态。没有连接生产数据库，没有执行生产迁移，没有复用生产 PostgreSQL 容器或数据卷，没有重启生产服务，也没有开启生产功能开关。

开发路径：

```text
/root/vod/vod-channel-trial
```

主工作区 `/root/vod/vod` 的未提交修改未被清理、覆盖、stash 或带入本分支，审计见 [DIRTY_WORKTREE_AUDIT.md](./DIRTY_WORKTREE_AUDIT.md)。

## 版本和远端核对

执行结果：

```text
origin/main: 9163d5231df5c7fccb2aae0b1da0f5c2dbef4dfd
HEAD before report supplements: caf39d9543397ae22e6470ae335eab751c30b613
report supplements commit: 323f3abc5764685ec06374840d5c4c217147a5eb
merge-base(origin/main, HEAD): 9163d5231df5c7fccb2aae0b1da0f5c2dbef4dfd
commits ahead of origin/main before report supplements: 5
```

`caf39d9` 存在，并且包含在当前候选历史中。它只增加此前的预部署报告；本轮补件会在其上新增审计和运行手册。`git fetch origin` 后 `origin/main` 没有更新，因此不需要 merge 或 rebase。

当前分支在本轮补件提交后保持无未提交修改。`323f3ab` 是包含全部渠道试听代码和本轮补件文档的部署候选；之后若只更新本报告的版本记录，代码候选仍以该 commit 为准。

## 隔离数据库

此前基线验证使用：

- 容器：`vod-channel-trial-postgres`
- 镜像：`postgres:16-alpine`
- 数据库：`vod_channel_trial_test`
- 宿主端口：`127.0.0.1:55432`
- 独立数据卷：`vod-channel-trial-postgres-data`
- 现有 `vod-local-postgres` 和 `vod-local-redis` 未停止、未重启、未复用。

本轮生产数据迁移演练另使用全新的容器和卷，详见 [PRODUCTION_DATA_MIGRATION_REHEARSAL.md](./PRODUCTION_DATA_MIGRATION_REHEARSAL.md)。本轮没有连接生产数据库。

## 已实现范围

### P0-A：班级与支付桥接

- 增加 `CourseOffering`、`Enrollment`；
- `Order` 增加可空的班级、试听报名、渠道快照、孩子快照和人工付款字段；
- 增加人工付款渠道，但公开订单接口仍只接受微信/支付宝；
- 威富通回调、订单查询补偿、mock-pay、管理员人工付款统一调用幂等入班服务；
- 旧 paid 订单没有 `offeringId` 时不创建 `Enrollment`；
- 增加 `npm run channel-trial:reconcile-enrollments` 补偿命令；
- 保留原 `ensurePurchaseEntitlement()` 的有效期延长行为。

### P0-B：试听报名

- 增加 `TrialTheme`、`TrialSession`、`TrialRegistration`；
- 公开报名无需登录；
- 使用随机 token 的成功页和管理页，数据库只保存 token hash；
- 事务内使用 PostgreSQL advisory lock 校验孩子、旁听和场地容量；
- 同一手机号、孩子和场次的重复报名会被阻止；
- 支持取消和申请改期。

### P0-C：来源归因

- 增加 `Channel`、`InviteLink`；
- `/i/{shortCode}` 记录站内点击后跳转试听页；
- 后台可创建渠道、邀请链接，并生成首轮 1 条公众号加群 A-E 共 6 条链接；
- 报名保存来源快照，历史记录不依赖后续渠道改名；
- 新后台导航受 `CHANNEL_TRIAL_ENABLED` 保护。

### P0-D：课堂与简报

- 增加 `TrialObservation`；
- 课堂页面提供“已开口、已表达创意、已完成主创发布、已形成方向”四个节点；
- 增加 `ChannelReportSnapshot`、`EmailDeliveryLog`、`AdminAuditLog`；
- 渠道简报支持预览、版本快照和 SMTP 发送日志；
- 公开摘要使用聚合数据和匿名反馈，PII 检查阻止手机号、家长/孩子称呼等个人信息进入公开区域；
- SMTP 未配置时，报名、支付、后台和构建不失败，发送只记录可重试错误。

## 功能开关

生产默认保持：

```dotenv
CHANNEL_TRIAL_ENABLED=false
CHANNEL_TRIAL_PUBLIC_ENABLED=false
```

只有同时开启两个开关，公开试听主题页、报名页和短链入口才开放。数据库迁移可以先执行，出现问题时可单独关闭公开入口。

## 迁移和真实历史数据演练

新增 migration 的完整 SQL、破坏性操作扫描和兼容性审查见 [MIGRATION_RISK_REVIEW.md](./MIGRATION_RISK_REVIEW.md)。

隔离历史数据演练见 [PRODUCTION_DATA_MIGRATION_REHEARSAL.md](./PRODUCTION_DATA_MIGRATION_REHEARSAL.md)，结论如下：

- 最新本机备份 `2026-08-28T16-10-01-633Z/database.dump` 为 0 字节，不能使用；
- 最新可验证非空副本是 2026-05-30 的历史 dump，大小 41,485 字节，SHA-256 已记录；
- 该历史副本恢复到全新 PostgreSQL 后，10 个 migration 全部通过；
- `User 7`、`Course 2`、`Lesson 16`、`Order 12`、`CourseEntitlement 5`、`LessonProgress 5`、`MediaAsset 5` 迁移前后保持不变；
- `LessonHomeworkSubmission` 和 `Enrollment` 作为新结构出现，初始记录数为 0；
- 迁移后 5 条无 `offeringId` 的 paid 旧订单没有自动产生入班记录；
- 计时迁移耗时 2216ms，迁移后隔离数据库大小 9,673,751 bytes；
- 本演练不能证明当前生产数据可安全迁移，因为可用 dump 不是最新生产副本。

## 配置和业务待确认

配置矩阵见 [PRODUCTION_CONFIG_MATRIX.md](./PRODUCTION_CONFIG_MATRIX.md)。当前仍待业务方确认：

- 真实 `3599` 元课程的 `Course.slug`；
- 第一场试听日期、起止时间和报名截止时间；
- 场地地址、房间号、地铁/停车说明；
- `studentCapacity`、`observerCapacity`、`venueCapacity`、`staffCount`；
- 首期及后续 `CourseOffering`；
- Watson 报告收件邮箱、SMTP 发件配置；
- Watson 微信号和二维码；
- 生产两个功能开关最终值；
- 公众号和群 A-E 六条 InviteLink 的投放内容。

## 文件变更清单

相对 `origin/main` 的功能提交包含以下类别：

| 类别 | 内容 |
| --- | --- |
| Prisma/schema/migrations | `prisma/schema.prisma`、两个渠道试听 migration |
| 支付与订单 | 订单创建、查询、mock-pay、威富通回调、人工付款、入班服务 |
| 试听公开页面/API | 试听主题、报名、成功页、管理页、token、短链 |
| 管理后台 | 正式班级、试听 CRM、课堂观察、渠道和邀请链接、报告发送 |
| 邮件与报告 | 报告快照、公开摘要、PII 检查、邮件 delivery log |
| 测试 | 10 个 `tests/channel-trial*.test.ts` 文件 |
| 脚本 | `scripts/reconcile-channel-enrollments.ts` |
| 文档和配置 | README、实现审计、迁移演练、配置矩阵、部署/回滚手册 |

可复核的完整文件差异：

```bash
git diff --name-status origin/main...HEAD
git diff --stat origin/main...HEAD
```

## 路由和权限清单

### 公开路由

| 路由 | 开关 | 未授权/关闭行为 |
| --- | --- | --- |
| `/i/{shortCode}` | `CHANNEL_TRIAL_PUBLIC_ENABLED` | 返回 404；开启后验证入口、渠道、过期时间并记录点击 |
| `/trial/{themeSlug}` | `CHANNEL_TRIAL_PUBLIC_ENABLED` | 返回 404；开启后只展示 published 主题和场次 |
| `/trial/success/{token}` | `CHANNEL_TRIAL_PUBLIC_ENABLED` | 返回 404；开启后只接受 token hash 匹配 |
| `/trial/manage/{token}` | `CHANNEL_TRIAL_PUBLIC_ENABLED` | 返回 404；开启后只接受 token hash 匹配 |
| `/courses/{courseSlug}?offering=...&r=...` | 试听购买参数按渠道逻辑校验 | 保持旧课程购买行为；无效班级/报名绑定不会创建新渠道订单 |

### 公开 API

| API | 开关/权限 | 未授权/关闭行为 |
| --- | --- | --- |
| `POST /api/trial/register` | `CHANNEL_TRIAL_PUBLIC_ENABLED` | 404；开启后免登录，使用 schema 校验和容量事务 |
| `GET /api/trial/registration/{token}` | `CHANNEL_TRIAL_PUBLIC_ENABLED` | 404 或无效 token 404 |
| `POST /api/trial/manage/{token}` | `CHANNEL_TRIAL_PUBLIC_ENABLED` | 404 或无效 token 404 |
| `POST /api/orders` | 旧订单接口；渠道字段需要合法 offering + token | 保持旧请求格式；不完整渠道参数返回 400 |
| `GET /api/orders/{orderId}` | 学生会话/订单归属 | 未登录或非本人不能读取 |
| `POST /api/orders/{orderId}/mock-pay` | 非生产模式 + 学生订单归属 | 生产模式关闭；无权访问拒绝 |
| `POST /api/payments/weifutong/notify` | 支付签名校验 | 签名无效不处理并记录回调日志 |

### 管理页面和 API

`/admin/offerings`、`/admin/trials`、`/admin/trials/sessions/{sessionId}/classroom`、`/admin/channel-reports` 页面均要求管理员登录；页面和对应 API 还受 `CHANNEL_TRIAL_ENABLED` 保护，关闭时显示关闭状态或 404。

受保护 API 包括：

```text
/api/admin/offerings
/api/admin/offerings/{offeringId}
/api/admin/trials/themes
/api/admin/trials/themes/{themeId}
/api/admin/trials/sessions
/api/admin/trials/sessions/{sessionId}
/api/admin/trials/sessions/{sessionId}/observations
/api/admin/trials/registrations
/api/admin/trials/registrations/{registrationId}
/api/admin/channels
/api/admin/invite-links
/api/admin/invite-links/{inviteLinkId}
/api/admin/orders/manual-pay
/api/admin/channel-reports
/api/admin/channel-reports/{reportId}/send
```

关闭时这些 API 返回 404；开启时先执行管理员 session 校验。管理员未登录时由现有 admin auth 机制拒绝或跳转登录。旧的管理员、课程、订单、媒体和用户 API 不受渠道开关影响，但仍沿用原有管理员/用户权限。

## 测试覆盖映射

当前全量测试共 18 个 suite、36 个测试，映射如下：

| 文件 | 覆盖测试 |
| --- | --- |
| `channel-trial.capacity.test.ts` | 学生/旁听/员工/场地容量分离；旁听容量满拒绝；重复报名身份规范化 |
| `channel-trial.enrollments.test.ts` | 子女身份幂等 key；旧 paid 无 offering no-op；缺少孩子快照拒绝 |
| `channel-trial.flags.test.ts` | 默认关闭；公开页面要求两个开关同时开启 |
| `channel-trial.integration.test.ts` | PostgreSQL 入班幂等和旧订单 no-op；并发报名不超卖 |
| `channel-trial.invitations.test.ts` | 1 条公众号链接和 5 条群链接 |
| `channel-trial.mailer.test.ts` | 无 SMTP 时构建和业务不失败 |
| `channel-trial.observations.test.ts` | 四个课堂互动节点聚合 |
| `channel-trial.registrations.test.ts` | 输入 trim/可选字段 null；来源快照不依赖渠道后续改名 |
| `channel-trial.reports.test.ts` | 公开报告阻止 PII；公开和内部区域边界 |
| `channel-trial.tokens.test.ts` | 高熵 token、只存 hash、可验证 |

全量 36/36 覆盖的其他既有 suite 还包括 mock media、作业 markdown、可播放课时、金额格式、mock payment、威富通确认、威富通通知解析和 app URL。

## 验证结果

均在隔离数据库或不依赖生产数据库的环境完成：

- `npx prisma format`：通过；
- `npx prisma validate`：通过；
- `npx prisma generate`：通过；
- `npx prisma migrate deploy`：通过，10 个 migration，无 pending migration；
- `npx prisma migrate status`：通过；
- `npm test`：36/36 通过；
- `npx tsc --noEmit`：通过；
- `npm run lint`：通过；
- `npm run build`：通过；
- `git diff --check`：通过。

完整基线日志保存在 `docs/channel-trial/verification/`；本轮历史副本演练过程和限制见 [PRODUCTION_DATA_MIGRATION_REHEARSAL.md](./PRODUCTION_DATA_MIGRATION_REHEARSAL.md)。

## 部署与回滚

- [PRODUCTION_DEPLOYMENT_RUNBOOK.md](./PRODUCTION_DEPLOYMENT_RUNBOOK.md)
- [PRODUCTION_ROLLBACK_RUNBOOK.md](./PRODUCTION_ROLLBACK_RUNBOOK.md)

手册已按当前真实 `vod.service`、`/root/vod/vod/.next/standalone/server.js` 和 `scripts/deploy-standalone.sh` 编写，没有引入第二套进程管理。当前部署方式没有真正的原子切换和自动回滚，已在手册中明确标出。

## 最终建议

**当前建议：暂不批准生产部署。**

代码候选在隔离数据库和历史副本上的 schema、业务测试、TypeScript、lint、build 均通过，P0-A 至 P0-D 的代码风险已完成审计。但以下事项仍是生产前置阻塞：

1. 没有当前生产数据的有效非空备份，最新备份任务持续失败；
2. 还没有使用当前生产副本完成迁移演练；
3. 主工作区存在大量未提交业务修改，且与候选在 schema、课程详情、购买组件和后台存在冲突风险；
4. 当前生产部署方式缺少原子 release 切换和自动回滚保障；
5. 正式课程、场次、容量、场地、SMTP、微信和公开开关尚未完成业务确认。

在这些事项完成并重新出具报告前，继续保持生产停止状态。不得合并 `main`、执行生产 migration、切换生产代码、重启生产服务、修改生产开关或发布南极圈正式链接。
