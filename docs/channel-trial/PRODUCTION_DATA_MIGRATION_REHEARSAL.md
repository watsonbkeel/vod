# 生产数据副本迁移演练

日期：2026-08-29（Asia/Hong_Kong）
FINAL_INTEGRATION_COMMIT：`d1d21353e63ef335551eb8fecb041cf8761df24e`

## 边界

本演练没有连接生产数据库，没有复用生产 PostgreSQL 容器或数据卷，没有执行 `prisma db seed`，没有修改生产 schema，没有切换生产应用，也没有重启 `vod.service`。

生产 PostgreSQL 容器 `vod-local-postgres` 只执行了只读备份。演练使用新建的 PostgreSQL 容器和新建的数据卷：

```text
container: vod-channel-trial-final-rehearsal-postgres
volume: vod-channel-trial-final-rehearsal-data
host port: 127.0.0.1:55435
database: vod
user: vod
image: postgres:16-alpine
```

## 备份输入

```text
createdAt: 2026-08-29T07:30:34.376Z
local dump: /root/vod/production-backups-v3-final-20260829-01/2026-08-29T07-30-34-376Z/database.dump
sizeBytes: 125577
sha256: 48abff0e3ac143d2fca38520ae4df5e0ea2198641dd96aa8d34157139e8cba50
COS prefix: cos://backup-1251741609/vod/2026-08-29T07-30-34-376Z
```

dump 为 PostgreSQL custom format。使用 `pg_restore` 成功恢复到上述隔离副本。

## 生产迁移历史核对

恢复副本在迁移前包含生产已应用的 10 个 migration，其中包括：

```text
20260729000100_add_student_showcase
20260825000100_add_course_list_cover
```

它们同时存在于最终整合分支的 `prisma/migrations` 和恢复副本的 `_prisma_migrations`，因此没有重命名、重写或重新执行。渠道试听新增的两个 migration 排在它们之后。

## 迁移前后计数

| 表 | 迁移前 | 迁移后 | 结果 |
| --- | ---: | ---: | --- |
| `User` | 24 | 24 | 保持 |
| `Course` | 11 | 11 | 保持 |
| `Lesson` | 241 | 241 | 保持 |
| `Order` | 37 | 37 | 保持 |
| `CourseEntitlement` | 28 | 28 | 保持 |
| `LessonProgress` | 20 | 20 | 保持 |
| `LessonHomeworkSubmission` | 8 | 8 | 保持 |
| `MediaAsset` | 16 | 16 | 保持 |
| `Enrollment` | 不存在 | 0 | 新增表，无历史记录 |

迁移前存在 19 条 `status = 'paid' AND offeringId IS NULL` 的旧订单；迁移后 `Enrollment` 仍为 0，确认旧 paid 订单不会自动创建班级入班记录。

## 执行结果

执行：

```bash
DATABASE_URL='postgresql://vod:***@127.0.0.1:55435/vod?schema=public' npx prisma migrate deploy
DATABASE_URL='postgresql://vod:***@127.0.0.1:55435/vod?schema=public' npx prisma migrate status
```

结果：

```text
12 migrations found
2 new migrations applied
Database schema is up to date
migrate elapsed: 2321 ms
database size after migration: 10656791 bytes (10 MB)
```

迁移后 `_prisma_migrations` 包含 12 个成功记录，无 rollback 记录。

## 业务演练

在同一隔离数据库上运行 PostgreSQL integration tests，验证：

- 有 `offeringId` 的专用 paid 订单首次入班成功；
- 同一订单重复处理返回同一 `Enrollment`，不会重复入班；
- 没有 `offeringId` 的旧 paid 订单保持 no-op；
- 并发报名不超过学生容量；
- 所有测试数据在测试结束后清理。

结果：整合测试通过，入班记录最终恢复为 0。

## 结论

基于 2026-08-29 生成的当前生产非空备份，最终整合 migration 在隔离副本上通过。历史数据关键表数量没有非预期减少，旧订单兼容策略符合预期。该结果支持 Stage A 代码和 migration 预部署评估，但不等于生产部署批准。
