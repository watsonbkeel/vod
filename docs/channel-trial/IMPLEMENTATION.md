# 渠道试听系统实现说明

本功能在 `codex/channel-trial-v02` 分支中，以当前 `main` HEAD 为基础增量实现。默认关闭，不影响现有录播课程、用户、支付和媒体链路。

## 功能开关

```dotenv
CHANNEL_TRIAL_ENABLED=false
CHANNEL_TRIAL_PUBLIC_ENABLED=false
```

`CHANNEL_TRIAL_ENABLED` 控制后台班级、试听、课堂和渠道简报模块；`CHANNEL_TRIAL_PUBLIC_ENABLED` 还需要同时为 `true`，公开报名页和 `/i/{shortCode}` 才会开放。

## 主要入口

- `/admin/offerings`：创建和查看正式班级。
- `/admin/trials`：创建试听主题、场次、报名 CRM，并进入课堂互动页。
- `/admin/channel-reports`：生成报告预览并发送到配置邮箱。
- `/i/{shortCode}`：记录站内点击后跳转到试听主题页。
- `/trial/{themeSlug}`：免登录试听报名。
- `/trial/success/{token}`：安全报名结果页。
- `/trial/manage/{token}`：取消或申请改期。
- `/courses/{courseSlug}?offering={id}&r={registrationToken}`：带试听报名绑定的正式课程购买入口。

## 支付与入班

旧订单请求仍只需要 `courseId` 和 `channel`，也只接受 `wechat`/`alipay`。带 `offeringId` 与报名 token 的新订单会保存班级、来源和孩子快照。威富通回调、mock-pay、订单查询补偿和后台人工付款都调用 `provisionEnrollmentForPaidOrder()`。

付款成功和入班补偿状态分开记录在 `Order.enrollmentStatus` / `Order.enrollmentError`。发生班级满员或临时数据库异常时，订单仍保留为已付款，管理员可执行：

```bash
npm run channel-trial:reconcile-enrollments
```

该命令只扫描 `paid` 且尚未入班的新班级订单，不会重新收费。

## 邮件配置

报告预览不需要 SMTP。发送时需要：

```dotenv
REPORT_EMAIL_TO=
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
NEXT_PUBLIC_WATSON_WECHAT_ID=
NEXT_PUBLIC_WATSON_WECHAT_QR_URL=
```

报告的公开摘要只使用聚合数据和经过 PII 检查的匿名反馈；个人报名信息仅保留在 Watson 内部明细区域。缺少 SMTP 或报告邮箱时，报名、支付、后台和构建继续可用，发送日志记录失败原因。

## 首轮六条入口

后台“生成六条链接”会创建或更新：

- `article_01`：南极圈公众号；
- `group_a`、`group_b`、`group_c`、`group_d`、`group_e`：五个微信群。

短码只统计站内点击，不代表公众号阅读量或微信群曝光量。
