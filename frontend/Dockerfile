### Etapa 1: build del frontend ###
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# PUBLIC_API_URL vacío = axios usa ruta relativa /api → nginx hace el proxy
ENV PUBLIC_API_URL=/api

RUN npm run build

### Etapa 2: nginx sirve el build estático ###
FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
