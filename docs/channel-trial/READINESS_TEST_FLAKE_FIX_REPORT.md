# Readiness 测试竞态修复报告

状态：已完成测试修复和非生产验证；未执行 Stage A 生产部署，等待重新批准。

日期：2026-08-30（Asia/Hong_Kong）

## 候选版本

```text
branch=codex/channel-trial-integration-v03
PREVIOUS_RUNTIME_COMMIT=3f8e80189f08cef9511c84f597754c406e757282
RUNTIME_CODE_CHANGED=false
NEW_CANDIDATE_COMMIT=3fe177f208bdade1d29cef6dae844c3c9df45bc0
```

本轮只修改 readiness 测试夹具，生产运行时代码没有变化。新的候选 commit
包含确定性测试修复；原有 runtime commit 仍为
`3f8e80189f08cef9511c84f597754c406e757282`。

## 原始问题复现

旧测试的顺序是：

```text
创建 server
设置 2 秒后的 listen 定时器
spawn wait-for-http 子进程
子进程内部才开始 READY_AFTER_MS 计时
```

因此测试 server 的 2 秒计时在 `spawn()` 之前已经开始，而 probe 的
`startedAt = Date.now()` 位于子进程完成加载并进入 `main()` 之后。子进程启动、
Node 模块加载和第一次轮询所消耗的时间会从 server 的两秒等待窗口中扣除。

原始测试采样 5 次：

```text
READY_AFTER_MS=1978
READY_AFTER_MS=1982
READY_AFTER_MS=1982
READY_AFTER_MS=1980
READY_AFTER_MS=1977
```

统计：

```text
count=5
min=1977ms
max=1982ms
average=1979.8ms
failures=0
```

此前出现的 `READY_AFTER_MS=1890` 与该机制一致，并不表示 probe 提前把
503/未监听状态判定为成功。它只表示两个进程的墙钟起点不同。旧的
`>=1900` 断言把实现细节和进程调度延迟当成了产品行为，因此不可靠。

## 测试修复

`tests/wait-for-http.test.ts` 现在使用确定性的状态门控：

1. HTTP server 立即监听随机端口；
2. `ready=false` 时所有请求返回 HTTP 503；
3. 启动真实 `wait-for-http.cjs` 子进程；
4. 等待至少两次 probe 请求到达；
5. 确认 probe 仍未退出且 `ready` 仍为 false；
6. 显式切换 `ready=true`；
7. server 开始返回 HTTP 200；
8. 等待至少第三次 probe 请求；
9. 断言 probe 退出码为 0、请求数至少为 3，并且
   `READY_AFTER_MS` 为非负且小于 timeout。

该测试验证的是实际行为：503 不得成功、probe 必须持续轮询、状态切换为
200 后才成功。没有降低原阈值、增加固定 sleep 或依赖重试。

保留的其他测试仍覆盖永远不可连接、HTTP 500 不就绪、缺少 URL 参数等行为。

## 专项验证

单次专项测试：

```text
4 passed
0 failed
```

连续 100 次专项运行：

```text
100/100 readiness test runs passed
```

测试日志目录：

```text
/tmp/readiness-test-v3-20260830-1251327
```

## 隔离数据库验证

使用最新非空生产备份建立独立 PostgreSQL 16 容器：

```text
backup=/root/vod/production-backups/2026-08-29T16-10-01-345Z/database.dump
size=125577 bytes
container=vod-readiness-v3-pg-20260830
port=127.0.0.1:15435
data_directory=tmpfs
```

未复用 `vod-local-postgres` 或任何生产数据库数据卷。隔离副本成功应用
全部 12 个 migration。

完整测试结果：

```text
npm test
41 passed
0 failed
0 skipped
```

此前跳过的两个 PostgreSQL 集成测试已在该隔离数据库中显式通过：

```text
keeps legacy paid orders outside enrollment and makes class enrollment idempotent
does not oversell child capacity under concurrent registrations
```

其他候选验证：

```text
npx prisma format       passed
npx prisma validate     passed
npx prisma generate     passed
npx prisma migrate deploy   passed
npx prisma migrate status    up to date
npx tsc --noEmit        passed
npm run lint            passed
npm run build           passed
git diff --check        passed
```

## 13001 新候选验证

修复后的候选构建产物 release：

```text
/root/vod/releases/readiness-v3-preview-3fe177f208bdade1d29cef6dae844c3c9df45bc0
```

manifest 中的 commit 为：

```text
3fe177f208bdade1d29cef6dae844c3c9df45bc0
```

通过临时 `vod-readiness-v3-preview.service` 在
`127.0.0.1:13001` 启动，使用隔离数据库和两个关闭的渠道开关：

```text
T0_START_MS=1788071568684
systemd active elapsed=34ms
MainPID=1259487
127.0.0.1:13001 listen elapsed=447ms
HTTP 200 elapsed=1461ms
READY_AFTER_MS=895
```

HTTP smoke：

```text
/                                                200
/courses                                         200
/courses/little-product-manager-ai-creation-8    200
/login                                           200
/my-courses                                      307
/projects                                        200
/students                                        200
/admin/login                                     200
/api/courses                                     200
/trial/test                                      404
/i/test                                          404
```

临时 unit journal 只有正常启动信息，没有 Prisma、Redis、静态资源、模块、
数据库连接或权限错误。临时 unit 已停止，隔离数据库已删除；
`127.0.0.1:13001` 已释放，原有 `100.74.3.56:13001` Apache 未受影响。

## 新 commit 和 tag

修复 commit：

```text
3fe177f208bdade1d29cef6dae844c3c9df45bc0
```

本轮报告完成后创建不可移动 tag：

```text
channel-trial-stage-a-readiness-v3-20260830
```

旧 tag `channel-trial-stage-a-readiness-20260830` 不移动。

## 生产边界

本轮没有：

- 执行生产 migration；
- 生成或修改生产数据库；
- 安装或修改正式 `vod.service`；
- 重启正式 `vod.service`；
- 切换 `/root/vod/releases/current`；
- 修改 dirty 主工作区；
- 修改渠道开关；
- 创建试听、班级、邀请链接或订单；
- 合并 `main`。

清理后确认：

```text
vod.service=active
MainPID=840819
127.0.0.1:13000=原正式服务
100.74.3.56:13001=原有 Apache
vod-readiness-v3-preview.service=inactive
隔离 PostgreSQL=已删除
```

## 建议

readiness 测试竞态已修复，100 次专项运行和隔离数据库全套测试均通过，
建议在重新确认生产备份窗口后重新批准 Stage A。当前仍不执行 Stage A，
也不进入 Stage B 或 Stage C。
