# 生产配置矩阵

审计日期：2026-08-29  
秘密值不写入本文档。状态只表示 `/root/vod/vod/.env` 中变量是否存在且非空；生产 systemd unit 当前没有显式 `EnvironmentFile`。

## 环境变量

| 变量 | 当前本机 `.env` | 配置来源 | 阻塞代码部署 | 阻塞后台开启 | 阻塞公开报名 |
| --- | --- | --- | --- | --- | --- |
| `DATABASE_URL` | 已配置 | `/root/vod/vod/.env` / 生产运行环境 | 是 | 是 | 是 |
| `REDIS_URL` | 已配置 | `/root/vod/vod/.env` / 生产运行环境 | 否 | 否 | 否 |
| `CHANNEL_TRIAL_ENABLED` | 未配置，代码默认 false | 生产环境变量 | 否 | 是 | 是 |
| `CHANNEL_TRIAL_PUBLIC_ENABLED` | 未配置，代码默认 false | 生产环境变量 | 否 | 否 | 是 |
| `REPORT_EMAIL_TO` | 未配置 | 生产环境变量 | 否 | 否 | 否，报告发送不可用 |
| `SMTP_HOST` | 未配置 | 生产环境变量 | 否 | 否 | 否，报告发送不可用 |
| `SMTP_PORT` | 未配置 | 生产环境变量 | 否 | 否 | 否，报告发送不可用 |
| `SMTP_SECURE` | 未配置 | 生产环境变量 | 否 | 否 | 否，报告发送不可用 |
| `SMTP_USER` | 未配置 | 生产环境变量 | 否 | 否 | 否，按无认证发送/失败策略 |
| `SMTP_PASS` | 未配置 | 生产环境变量 | 否 | 否 | 否，按无认证发送/失败策略 |
| `SMTP_FROM` | 未配置 | 生产环境变量 | 否 | 否 | 否，报告发送不可用 |
| `NEXT_PUBLIC_WATSON_WECHAT_ID` | 未配置 | 生产环境变量 | 否 | 否 | 否，成功页不显示微信号 |
| `NEXT_PUBLIC_WATSON_WECHAT_QR_URL` | 未配置 | 生产环境变量 | 否 | 否 | 否，成功页不显示二维码 |

代码部署只需要保持数据库、构建和现有旧功能配置可用。后台试听模块需要 `CHANNEL_TRIAL_ENABLED=true`；公开试听报名和 `/i/{shortCode}` 需要两个开关同时为 `true`。

## 后台业务配置

以下内容不能从代码安全推断，当前均视为“待业务确认”：

| 配置项 | 状态 | 说明 |
| --- | --- | --- |
| 3599 元正式课程的 `Course.slug` | 未确认 | 需要指定真实课程记录，不能使用猜测 slug |
| 第一场试听日期 | 未配置 | 由后台创建 `TrialSession` |
| 第一场试听开始/结束时间 | 未配置 | 由后台创建 `TrialSession` |
| 报名截止时间 | 未配置 | 由后台创建 `TrialSession` |
| `studentCapacity` | 未配置 | 由后台按场地和教学安排确认 |
| `observerCapacity` | 未配置 | 由后台按家长旁听安排确认 |
| `venueCapacity` | 未配置 | 需结合南极圈场地确认 |
| `staffCount` | 未配置 | 需确认现场老师和助教人数 |
| 南极圈会议室地址 | 未配置 | 不在代码中编造 |
| 房间号 | 未配置 | 不在代码中编造 |
| 地铁和停车说明 | 未配置 | 写入场次 `venueDetails` 前确认 |
| 第一期开班 | 未配置 | 创建正式 `CourseOffering` 前确认 |
| 后续班级 | 未配置 | 创建后续 `CourseOffering` 前确认 |
| 公众号入口 | 未配置 | 通过后台生成/绑定 `InviteLink` |
| 群 A、B、C、D、E 五条入口 | 未配置 | 通过后台生成/绑定 `InviteLink` |

## 当前开关建议

在有效生产备份和迁移演练完成前保持：

```dotenv
CHANNEL_TRIAL_ENABLED=false
CHANNEL_TRIAL_PUBLIC_ENABLED=false
```

代码部署后可先只开启后台开关进行内部配置和测试；公开入口必须等正式课程、场次、容量、场地和六条渠道链接全部确认后再开启。
