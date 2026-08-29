# 生产配置矩阵

审计日期：2026-08-29（Asia/Hong_Kong）
FINAL_INTEGRATION_COMMIT：`d1d21353e63ef335551eb8fecb041cf8761df24e`

秘密值不写入本文档。以下“已配置”只表示变量存在且非空，不记录变量值。

## Stage A：代码和 migration 部署

| 变量 | 当前状态 | 配置来源 | 阻塞 Stage A |
| --- | --- | --- | --- |
| `DATABASE_URL` | 已配置 | `/root/vod/vod/.env` / systemd 运行环境 | 是 |
| `REDIS_URL` | 已配置 | `/root/vod/vod/.env` / systemd 运行环境 | 否 |
| `CHANNEL_TRIAL_ENABLED` | 未配置，代码默认 false | 生产环境变量 | 否 |
| `CHANNEL_TRIAL_PUBLIC_ENABLED` | 未配置，代码默认 false | 生产环境变量 | 否 |

Stage A 前置证据已完成：当前非空备份、隔离副本迁移演练、干净候选构建和旧功能回归。

## Stage B：后台功能开启

| 配置项 | 当前状态 | 来源 | 阻塞 Stage B |
| --- | --- | --- | --- |
| `CHANNEL_TRIAL_ENABLED` | 未开启 | 生产环境变量 | 是 |
| 真实 3599 元正式课程 `Course.slug` | 未确认 | 后台数据库 | 是 |
| 第一期开班 `CourseOffering` | 未配置 | 后台 | 是 |
| 后续班级 `CourseOffering` | 未配置 | 后台 | 否，按运营计划 |
| 管理员内部验证 | 未执行 | 后台 | 是 |

## Stage C：公开报名开启

| 配置项 | 当前状态 | 来源 | 阻塞 Stage C |
| --- | --- | --- | --- |
| `CHANNEL_TRIAL_PUBLIC_ENABLED` | 未开启 | 生产环境变量 | 是 |
| 第一场试听日期 | 未配置 | 后台 `TrialSession` | 是 |
| 起止时间和报名截止时间 | 未配置 | 后台 `TrialSession` | 是 |
| `studentCapacity` | 未配置 | 后台 `TrialSession` | 是 |
| `observerCapacity` | 未配置 | 后台 `TrialSession` | 是 |
| `venueCapacity` | 未配置 | 后台 `TrialSession` | 是 |
| `staffCount` | 未配置 | 后台 `TrialSession` | 是 |
| 南极圈会议室地址 | 未配置 | 后台 `venue`/`venueDetails` | 是 |
| 房间号、地铁和停车说明 | 未配置 | 后台 `venueDetails` | 是 |
| Watson 微信号 | 未配置 | `NEXT_PUBLIC_WATSON_WECHAT_ID` | 是 |
| Watson 微信二维码 | 未配置 | `NEXT_PUBLIC_WATSON_WECHAT_QR_URL` | 是 |
| 公众号入口和群 A-E 五条 InviteLink | 未配置 | 后台 | 是 |

## 报告邮件

| 变量 | 当前状态 | 配置来源 | 对 Stage A | 对公开报名 |
| --- | --- | --- | --- | --- |
| `REPORT_EMAIL_TO` | 未配置 | 生产环境变量 | 否 | 否，后台可预览，邮件发送不可验收 |
| `SMTP_HOST` | 未配置 | 生产环境变量 | 否 | 否 |
| `SMTP_PORT` | 未配置 | 生产环境变量 | 否 | 否 |
| `SMTP_SECURE` | 未配置 | 生产环境变量 | 否 | 否 |
| `SMTP_USER` | 未配置 | 生产环境变量 | 否 | 否 |
| `SMTP_PASS` | 未配置 | 生产环境变量 | 否 | 否 |
| `SMTP_FROM` | 未配置 | 生产环境变量 | 否 | 否 |

SMTP 缺失不会阻塞报名、后台预览或构建，但正式发送功能不能宣称已验收。

## 生产开关原则

在获得明确生产批准并完成部署前，保持：

```dotenv
CHANNEL_TRIAL_ENABLED=false
CHANNEL_TRIAL_PUBLIC_ENABLED=false
```

Stage B 和 Stage C 是独立业务确认，不随 Stage A 代码部署自动开启。
