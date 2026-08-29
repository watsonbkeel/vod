# Stage A 生产部署报告

日期：2026-08-29（Asia/Hong_Kong）
状态：**未完成，已按 guardrails 回滚并停止**

## 结论

本次 Stage A 没有执行生产 migration，也没有切换到新应用代码。旧应用已经恢复运行，渠道试听后台和公开入口保持关闭，等待下一次明确的部署批准或对启动预检做专项修复。

## 版本

```text
RUNTIME_CODE_COMMIT=d1d21353e63ef335551eb8fecb041cf8761df24e
branch=codex/channel-trial-integration-v03
remote_tag=channel-trial-stage-a-20260829
integration_report_head=e8d2404b99519e76eba4c977a6b144760a2e1636
```

最终运行代码来自 detached worktree：

```text
/root/vod/vod-stage-a-release
```

该 worktree 已完成 Prisma、37/37 测试、TypeScript、lint、build 和隔离 migration 预检。

## 远端保存

已成功推送：

- `codex/current-business-snapshot`
- `codex/channel-trial-integration-v03`
- `channel-trial-stage-a-20260829`，指向 `d1d21353e63ef335551eb8fecb041cf8761df24e`

## 部署前备份

在服务切换前重新生成并上传成功：

```text
时间：2026-08-29T08:30:48.919Z
路径：/root/vod/production-backups/2026-08-29T08-30-48-919Z/database.dump
大小：125577 bytes
SHA-256：bb1ec3758b838c405c31d3deac66344639f7310b6d0d189a6fbbff3c24a918d6
COS：cos://backup-1251741609/vod/2026-08-29T08-30-48-919Z
```

`pg_restore --list` 已通过一次性 PostgreSQL 16 工具容器的只读挂载验证。

## 开关

已在生产 `.env` 中显式确认：

```dotenv
CHANNEL_TRIAL_ENABLED=false
CHANNEL_TRIAL_PUBLIC_ENABLED=false
```

没有创建班级、试听场次、邀请链接或人工付款订单。

## Legacy release

已保存当前运行旧应用的 systemd unit：

```text
/root/vod/releases/vod.service.pre-stage-a
```

已建立并保留：

```text
/root/vod/releases/legacy-9163d523-20260829T083142Z
```

legacy release manifest 记录：

```text
runtime_code_commit=9163d5231df5c7fccb2aae0b1da0f5c2dbef4dfd
file_count=1918
server_sha256=6b9cd9562ee2b4507b8617b812a30849ae55470feaee01d3f14fe9b873924610
tree_sha256=a322f2406bb694b8905dccb5d80b531d4819ad9ca7df2c2ebe81a217a265fd98
```

`/root/vod/releases/current` 已原子指向该 legacy release。

## 失败和回滚

尝试安装候选 `deploy/vod.service`，让 legacy 旧应用先在新 unit 下运行。`systemctl` 显示服务 active，但在重启后立即执行本地健康检查时，`127.0.0.1:13000` 尚未接受连接，预检失败。

根据 guardrails 已立即：

1. 恢复 `/root/vod/releases/vod.service.pre-stage-a`；
2. 执行 `systemctl daemon-reload`；
3. 重启原 systemd unit；
4. 验证本地首页恢复 `HTTP 200`；
5. 验证 `https://v.bkeel.com/` 恢复 `HTTP 200`。

当前 unit 与备份 SHA-256 相同：

```text
f2b874a1bf3141ab0f17f3eb2abfdeb7d16aad87efbe3456ae52eb6c7b7d9f97
```

当前服务仍为：

```text
ExecStart=/usr/bin/node /root/vod/vod/.next/standalone/server.js
WorkingDirectory=/root/vod/vod
ActiveState=active
```

恢复后 MainPID：`840819`。本地和公网健康检查均已通过。

## 未执行项目

- 未执行生产 `prisma migrate deploy`；
- 未执行生产 `prisma migrate status`；
- 未切换到新 release；
- 未执行新版本旧功能 smoke；
- 未开启任何渠道试听功能；
- 未修改生产数据库数据；
- 未合并 `main`；
- 未发布南极圈链接。

## 当前阻塞

需要先专项修复或放宽为“等待端口就绪后再检查”的 service readiness 预检。当前失败发生在 systemd active 后的即时 HTTP 检查，后续不能绕过该问题直接继续 migration 或新代码切换。

Stage B 所需的课程、班级、场次、容量、场地、邀请链接、微信和 SMTP 配置仍未确认，本次不处理。

