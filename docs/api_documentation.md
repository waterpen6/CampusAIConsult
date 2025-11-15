# CampusAIConsult API接口文档

## 接口概览

**基础信息**：
- **Base URL（开发环境）**：`http://localhost:8080`
- **认证方式**：JWT Token（Header: Authorization）
- **响应格式**：JSON / Stream（流式）
- **字符编码**：UTF-8
- **接口版本**：v1

**通用响应格式**：
```json
{
  "code": 200,
  "message": "成功",
  "data": {}
}
```

**HTTP状态码**：
- `200` - 请求成功
- `201` - 创建成功
- `400` - 请求参数错误
- `401` - 未授权（Token无效或过期）
- `403` - 禁止访问
- `404` - 资源不存在
- `500` - 服务器内部错误

---

## 1. 用户认证接口

### 1.1 用户注册

**接口地址**：`POST /user/register`

**请求头**：
```
Content-Type: application/json
```

**请求体**：
```json
{
  "username": "testuser",
  "password": "123456",
  "email": "test@example.com"
}
```

**请求参数说明**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| username | String | 是 | 用户名，3-20字符，字母数字下划线 |
| password | String | 是 | 密码，6-20字符 |
| email | String | 是 | 邮箱地址，需符合邮箱格式 |

**成功响应**：
```json
{
  "code": 200,
  "message": "注册成功",
  "data": {
    "id": 1,
    "username": "testuser",
    "email": "test@example.com",
    "createdTime": "2025-10-25T10:30:00"
  }
}
```

**错误响应**：
```json
{
  "code": 400,
  "message": "用户名已存在",
  "data": null
}
```

**错误码说明**：
- `400` - 用户名已存在
- `400` - 邮箱已被注册
- `400` - 参数格式错误

**调用示例（JavaScript）**：
```javascript
const response = await fetch('http://localhost:8080/user/register', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    username: 'testuser',
    password: '123456',
    email: 'test@example.com'
  })
});
const data = await response.json();
```

---

### 1.2 用户登录

**接口地址**：`POST /user/login`

**请求体**：
```json
{
  "username": "testuser",
  "password": "123456"
}
```

**请求参数说明**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| username | String | 是 | 用户名或邮箱 |
| password | String | 是 | 密码 |

**成功响应**：
```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "testuser",
      "email": "test@example.com"
    }
  }
}
```

**错误响应**：
```json
{
  "code": 401,
  "message": "用户名或密码错误",
  "data": null
}
```

**调用示例（Axios）**：
```javascript
import request from '@/utils/request';

export const userLogin = (data) => {
  return request({
    url: '/user/login',
    method: 'post',
    data
  });
};
```

### 1.3 �û�������ѯ

**�ӿڵ�ַ**��`GET /user/profile`

**����ͷ**��
```
Authorization: {token}
```

**�������**����

**�ɹ���Ӧ**��
```json
{
  "code": 1,
  "msg": null,
  "data": {
    "id": 1,
    "username": "admin",
    "email": "admin@example.com",
    "phone": "13800138000",
    "createdTime": "2025-04-15T09:47:42",
    "lastLogin": "2025-10-29T08:30:00",
    "isActive": true
  }
}
```

**ʧ����Ӧ**��
```json
{
  "code": 401,
  "msg": "δ��Ȩ��",
  "data": null
}
```

**ǰ�˵��ô���**��
```javascript
import { getUserProfile } from '@/api/user'

const loadProfile = async () => {
  const res = await getUserProfile()
  if (res.code === 1) {
    console.log(res.data)
  }
}
```

---

### 1.4 �û�������ύ

**�ӿڵ�ַ**��`PUT /user/profile`

**����ͷ**��
```
Authorization: {token}
Content-Type: application/json
```

**������**��
```json
{
  "email": "admin@example.com",
  "phone": "13800138000"
}
```

**�ֶν���˵��**��
| �ֶ��� | ���� | ���� | ˵�� |
|--------|------|------|------|
| email | String | ��ѡ | �����ַ�������Ϊ��ʱ�ύΪnull |
| phone | String | ��ѡ | �ֻ����룬֧�ִ�����Ӣʽ |

**�ɹ���Ӧ**��
```json
{
  "code": 1,
  "msg": null,
  "data": null
}
```

**ʧ����Ӧ**��
```json
{
  "code": 102,
  "msg": "�����ѱ�ռ��",
  "data": null
}
```

**ǰ�˵��ô���**��
```javascript
import { updateUserProfile } from '@/api/user'

const saveProfile = async (payload) => {
  const res = await updateUserProfile(payload)
  if (res.code === 1) {
    console.log('profile updated')
  }
}
```

---

---

## 2. AI聊天接口

### 2.1 发送聊天消息（流式）

**接口地址**：`POST /api/ai/chat`

**请求方式**：流式（Server-Sent Events）

**请求头**：
```
Authorization: Bearer {token}
Content-Type: multipart/form-data
```

**请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| prompt | String | 是 | 用户输入的消息内容 |
| chatId | String | 是 | 会话ID（conversationId），UUID格式 |
| files | File[] | 否 | 上传的文件（图片/PDF），最多5个 |
| deep | Boolean | 否 | 是否启用深度思考模式，默认false |

**响应格式**：流式文本（text/html; charset=utf-8）

**响应内容**：
```
流式返回AI生成的文本，逐段输出
示例：
你好
！
我是
AI
助手
...
```

**调用示例（JavaScript Fetch）**：
```javascript
const sendAiMessage = async (prompt, chatId, files = [], deep = false) => {
  const formData = new FormData();
  formData.append('prompt', prompt);
  formData.append('chatId', chatId);
  formData.append('deep', deep);

  files.forEach(file => {
    formData.append('files', file);
  });

  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:8080/api/ai/chat', {
    method: 'POST',
    headers: {
      'Authorization': token
    },
    body: formData
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    console.log('收到片段：', chunk);
  }
};
```

**特殊说明**：
- ���˼��ģʽ��ʹ��Qwenģ�ͣ������Ὣ enable_thinking ����Ϊ true
- ���˼��ģʽ�Զ�ͨ�� enable_search ��������վ����ѯ�����������һ�������ݴ���
- ����ڵ���У���ڼ��ϴ����ļ���ʾ�û������˼����ļ��ϴ����޷�ͬʱ����

---

### 2.2 获取聊天历史列表

**接口地址**：`GET /api/ai/chat/history`

**请求头**：
```
Authorization: Bearer {token}
```

**请求参数（Query）**：

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| pageNum | Integer | 否 | 1 | 页码 |
| pageSize | Integer | 否 | 10 | 每页数量 |

**成功响应**：
```json
{
  "code": 200,
  "message": "查询成功",
  "data": {
    "total": 25,
    "pageNum": 1,
    "pageSize": 10,
    "data": [
      {
        "id": 1,
        "conversationId": "550e8400-e29b-41d4-a716-446655440000",
        "userId": "1",
        "messageTitle": "关于AI的对话",
        "createTime": "2025-10-25T10:00:00",
        "lastActiveTime": "2025-10-25T14:30:00"
      }
    ]
  }
}
```

**调用示例**：
```javascript
export const getChatHistory = (pageNum = 1, pageSize = 10) => {
  return request({
    url: '/api/ai/chat/history',
    method: 'get',
    params: { pageNum, pageSize }
  });
};
```

---

### 2.3 获取会话消息记录

**接口地址**：`GET /api/ai/chat/memory`

**请求头**：
```
Authorization: Bearer {token}
```

**请求参数（Query）**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| conversationId | String | 是 | 会话ID |

**成功响应**：
```json
{
  "code": 200,
  "message": "查询成功",
  "data": [
    {
      "id": 1,
      "conversationId": "550e8400-e29b-41d4-a716-446655440000",
      "content": "你好",
      "role": "user",
      "sentTime": "2025-10-25T10:00:00",
      "model": null,
      "tokens": null,
      "userId": 1
    },
    {
      "id": 2,
      "conversationId": "550e8400-e29b-41d4-a716-446655440000",
      "content": "你好！我是AI助手，有什么可以帮助你的？",
      "role": "assistant",
      "sentTime": "2025-10-25T10:00:05",
      "model": "qwen-turbo-latest",
      "tokens": 15,
      "userId": 1
    }
  ]
}
```

**字段说明**：

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | Long | 消息ID |
| conversationId | String | 会话ID |
| content | String | 消息内容 |
| role | String | 消息角色：user/assistant/ai |
| sentTime | DateTime | 发送时间 |
| model | String | 使用的AI模型 |
| tokens | Integer | 消耗的token数（可选） |
| userId | Integer | 用户ID |

---

### 2.4 新增聊天消息

**接口地址**：`POST /api/ai/chat/add`

**请求头**：
```
Authorization: Bearer {token}
Content-Type: application/json
```

**请求体**：
```json
{
  "conversationId": "550e8400-e29b-41d4-a716-446655440000",
  "content": "你好",
  "role": "user",
  "sentTime": "2025-10-25T10:00:00",
  "userId": 1
}
```

**成功响应**：
```json
{
  "code": 200,
  "message": "保存成功",
  "data": {
    "id": 1,
    "conversationId": "550e8400-e29b-41d4-a716-446655440000",
    "content": "你好",
    "role": "user",
    "sentTime": "2025-10-25T10:00:00"
  }
}
```

---

### 2.5 更新会话标题

**接口地址**：`PUT /api/ai/chat/{conversationId}/title`

**请求头**：
```
Authorization: Bearer {token}
```

**路径参数**：

| 参数名 | 类型 | 说明 |
|--------|------|------|
| conversationId | String | 会话ID |

**请求参数（Query）**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| newTitle | String | 是 | 新标题，最长255字符 |

**成功响应**：
```json
{
  "code": 200,
  "message": "标题更新成功",
  "data": null
}
```

**调用示例**：
```javascript
export const updateChatTitle = (conversationId, newTitle) => {
  return request({
    url: `/api/ai/chat/${conversationId}/title`,
    method: 'put',
    params: { newTitle }
  });
};
```

---

### 2.6 创建新会话

**接口地址**：`GET /api/ai/create/chat`

**请求头**：
```
Authorization: Bearer {token}
```

**请求参数（Query）**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| conversationId | String | 是 | 新会话的UUID |

**成功响应**：
```json
{
  "code": 200,
  "message": "会话创建成功",
  "data": {
    "conversationId": "550e8400-e29b-41d4-a716-446655440000",
    "messageTitle": "新对话",
    "createTime": "2025-10-25T10:00:00"
  }
}
```

---

### 2.7 删除聊天历史

**接口地址**：`DELETE /api/ai/chat/{conversationId}`

**请求头**：
```
Authorization: Bearer {token}
```

**路径参数**：

| 参数名 | 类型 | 说明 |
|--------|------|------|
| conversationId | String | 会话ID |

**成功响应**：
```json
{
  "code": 200,
  "message": "删除成功",
  "data": null
}
```

**特殊说明**：
- 删除会话会同时删除该会话下的所有消息
- 删除操作不可逆

---

## 4. Ollama模型接口

### 4.1 获取Ollama模型列表

**接口地址**：`GET /api/ollama/models`

**请求参数**：无

**成功响应**：
```json
{
  "models": [
    {
      "name": "deepseek:7b",
      "size": 4370000000,
      "digest": "sha256:abc123...",
      "modified_at": "2025-10-25T10:00:00Z"
    },
    {
      "name": "deepseek-r1:latest",
      "size": 8500000000,
      "digest": "sha256:def456...",
      "modified_at": "2025-10-25T09:00:00Z"
    }
  ]
}
```

**调用示例**：
```javascript
export const getOllamaModels = () => {
  return request({
    url: '/api/ollama/models',
    method: 'get'
  });
};
```

---

## 5. PDF处理接口

### 5.1 上传PDF文件

**接口地址**：`POST /api/pdf/upload`

**请求头**：
```
Authorization: Bearer {token}
Content-Type: multipart/form-data
```

**请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| file | File | 是 | PDF文件，最大10MB |

**成功响应**：
```json
{
  "code": 200,
  "message": "上传成功",
  "data": {
    "fileId": "pdf_123456",
    "fileName": "document.pdf",
    "fileSize": 2048000,
    "uploadTime": "2025-10-25T10:00:00"
  }
}
```

**注意**：此功能当前为基础框架，完整的PDF对话功能（RAG）待实现。

---

## 6. 客服接口

### 6.1 获取客服信息

**接口地址**：`GET /api/customer-service/info`

**请求头**：
```
Authorization: Bearer {token}
```

**成功响应**：
```json
{
  "code": 200,
  "message": "成功",
  "data": {
    "serviceName": "在线客服",
    "serviceHours": "9:00-18:00",
    "contactEmail": "support@campus.com"
  }
}
```

---

## 数据模型

### User（用户）

```json
{
  "id": 1,
  "username": "testuser",
  "password": "$2a$10$encrypted...",
  "email": "test@example.com",
  "phone": "13800138000",
  "createdTime": "2025-10-25T10:00:00",
  "updatedTime": "2025-10-25T14:00:00",
  "isActive": 1,
  "lastLogin": "2025-10-25T14:00:00"
}
```

### ChatHistory（聊天历史）

```json
{
  "id": 1,
  "conversationId": "550e8400-e29b-41d4-a716-446655440000",
  "userId": "1",
  "messageTitle": "关于AI的对话",
  "createTime": "2025-10-25T10:00:00",
  "lastActiveTime": "2025-10-25T14:30:00"
}
```

### ChatMessage（聊天消息）

```json
{
  "id": 1,
  "conversationId": "550e8400-e29b-41d4-a716-446655440000",
  "content": "你好",
  "role": "user",
  "sentTime": "2025-10-25T10:00:00",
  "model": "qwen-turbo-latest",
  "tokens": 15,
  "userId": 1
}
```

### Course（课程）

```json
{
  "id": 1,
  "name": "Python编程基础",
  "edu": 4,
  "type": "编程",
  "price": 299900,
  "duration": 90
}
```

**edu字段说明**：
- `0` - 无要求
- `1` - 初中
- `2` - 高中
- `3` - 大专
- `4` - 本科以上

---

## 错误码说明

### 业务错误码

| 错误码 | 说明 | 解决方案 |
|--------|------|----------|
| 400 | 请求参数错误 | 检查请求参数格式和必填项 |
| 401 | 未授权 | 重新登录获取Token |
| 403 | 禁止访问 | 检查用户权限 |
| 404 | 资源不存在 | 确认请求的资源ID正确 |
| 500 | 服务器错误 | 联系技术支持 |

### 自定义业务错误码（BizExceptionEnume）

| 错误码 | 说明 |
|--------|------|
| 10001 | 用户名已存在 |
| 10002 | 邮箱已被注册 |
| 10005 | 用户名或密码错误 |
| 10006 | Token无效或过期 |
| 20001 | 文件上传失败 |
| 20002 | 文件类型不支持 |
| 20003 | 文件大小超过限制 |
| 30001 | 会话不存在 |
| 30002 | 消息发送失败 |

---

## 调用示例集合

### Axios封装（前端）

**utils/request.js**：
```javascript
import axios from 'axios';
import { ElMessage } from 'element-plus';

const request = axios.create({
  baseURL: 'http://localhost:8080',
  timeout: 30000
});

request.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = token;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

request.interceptors.response.use(
  response => {
    const res = response.data;
    if (res.code !== 200) {
      ElMessage.error(res.message || '请求失败');
      if (res.code === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      return Promise.reject(new Error(res.message || '请求失败'));
    }
    return res;
  },
  error => {
    ElMessage.error(error.message || '网络错误');
    return Promise.reject(error);
  }
);

export default request;
```

### API封装示例（前端）

**api/ai.js**：
```javascript
import request from '@/utils/request';

export const sendAiMessage = (formData) => {
  const token = localStorage.getItem('token');
  return fetch('http://localhost:8080/api/ai/chat', {
    method: 'POST',
    headers: {
      'Authorization': token
    },
    body: formData
  });
};

export const getChatHistory = (pageNum = 1, pageSize = 10) => {
  return request({
    url: '/api/ai/chat/history',
    method: 'get',
    params: { pageNum, pageSize }
  });
};

export const getChatMemory = (conversationId) => {
  return request({
    url: '/api/ai/chat/memory',
    method: 'get',
    params: { conversationId }
  });
};

export const addChatMessage = (data) => {
  return request({
    url: '/api/ai/chat/add',
    method: 'post',
    data
  });
};

export const updateChatTitle = (conversationId, newTitle) => {
  return request({
    url: `/api/ai/chat/${conversationId}/title`,
    method: 'put',
    params: { newTitle }
  });
};

export const createChat = (conversationId) => {
  return request({
    url: '/api/ai/create/chat',
    method: 'get',
    params: { conversationId }
  });
};

export const deleteChatHistory = (conversationId) => {
  return request({
    url: `/api/ai/chat/${conversationId}`,
    method: 'delete'
  });
};
```

---

## 测试用例

### Postman集合示例

**1. 用户登录**
```
POST http://localhost:8080/user/login
Content-Type: application/json

{
  "username": "testuser",
  "password": "123456"
}
```

**2. 获取聊天历史**
```
GET http://localhost:8080/api/ai/chat/history?pageNum=1&pageSize=10
Authorization: Bearer {token}
```

**3. 发送AI消息**
```
POST http://localhost:8080/api/ai/chat
Authorization: Bearer {token}
Content-Type: multipart/form-data

prompt: 你好
chatId: 550e8400-e29b-41d4-a716-446655440000
deep: false
```

---

## API版本历史

| 版本 | 日期 | 变更内容 |
|------|------|----------|
| v1.0 | 2025-10-25 | 初始版本，包含核心AI聊天功能 |

---

## 附录

### A. 认证流程图

```
用户登录
  ↓
后端验证用户名密码
  ↓
生成JWT Token（有效期24小时）
  ↓
返回Token给前端
  ↓
前端存储Token（localStorage）
  ↓
后续请求携带Token（Header: Authorization）
  ↓
后端拦截器验证Token
  ↓
Token有效 → 放行请求
Token无效 → 返回401
```

### B. 流式响应处理

**前端处理流程**：
1. 发起fetch请求
2. 获取response.body.getReader()
3. 循环读取：reader.read()
4. 解码数据：decoder.decode(value)
5. 实时更新UI
6. 读取完成：done=true

**后端流式输出**：
1. 使用Spring AI的stream()方法
2. 返回Flux<String>
3. 设置响应头：text/html;charset=utf-8
4. 逐段发送数据

### C. 相关资源

- **Swagger文档**：`http://localhost:8080/swagger-ui.html`（待配置）
- **健康检查**：`http://localhost:8080/actuator/health`（待配置）
- **API Postman集合**：待导出

---

**文档版本**：v1.0
**最后更新**：2025-10-28
**维护者**：开发团队
**状态**：初始版本，持续更新中
### D. ��¼ʧЧ���쳣����

- 401 ���������
  - �������ض˷���401ʱ������ JWT ��֤ʧЧ�߻�û���ṩ token��
  - ǰ�˻�ͨ�� Axios ��Ӧ�����������Զ���յ�¼״̬����ת��¼ҳ��ͬʱ�����ʾ����token�����Ự�ѹ��ڣ������µ�¼����
- δ�ܻ�ȡHTTP״̬ʱ
  - �ر��� ai-chat ������ʷ�ȽϾ���http proxy error �������������״̬�����ܻ��� error.response Ϊ�ա�
  - ��� error.response.status Ϊ null ����ǰ�˻������� token ��¼״̬�����Ȿ���������Ự�ѹ��ڣ��Զ����յ�¼����ת��¼ҳ��
- Ӧ�ó���
  - �û��Ѿ���¼����Ȼ�����Ϸ�������ʷ�б��Profile ҳ�������Իط꣬�������ǰ���δ�Զ���ת��¼ҳ����ʾ�����쳣��Ϣ��
  - ͨ�� request.js �е�ͳһ��Ӧ���������ʹ��������������Ե�¼�����쳣���������ǿɿص�������Ϊ���û���Ҫ�ֶ��˳���¼���ط��档

## UI���Ӹ���¼
### 2025-11-15 �����������лỰUI��Ϊ����
- �����ת���û���Ϣ������ѯAPIGET /user/profile ��Ӧ���������ڣ������û���Ϣ����ǿ����粻Ҫ�����滹���Ƴ�
- �Ự��ʷAPIGET /history/list ��Ȼ��ֹ���������飬ǰ���Ѿ�����scrollbar �������ϲ��Խ�������󣬷����Ӧ���ջ�֧��ҳ���в�ʹ����������
- �����ύAPIPOST /chat/message/send ����û�иĶ����ǣ��û�������ն˵��۾����ݴ��䷽ʽ��������ͽ�������������������

### 2025-11-15 ��̫�������������лỰ����
- �� GET /history/list �� POST /chat/message/send ����֮���ӿڲ����Ѹı䣬ǰ����ʹ�� el-scrollbar ʵ��˫���ûỰ�������򹤾ߣ�ֻ�� UI ����������֮�������ղ����޸�
- ����Streaming Response ��Ҫ�ڵ��Խ�������֮ǰ��ԭ���ֶΡ���˲���ǰ���¼����Column ��Ƴ��κ� HTTP �㷨��

### 2025-11-15 聊天留白与气泡最大宽度
- AiChat 视图的聊天容器与输入区域横向 padding 改为使用 clamp(vw) 方式控制百分比留白，接口协议未变
- 用户端（placement=end）的 BubbleList 容器在前端收紧 flex-grow，消除了头像与气泡之间的额外空白，仅影响渲染效果
- 每条消息额外透出 `avatarGap`（用户：`var(--chat-user-avatar-gap, 6px)`，AI：`var(--chat-avatar-gap, 8px)`）与 `avatarSize: '50px'`，仅用于前端驱动 Bubble 组件的头像占位逻辑，后端无需解析
- 新增对第三方组件 CSS 变量 `--el-bubble-avatar-placeholder-gap` 的 `!important` 覆盖（桌面 8px / 移动 6px），防止浏览器缩放时变量回落到默认 12px；此为纯样式层调整
- `maxWidth` 字段拆分为 `var(--chat-user-bubble-max-width, 520px)` (PC)/`100%` (移动) 与 `var(--chat-ai-bubble-max-width, min(780px, 85%))` (PC)/`100%` (移动)，防止用户消息占满整行
- 聊天气泡新增最大宽度和自动换行逻辑，仅调整渲染样式，消息数据结构保持不变
- 聊天输入框宽度随内容区域一致，前端布局改动不涉及新的字段或请求参数
### 2025-11-15 聊天容器宽度提升
- 单纯的 UI 调整：-content-width 扩展为 clamp(1080px, 96vw, 2200px)，输入框与聊天区共用该宽度，接口数据结构未受影响

### 2025-11-15 聊天自动滚动与尾部箭头
- 前端监听 Element Plus Scrollbar 的滚动事件，实现新消息自动滚动到底部
- 新增带旋转光效的“回到底部”箭头按钮，不涉及任何接口字段或请求变动


