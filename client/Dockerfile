FROM node:22-alpine AS build

WORKDIR /workspace
ARG VITE_SENTRY_DSN
ENV VITE_SENTRY_DSN=$VITE_SENTRY_DSN
COPY client/package*.json ./client/
RUN cd client && npm ci

COPY client ./client
COPY shared ./shared
RUN cd client && npm run build

FROM nginx:1.27-alpine
COPY client/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /workspace/client/dist /usr/share/nginx/html

EXPOSE 80
