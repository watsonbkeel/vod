# 生产备份修复报告

日期：2026-08-29（Asia/Hong_Kong）
FINAL_INTEGRATION_COMMIT：`d1d21353e63ef335551eb8fecb041cf8761df24e`

## 结论

生产备份任务的根因已经确认并修复。当前唯一 `vod-backup` cron 已改为从干净的整合 worktree 执行；没有新增第二条备份任务，也没有停止或重启生产容器和服务。

## 根因

- 生产 PostgreSQL 容器：`vod-local-postgres`
- 数据库：`vod`
- 用户：`vod`
- 应用 `.env` 目标端口：`127.0.0.1:15432`
- 原脚本使用 `docker exec vod-local-postgres pg_dump ...`，没有显式指定 `-h` 和 `-p`。
- 因此 `pg_dump` 在容器内默认连接 Unix socket `/var/run/postgresql/.s.PGSQL.5432`，而生产 PostgreSQL 实际通过容器转发端口运行，导致任务失败并留下 0 字节 dump。

这不是 COS 上传问题，也不是数据库用户名或数据库名选择错误，故障发生在 PostgreSQL 连接目标端口未显式传递这一层。

## 修复内容

修复提交中的 `scripts/vod-backup-lib.cjs`：

- 从 Docker PostgreSQL 启动参数识别端口；
- 容器模式的 `pg_dump` 显式使用 `127.0.0.1`、端口、用户和数据库；
- dump 先写入临时文件；
- 非空校验通过后原子改名；
- 失败时删除临时文件；
- manifest 记录大小、SHA-256、脱敏目标信息和退出状态。

新增 `tests/backup.test.ts` 覆盖 Docker 参数端口解析。

## 当前有效备份

该备份由干净的整合 worktree 生成，来源 commit 为 `d1d21353e63ef335551eb8fecb041cf8761df24e`，生产数据库仅执行只读 `pg_dump`。

```text
createdAt: 2026-08-29T07:30:34.376Z
local dump: /root/vod/production-backups-v3-final-20260829-01/2026-08-29T07-30-34-376Z/database.dump
sizeBytes: 125577
sha256: 48abff0e3ac143d2fca38520ae4df5e0ea2198641dd96aa8d34157139e8cba50
COS prefix: cos://backup-1251741609/vod/2026-08-29T07-30-34-376Z
format: PostgreSQL custom
```

可恢复性验证使用一次性 PostgreSQL 16 工具容器完成，`pg_restore` 成功将 dump 恢复到全新隔离数据库。宿主机没有安装 PostgreSQL 客户端工具，因此没有安装任何系统包。

## Cron

当前唯一备份任务：

```text
10 0 * * * cd /root/vod/vod-channel-trial-integration && BACKUP_ENV_FILE=/root/vod/vod/.env BACKUP_WORK_DIR=/root/vod/production-backups /usr/bin/node /root/vod/vod-channel-trial-integration/scripts/backup-vod.cjs >> /var/log/vod-backup/backup.log 2>&1
```

它使用生产 `.env`，但代码和脚本来自干净整合 worktree；备份文件写入 `/root/vod/production-backups`，不污染工作树。未修改 `vod.service`、PostgreSQL、Redis 或其他 cron。

## 测试

- 备份目标端口解析测试：通过；
- dump 非空校验：通过；
- SHA-256：已记录；
- `pg_restore` 隔离恢复：通过；
- 最新备份副本迁移演练：见 [PRODUCTION_DATA_MIGRATION_REHEARSAL.md](./PRODUCTION_DATA_MIGRATION_REHEARSAL.md)。

