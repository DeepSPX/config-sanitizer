**English** | [简体中文](./README_zh.md)

# Config Sanitizer
### Find Hidden Characters That Break Your Config Files

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-2ea44f?logo=githubpages)](https://deepspx.github.io/config-sanitizer/)
[![Docker](https://img.shields.io/badge/Docker-Nginx%20Alpine-2496ED?logo=docker&logoColor=white)](#quick-start-docker)
[![Privacy](https://img.shields.io/badge/Privacy-100%25%20Client--Side-blue)](#security-hardening)
[![License](https://img.shields.io/github/license/DeepSPX/config-sanitizer)](./LICENSE)

Ever copied a Docker Compose or Nginx config
from a website, AI chatbot, or forum, only to
find that it mysteriously refuses to work?

The culprit might be invisible Unicode characters.

Config Sanitizer detects, highlights, and removes
zero-width spaces, NBSP, BOMs, bidirectional
controls, unusual whitespace, and other hidden
characters that can corrupt configuration text.

- 100% client-side processing
- No uploads, no backend, no external API
- Docker self-hosting available
- Supports YAML, JSON, TOML, and CONF text

👉 **[Try the Live Demo Now](https://deepspx.github.io/config-sanitizer/)** *(Runs completely offline in your browser)*

![Config Sanitizer Preview](./docs/demo.gif)

---

## ✨ Key Features

- **Detects 6 Categories of Hidden Traps**: Catches zero-width characters & BOM, non-standard whitespace, Tabs, full-width punctuation & smart quotes, invisible control characters, and mixed line endings (`CRLF`/`LF`).
- **Real-Time Side-by-Side Highlighting**: Displays line numbers and high-contrast visual badges for every offending character; hover over any highlight to inspect its official name, Unicode code point, and exact risk.
- **Granular One-Click Sanitization**: Toggle individual cleanup rules on or off, strip all selected issues in one click, and copy the clean output immediately.
- **Built-In Poison Sample**: Click **Load Sample** to test the detector instantly with a pre-made YAML snippet containing multiple hidden character traps.
- **Adaptive Dark / Light Theme**: Automatically follows system preferences or switches manually.
- **Zero-Trust Privacy**: Pure vanilla HTML/CSS/JS with no backend and no external requests. Safe for pasting sensitive configs containing secrets or tokens.

---

## 🔍 Detected Character Categories

| Category | Examples & Unicode Code Points | Why It Breaks Configs |
| :--- | :--- | :--- |
| **Zero-Width & BOM** | `ZWSP` (`U+200B`), `ZWNJ` (`U+200C`), `ZWJ` (`U+200D`), `BOM` (`U+FEFF`) | Completely invisible; breaks YAML keys, parsers, and shell scripts silently. |
| **Non-Standard Whitespace** | `NBSP` (`U+00A0`), Full-Width Space (`U+3000`) | Looks identical to normal spaces; causes fatal indentation errors in YAML/TOML. |
| **Tab Characters** | Horizontal Tab (`U+0009`) | Explicitly forbidden for indentation in the YAML specification. |
| **Full-Width & Smart Quotes** | `：` `，` `“` `”` `‘` `’` | Frequently introduced by rich-text editors, PDFs, or messaging apps; breaks syntax parsing. |
| **Control Characters** | Non-printable ASCII / Unicode control codes | Corrupts parsers and unexpected string values. |
| **Mixed Line Endings** | Mixed `CRLF` (`\r\n`) and `LF` (`\n`) | Breaks Linux configuration files, Docker entrypoints, and shell scripts. |

---

## 🚀 Quick Start (Docker)

Clone the repository and spin up the hardened container in seconds:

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
or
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

### Local Access

By default, the container binds **only to the host loopback interface (`127.0.0.1:8088`)** and is not exposed directly to the public internet:

- **Local access**: `http://127.0.0.1:8088`
- **Public HTTPS access**: Put it behind a reverse proxy such as Caddy (see below).

---

## 🌐 Reverse Proxy with Caddy (HTTPS)

### Option A: Caddy Running on the Host

Add the following block to your `Caddyfile`:

```caddy
your.domain.com {
    encode gzip
    reverse_proxy 127.0.0.1:8088
}
```

### Option B: Caddy in the Same Docker Network

If Caddy shares the same Docker Compose network, remove the `ports` mapping from this service and proxy directly to the container's internal port:

```caddy
your.domain.com {
    encode gzip
    reverse_proxy config-sanitizer:8080
}
```

---

## 🛡️ Security Hardening

Built with a defense-in-depth mindset for homelabs and production self-hosting:

- **Pinned Base Image**: Locked to `nginx:1.30.9-alpine` (stable, incorporating 2026 CVE patches including use-after-free fixes).
- **Minimal Container Privileges**: Runs as non-root (`USER nginx`), enforces a **read-only root filesystem**, drops **all Linux capabilities**, and sets `no-new-privileges`.
- **No Version Leakage**: `server_tokens off` enabled in Nginx.
- **Strict Security Headers**: Ships with `CSP`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Cross-Origin-Opener-Policy`.
- **Loopback-Only Binding**: Never directly exposes plain HTTP to public interfaces; TLS termination is delegated to Caddy.
- **Zero Backend & XSS-Safe**: Pure static assets with zero outbound network calls; user input is rendered safely via `textContent` to eliminate XSS injection vectors.

> **Maintenance Tip**: Periodically run `docker compose build --pull` to pull upstream security patches. You can also enforce security headers at the Caddy layer for defense in depth.

---

## 💡 Usage Notes

- Click **Load Sample** to populate the editor with a pre-built YAML test case loaded with hidden poison characters.
- All sanitization rules are enabled by default and can be toggled individually before cleaning.

## 📄 License

This project is open source under the [MIT License](./LICENSE).

If Config Sanitizer saved you from a frustrating
debugging session, consider giving this project a ⭐.