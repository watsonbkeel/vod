# 生产数据副本迁移演练

演练日期：2026-08-29  
演练边界：未连接生产数据库，未复用生产 PostgreSQL 容器或数据卷，未运行 seed，未修改生产服务。

## 备份可用性审计

当前本机自动备份目录为 `/root/vod/vod/.backups`。最新一份按时间命名的数据库文件是：

```text
/root/vod/vod/.backups/2026-08-28T16-10-01-633Z/database.dump
```

文件大小为 `0` 字节，不能用于恢复。2026-07-30 至 2026-08-28 的备份日志均显示：

```text
docker exec vod-local-postgres pg_dump ... exited with 1
pg_dump: error: connection to server on socket "/var/run/postgresql/.s.PGSQL.5432" failed
```

最新可验证的非空本机副本是：

```text
/root/vod/vod/.backups/2026-05-30T16-10-02-409Z/database.dump
size: 41485 bytes
sha256: d2cd3b43f3448bb2f15ace342ecc22f047b543e8d2682cddcc859eeb0b81141c
```

这不是当前生产数据的最新副本，不能替代生产前重新生成的有效备份。备份修复和重新取得当前生产副本是生产迁移前置阻塞项。

## 隔离恢复环境

使用上述历史 dump 恢复到全新容器：

```text
container: vod-channel-trial-prod-rehearsal-postgres
image: postgres:16-alpine
database: vod_channel_trial_rehearsal
user: vod_rehearsal
host port: 127.0.0.1:55433
volume: vod-channel-trial-prod-rehearsal-data
```

该容器和卷均为本次演练专用，没有使用 `vod-local-postgres` 或其数据卷。

## 迁移前后计数

| 表 | 恢复后、迁移前 | 迁移后 | 结果 |
| --- | ---: | ---: | --- |
| `User` | 7 | 7 | 保持 |
| `Course` | 2 | 2 | 保持 |
| `Lesson` | 16 | 16 | 保持 |
| `Order` | 12 | 12 | 保持 |
| `CourseEntitlement` | 5 | 5 | 保持 |
| `LessonProgress` | 5 | 5 | 保持 |
| `LessonHomeworkSubmission` | 不存在 | 0 | 由历史迁移新增 |
| `MediaAsset` | 5 | 5 | 保持 |
| `Enrollment` | 不存在 | 0 | 由渠道试听 migration 新增 |

迁移未删除历史表记录，也未自动把旧订单变成 `Enrollment`。迁移后历史副本中有 5 条 `paid` 且没有 `offeringId` 的订单，`Enrollment` 数量仍为 0。

## 迁移验证

在同一隔离容器中创建第二个空数据库并再次恢复历史 dump，用于计时：

```text
database: vod_channel_trial_rehearsal_timed
migration elapsed: 2216 ms
database size after migration: 9673751 bytes (9447 kB)
```

结果：

- `npx prisma migrate deploy`：10 个 migration 全部成功；
- `npx prisma migrate status`：Database schema is up to date；
- `npx prisma validate`：通过；
- `npx prisma generate`：通过；
- 旧订单没有自动创建 `Enrollment`；
- 未运行 `prisma db seed`，没有覆盖业务数据。

在该隔离数据库上还完成：

- `npm test`：36/36 通过；
- `npx tsc --noEmit`：通过；
- `npm run lint`：通过；
- `npm run build`：通过；
- `git diff --check`：通过。

## 演练结论

从 schema 和 migration 角度，历史数据升级是加法兼容的，历史表数量没有非预期减少。由于最新备份无效且历史副本截至 2026-05-30，不能据此证明当前生产数据可安全迁移。

生产批准前必须：

1. 修复备份任务的数据库目标，确保 `pg_dump` 不再连接错误的 socket；
2. 生成一份当前生产数据库的非空备份；
3. 对新备份记录大小、SHA-256、manifest 和恢复结果；
4. 用新副本重做本演练；
5. 只有演练通过后才执行生产 migration。

本次演练完成后，隔离容器和数据库副本应停止并清理，避免长期保留生产历史数据副本；此操作不涉及任何生产容器或卷。
