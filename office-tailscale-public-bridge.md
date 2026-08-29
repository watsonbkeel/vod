# 办公室内网服务通过香港公网服务器暴露到二级域名的操作说明

## 目标

这份文档记录一套已经验证可用的发布路径：

- 办公室内网服务器上的应用不直接暴露公网
- 办公室内网服务器与香港公网服务器通过 Tailscale 互通
- 香港公网服务器作为唯一公网入口
- Cloudflare 继续作为域名代理与防护层
- 为不同内网应用分配新的二级域名，例如 `token-test.bkeel.com`

文档的目标是让另一个 AI 或运维人员看完后，可以独立把办公室内网的其他服务按同样方式挂到新的二级域名上。

## 当前已验证的真实环境

### 1. 办公室内网服务器

当前示例服务器：

- 主机名：`2-4620`
- Tailscale IP：`100.75.117.8`
- 所在网络：办公室内网
- 公网访问：无直接公网入口

当前本机上与本方案有关的服务：

- Apache 监听公网样式入口：`*:80`
- token 测试站代码目录：`/root/token`
- token 测试站 Docker 入口：`127.0.0.1:3001`
- 新增的 Tailscale 专用发布入口：`100.75.117.8:8080`

关键点：

- `127.0.0.1:3001` 只对本机可见，香港服务器无法直接访问
- 所以必须在本机额外开一个“只监听 Tailscale IP”的反向代理入口

### 2. 香港公网服务器

当前示例服务器：

- 节点名：`2-token`
- Tailscale IP：`100.117.92.13`
- 公网 IP：`43.161.244.217`
- 角色：唯一公网中转入口

当前与本方案有关的服务：

- 宿主机 Nginx 监听：`80/443`
- 正式 token 站点域名：`token.bkeel.com`
- 正式 token 站宿主入口：`127.0.0.1:3001`
- 正式 token 站 Docker 目录：`/opt/token`

关键点：

- `token.bkeel.com` 是现网正式服务，优先级最高，不能被影响
- 香港服务器上新增测试或其他内网服务时，必须使用新的二级域名
- 不建议把新的内网服务硬塞到 `token.bkeel.com/某个路径`

### 3. Cloudflare

当前域名由 Cloudflare 代理与保护：

- 正式域名：`token.bkeel.com`
- 新增测试域名：`token-test.bkeel.com`

当前策略特点：

- 源站实际希望只接收来自 Cloudflare 的公网流量
- 因此不适合使用 Let’s Encrypt 的 `http-01` 直接回源验证
- 更适合使用 Cloudflare Origin Certificate

## 已落地的发布链路

以 `token-test.bkeel.com` 为例，当前链路如下：

```text
浏览器
  -> Cloudflare
  -> 香港公网服务器 Nginx :443
  -> Tailscale 回源到 100.75.117.8:8080
  -> 办公室内网服务器 Apache :8080
  -> 本机应用入口 127.0.0.1:3001
  -> Docker 内应用
```

这个结构的优点：

- 办公室应用无需直接暴露公网
- 公网入口只有香港服务器
- 访问控制边界清晰
- Cloudflare 配置不需要碰正式域名逻辑

## 为什么使用“新二级域名”而不是“同域名路径转发”

不要优先使用下面这种方式：

- `https://token.bkeel.com/token`

原因：

- 很多 Web 应用默认运行在根路径 `/`
- 前端经常写死 `/assets/...`、`/login`、`/console`
- 一旦改成路径前缀部署，前端静态资源、跳转、Cookie、回调路径都可能出问题
- 还会增加误伤现网 `token.bkeel.com` 的风险

推荐方式：

- 一个内网应用对应一个新二级域名
- 例如：
  - `token-test.bkeel.com`
  - `app2.bkeel.com`
  - `staging-api.bkeel.com`

## 这次实际使用的配置

### 1. 办公室内网服务器 Apache 配置

新增监听：

文件：`/etc/apache2/conf-available/token-test-listen.conf`

```apache
Listen 100.75.117.8:8080
```

新增站点：

文件：`/etc/apache2/sites-available/token-test.conf`

```apache
<VirtualHost 100.75.117.8:8080>
    ServerName token-test.bkeel.com

    ErrorLog ${APACHE_LOG_DIR}/token-test-error.log
    CustomLog ${APACHE_LOG_DIR}/token-test-access.log combined

    ProxyPreserveHost On
    ProxyRequests Off
    AllowEncodedSlashes NoDecode

    <Location />
        Require ip 100.117.92.13
    </Location>

    ProxyPass / http://127.0.0.1:3001/ connectiontimeout=10 timeout=600 keepalive=On
    ProxyPassReverse / http://127.0.0.1:3001/
</VirtualHost>
```

启用项：

```bash
a2enmod proxy proxy_http headers
a2enconf token-test-listen
a2ensite token-test.conf
systemctl reload apache2
```

作用：

- 只监听本机 Tailscale IP
- 只允许香港服务器的 Tailscale IP 访问
- 把请求转发到本地应用入口 `127.0.0.1:3001`

### 2. 香港公网服务器 Nginx HTTP 配置

文件：`/etc/nginx/sites-available/token-test-http`

```nginx
server {
    listen 80;
    server_name token-test.bkeel.com;

    location ^~ /.well-known/acme-challenge/ {
        root /var/www/html;
        default_type text/plain;
    }

    location / {
        return 301 https://token-test.bkeel.com$request_uri;
    }
}
```

### 3. 香港公网服务器 Nginx HTTPS 配置

文件：`/etc/nginx/sites-available/token-test-https`

```nginx
server {
    listen 443 ssl;
    http2 on;
    server_name token-test.bkeel.com;

    ssl_certificate /etc/ssl/certs/token-test.bkeel.com-origin.pem;
    ssl_certificate_key /etc/ssl/private/token-test.bkeel.com-origin.key;
    ssl_session_timeout 20m;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;

    client_max_body_size 200m;

    location / {
        proxy_pass http://100.75.117.8:8080;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_set_header Connection "";
        proxy_request_buffering off;
        proxy_buffering off;
        proxy_cache off;
        proxy_connect_timeout 600s;
        proxy_read_timeout 600s;
        proxy_send_timeout 600s;
        send_timeout 600s;
    }
}
```

启用项：

```bash
ln -sfn /etc/nginx/sites-available/token-test-http /etc/nginx/sites-enabled/token-test-http
ln -sfn /etc/nginx/sites-available/token-test-https /etc/nginx/sites-enabled/token-test-https
nginx -t
systemctl reload nginx
```

## Cloudflare 证书策略

### 为什么不用 Let’s Encrypt `http-01`

本环境里，源站本身只希望接受 Cloudflare 的访问。

而 Let’s Encrypt 的 `http-01` 验证是 CA 自己从公网访问源站：

- 不会走 Cloudflare 代理链路
- 不会带 Cloudflare 来源 IP

所以非常容易出现：

- DNS 正常
- 香港机本地访问正常
- 但 ACME 回源验证超时

### 推荐做法：Cloudflare Origin Certificate

当前已经验证可用。

当前证书不是只给 `token-test.bkeel.com`，而是覆盖了：

- `*.bkeel.com`
- `bkeel.com`
- 其他列入 SAN 的相关域名

这意味着：

- 以后新增 `xxx.bkeel.com` 时，可以继续复用同一张 Cloudflare Origin Certificate
- 只要该二级域名走 Cloudflare 橙云，香港源站证书就无需重新签发

建议保存位置：

- 证书：`/etc/ssl/certs/token-test.bkeel.com-origin.pem`
- 私钥：`/etc/ssl/private/token-test.bkeel.com-origin.key`

如果后续确认证书确实通用于所有 `*.bkeel.com`，可以考虑重命名成更通用的文件名，例如：

- `/etc/ssl/certs/bkeel-wildcard-origin.pem`
- `/etc/ssl/private/bkeel-wildcard-origin.key`

但在确认所有现有引用都同步更新之前，不要贸然改名。

### Cloudflare 侧要求

每个新二级域名都要满足：

- DNS 记录已经添加
- 代理状态为橙云
- Cloudflare 的 SSL 模式为 `Full (strict)`

## 以后新增其他二级域名的标准流程

下面是可复用流程。

### 场景前提

假设要把办公室内网服务器上的另一个服务发布为：

- 域名：`newapp.bkeel.com`
- 内网服务器 Tailscale IP：`100.x.x.x`
- 本机应用入口：`127.0.0.1:PORT_A`
- Tailscale 专用暴露端口：`PORT_B`

推荐做法：

- `PORT_A` 保持只监听本机回环
- `PORT_B` 只监听 Tailscale IP

### 第一步：确认 Tailscale 拓扑

在办公室内网服务器上查看：

```bash
tailscale ip -4
tailscale status
```

目标：

- 找到该服务器自己的 Tailscale IP
- 确认香港公网服务器的 Tailscale IP

### 第二步：在办公室内网服务器上增加 Tailscale 专用入口

如果本机已有 Apache，可直接复用 Apache。

模板：

```apache
Listen 100.x.x.x:PORT_B

<VirtualHost 100.x.x.x:PORT_B>
    ServerName newapp.bkeel.com

    ErrorLog ${APACHE_LOG_DIR}/newapp-error.log
    CustomLog ${APACHE_LOG_DIR}/newapp-access.log combined

    ProxyPreserveHost On
    ProxyRequests Off

    <Location />
        Require ip 100.117.92.13
    </Location>

    ProxyPass / http://127.0.0.1:PORT_A/ connectiontimeout=10 timeout=600 keepalive=On
    ProxyPassReverse / http://127.0.0.1:PORT_A/
</VirtualHost>
```

要点：

- `Require ip` 只允许香港服务器的 Tailscale IP
- 不要监听 `0.0.0.0:PORT_B`
- 只监听 `本机 Tailscale IP:PORT_B`

### 第三步：在香港公网服务器上新增 Nginx vhost

HTTP：

```nginx
server {
    listen 80;
    server_name newapp.bkeel.com;

    location / {
        return 301 https://newapp.bkeel.com$request_uri;
    }
}
```

HTTPS：

```nginx
server {
    listen 443 ssl;
    http2 on;
    server_name newapp.bkeel.com;

    ssl_certificate /etc/ssl/certs/token-test.bkeel.com-origin.pem;
    ssl_certificate_key /etc/ssl/private/token-test.bkeel.com-origin.key;

    client_max_body_size 200m;

    location / {
        proxy_pass http://100.x.x.x:PORT_B;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_set_header Connection "";
        proxy_request_buffering off;
        proxy_buffering off;
        proxy_cache off;
        proxy_connect_timeout 600s;
        proxy_read_timeout 600s;
        proxy_send_timeout 600s;
        send_timeout 600s;
    }
}
```

### 第四步：Cloudflare 新增 DNS

例如新增：

- 类型：`A`
- 名称：`newapp`
- 内容：香港公网服务器 IP，例如 `43.161.244.217`

如果已经确定使用 Cloudflare Origin Certificate：

- 直接切橙云即可
- SSL 模式保持 `Full (strict)`

### 第五步：验证链路

先在香港机验证回源：

```bash
curl -I http://100.x.x.x:PORT_B/
```

应该返回：

- `200`
- 或目标服务自己的合理响应

再验证源站 HTTPS：

```bash
curl -kI --resolve newapp.bkeel.com:443:127.0.0.1 https://newapp.bkeel.com
```

最后验证公网：

```bash
curl -I https://newapp.bkeel.com
```

成功时，通常会看到：

- `HTTP/2 200`
- `server: cloudflare`

## 适合这种方案的服务类型

比较适合：

- 标准 Web 控制台
- OpenAI 兼容 API
- SSE 长连接接口
- 普通 REST API

如果服务本身支持根路径部署，用独立子域最省事。

## 不适合直接照搬的情况

以下情况需要额外设计：

- 必须通过路径前缀暴露，例如 `/token`
- 应用强依赖特殊 `Host`
- 需要 WebSocket 特殊头
- 应用必须绑定特定公网域名回调
- 需要额外鉴权，不希望测试环境完全公开

如果是测试环境，建议额外加一层：

- Cloudflare Access
- 或 Basic Auth

## 这次落地中遇到的真实问题

### 1. 本机服务只监听 `127.0.0.1`

表现：

- 香港服务器访问 `100.75.117.8:3001` 失败

原因：

- Docker 端口只绑定到了本地回环

解决：

- 新增 `100.75.117.8:8080` 的 Apache 中间入口

### 2. Let’s Encrypt `http-01` 失败

表现：

- 域名已解析
- 源站本地验证没问题
- 但 CA 访问 `/.well-known/acme-challenge/...` 超时

原因：

- 源站策略并不欢迎 CA 直连
- 环境本质上是以 Cloudflare 为唯一外部信任入口

解决：

- 改用 Cloudflare Origin Certificate

### 3. 不要在正式站点上做路径级拼接

虽然技术上能做，但风险高：

- 容易破坏正式站点
- 容易踩前端根路径问题

因此最终选择独立子域。

## 回滚方式

如果某个二级域名需要下线：

### 办公室内网服务器

```bash
a2dissite token-test.conf
a2disconf token-test-listen
systemctl reload apache2
```

如需完全删除，再移除：

- `/etc/apache2/sites-available/token-test.conf`
- `/etc/apache2/conf-available/token-test-listen.conf`

### 香港公网服务器

```bash
rm -f /etc/nginx/sites-enabled/token-test-http
rm -f /etc/nginx/sites-enabled/token-test-https
nginx -t
systemctl reload nginx
```

如需完全删除，再移除：

- `/etc/nginx/sites-available/token-test-http`
- `/etc/nginx/sites-available/token-test-https`

### Cloudflare

- 删除对应 DNS 记录
- 或改为灰云并停止使用

## 最佳实践

- 一个服务一个二级域名，不要先做路径拼接
- 办公室内网服务只暴露到 Tailscale IP，不暴露到全网
- 办公室内网入口只允许香港服务器的 Tailscale IP
- Cloudflare 侧统一走橙云
- 源站统一使用 Cloudflare Origin Certificate
- 香港服务器只做反向代理和 TLS 终止，不承载更多业务耦合
- 上线前先验证香港机到办公室内网机的 Tailscale 回源

## 本次结果

本次已经成功发布：

- `https://token-test.bkeel.com`

验证结果：

- 经过 Cloudflare 访问返回 `HTTP/2 200`
- 香港服务器通过 Tailscale 成功回源到办公室内网测试站
- 正式环境 `token.bkeel.com` 未受影响

