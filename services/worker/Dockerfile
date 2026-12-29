FROM node:22-alpine
WORKDIR /app
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
COPY package*.json ./
RUN npm install --omit=dev
COPY src ./src
USER appuser
CMD ["npx", "tsx", "src/worker.ts"]
