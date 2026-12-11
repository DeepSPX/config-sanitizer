# 固定到已修复 CVE 的稳定版（勿用浮动标签）
FROM nginx:1.30.9-alpine

# 使用自定义主配置：非 root 运行、监听非特权端口 8080、安全响应头
COPY nginx.conf /etc/nginx/nginx.conf
COPY src /usr/share/nginx/html

# 移除镜像自带的默认站点，避免与主配置冲突
RUN rm -f /etc/nginx/conf.d/default.conf \
    && chown -R nginx:nginx /usr/share/nginx/html /etc/nginx

# 以非 root 用户运行
USER nginx

EXPOSE 8080
