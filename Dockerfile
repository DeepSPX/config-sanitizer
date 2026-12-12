# Pin a stable Nginx image version; avoid floating tags
FROM nginx:1.30.9-alpine

# Use a custom Nginx config with non-root execution, an unprivileged port, and security headers
COPY nginx.conf /etc/nginx/nginx.conf
COPY src /usr/share/nginx/html

# Remove the image's default site config to avoid conflicts
RUN rm -f /etc/nginx/conf.d/default.conf \
    && chown -R nginx:nginx /usr/share/nginx/html /etc/nginx

# Run as the unprivileged nginx user
USER nginx

EXPOSE 8080
