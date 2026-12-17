FROM node:22-alpine
WORKDIR /app
COPY . .
ARG VITE_API_URL
RUN npm install && npm run build
RUN cd server && npm install
CMD ["node", "server/index.js"]