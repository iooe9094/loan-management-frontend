# ===== 1단계: 빌드 (Node 22) =====
FROM node:22-alpine AS build
WORKDIR /app

# package-lock.json에 적힌 정확한 버전으로 설치 (npm ci)
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ===== 2단계: 제공 (nginx, 관리자가 아닌 사용자로 실행되는 이미지) =====
FROM nginxinc/nginx-unprivileged:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080