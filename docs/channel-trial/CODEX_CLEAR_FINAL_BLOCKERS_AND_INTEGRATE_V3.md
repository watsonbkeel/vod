# Codex：清理最终生产阻塞项并生成可部署整合候选 V3

已审核你提交的预部署材料。结论保持：**当前不批准生产部署**。  
允许继续处理以下三类事项：

1. 修复现有生产备份任务，取得当前有效非空备份；
2. 在不触碰主工作区的前提下，把主工作区业务代码快照与渠道试听分支安全整合；
3. 用当前生产数据副本完成最终迁移和回归演练，生成新的最终候选与部署手册。

不得执行生产 migration、生产应用切换、`vod.service` 重启、main 合并或功能开关启用。

---

## 一、先统一版本口径

当前已知：

```text
origin/main:
9163d5231df5c7fccb2aae0b1da0f5c2dbef4dfd

渠道试听功能代码候选:
323f3abc5764685ec06374840d5c4c217147a5eb

当前文档 HEAD:
d690f636ea145fcf18ec834c25d2f021a0092b71
```

现有报告和部署手册中仍出现 `caf39d9`、`323f3ab` 等旧候选。它们不得直接用于生产。

本轮完成整合后，必须产生一个全新的、唯一的：

```text
FINAL_INTEGRATION_COMMIT
```

所有报告、部署手册、回滚手册和构建日志必须指向同一个最终 commit。

---

## 二、第一优先级：修复生产备份任务

这是独立于渠道试听功能的生产安全问题。当前 2026-07-30 至 2026-08-28 的自动备份持续失败，最新数据库 dump 为 0 字节，最新可恢复副本停留在 2026-05-30。

### 2.1 只做根因诊断，不猜测

先只读收集：

```bash
systemctl cat vod.service
systemctl status vod.service --no-pager
docker ps -a
docker inspect vod-local-postgres
docker logs --tail 200 vod-local-postgres
docker exec vod-local-postgres pg_isready || true
cd /root/vod/vod
sed -n '1,260p' scripts/backup-vod.cjs
sed -n '1,360p' scripts/vod-backup-lib.cjs
sed -n '1,240p' scripts/install-backup-cron.sh
crontab -l || true
```

检查 `.env` 变量是否存在，但不要把值打印到日志：

```bash
node - <<'NODE'
const fs = require('fs');
const text = fs.readFileSync('/root/vod/vod/.env', 'utf8');
for (const key of ['DATABASE_URL','POSTGRES_DB','POSTGRES_USER','BACKUP_ENV_FILE']) {
  const hit = new RegExp(`^${key}=.+$`, 'm').test(text);
  console.log(`${key}: ${hit ? 'SET' : 'UNSET'}`);
}
NODE
```

必须明确回答：

- 应用真实连接的是哪个 PostgreSQL 主机/容器/数据库；
- `vod-local-postgres` 内 PostgreSQL 是否实际运行；
- 备份脚本为什么尝试错误的 Unix socket；
- cron 环境是否缺少正确 `.env`；
- 当前失败发生在“目标选择、容器选择、用户、数据库名、环境传递”中的哪一层。

### 2.2 修复原则

- 不修改生产业务数据；
- `pg_dump` 是只读操作；
- 不重启 `vod.service`；
- 不停止现有 PostgreSQL 或 Redis；
- 不把数据库密码写入 Git 或报告；
- 优先修复现有备份脚本，不新增互相竞争的第二套 cron；
- 对数据库目标选择逻辑增加自动测试；
- 备份命令失败时必须删除/标记无效临时文件，不能留下看似成功的 0 字节 `database.dump`；
- 备份完成后先写临时文件，校验成功再原子改名为正式文件；
- manifest 必须包含时间、大小、SHA-256、数据库标识的脱敏信息和命令退出状态。

### 2.3 验证当前备份

修复后手动生成当前备份，要求：

```bash
test -s "$LATEST_DUMP"
sha256sum "$LATEST_DUMP"
pg_restore --list "$LATEST_DUMP" >/dev/null
```

若 dump 为自定义格式，使用 `pg_restore --list`；若是 plain SQL，使用合适的语法检查。

创建：

```text
docs/channel-trial/PRODUCTION_BACKUP_REPAIR_REPORT.md
```

包含：

- 根因；
- 修改文件；
- 测试；
- 新备份时间；
- 文件大小；
- SHA-256；
- 可恢复性验证；
- cron 下一次执行时间；
- 是否影响现有容器和服务。

---

## 三、用最新生产备份重做迁移演练

只把新备份恢复到独立 PostgreSQL 容器和独立卷，不在生产库执行任何 migration。

### 3.1 先核对生产迁移历史

在恢复副本上查询：

```sql
SELECT migration_name, finished_at, rolled_back_at
FROM "_prisma_migrations"
ORDER BY started_at;
```

对比：

```text
/root/vod/vod/prisma/migrations
/root/vod/vod-channel-trial/prisma/migrations
```

特别核对主工作区未跟踪 migration：

```text
20260729000100_add_student_showcase
20260825000100_add_course_list_cover
```

必须回答：

- 它们是否已经存在于当前生产 `_prisma_migrations`；
- 是否已经反映在生产 schema；
- 是否只存在于主工作区；
- 是否需要进入最终整合候选。

**绝对禁止修改已经在生产应用过的 migration SQL 或迁移名。**

### 3.2 当前副本迁移演练

在最新副本上：

1. 记录迁移前数据库大小和关键表数量；
2. 应用最终整合分支的 migration；
3. 记录迁移后数量；
4. 验证历史数据不减少；
5. 验证无 `offeringId` 的旧 paid 订单不生成 Enrollment；
6. 验证专用新订单只入班一次；
7. 运行：
   ```bash
   npx prisma migrate deploy
   npx prisma migrate status
   npx prisma validate
   npx prisma generate
   npm test
   npx tsc --noEmit
   npm run lint
   npm run build
   git diff --check
   ```

更新：

```text
docs/channel-trial/PRODUCTION_DATA_MIGRATION_REHEARSAL.md
```

原 2026-05-30 历史副本结果可以保留为早期证据，但最终批准必须以当前非空备份为准。

---

## 四、保护主工作区并建立“当前业务版本快照”

`/root/vod/vod` 保持原样。不得 commit、stash、reset、clean、checkout 或覆盖。

### 4.1 生成可恢复备份

创建目录：

```text
/root/vod/snapshots/main-dirty-<timestamp>/
```

保存：

```bash
cd /root/vod/vod
git diff --binary > /root/vod/snapshots/main-dirty-<timestamp>/tracked.patch
git status --short > /root/vod/snapshots/main-dirty-<timestamp>/status.txt
git diff --name-status > /root/vod/snapshots/main-dirty-<timestamp>/tracked-files.txt
git ls-files --others --exclude-standard > /root/vod/snapshots/main-dirty-<timestamp>/untracked-files.txt
```

对未跟踪文件，只归档需要评审的业务文件：

- `src/**`
- `prisma/migrations/**`
- `public/assets/**`
- 必要的 `scripts/**`
- 必要的内容配置文件

排除：

- `.env*`
- `.backups/**`
- `tmp/**`
- `.next/**`
- `node_modules/**`
- 日志、截图、数据库副本、上传缓存和秘密。

生成 tar 和 SHA-256 manifest。不要把快照提交 Git。

### 4.2 创建快照分支和 worktree

从 `9163d523...` 创建：

```text
branch: codex/current-business-snapshot
worktree: /root/vod/vod-current-business-snapshot
```

在新 worktree 中：

1. 应用 `tracked.patch`；
2. 复制经过审计的未跟踪业务源代码、migration 和静态资源；
3. 不复制临时文件、秘密或运行时数据；
4. 保留主工作区原样；
5. 创建清晰的业务快照提交，可以按“schema/学生作品/课程页面/后台/内容资源”拆分；
6. 在未合并渠道试听前运行：
   ```bash
   npm ci --no-audit --no-fund
   npx prisma format
   npx prisma validate
   npx prisma generate
   npm test
   npx tsc --noEmit
   npm run lint
   npm run build
   git diff --check
   ```

如果业务快照自身无法通过，停止并提交：

```text
docs/channel-trial/CURRENT_BUSINESS_SNAPSHOT_BLOCKERS.md
```

不要为了让它通过而擅自删除业务功能。

---

## 五、创建最终整合分支

业务快照基线通过后，从它创建：

```text
branch: codex/channel-trial-integration-v03
worktree: /root/vod/vod-channel-trial-integration
```

将 `codex/channel-trial-v02` 合并到该分支。

### 5.1 必须语义解决的冲突

重点逐段处理：

- `prisma/schema.prisma`
- `prisma/migrations/**`
- `package.json` / `package-lock.json`
- `src/app/(site)/courses/[slug]/page.tsx`
- `src/components/purchase-box.tsx`
- `src/components/admin-shell.tsx`
- 课程、学生作品和首页相关文件
- 订单创建
- 订单查询
- mock-pay
- 威富通回调
- 权益逻辑
- 生产部署脚本

要求：

- 保留主工作区课程、学生作品、课程封面等业务更新；
- 只增量加入渠道试听功能；
- 旧订单请求、课程购买、媒体、作业和后台原功能保持兼容；
- 不用任一分支的整份 schema 或页面文件覆盖另一分支；
- 若主工作区 migration 已在生产应用，保留原文件和 checksum；
- 渠道试听 migration 必须排在现有有效 migration 之后；
- 如合并后 schema 需要新 migration，生成一个新的后续 migration，不重写旧 migration。

### 5.2 最终整合验证

使用最新生产备份的隔离副本，运行：

```bash
npx prisma format
npx prisma validate
npx prisma generate
npx prisma migrate deploy
npx prisma migrate status
npm test
npx tsc --noEmit
npm run lint
npm run build
git diff --check
```

还要完成业务 smoke：

- 当前首页和课程列表；
- 当前课程详情和购买组件；
- 学生作品页面和导入功能；
- 管理后台原模块；
- 旧课程微信/支付宝购买；
- 我的课程和权益；
- 作业和媒体；
- 新试听和班级功能；
- 两个开关关闭时旧站不受影响。

---

## 六、调整部署方式：不得在 dirty 主工作区构建候选

现有 `PRODUCTION_DEPLOYMENT_RUNBOOK.md` 仍要求：

```bash
cd /root/vod/vod
npm run build
```

在主工作区存在大量未提交修改的情况下，这不是可重复发布，必须调整。

### 6.1 构建来源

生产候选只能从干净的：

```text
/root/vod/vod-channel-trial-integration
```

以及唯一 `FINAL_INTEGRATION_COMMIT` 构建。

### 6.2 不新增第二套进程管理

继续使用：

```text
systemd
vod.service
127.0.0.1:13000
```

但部署手册应使用“预构建 + 版本化备份 + 同文件系统目录切换”的方式，减少停机和回滚时间。

至少包括：

1. 在干净 integration worktree 构建；
2. 把 `.next/standalone`、`.next/static`、`public` 组装到版本化暂存目录；
3. 校验暂存目录中的 commit manifest、文件数量和启动入口；
4. 备份当前生产 `.next/standalone` 和相关静态目录；
5. 保持两个功能开关为 false；
6. 停止 `vod.service`；
7. 在同一文件系统内使用目录 rename/swap，而不是逐文件覆盖正在运行的目录；
8. 启动服务；
9. 旧功能 smoke test；
10. 失败时停止服务并交换回上一版本目录；
11. 保留数据库加法结构，不删除新表。

如果当前 standalone 结构不允许安全目录交换，提交最小改造方案等待批准，不要临时改 systemd 进程管理体系。

---

## 七、业务配置分阶段，不混为“代码部署阻塞”

更新配置矩阵，区分：

### 阻塞 Stage A：代码和 migration 部署

- 当前有效生产备份；
- 当前数据副本迁移演练；
- 最终整合分支；
- 干净构建和回滚产物；
- `DATABASE_URL`；
- 旧功能回归。

### 阻塞 Stage B：后台功能开启

- `CHANNEL_TRIAL_ENABLED=true`
- 真实 3599 元 `Course.slug`
- CourseOffering 基础数据
- 管理员内部操作验证

### 阻塞 Stage C：公开报名开启

- `CHANNEL_TRIAL_PUBLIC_ENABLED=true`
- 首场日期和报名截止；
- `studentCapacity` / `observerCapacity` / `venueCapacity` / `staffCount`
- 完整场地信息；
- Watson 微信号和二维码；
- 公众号及群 A-E 六条 InviteLink；
- SMTP 若暂未配置，允许公开报名，但必须明确“邮件发送未验收”，报告只能后台预览和人工截图。

不要再把所有业务配置都描述为“代码部署硬阻塞”。

---

## 八、补齐和更新文档

必须提供：

```text
docs/channel-trial/PREDEPLOYMENT_REPORT.md
docs/channel-trial/DIRTY_WORKTREE_AUDIT.md
docs/channel-trial/PRODUCTION_BACKUP_REPAIR_REPORT.md
docs/channel-trial/PRODUCTION_DATA_MIGRATION_REHEARSAL.md
docs/channel-trial/MIGRATION_RISK_REVIEW.md
docs/channel-trial/PRODUCTION_CONFIG_MATRIX.md
docs/channel-trial/PRODUCTION_DEPLOYMENT_RUNBOOK.md
docs/channel-trial/PRODUCTION_ROLLBACK_RUNBOOK.md
docs/channel-trial/FINAL_INTEGRATION_REPORT.md
```

注意：本轮上传材料中没有看到 `PRODUCTION_ROLLBACK_RUNBOOK.md` 的内容。下一次必须一并提供。

所有文档必须使用同一个：

```text
FINAL_INTEGRATION_COMMIT
```

旧的 `caf39d9`、`323f3ab`、`d690f63` 只能出现在历史说明中，不能再标为生产候选。

---

## 九、最终停止点

完成后仍然停止在生产部署前。

不得：

- 合并 `main`
- 修改生产数据库 schema
- 执行生产 migration
- 切换生产应用
- 重启 `vod.service`
- 开启功能开关
- 发布南极圈链接

下一条回复必须包含：

1. 备份故障根因和修复 commit；
2. 当前非空生产备份的时间、大小和 SHA-256；
3. 最新生产副本迁移演练结果；
4. 主工作区快照分支和提交；
5. 最终整合分支；
6. `FINAL_INTEGRATION_COMMIT`；
7. 全部测试、lint、TypeScript、build、migration结果；
8. 旧功能回归结果；
9. 更新后的部署和回滚命令；
10. 仍缺少的 Stage B / Stage C 业务配置；
11. 是否建议批准 Stage A，以及理由。

只有我再次明确回复“批准 Stage A 生产部署”，才允许执行数据库迁移和代码部署；Stage B 和 Stage C 仍需分别确认。
