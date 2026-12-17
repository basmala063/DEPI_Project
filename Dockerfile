FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}
RUN npm run build
RUN cd server && npm install
ENV NODE_ENV=production
EXPOSE 5000
CMD ["node", "server/index.js"]
