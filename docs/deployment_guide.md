# CampusAIConsult 部署指南

> 本文档提供CampusAIConsult系统的完整部署指南，包括开发环境、测试环境和生产环境

---

## 目录
1. [环境要求](#1-环境要求)
2. [开发环境部署](#2-开发环境部署)
3. [生产环境部署](#3-生产环境部署)
4. [Docker部署](#4-docker部署)
5. [常见问题](#5-常见问题)
6. [运维管理](#6-运维管理)

---

## 1. 环境要求

### 1.1 硬件要求

| 环境 | CPU | 内存 | 磁盘 |
|------|-----|------|------|
| 开发环境 | 2核+ | 8GB+ | 50GB+ |
| 生产环境 | 4核+ | 16GB+ | 200GB+ |

### 1.2 软件依赖

#### 必装软件

| 软件 | 版本 | 说明 |
|------|------|------|
| **JDK** | 17+ (推荐21) | Java运行环境 |
| **Node.js** | 20+ | 前端开发环境 |
| **pnpm** | 9.15+ | Node包管理器 |
| **MySQL** | 8.0+ | 关系型数据库 |
| **Redis** | 6.0+ | 缓存数据库 |
| **Maven** | 3.8+ | Java项目构建工具 |

#### 可选软件

| 软件 | 版本 | 说明 |
|------|------|------|
| **Ollama** | latest | 本地LLM运行环境（可选） |
| **Docker** | 20.10+ | 容器化部署 |
| **Docker Compose** | 2.0+ | 容器编排 |
| **Nginx** | 1.20+ | 反向代理、负载均衡 |

### 1.3 第三方服务

- **阿里云百炼平台**：API Key（qwen系列模型）
- **阿里云OSS**：对象存储（文件上传，可选）

---

## 2. 开发环境部署

### 2.1 前置准备

#### 2.1.1 安装JDK 21

**Windows**：
```bash
1. 下载 Oracle JDK 21 或 OpenJDK 21
2. 安装到 C:\Program Files\Java\jdk-21
3. 配置环境变量：
   JAVA_HOME=C:\Program Files\Java\jdk-21
   Path添加：%JAVA_HOME%\bin
4. 验证：java -version
```

**Linux/Mac**：
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install openjdk-21-jdk

# Mac (Homebrew)
brew install openjdk@21

# 验证
java -version
```

#### 2.1.2 安装Node.js和pnpm

```bash
# 下载安装Node.js 20+
# https://nodejs.org/

# 安装pnpm
npm install -g pnpm

# 验证
node -v
pnpm -v
```

#### 2.1.3 安装MySQL

**Windows**：
```bash
1. 下载MySQL 8.0安装包
2. 安装，设置root密码：root
3. 创建数据库：
   CREATE DATABASE my_ai_chat CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

**Linux**：
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install mysql-server

# 设置root密码
sudo mysql_secure_installation

# 创建数据库
mysql -u root -p
CREATE DATABASE my_ai_chat CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

#### 2.1.4 安装Redis

**Windows**：
```bash
# 下载Redis for Windows
# https://github.com/microsoftarchive/redis/releases

# 或使用WSL安装Linux版本
```

**Linux**：
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install redis-server

# 启动Redis
sudo systemctl start redis
sudo systemctl enable redis

# 验证
redis-cli ping
# 输出：PONG
```

#### 2.1.5 安装Ollama（可选）

```bash
# Linux
curl -fsSL https://ollama.com/install.sh | sh

# Mac
brew install ollama

# Windows
# 下载安装包：https://ollama.com/download

# 启动Ollama服务
ollama serve

# 拉取模型
ollama pull deepseek:7b
ollama pull deepseek-r1:latest
```

---

### 2.2 后端部署

#### 2.2.1 克隆代码

```bash
cd F:\14.homework\guangwai\English\projects
git clone <repository-url> CampusAIConsult
cd CampusAIConsult
```

#### 2.2.2 配置数据库

```bash
# 导入数据库脚本
cd sql
mysql -u root -p my_ai_chat < ai-chat-web.sql
```

#### 2.2.3 修改配置文件

编辑 `ai-chat-backend/src/main/resources/application-dev.yaml`：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/my_ai_chat?useUnicode=true&characterEncoding=utf-8&serverTimezone=Asia/Shanghai
    username: root
    password: root  # 修改为实际密码

  data:
    redis:
      host: localhost
      port: 6379
      password:  # 如果Redis设置了密码，填写密码
      database: 1

  ai:
    ollama:
      base-url: http://localhost:11434
      chat:
        model: deepseek-r1:latest

    openai:
      api-key: sk-your-api-key-here  # 修改为实际的阿里云API Key
      base-url: https://dashscope.aliyuncs.com/compatible-mode/v1
      chat:
        options:
          model: qwen-turbo-latest

campus:
  jwt:
    secret-key: campus-your-secret-key  # 建议修改为更复杂的密钥
    ttl-millis: 86400000
    token-name: Authorization
```

#### 2.2.4 启动后端

**方式一：命令行启动**
```bash
cd ai-chat-backend
mvn clean install
mvn spring-boot:run
```

**方式二：IDEA启动**
```bash
1. 打开 IntelliJ IDEA
2. 导入项目：File → Open → 选择 ai-chat-backend
3. 等待Maven依赖下载完成
4. 找到 AiChatBackendApplication.java
5. 右键 → Run 'AiChatBackendApplication'
```

**验证**：
```bash
# 访问健康检查接口
curl http://localhost:8080/actuator/health
# 或浏览器访问：http://localhost:8080
```

---

### 2.3 前端部署

#### 2.3.1 安装依赖

```bash
cd ai-chat-web
pnpm install
```

#### 2.3.2 修改配置（可选）

编辑 `ai-chat-web/src/setting.js`：

```javascript
export default {
  title: '网站用户体验AI助手',
  maxUploadFileCount: 5,
  aiChatName: '网站问题分析助手',
  userChatName: '网站小白',
  welcomeChatName: 'Hi~ 我是你的AI助手...'
};
```

#### 2.3.3 启动前端

```bash
pnpm dev
```

**输出**：
```
VITE v6.2.4  ready in 500 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h + enter to show help
```

#### 2.3.4 访问应用

打开浏览器访问：`http://localhost:5173`

---

### 2.4 验证部署

#### 2.4.1 注册账号
1. 访问 `http://localhost:5173`
2. 点击"注册"
3. 输入用户名、邮箱、密码
4. 点击"注册"

#### 2.4.2 登录系统
1. 使用注册的账号登录
2. 自动跳转到聊天页面

#### 2.4.3 测试聊天
1. 输入消息：你好
2. 点击发送
3. 观察AI回复

---

## 3. 生产环境部署

### 3.1 服务器准备

#### 3.1.1 服务器配置

| 配置项 | 推荐值 |
|--------|--------|
| 操作系统 | Ubuntu 22.04 LTS / CentOS 8+ |
| CPU | 4核+ |
| 内存 | 16GB+ |
| 磁盘 | 200GB SSD |
| 带宽 | 10Mbps+ |

#### 3.1.2 安装基础软件

```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装JDK 21
sudo apt install openjdk-21-jdk -y

# 安装MySQL
sudo apt install mysql-server -y

# 安装Redis
sudo apt install redis-server -y

# 安装Nginx
sudo apt install nginx -y

# 安装Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install nodejs -y

# 安装pnpm
npm install -g pnpm
```

---

### 3.2 后端部署

#### 3.2.1 构建JAR包

```bash
cd ai-chat-backend

# 修改配置为生产环境
# 编辑 src/main/resources/application-prod.yaml

# 构建
mvn clean package -DskipTests

# JAR包位置：target/ai-chat-backend-0.0.1-SNAPSHOT.jar
```

#### 3.2.2 创建部署目录

```bash
sudo mkdir -p /opt/campus-ai
sudo mkdir -p /opt/campus-ai/logs
sudo cp target/ai-chat-backend-0.0.1-SNAPSHOT.jar /opt/campus-ai/app.jar
```

#### 3.2.3 创建systemd服务

创建 `/etc/systemd/system/campus-ai-backend.service`：

```ini
[Unit]
Description=CampusAI Backend Service
After=network.target mysql.service redis.service

[Service]
Type=simple
User=root
WorkingDirectory=/opt/campus-ai
ExecStart=/usr/bin/java -jar -Xms2g -Xmx4g -Dspring.profiles.active=prod /opt/campus-ai/app.jar
SuccessExitStatus=143
Restart=on-failure
RestartSec=10
StandardOutput=append:/opt/campus-ai/logs/app.log
StandardError=append:/opt/campus-ai/logs/error.log

[Install]
WantedBy=multi-user.target
```

#### 3.2.4 启动后端服务

```bash
# 重载systemd配置
sudo systemctl daemon-reload

# 启动服务
sudo systemctl start campus-ai-backend

# 设置开机自启
sudo systemctl enable campus-ai-backend

# 查看状态
sudo systemctl status campus-ai-backend

# 查看日志
sudo journalctl -u campus-ai-backend -f
```

---

### 3.3 前端部署

#### 3.3.1 构建生产包

```bash
cd ai-chat-web

# 修改API地址（如果后端域名不同）
# 编辑 src/utils/request.js，修改baseURL

# 构建
pnpm build

# 构建产物位置：dist/
```

#### 3.3.2 配置Nginx

创建 `/etc/nginx/sites-available/campus-ai`：

```nginx
server {
    listen 80;
    server_name your-domain.com;  # 修改为实际域名

    # 前端静态资源
    location / {
        root /var/www/campus-ai;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # 后端API代理
    location /api/ {
        proxy_pass http://localhost:8080/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # 流式响应支持
        proxy_buffering off;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    # 用户接口代理
    location /user/ {
        proxy_pass http://localhost:8080/user/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # 验证码接口代理
    location /captcha {
        proxy_pass http://localhost:8080/captcha;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Gzip压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

#### 3.3.3 部署前端文件

```bash
# 创建前端目录
sudo mkdir -p /var/www/campus-ai

# 复制构建产物
sudo cp -r dist/* /var/www/campus-ai/

# 设置权限
sudo chown -R www-data:www-data /var/www/campus-ai

# 启用站点
sudo ln -s /etc/nginx/sites-available/campus-ai /etc/nginx/sites-enabled/

# 测试Nginx配置
sudo nginx -t

# 重启Nginx
sudo systemctl restart nginx
```

---

### 3.4 HTTPS配置（Let's Encrypt）

```bash
# 安装Certbot
sudo apt install certbot python3-certbot-nginx -y

# 申请SSL证书
sudo certbot --nginx -d your-domain.com

# 自动续期
sudo certbot renew --dry-run

# 查看证书
sudo certbot certificates
```

Nginx会自动修改配置，添加SSL支持：

```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # ... 其他配置
}

server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

---

### 3.5 数据库配置

#### 3.5.1 创建数据库

```bash
mysql -u root -p

CREATE DATABASE my_ai_chat CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# 创建专用用户
CREATE USER 'campus_user'@'localhost' IDENTIFIED BY 'strong_password';
GRANT ALL PRIVILEGES ON my_ai_chat.* TO 'campus_user'@'localhost';
FLUSH PRIVILEGES;

# 导入数据
USE my_ai_chat;
SOURCE /path/to/ai-chat-web.sql;
```

#### 3.5.2 优化MySQL配置

编辑 `/etc/mysql/mysql.conf.d/mysqld.cnf`：

```ini
[mysqld]
max_connections = 500
innodb_buffer_pool_size = 4G
innodb_log_file_size = 256M
query_cache_size = 128M
slow_query_log = 1
slow_query_log_file = /var/log/mysql/slow.log
long_query_time = 2
```

重启MySQL：
```bash
sudo systemctl restart mysql
```

---

### 3.6 Redis配置

编辑 `/etc/redis/redis.conf`：

```conf
# 绑定地址
bind 127.0.0.1

# 设置密码
requirepass your_redis_password

# 持久化
appendonly yes
appendfsync everysec

# 内存限制
maxmemory 2gb
maxmemory-policy allkeys-lru
```

重启Redis：
```bash
sudo systemctl restart redis
```

---

## 4. Docker部署

### 4.1 创建Dockerfile

#### 4.1.1 后端Dockerfile

创建 `ai-chat-backend/Dockerfile`：

```dockerfile
FROM openjdk:21-jdk-slim

WORKDIR /app

COPY target/ai-chat-backend-0.0.1-SNAPSHOT.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "-Xms2g", "-Xmx4g", "-Dspring.profiles.active=prod", "app.jar"]
```

#### 4.1.2 前端Dockerfile

创建 `ai-chat-web/Dockerfile`：

```dockerfile
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install

COPY . .
RUN pnpm build

FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

创建 `ai-chat-web/nginx.conf`：

```nginx
server {
    listen 80;
    server_name localhost;

    location / {
        root /usr/share/nginx/html;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://backend:8080/api/;
        proxy_buffering off;
        proxy_read_timeout 300s;
    }

    location /user/ {
        proxy_pass http://backend:8080/user/;
    }

    location /captcha {
        proxy_pass http://backend:8080/captcha;
    }
}
```

---

### 4.2 Docker Compose

创建 `docker-compose.yml`：

```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    container_name: campus-ai-mysql
    environment:
      MYSQL_ROOT_PASSWORD: root
      MYSQL_DATABASE: my_ai_chat
    volumes:
      - mysql-data:/var/lib/mysql
      - ./sql:/docker-entrypoint-initdb.d
    ports:
      - "3306:3306"
    networks:
      - campus-ai-network

  redis:
    image: redis:7-alpine
    container_name: campus-ai-redis
    command: redis-server --requirepass redis_password
    volumes:
      - redis-data:/data
    ports:
      - "6379:6379"
    networks:
      - campus-ai-network

  backend:
    build:
      context: ./ai-chat-backend
      dockerfile: Dockerfile
    container_name: campus-ai-backend
    environment:
      SPRING_PROFILES_ACTIVE: prod
      SPRING_DATASOURCE_URL: jdbc:mysql://mysql:3306/my_ai_chat
      SPRING_DATASOURCE_USERNAME: root
      SPRING_DATASOURCE_PASSWORD: root
      SPRING_DATA_REDIS_HOST: redis
      SPRING_DATA_REDIS_PASSWORD: redis_password
    depends_on:
      - mysql
      - redis
    ports:
      - "8080:8080"
    networks:
      - campus-ai-network

  frontend:
    build:
      context: ./ai-chat-web
      dockerfile: Dockerfile
    container_name: campus-ai-frontend
    depends_on:
      - backend
    ports:
      - "80:80"
    networks:
      - campus-ai-network

volumes:
  mysql-data:
  redis-data:

networks:
  campus-ai-network:
    driver: bridge
```

---

### 4.3 启动Docker容器

```bash
# 构建并启动
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止
docker-compose down

# 停止并删除数据
docker-compose down -v
```

---

## 5. 常见问题

### 5.1 后端启动失败

#### 问题1：数据库连接失败
```
Error: Access denied for user 'root'@'localhost'
```

**解决**：
```bash
# 检查MySQL是否启动
sudo systemctl status mysql

# 检查用户名密码是否正确
mysql -u root -p

# 重置密码
ALTER USER 'root'@'localhost' IDENTIFIED BY 'new_password';
```

#### 问题2：Redis连接失败
```
Error: Could not connect to Redis at localhost:6379
```

**解决**：
```bash
# 启动Redis
sudo systemctl start redis

# 检查端口
netstat -an | grep 6379

# 测试连接
redis-cli ping
```

#### 问题3：端口被占用
```
Error: Port 8080 is already in use
```

**解决**：
```bash
# 查找占用端口的进程
netstat -ano | findstr :8080  # Windows
lsof -i :8080  # Linux/Mac

# 杀死进程
kill -9 <PID>

# 或修改配置文件的端口
```

---

### 5.2 前端启动失败

#### 问题1：依赖安装失败
```
Error: Failed to install dependencies
```

**解决**：
```bash
# 清除缓存
pnpm store prune

# 删除node_modules和锁文件
rm -rf node_modules pnpm-lock.yaml

# 重新安装
pnpm install
```

#### 问题2：网络请求失败
```
Error: Network Error
```

**解决**：
1. 检查后端是否启动：`http://localhost:8080`
2. 检查CORS配置
3. 检查防火墙设置

---

### 5.3 AI模型问题

#### 问题1：Ollama连接超时
```
Error: Connect to localhost:11434 failed
```

**解决**：
```bash
# 启动Ollama服务
ollama serve

# 检查模型是否已拉取
ollama list

# 拉取模型
ollama pull deepseek:7b
```

#### 问题2：阿里云API Key无效
```
Error: Invalid API Key
```

**解决**：
1. 登录阿里云百炼平台
2. 创建新的API Key
3. 更新配置文件

---

## 6. 运维管理

### 6.1 日志管理

#### 6.1.1 后端日志

```bash
# 实时查看日志
sudo journalctl -u campus-ai-backend -f

# 查看最近100行
sudo journalctl -u campus-ai-backend -n 100

# 查看错误日志
sudo journalctl -u campus-ai-backend -p err

# 应用日志位置
/opt/campus-ai/logs/app.log
```

#### 6.1.2 Nginx日志

```bash
# 访问日志
tail -f /var/log/nginx/access.log

# 错误日志
tail -f /var/log/nginx/error.log
```

#### 6.1.3 MySQL日志

```bash
# 慢查询日志
tail -f /var/log/mysql/slow.log

# 错误日志
tail -f /var/log/mysql/error.log
```

---

### 6.2 数据库备份

#### 6.2.1 手动备份

```bash
# 完整备份
mysqldump -u root -p my_ai_chat > backup_$(date +%Y%m%d).sql

# 仅数据
mysqldump -u root -p --no-create-info my_ai_chat > data_$(date +%Y%m%d).sql

# 仅结构
mysqldump -u root -p --no-data my_ai_chat > schema.sql
```

#### 6.2.2 自动备份脚本

创建 `/opt/backup-mysql.sh`：

```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR=/opt/backups
mkdir -p $BACKUP_DIR

mysqldump -u root -pYOUR_PASSWORD my_ai_chat | gzip > $BACKUP_DIR/backup_$DATE.sql.gz

# 保留最近7天的备份
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +7 -delete

echo "Backup completed: $DATE"
```

添加定时任务：
```bash
sudo chmod +x /opt/backup-mysql.sh
crontab -e

# 每天凌晨2点备份
0 2 * * * /opt/backup-mysql.sh
```

---

### 6.3 监控和告警

#### 6.3.1 系统资源监控

```bash
# 安装htop
sudo apt install htop

# 查看资源使用
htop

# CPU使用率
top

# 内存使用
free -h

# 磁盘使用
df -h
```

#### 6.3.2 应用监控

```bash
# 检查后端服务状态
sudo systemctl status campus-ai-backend

# 检查端口监听
netstat -tuln | grep 8080

# 检查进程
ps aux | grep java
```

#### 6.3.3 数据库监控

```sql
-- MySQL连接数
SHOW PROCESSLIST;

-- 慢查询
SELECT * FROM mysql.slow_log ORDER BY start_time DESC LIMIT 10;

-- 表大小
SELECT
    table_name,
    ROUND(((data_length + index_length) / 1024 / 1024), 2) AS size_mb
FROM information_schema.TABLES
WHERE table_schema = 'my_ai_chat'
ORDER BY size_mb DESC;
```

---

### 6.4 性能优化

#### 6.4.1 JVM优化

修改启动参数：
```bash
java -jar \
  -Xms4g -Xmx8g \
  -XX:+UseG1GC \
  -XX:MaxGCPauseMillis=200 \
  -XX:+HeapDumpOnOutOfMemoryError \
  -XX:HeapDumpPath=/opt/campus-ai/logs/ \
  app.jar
```

#### 6.4.2 MySQL优化

```sql
-- 查看慢查询
SHOW VARIABLES LIKE 'slow_query%';

-- 分析表
ANALYZE TABLE chat_message;

-- 优化表
OPTIMIZE TABLE chat_message;

-- 添加索引
CREATE INDEX idx_sent_time ON chat_message(sent_time);
```

#### 6.4.3 Redis优化

```bash
# 查看内存使用
redis-cli INFO memory

# 查看慢日志
redis-cli SLOWLOG GET 10

# 清理过期key
redis-cli --scan --pattern 'temp:*' | xargs redis-cli DEL
```

---

### 6.5 安全加固

#### 6.5.1 防火墙配置

```bash
# Ubuntu UFW
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 22/tcp
sudo ufw enable

# CentOS firewalld
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload
```

#### 6.5.2 更新系统

```bash
# 定期更新
sudo apt update && sudo apt upgrade -y

# 自动更新（可选）
sudo apt install unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

---

## 7. 版本升级

### 7.1 后端升级

```bash
# 1. 备份当前版本
sudo cp /opt/campus-ai/app.jar /opt/campus-ai/app.jar.backup

# 2. 上传新版本
sudo cp target/ai-chat-backend-0.0.2-SNAPSHOT.jar /opt/campus-ai/app.jar

# 3. 重启服务
sudo systemctl restart campus-ai-backend

# 4. 验证
sudo systemctl status campus-ai-backend
curl http://localhost:8080/actuator/health
```

### 7.2 前端升级

```bash
# 1. 备份当前版本
sudo cp -r /var/www/campus-ai /var/www/campus-ai.backup

# 2. 构建新版本
cd ai-chat-web
pnpm build

# 3. 部署
sudo rm -rf /var/www/campus-ai/*
sudo cp -r dist/* /var/www/campus-ai/

# 4. 清理浏览器缓存或强制刷新
```

---

**文档版本**：v1.0
**最后更新**：2025-10-25
**维护者**：开发团队
**支持**：tech-support@campus-ai.com
