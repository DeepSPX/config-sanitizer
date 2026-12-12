[English](./README.md) | **简体中文**

# 配置文本异常字符检查器（Config Sanitizer）
### 找出那些导致配置文件出错的隐形字符

你是否曾经从网站、AI 聊天工具或论坛复制了一段 Docker Compose 或 Nginx 配置，结果发现配置看起来完全正确，却莫名其妙无法正常运行？

问题的罪魁祸首，可能就是那些肉眼无法察觉的 Unicode 隐形字符。

Config Sanitizer 可以检测、高亮显示并清除零宽字符、不间断空格（NBSP）、字节顺序标记（BOM）、双向文本控制字符、非常规空白符以及其他可能破坏配置文本的隐藏字符。

- **100% 浏览器本地处理**：所有检测与清洗均在本地完成。
- **零数据上传**：无需后端，不调用任何外部 API。
- **支持 Docker 自托管**：可自行部署，完全掌控数据。
- **支持多种配置格式**：包括 YAML、JSON、TOML 和 CONF。

---



[![在线体验](https://img.shields.io/badge/在线体验-GitHub%20Pages-2ea44f?logo=githubpages)](https://deepspx.github.io/config-sanitizer/)
[![Docker](https://img.shields.io/badge/Docker-Nginx%20Alpine-2496ED?logo=docker&logoColor=white)](#本地运行docker)
[![隐私安全](https://img.shields.io/badge/隐私安全-100%25%20纯前端离线-blue)](#安全加固说明)
[![License](https://img.shields.io/github/license/DeepSPX/config-sanitizer)](./LICENSE)



👉 **[点击直接在线体验（GitHub Pages）](https://deepspx.github.io/config-sanitizer/)** *（所有检测与清洗均在浏览器本地内存完成，不上传任何数据）*

![界面预览](./docs/demo_zh.gif)

---

## ✨ 核心特性

- **精准检测 6 类隐形毒字符**：零宽字符与 BOM、非常规空白符、制表符 Tab、全角标点与弯引号、不可见控制字符、混合换行符。
- **实时高亮视图与行号**：右侧同步高亮标出每处异常位置，鼠标悬停显示字符名称、Unicode 码点与危害说明。
- **可定制一键清洗**：支持按需勾选或取消各类清洗规则，一键修复并一键复制干净文本。
- **内置含毒测试样本**：点击「载入测试样本」即可一键验证各类隐形字符的检测与高亮效果。
- **深色 / 浅色主题**：自动跟随系统外观，也支持手动切换。
- **零后端隐私保障**：纯原生 HTML / CSS / JS，无外联请求，粘贴含密钥、Token 的生产配置也无泄露风险。

---

## 🔍 支持检测的异常字符清单

| 异常类型 | 典型字符与 Unicode 码点 | 常见危害 |
| :--- | :--- | :--- |
| **零宽字符与 BOM** | `ZWSP` (`U+200B`)、`ZWNJ` (`U+200C`)、`ZWJ` (`U+200D`)、`BOM` (`U+FEFF`) | 肉眼完全不可见，导致配置键名失效或解析器静默报错。 |
| **非常规空白符** | 不间断空格 `NBSP` (`U+00A0`)、全角空格 (`U+3000`) | 外观与普通空格一致，在 YAML / TOML 中直接破坏缩进语法。 |
| **制表符 Tab** | 水平制表符 (`U+0009`) | YAML 规范明确禁止使用 Tab 作为缩进。 |
| **全角标点与弯引号** | `：`、`、`、`“`、`”`、`‘`、`’` | 从网页、PDF 或聊天软件复制配置时极易混入，导致语法失败。 |
| **不可见控制字符** | 非常规不可打印控制符 | 破坏程序解析逻辑或污染配置值。 |
| **混合换行符** | `CRLF` (`\r\n`) 与 `LF` (`\n`) 混用 | 导致 Linux 配置文件、容器启动脚本执行异常。 |

---

## 🚀 本地运行（Docker）

```bash
docker run -d \
  --name config-sanitizer \
  --restart unless-stopped \
  -p 127.0.0.1:8088:8080 \
  --read-only \
  --cap-drop=ALL \
  --security-opt no-new-privileges:true \
  --tmpfs /var/cache/nginx:rw,noexec,nosuid,size=16m \
  --tmpfs /tmp:rw,noexec,nosuid,size=8m \
  ghcr.io/deepspx/config-sanitizer:latest
```
或者用Compose文件
```YAML
services:
  config-sanitizer:
    image: ghcr.io/deepspx/config-sanitizer:latest
    container_name: config-sanitizer
    restart: unless-stopped
    ports:
      - "127.0.0.1:8088:8080"
    read_only: true
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true
    tmpfs:
      - /var/cache/nginx:rw,noexec,nosuid,size=16m
      - /tmp:rw,noexec,nosuid,size=8m
```

### 访问方式

本服务默认仅监听宿主机回环地址 `127.0.0.1:8088`，不直接暴露公网：

- **本地直接访问**：`http://127.0.0.1:8088`
- **公网 HTTPS 访问**：经由 Caddy 反代以 HTTPS 对外（见下）。

---

## 🌐 与 Caddy 反代配合（HTTPS 对外）

### 方案 A：Caddy 运行在宿主机

`Caddyfile` 示例：

```caddy
your.domain.com {
    encode gzip
    reverse_proxy 127.0.0.1:8088
}
```

### 方案 B：Caddy 与本服务同处 Docker 网络

若将 Caddy 也放入同一 Compose 网络，可去掉本服务的 `ports` 暴露，让 Caddy 直接反代到容器内部地址：

```caddy
your.domain.com {
    encode gzip
    reverse_proxy config-sanitizer:8080
}
```

---

## 🛡️ 安全加固说明

- **固定基础镜像版本**：锁定 `nginx:1.30.9-alpine`（stable，修复 2026 年多个 CVE，含 use-after-free 等）。
- **最小权限容器运行**：非 root 运行（`USER nginx`）+ **只读根文件系统** + **丢弃全部 Linux capabilities** + `no-new-privileges`。
- **关闭版本泄露**：开启 `server_tokens off`。
- **完备安全响应头**：内置 `CSP`、`X-Content-Type-Options`、`X-Frame-Options`、`Referrer-Policy`、`Permissions-Policy`、`Cross-Origin-Opener-Policy`。
- **仅暴露回环地址**：公网流量统一由 Caddy 终结 TLS。
- **无后端无外联**：应用层无后端、无外部脚本请求，用户输入仅经 `textContent` 渲染，无 XSS 注入点。

> **运维建议**：定期执行 `docker compose build --pull` 拉取已打补丁的基础镜像；安全响应头也可在 Caddy 层再设置一份以实现纵深防御。

---

## 💡 使用说明

- 点击「载入测试样本」可一键载入内置的含毒字符 YAML 样本。
- 清洗规则默认全部勾选，可在清理前按需取消勾选。

## 📄 开源协议

本项目基于 [MIT License](./LICENSE) 开源。

如果 Config Sanitizer 能帮你解决一些令人头疼的配置问题，欢迎给项目点一颗 ⭐ Star，支持这个开源项目继续发展！