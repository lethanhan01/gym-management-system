# Stage 1: Build the SPA
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency manifests
COPY package*.json ./

# Install clean dependencies
RUN npm ci

# Copy client source code
COPY . .

# Build production bundle
RUN npm run build

# Stage 2: Serve with hardened Nginx
FROM nginx:1.27-alpine AS runner

# Remove default nginx configuration
RUN rm /etc/nginx/conf.d/default.conf

# Copy hardened nginx configuration
COPY nginx.conf /etc/nginx/conf.d/gym-client.conf

# Copy static assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
