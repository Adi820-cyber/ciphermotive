FROM node:20-alpine AS builder

WORKDIR /app
COPY package.json .
COPY tsconfig*.json .
COPY vite.config.ts .
COPY postcss.config.js .
COPY tailwind.config.ts .
RUN npm install
COPY src ./src
COPY index.html .
RUN npm run build

# Use a lightweight NGINX to serve the static frontend
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
