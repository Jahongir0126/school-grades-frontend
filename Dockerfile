# Frontend Dockerfile
FROM node:18-alpine AS development

# Установка рабочей директории
WORKDIR /app

# Копирование package.json
COPY package.json ./

# Установка зависимостей
RUN npm install --legacy-peer-deps

# Копирование исходного кода
COPY . .

# Открытие порта
EXPOSE 4000

# Запуск в режиме разработки
CMD ["npm", "start"]

# Build stage
FROM node:18-alpine AS build

WORKDIR /app

# Установка переменных окружения для сборки
ENV CI=true
ENV GENERATE_SOURCEMAP=false

COPY package.json ./

# Установка зависимостей для сборки
RUN npm install --legacy-peer-deps

COPY . .

# Сборка приложения
RUN npm run build

# Production nginx stage
FROM nginx:alpine AS production

# Копирование собранного приложения
COPY --from=build /app/build /usr/share/nginx/html

# Копирование конфигурации nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
