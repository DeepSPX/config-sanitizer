# 配置文本异常字符检查器

一个纯前端、完全离线的配置文本异常字符检查与清理工具，用于发现并清除 YAML / TOML / JSON 等配置文件中肉眼难以察觉的「毒字符」。

## 特性

- 检测 6 类异常字符：零宽字符与 BOM、非常规空白符、制表符 Tab、全角标点与弯引号、不可见控制字符、混合换行符。
- 右侧实时高亮视图 + 行号，鼠标悬停显示字符名称、Unicode 码点与危害说明。
- 可勾选清洗规则，一键清除修复、一键复制干净文本。
- 深色 / 浅色主题，自动跟随系统或手动切换。
- 所有检测与清洗均在浏览器本地完成，不上传任何数据。

## 本地运行（Docker）

```bash
docker compose up -d --build
```

## 访问

本服务默认仅监听宿主机回环地址 `127.0.0.1:8088`，不直接暴露公网。

- 本地直接访问：http://127.0.0.1:8088
- 公网访问：经由 Caddy 反代以 HTTPS 对外（见下）。

## 与 Caddy 反代配合（HTTPS 对外）

### 方案 A：Caddy 运行在宿主机

Caddyfile 示例：

```
your.domain.com {
    encode gzip
    reverse_proxy 127.0.0.1:8088
}
```

### 方案 B：Caddy 与本服务同处 Docker 网络

若将 Caddy 也放入同一 compose 网络，可去掉本服务的 `ports` 暴露，让 Caddy 反代到容器内部地址：

```
your.domain.com {
    encode gzip
    reverse_proxy config-sanitizer:8080
}
```

## 安全加固说明

- **固定 nginx 版本 `1.30.9-alpine`**（stable，修复 2026 年多个 CVE，含 use-after-free 等）。
- **非 root 运行**（`USER nginx`）+ **只读根文件系统** + **丢弃全部 capabilities** + `no-new-privileges`。
- **关闭版本泄露**：`server_tokens off`。
- **安全响应头**：CSP、X-Content-Type-Options、X-Frame-Options、Referrer-Policy、Permissions-Policy、Cross-Origin-Opener-Policy。
- 仅暴露回环地址，公网流量统一由 Caddy 终结 TLS。
- 应用层无后端、无外联请求，用户输入仅经 `textContent` 渲染，无 XSS 注入点。

> 建议：定期执行 `docker compose build --pull` 拉取已打补丁的基础镜像；安全响应头也可在 Caddy 层再设置一份（纵深防御）。

## 说明

- 点击「载入测试样本」可一键载入内置的含毒字符 YAML 样本。
- 清洗规则默认全部勾选，可按需取消。
