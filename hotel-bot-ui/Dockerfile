# 1. Base image
FROM node:20-alpine AS build

# 2. Set working directory
WORKDIR /app

# 3. Copy project files
COPY package*.json ./
RUN npm install

COPY . .

# 4. Build the app
RUN npm run build

# 5. Serve with nginx
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]