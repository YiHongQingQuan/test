# 错题整理大师后端API文档

## 1. 认证相关API

### 1.1 用户注册

**请求路径**: `POST /api/auth/register`

**请求参数**:

| 参数名 | 类型 | 必填 | 描述 |
| :--- | :--- | :--- | :--- |
| `username` | string | 是 | 用户名，3-50个字符 |
| `email` | string | 是 | 邮箱地址，有效的邮箱格式 |
| `password` | string | 是 | 密码，至少6个字符 |

**成功响应**:

```json
{
  "message": "注册成功",
  "token": "JWT令牌",
  "user": {
    "id": "用户ID",
    "username": "用户名",
    "email": "邮箱地址"
  }
}
```

**失败响应**:

```json
{
  "error": "错误信息"
}
```

### 1.2 用户登录

**请求路径**: `POST /api/auth/login`

**请求参数**:

| 参数名 | 类型 | 必填 | 描述 |
| :--- | :--- | :--- | :--- |
| `email` | string | 是 | 邮箱地址 |
| `password` | string | 是 | 密码 |

**成功响应**:

```json
{
  "message": "登录成功",
  "token": "JWT令牌",
  "user": {
    "id": "用户ID",
    "username": "用户名",
    "email": "邮箱地址"
  }
}
```

**失败响应**:

```json
{
  "error": "邮箱或密码错误"
}
```

### 1.3 获取当前用户信息

**请求路径**: `GET /api/auth/me`

**请求头**:

| 头部名称 | 值 |
| :--- | :--- |
| `Authorization` | `Bearer JWT令牌` |

**成功响应**:

```json
{
  "user": {
    "id": "用户ID",
    "username": "用户名",
    "email": "邮箱地址",
    "createdAt": "创建时间",
    "updatedAt": "更新时间"
  }
}
```

**失败响应**:

```json
{
  "error": "认证失败"
}
```

### 1.4 修改密码

**请求路径**: `PUT /api/auth/password`

**请求头**:

| 头部名称 | 值 |
| :--- | :--- |
| `Authorization` | `Bearer JWT令牌` |

**请求参数**:

| 参数名 | 类型 | 必填 | 描述 |
| :--- | :--- | :--- | :--- |
| `currentPassword` | string | 是 | 当前密码 |
| `newPassword` | string | 是 | 新密码，至少6个字符 |

**成功响应**:

```json
{
  "message": "密码修改成功"
}
```

**失败响应**:

```json
{
  "error": "当前密码错误"
}
```

### 1.5 修改用户信息

**请求路径**: `PUT /api/auth/profile`

**请求头**:

| 头部名称 | 值 |
| :--- | :--- |
| `Authorization` | `Bearer JWT令牌` |

**请求参数**:

| 参数名 | 类型 | 必填 | 描述 |
| :--- | :--- | :--- | :--- |
| `username` | string | 否 | 新用户名，3-50个字符 |

**成功响应**:

```json
{
  "message": "用户信息修改成功",
  "user": {
    "id": "用户ID",
    "username": "新用户名",
    "email": "邮箱地址",
    "createdAt": "创建时间",
    "updatedAt": "更新时间"
  }
}
```

**失败响应**:

```json
{
  "error": "用户名已存在"
}
```

## 2. 错题相关API

### 2.1 创建错题

**请求路径**: `POST /api/mistakes`

**请求头**:

| 头部名称 | 值 |
| :--- | :--- |
| `Authorization` | `Bearer JWT令牌` |

**请求参数**:

| 参数名 | 类型 | 必填 | 描述 |
| :--- | :--- | :--- | :--- |
| `questionId` | string | 是 | 题目ID |
| `questionStem` | string | 是 | 题干内容 |
| `correctAnswer` | string | 是 | 正确答案 |
| `userAnswer` | string | 是 | 用户的错误答案 |
| `errorReason` | string | 是 | 错误原因 |
| `subject` | string | 是 | 科目 |
| `knowledgePoint` | string | 是 | 知识点 |
| `questionType` | string | 是 | 题型 |
| `errorTime` | string | 否 | 错误时间，ISO格式 |
| `notes` | string | 否 | 笔记/解析 |
| `image` | string | 否 | 图片Base64编码 |

**成功响应**:

```json
{
  "message": "错题创建成功",
  "mistake": {
    "id": "错题ID",
    "userId": "用户ID",
    "questionId": "题目ID",
    "questionStem": "题干内容",
    "correctAnswer": "正确答案",
    "userAnswer": "用户的错误答案",
    "errorReason": "错误原因",
    "subject": "科目",
    "knowledgePoint": "知识点",
    "questionType": "题型",
    "errorTime": "错误时间",
    "notes": "笔记/解析",
    "image": "图片Base64编码",
    "createdAt": "创建时间",
    "updatedAt": "更新时间"
  }
}
```

**失败响应**:

```json
{
  "error": "请求参数错误"
}
```

### 2.2 获取错题列表

**请求路径**: `GET /api/mistakes`

**请求头**:

| 头部名称 | 值 |
| :--- | :--- |
| `Authorization` | `Bearer JWT令牌` |

**查询参数**:

| 参数名 | 类型 | 必填 | 描述 |
| :--- | :--- | :--- | :--- |
| `subject` | string | 否 | 按科目筛选 |
| `knowledgePoint` | string | 否 | 按知识点筛选 |
| `page` | number | 否 | 页码，默认1 |
| `limit` | number | 否 | 每页数量，默认20 |

**成功响应**:

```json
{
  "total": 100,
  "page": 1,
  "limit": 20,
  "mistakes": [
    {
      "id": "错题ID",
      "userId": "用户ID",
      "questionId": "题目ID",
      "questionStem": "题干内容",
      "correctAnswer": "正确答案",
      "userAnswer": "用户的错误答案",
      "errorReason": "错误原因",
      "subject": "科目",
      "knowledgePoint": "知识点",
      "questionType": "题型",
      "errorTime": "错误时间",
      "notes": "笔记/解析",
      "image": "图片Base64编码",
      "createdAt": "创建时间",
      "updatedAt": "更新时间"
    },
    // 更多错题...
  ]
}
```

**失败响应**:

```json
{
  "error": "认证失败"
}
```

### 2.3 获取单个错题

**请求路径**: `GET /api/mistakes/:id`

**请求头**:

| 头部名称 | 值 |
| :--- | :--- |
| `Authorization` | `Bearer JWT令牌` |

**路径参数**:

| 参数名 | 类型 | 描述 |
| :--- | :--- | :--- |
| `id` | string | 错题ID |

**成功响应**:

```json
{
  "mistake": {
    "id": "错题ID",
    "userId": "用户ID",
    "questionId": "题目ID",
    "questionStem": "题干内容",
    "correctAnswer": "正确答案",
    "userAnswer": "用户的错误答案",
    "errorReason": "错误原因",
    "subject": "科目",
    "knowledgePoint": "知识点",
    "questionType": "题型",
    "errorTime": "错误时间",
    "notes": "笔记/解析",
    "image": "图片Base64编码",
    "createdAt": "创建时间",
    "updatedAt": "更新时间"
  }
}
```

**失败响应**:

```json
{
  "error": "错题不存在"
}
```

### 2.4 更新错题

**请求路径**: `PUT /api/mistakes/:id`

**请求头**:

| 头部名称 | 值 |
| :--- | :--- |
| `Authorization` | `Bearer JWT令牌` |

**路径参数**:

| 参数名 | 类型 | 描述 |
| :--- | :--- | :--- |
| `id` | string | 错题ID |

**请求参数**:

| 参数名 | 类型 | 必填 | 描述 |
| :--- | :--- | :--- | :--- |
| `questionId` | string | 是 | 题目ID |
| `questionStem` | string | 是 | 题干内容 |
| `correctAnswer` | string | 是 | 正确答案 |
| `userAnswer` | string | 是 | 用户的错误答案 |
| `errorReason` | string | 是 | 错误原因 |
| `subject` | string | 是 | 科目 |
| `knowledgePoint` | string | 是 | 知识点 |
| `questionType` | string | 是 | 题型 |
| `errorTime` | string | 否 | 错误时间，ISO格式 |
| `notes` | string | 否 | 笔记/解析 |
| `image` | string | 否 | 图片Base64编码 |

**成功响应**:

```json
{
  "message": "错题更新成功",
  "mistake": {
    "id": "错题ID",
    "userId": "用户ID",
    "questionId": "题目ID",
    "questionStem": "题干内容",
    "correctAnswer": "正确答案",
    "userAnswer": "用户的错误答案",
    "errorReason": "错误原因",
    "subject": "科目",
    "knowledgePoint": "知识点",
    "questionType": "题型",
    "errorTime": "错误时间",
    "notes": "笔记/解析",
    "image": "图片Base64编码",
    "createdAt": "创建时间",
    "updatedAt": "更新时间"
  }
}
```

**失败响应**:

```json
{
  "error": "错题不存在"
}
```

### 2.5 删除错题

**请求路径**: `DELETE /api/mistakes/:id`

**请求头**:

| 头部名称 | 值 |
| :--- | :--- |
| `Authorization` | `Bearer JWT令牌` |

**路径参数**:

| 参数名 | 类型 | 描述 |
| :--- | :--- | :--- |
| `id` | string | 错题ID |

**成功响应**:

```json
{
  "message": "错题删除成功"
}
```

**失败响应**:

```json
{
  "error": "错题不存在"
}
```

### 2.6 获取错题统计

**请求路径**: `GET /api/mistakes/stats/summary`

**请求头**:

| 头部名称 | 值 |
| :--- | :--- |
| `Authorization` | `Bearer JWT令牌` |

**成功响应**:

```json
{
  "stats": [
    {
      "_id": "数学",
      "count": 20
    },
    {
      "_id": "语文",
      "count": 15
    },
    // 更多科目统计...
  ]
}
```

**失败响应**:

```json
{
  "error": "认证失败"
}
```

## 3. 健康检查API

**请求路径**: `GET /health`

**成功响应**:

```json
{
  "status": "ok"
}
```

## 4. 错误码说明

| 错误码 | 描述 |
| :--- | :--- |
| 400 | 请求参数错误 |
| 401 | 认证失败 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |