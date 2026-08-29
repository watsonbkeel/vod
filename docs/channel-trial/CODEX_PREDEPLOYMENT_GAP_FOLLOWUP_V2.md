# Codex 预部署报告补件与最终复核指令 V2

已收到并审核现有文件：

```text
docs/channel-trial/PREDEPLOYMENT_REPORT.md
```

该报告可以保留，不需要重新从零撰写。请在现有报告基础上补充、修正并完成生产前最后一轮证据复核。**当前仍未批准生产部署。**

## 一、先修正报告中的版本信息

现有报告列出的功能提交为：

```text
e6e3b9f
f11f308
209c93c
458b3ea
```

但此前状态汇报还包含：

```text
caf39d9 预部署报告
```

请执行：

```bash
git rev-parse HEAD
git log --oneline --decorate -10
git status --short
```

在报告中明确：

- 当前最终候选 commit；
- `caf39d9` 是否存在、是否已经包含在当前 HEAD；
- 报告对应的是哪个精确 commit；
- 当前功能分支是否还有未提交修改。

不能让“报告中的候选提交”和“实际准备部署的提交”不一致。

## 二、重新核对最新 origin/main

执行：

```bash
git fetch origin
git rev-parse origin/main
git rev-parse HEAD
git log --oneline --decorate --graph --all -30
git diff --stat origin/main...HEAD
git diff --name-status origin/main...HEAD
```

如果 `origin/main` 在开发期间有更新：

1. 在 `codex/channel-trial-v02` 中语义合并或 rebase 最新 `origin/main`；
2. 不使用旧文件整份覆盖新文件；
3. 对 Prisma、订单、支付回调、权益、后台导航、部署脚本逐段解决冲突；
4. 重新执行全部测试、lint、TypeScript、build、迁移和业务验收；
5. 更新最终候选 commit 和报告。

## 三、补充主工作区未提交修改审计

现有报告只说明主工作区未被触碰，但尚未说明这些未提交内容会不会影响最终生产版本。

只读检查 `/root/vod/vod`，不得清理、stash、commit、reset 或覆盖：

```bash
cd /root/vod/vod
git status --short
git diff --stat
git diff --name-status
git ls-files --others --exclude-standard
```

创建：

```text
docs/channel-trial/DIRTY_WORKTREE_AUDIT.md
```

分类说明：

- 应用源代码；
- 数据库/部署脚本；
- 内容和静态资源；
- 日志、缓存、运行时文件；
- 本地配置和秘密；
- 可忽略临时文件。

对应用源代码、数据库、部署脚本和内容资源逐项说明：

- 是否可能已用于当前线上版本；
- 是否必须进入最终发布；
- 是否与功能分支发生冲突；
- 建议保存和合并方式。

不得提交 `.env`、密码、数据库备份、上传文件或秘密。

## 四、补充生产数据副本迁移演练

现有报告只证明在独立空测试库中执行了迁移。生产前还要证明真实历史数据可以安全升级。

使用最新生产数据库备份的**隔离副本**完成演练：

1. 只读确认生产数据库和现有备份方式；
2. 生成最新备份；
3. 记录备份文件大小和 SHA-256；
4. 恢复到独立 PostgreSQL 容器/数据库；
5. 不连接或修改生产数据库；
6. 在副本上执行：

```bash
npx prisma migrate deploy
npx prisma migrate status
npx prisma validate
npx prisma generate
npm test
npx tsc --noEmit
npm run lint
npm run build
```

7. 不对生产副本运行会覆盖业务数据的 seed；
8. 记录迁移前后以下表的数量：
   - User
   - Course
   - Lesson
   - Order
   - CourseEntitlement
   - LessonProgress
   - LessonHomeworkSubmission
   - MediaAsset
9. 确认数量没有非预期减少；
10. 确认旧订单不会自动创建 Enrollment；
11. 用专用测试记录验证新订单入班幂等；
12. 记录迁移耗时、数据库大小和所有警告。

创建：

```text
docs/channel-trial/PRODUCTION_DATA_MIGRATION_REHEARSAL.md
```

如果无法安全取得生产备份，只报告阻塞项，不得直接在生产数据库演练。

## 五、附上完整迁移 SQL 和风险审查

输出所有新增 migration 的完整 SQL，并创建：

```text
docs/channel-trial/MIGRATION_RISK_REVIEW.md
```

明确检查是否包含：

```text
DROP TABLE
DROP COLUMN
TRUNCATE
DELETE FROM
ALTER COLUMN ... SET NOT NULL
不可逆类型变更
大表重写
```

如出现任何一项，停止并说明。

另外说明：

- `PaymentChannel` 增加 `manual` 的 PostgreSQL 枚举兼容性；
- 旧应用代码在迁移后、切换新代码前是否仍可运行；
- 新增外键的 `ON DELETE` 策略；
- 为什么不会删除历史订单、报名或权益；
- 回滚时为何优先保留加法数据库结构。

## 六、补充配置矩阵

创建：

```text
docs/channel-trial/PRODUCTION_CONFIG_MATRIX.md
```

不写秘密值，只写：

- 已配置 / 未配置；
- 配置来源；
- 是否阻塞“代码部署”；
- 是否阻塞“后台开启”；
- 是否阻塞“公开报名开启”。

至少包括：

```dotenv
DATABASE_URL
REDIS_URL
CHANNEL_TRIAL_ENABLED
CHANNEL_TRIAL_PUBLIC_ENABLED
REPORT_EMAIL_TO
SMTP_HOST
SMTP_PORT
SMTP_SECURE
SMTP_USER
SMTP_PASS
SMTP_FROM
NEXT_PUBLIC_WATSON_WECHAT_ID
NEXT_PUBLIC_WATSON_WECHAT_QR_URL
```

同时列出后台业务配置：

- 3599元正式课程 `Course.slug`
- 第一场试听日期、起止时间、报名截止时间
- `studentCapacity`
- `observerCapacity`
- `venueCapacity`
- `staffCount`
- 南极圈会议室地址、房间号、地铁和停车说明
- 第一期开班和后续班级
- 公众号及群 A—E 六条 InviteLink

## 七、补充文件、路由和测试覆盖清单

在报告附录中增加：

### 1. 文件变更

```bash
git diff --name-status origin/main...HEAD
git diff --stat origin/main...HEAD
```

并按以下类别归类：

- Prisma/schema/migrations
- 支付与订单
- 试听公开页面/API
- 管理后台
- 邮件与报告
- 测试
- 脚本
- 环境变量和文档

### 2. 新增路由

列出所有公开路由、后台路由和 API/Server Action，并说明：

- 是否受 `CHANNEL_TRIAL_ENABLED` 保护；
- 是否受 `CHANNEL_TRIAL_PUBLIC_ENABLED` 保护；
- 是否要求管理员登录；
- 未授权时的行为。

### 3. 测试覆盖映射

列出36项测试的测试文件或测试名称，并映射到：

- 旧订单请求兼容；
- 无 offering 的旧 paid 订单安全 no-op；
- 微信/支付宝/mock 入班幂等；
- 人工付款；
- 三类容量与并发；
- 六条来源；
- token 安全；
- 课堂四节点；
- PII；
- SMTP失败降级；
- 功能开关；
- 迁移兼容。

## 八、补充精确部署与回滚手册

创建：

```text
docs/channel-trial/PRODUCTION_DEPLOYMENT_RUNBOOK.md
docs/channel-trial/PRODUCTION_ROLLBACK_RUNBOOK.md
```

必须基于仓库当前真实部署方式，写出可复制命令，包括：

- 生产目录；
- 当前运行 commit；
- 最终候选 commit；
- 数据库备份；
- 迁移；
- 构建；
- 原子切换；
- 服务重启；
- 健康检查；
- 日志检查；
- 功能开关更新；
- 旧功能 smoke test；
- 内部测试；
- 公开入口开启；
- 应用回滚；
- 新功能快速停用；
- `npm run channel-trial:reconcile-enrollments` 的使用和风险。

不得引入第二套进程管理或部署体系。

## 九、更新现有 PREDEPLOYMENT_REPORT

保留现有内容，在其中补充：

1. 最终候选 commit；
2. 最新 `origin/main` 兼容结果；
3. dirty worktree audit 结论；
4. 生产数据副本迁移演练结论；
5. migration SQL 风险结论；
6. 生产配置缺口；
7. 文件和路由清单；
8. 测试覆盖清单；
9. 精确部署与回滚文档链接；
10. 明确建议：批准或暂不批准生产部署，以及理由。

现有报告中已确认的内容可以继续保留：

- 独立 PostgreSQL 测试环境；
- P0-A 至 P0-D 实现摘要；
- 两个功能开关默认关闭；
- 36/36 测试、TypeScript、lint、build 和 `git diff --check` 结果；
- 未连接生产数据库、未执行生产迁移、未重启生产服务。

## 十、继续保持生产停止状态

完成全部补件后停止。

在我明确回复“批准生产部署”之前，不得：

- 合并 main；
- 修改生产数据库；
- 执行生产 migration；
- 切换生产代码；
- 重启生产服务；
- 修改生产功能开关；
- 发布南极圈正式报名链接。

下一条回复请提供：

1. 更新后的 `PREDEPLOYMENT_REPORT.md`；
2. 最终候选 commit；
3. `origin/main` 核对结果；
4. `DIRTY_WORKTREE_AUDIT.md`；
5. `PRODUCTION_DATA_MIGRATION_REHEARSAL.md`；
6. `MIGRATION_RISK_REVIEW.md`；
7. `PRODUCTION_CONFIG_MATRIX.md`；
8. 部署和回滚手册；
9. 是否建议批准生产以及理由。
