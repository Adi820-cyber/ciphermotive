FROM node:20-alpine AS builder

WORKDIR /app
COPY package.json .
COPY tsconfig.json .
RUN npm install
COPY src ./src
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY package.json .
RUN npm install --omit=dev
COPY --from=builder /app/dist ./dist

ENV NODE_ENV=production
ENV PORT=8002

CMD ["npm", "start"]
