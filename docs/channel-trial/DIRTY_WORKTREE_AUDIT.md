# 主工作区未提交修改审计

审计时间：2026-08-29（Asia/Hong_Kong）  
FINAL_INTEGRATION_COMMIT：`d1d21353e63ef335551eb8fecb041cf8761df24e`
审计对象：`/root/vod/vod`  
审计方式：只读执行 `git status`、`git diff --stat`、`git diff --name-status` 和未跟踪文件清单。没有清理、stash、commit、reset 或覆盖主工作区。

## 结论

主工作区当前位于 `main`，HEAD 为 `9163d523`，存在大量未提交修改。它们没有进入 `codex/channel-trial-v02`，也不能被本次渠道试听候选 commit 自动带入。

这些修改与渠道试听分支存在较高的整合风险，尤其是：

- `prisma/schema.prisma` 和主工作区新增 migration；
- `package.json`；
- 课程详情页、首页、购买组件；
- 管理后台 shell；
- 内容、课程和学生作品功能。

因此，渠道试听候选不应直接覆盖主工作区。本轮已在独立快照 worktree 中保留并审核这些业务修改，再与渠道试听代码逐段整合；未把主工作区的运行时文件、秘密或临时文件带入最终候选。

## 分类

### 应用源代码

主工作区修改了以下已跟踪源文件：

- 课程和首页：`src/app/page.tsx`、`src/app/(site)/courses/page.tsx`、`src/app/(site)/courses/[slug]/page.tsx`；
- 管理后台：`src/app/admin/content/actions.ts`、`src/app/admin/content/page.tsx`、`src/app/admin/courses/actions.ts`、`src/app/admin/users/actions.ts`、`src/app/admin/users/page.tsx`；
- 组件：`src/components/admin-shell.tsx`、`course-card.tsx`、`course-form.tsx`、`purchase-box.tsx`、`site-header.tsx`；
- 领域逻辑：`src/lib/courses.ts`、`src/lib/homework/grading.ts`、`src/lib/homework/markdown.ts`、`src/lib/site-content.ts`、`src/lib/site-settings.ts`；
- 测试：`tests/homework.test.ts`。

另外有未跟踪的学生作品、展示页、管理页、展示导入 API、图片 API、课程脚本和 sitemap 文件。

这些内容可能已经用于当前本机线上版本，但不能仅凭工作区状态判断是否已发布。它们没有被渠道试听候选使用；其中课程详情、购买组件、管理 shell 和数据库 schema 与渠道试听分支有直接冲突风险。建议保留在主工作区，先单独形成业务功能提交，再与渠道试听分支逐段整合。

### 数据库和部署脚本

主工作区包含：

- 修改中的 `prisma/schema.prisma`；
- 未跟踪的 `prisma/migrations/20260729000100_add_student_showcase/`；
- 未跟踪的 `prisma/migrations/20260825000100_add_course_list_cover/`；
- 修改中的 `package.json`。

当前没有发现主工作区对 `scripts/deploy-standalone.sh`、systemd unit 或 Docker Compose 文件的未提交修改。数据库 schema 和 migration 必须与渠道试听 migration 做 Prisma 级别合并，不能用旧文件整份覆盖；否则可能丢失学生作品或课程字段。

### 内容和静态资源

主工作区包含以下未提交内容或资源：

- `public/assets/images/courses/` 下多张课程封面；
- `content/` 下课程设计、试听方案、作品图片和 PDF；
- `docs/` 下前端规范、课程方案、学生作品和渠道试听资料；
- 未跟踪的 `src/app/(site)/projects/`、`src/app/(site)/students/` 和 showcase 组件。

这些文件有可能是业务方准备的正式内容，也可能只是开发输入或生成素材。它们不应自动进入渠道试听发布；正式发布前需逐项确认版权、内容状态和是否应由数据库配置替代。

### 日志、缓存和运行时文件

- `tmp/` 是未跟踪运行时/截图/图片生成目录，不能进入发布 commit；
- 任何本地 build cache、临时截图、上传文件和数据库副本都不应提交；
- `.backups/` 未出现在工作区清单中，仍需保持不纳入 Git。

### 本地配置和秘密

`.env` 未出现在 Git 工作区清单中。它包含数据库、COS、支付、AI、会话和内部 worker 凭据，不能复制到 worktree、提交仓库或写入报告。本次审计只记录变量名存在性，不记录值。

## 与本次候选的处理结果

1. `/root/vod/vod` 仍保持原样，未 commit、stash、reset、clean、checkout 或覆盖。
2. 主工作区业务修改先形成 `codex/current-business-snapshot` 快照提交，再与渠道试听分支语义合并。
3. Prisma schema、学生作品 migration、课程页、购买组件和后台导航已逐段解决冲突，并在最新生产备份副本上重新迁移。
4. 最终部署候选只来自干净的 `/root/vod/vod-channel-trial-integration`，不会从 dirty 主工作区构建。
