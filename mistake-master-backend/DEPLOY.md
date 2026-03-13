# 错题整理大师后端部署指南

## 1. 环境要求

- Node.js 14.x 或更高版本
- MongoDB 4.x 或更高版本

## 2. 安装步骤

### 2.1 克隆项目

```bash
git clone <项目仓库地址>
cd mistake-master-backend
```

### 2.2 安装依赖

```bash
npm install
```

### 2.3 配置环境变量

复制 `.env.example` 文件为 `.env`，并修改其中的配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```
# 数据库连接信息
DATABASE_URL=mongodb://localhost:27017/mistake-master

# JWT配置
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=24h

# 服务器配置
PORT=3000
NODE_ENV=development

# 密码加密配置
BCRYPT_SALT_ROUNDS=10
```

### 2.4 启动MongoDB

确保MongoDB服务已启动：

```bash
# Ubuntu/Debian
sudo systemctl start mongodb

# macOS
brew services start mongodb-community

# Windows
net start MongoDB
```

### 2.5 启动服务器

#### 开发模式

```bash
npm run dev
```

#### 生产模式

```bash
npm start
```

## 3. 测试

### 3.1 运行测试用例

```bash
npm test
```

### 3.2 健康检查

启动服务器后，可通过以下地址检查服务状态：

```
GET http://localhost:3000/health
```

## 4. API文档

API文档位于 `API.md` 文件中，包含所有API接口的详细说明。

## 5. 安全措施

1. **密码加密**：使用bcryptjs对用户密码进行加密存储
2. **JWT认证**：使用JSON Web Token进行身份验证
3. **请求频率限制**：使用express-rate-limit防止恶意攻击
4. **数据隔离**：确保用户只能访问自己的错题数据
5. **输入验证**：使用Joi进行请求参数验证
6. **安全头部**：使用helmet设置安全相关的HTTP头部

## 6. 性能优化

1. **数据库索引**：为常用查询字段添加索引
2. **分页查询**：实现分页功能，避免一次性加载大量数据
3. **请求缓存**：可根据需要添加缓存机制
4. **代码优化**：使用异步/await和Promise提高代码性能

## 7. 数据备份

### 7.1 MongoDB备份

```bash
# 备份整个数据库
mongodump --db mistake-master --out /path/to/backup

# 恢复数据库
mongorestore --db mistake-master /path/to/backup/mistake-master
```

### 7.2 定时备份

可以设置crontab定时任务进行自动备份：

```bash
# 编辑crontab
crontab -e

# 添加每天凌晨2点备份的任务
0 2 * * * mongodump --db mistake-master --out /path/to/backup/$(date +\%Y\%m\%d)
```

## 8. 常见问题

### 8.1 MongoDB连接失败

- 检查MongoDB服务是否启动
- 检查数据库连接字符串是否正确
- 检查网络连接是否正常

### 8.2 JWT认证失败

- 检查token是否过期
- 检查token是否正确
- 检查JWT_SECRET是否配置正确

### 8.3 权限错误

- 确保用户已登录并获得有效token
- 确保用户只能访问自己的错题数据

## 9. 部署到生产环境

### 9.1 使用PM2管理进程

```bash
# 安装PM2
npm install -g pm2

# 启动应用
pm run build
pm run start:prod

# 查看进程状态
pm run status

# 重启应用
npm run restart

# 停止应用
npm run stop
```

### 9.2 使用Nginx作为反向代理

配置Nginx：

```nginx
server {
    listen 80;
    server_name example.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 9.3 配置HTTPS

使用Let's Encrypt获取SSL证书：

```bash
# 安装certbot
apt install certbot python3-certbot-nginx

# 获取证书
certbot --nginx -d example.com

# 自动续期
certbot renew --dry-run
```

## 10. 监控与日志

### 10.1 日志管理

应用日志默认输出到控制台，可通过PM2查看：

```bash
npm run logs
```

### 10.2 监控工具

可以使用以下工具监控应用状态：

- **PM2 Monitor**：`pm2 monit`
- **New Relic**：应用性能监控
- **Datadog**：系统和应用监控