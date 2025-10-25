# CampusAIConsult 架构设计文档

## 系统概述

CampusAIConsult是一个基于AI的校园智能咨询助手系统，采用前后端分离架构，前端使用Vue 3 + Vite构建现代化单页应用，后端使用Spring Boot 3提供RESTful API服务，集成Spring AI框架支持多种大语言模型。

---

## 1. 整体架构

### 1.1 架构图

```
┌─────────────────────────────────────────────────────────────────┐
│                          用户层（User Layer）                      │
│                  PC浏览器 / 移动浏览器 / 平板                       │
└───────────────────────────┬─────────────────────────────────────┘
                            │ HTTPS
┌───────────────────────────┴─────────────────────────────────────┐
│                     前端层（Frontend Layer）                       │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              Vue 3 SPA（Single Page Application）         │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │   │
│  │  │  Views   │  │  Layout  │  │Components│  │ Stores  │ │   │
│  │  │  页面视图 │  │  布局组件 │  │  通用组件 │  │  状态管理│ │   │
│  │  └──────────┘  └──────────┘  └──────────┘  └─────────┘ │   │
│  │         ↓              ↓              ↓           ↓      │   │
│  │  ┌──────────────────────────────────────────────────┐  │   │
│  │  │            Router（路由）+ API（接口层）           │  │   │
│  │  └──────────────────────────────────────────────────┘  │   │
│  └─────────────────────────────────────────────────────────┘   │
└───────────────────────────┬─────────────────────────────────────┘
                            │ HTTP/HTTPS + JWT
┌───────────────────────────┴─────────────────────────────────────┐
│                     后端层（Backend Layer）                        │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │             Spring Boot 3 Application                    │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │   │
│  │  │Controller│  │ Service  │  │  Mapper  │  │ Entity  │ │   │
│  │  │  控制层   │  │  业务层   │  │  数据访问 │  │  实体层  │ │   │
│  │  └──────────┘  └──────────┘  └──────────┘  └─────────┘ │   │
│  │         ↓              ↓              ↓           ↓      │   │
│  │  ┌──────────────────────────────────────────────────┐  │   │
│  │  │    Interceptor（拦截器）+ Config（配置层）         │  │   │
│  │  └──────────────────────────────────────────────────┘  │   │
│  └─────────────────────────────────────────────────────────┘   │
└───────────────┬───────────────────┬─────────────────────────────┘
                │                   │
    ┌───────────┴────────┐    ┌────┴──────────┐
    │  数据层（Data）      │    │  AI层（AI）     │
    │                     │    │                │
    │  ┌──────────────┐  │    │  ┌──────────┐ │
    │  │   MySQL 8.0   │  │    │  │ Ollama   │ │
    │  │  关系型数据库  │  │    │  │ 本地模型  │ │
    │  └──────────────┘  │    │  └──────────┘ │
    │                     │    │                │
    │  ┌──────────────┐  │    │  ┌──────────┐ │
    │  │   Redis 6.0   │  │    │  │阿里云百炼 │ │
    │  │   缓存数据库   │  │    │  │ 云端模型  │ │
    │  └──────────────┘  │    │  └──────────┘ │
    │                     │    │                │
    └─────────────────────┘    └───────────────┘
```

### 1.2 架构特点

1. **前后端分离**
   - 前端：独立部署的SPA应用
   - 后端：无状态RESTful API服务
   - 通信：JSON数据交换 + JWT认证

2. **微服务化设计**
   - 用户服务：认证、授权、用户管理
   - AI服务：聊天对话、模型调用
   - 数据服务：持久化存储、缓存管理

3. **响应式架构**
   - 前端：Vue 3响应式系统
   - 后端：Spring WebFlux响应式流（Flux）
   - 实时性：流式输出、消息推送

---

## 2. 前端架构

### 2.1 技术栈

| 层次 | 技术 | 职责 |
|------|------|------|
| 框架层 | Vue 3.5.13 | 核心框架，组合式API |
| 构建层 | Vite 6.2.4 | 开发服务器、生产构建 |
| 状态层 | Pinia 3.0.1 | 全局状态管理 |
| 路由层 | Vue Router 4.5.0 | 路由管理 |
| UI层 | Element Plus 2.9.7 | 组件库 |
| 网络层 | Axios 1.8.4 | HTTP客户端 |
| 工具层 | marked, highlight.js | Markdown渲染、代码高亮 |

### 2.2 目录结构

```
ai-chat-web/
├── public/                     # 静态资源
├── src/
│   ├── api/                    # API接口封装
│   │   ├── ai.js              # AI聊天API
│   │   ├── user.js            # 用户API
│   │   ├── captcha.js         # 验证码API
│   │   └── ollama.js          # Ollama模型API
│   ├── assets/                 # 项目资源（图片、字体等）
│   ├── components/             # 全局组件
│   │   ├── ChatMessage.vue    # 聊天消息组件
│   │   ├── Captcha.vue        # 验证码组件
│   │   └── PDFViewer.vue      # PDF查看器
│   ├── layout/                 # 布局组件
│   │   ├── index.vue          # 主布局
│   │   ├── top/               # 顶部导航
│   │   ├── side/              # 侧边栏（含用户信息、历史记录）
│   │   └── footer/            # 底部（含输入框、上传、模型选择）
│   ├── router/                 # 路由配置
│   │   └── index.js           # 路由定义
│   ├── stores/                 # Pinia状态管理
│   │   ├── index.js           # Store根配置
│   │   └── modules/           # 模块化Store
│   │       ├── ai-store.js    # AI聊天状态
│   │       ├── history-store.js # 历史记录状态
│   │       └── user-store.js  # 用户状态
│   ├── styles/                 # 全局样式
│   ├── utils/                  # 工具函数
│   │   ├── request.js         # Axios配置
│   │   ├── compressImage.js   # 图片压缩
│   │   ├── formatTime.js      # 时间格式化
│   │   └── EventEmitter.js    # 事件总线
│   ├── views/                  # 页面视图
│   │   ├── AiChat/            # AI聊天页面
│   │   ├── login/             # 登录页面
│   │   ├── register/          # 注册页面
│   │   ├── ChatPDF/           # PDF对话页面
│   │   └── FunctionList/      # 功能列表页面
│   ├── App.vue                 # 根组件
│   ├── main.js                 # 应用入口
│   ├── permission.js           # 路由权限控制
│   └── setting.js              # 全局配置
├── index.html                  # HTML模板
├── vite.config.js              # Vite配置
└── package.json                # 项目依赖
```

### 2.3 核心设计模式

#### 2.3.1 组合式API模式
```javascript
import { ref, computed, onMounted } from 'vue';

export default {
  setup() {
    const messages = ref([]);
    const messageCount = computed(() => messages.value.length);

    const loadMessages = async () => {
      messages.value = await fetchMessages();
    };

    onMounted(() => {
      loadMessages();
    });

    return { messages, messageCount, loadMessages };
  }
};
```

#### 2.3.2 状态管理模式（Pinia）
```javascript
import { defineStore } from 'pinia';

export const useAiStore = defineStore('ai', {
  state: () => ({
    chatId: '',
    currentMessages: [],
    isStreaming: false
  }),

  getters: {
    messageList: (state) => {
      return state.currentMessages.map(msg => ({
        ...msg,
        formattedTime: formatTime(msg.sentTime)
      }));
    }
  },

  actions: {
    async handleSubmit(userInput) {
      this.isStreaming = true;
      await sendAiMessage(userInput, this.chatId);
      this.isStreaming = false;
    }
  }
});
```

#### 2.3.3 API封装模式
```javascript
import request from '@/utils/request';

export const getChatHistory = (pageNum, pageSize) => {
  return request({
    url: '/api/ai/chat/history',
    method: 'get',
    params: { pageNum, pageSize }
  });
};
```

### 2.4 数据流

```
用户交互
  ↓
Vue组件（触发事件）
  ↓
Pinia Actions（业务逻辑）
  ↓
API层（网络请求）
  ↓
后端API
  ↓
Pinia State（状态更新）
  ↓
Vue响应式系统（自动重新渲染）
  ↓
UI更新
```

---

## 3. 后端架构

### 3.1 技术栈

| 层次 | 技术 | 职责 |
|------|------|------|
| 框架层 | Spring Boot 3.4.4 | 核心框架 |
| AI层 | Spring AI 1.0.0-M6 | AI模型集成 |
| 持久层 | MyBatis Plus 3.5.7 | ORM框架 |
| 数据库 | MySQL 8.0 | 关系型数据库 |
| 缓存层 | Redis 6.0 | 缓存和会话 |
| 安全层 | Spring Security + JWT | 认证授权 |
| 工具层 | Lombok, Hutool | 代码生成、工具类 |

### 3.2 目录结构

```
ai-chat-backend/
├── src/main/
│   ├── java/com/dhl/aichat/
│   │   ├── AiChatBackendApplication.java  # 启动类
│   │   ├── config/                         # 配置类
│   │   │   ├── AiConfig.java              # AI模型配置
│   │   │   ├── CorsConfig.java            # 跨域配置
│   │   │   ├── WebMvcConfiguration.java   # Web配置
│   │   │   ├── MybatisPlusConfig.java     # MP配置
│   │   │   └── CaptchaConfig.java         # 验证码配置
│   │   ├── constant/                       # 常量
│   │   │   ├── CacheConstants.java        # 缓存常量
│   │   │   ├── JwtClaimsConstant.java    # JWT常量
│   │   │   └── SystemConstants.java       # 系统常量
│   │   ├── context/                        # 上下文
│   │   │   └── BaseContext.java           # 基础上下文
│   │   ├── controller/                     # 控制层
│   │   │   ├── AiController.java          # AI控制器
│   │   │   ├── UserController.java        # 用户控制器
│   │   │   ├── CaptchaController.java     # 验证码控制器
│   │   │   └── OllmaController.java       # Ollama控制器
│   │   ├── core/                           # 核心功能
│   │   │   └── RedisCache.java            # Redis缓存
│   │   ├── entity/                         # 实体类
│   │   │   ├── User.java                  # 用户实体
│   │   │   ├── ChatHistory.java           # 聊天历史
│   │   │   ├── ChatMessage.java           # 聊天消息
│   │   │   ├── Course.java                # 课程实体
│   │   │   └── School.java                # 学校实体
│   │   ├── exception/                      # 异常处理
│   │   │   ├── BizException.java          # 业务异常
│   │   │   ├── BizExceptionEnume.java     # 异常枚举
│   │   │   └── GlobalExceptionHandler.java # 全局异常处理
│   │   ├── interceptor/                    # 拦截器
│   │   │   └── MyHandlerIntercepter.java  # JWT拦截器
│   │   ├── mapper/                         # 数据访问层
│   │   │   ├── UserMapper.java            # 用户Mapper
│   │   │   ├── ChatHistoryMapper.java     # 历史Mapper
│   │   │   └── ChatMessageMapper.java     # 消息Mapper
│   │   ├── model/                          # 模型适配
│   │   │   └── AlibabaOpenAiChatModel.java # 阿里云模型
│   │   ├── properties/                     # 配置属性
│   │   │   └── JwtProperties.java         # JWT属性
│   │   └── service/                        # 服务层
│   │       ├── IAiService.java            # AI服务接口
│   │       ├── IUserService.java          # 用户服务接口
│   │       └── Impl/                      # 实现类
│   │           ├── AiService.java         # AI服务实现
│   │           └── UserService.java       # 用户服务实现
│   └── resources/
│       ├── application.yaml                # 主配置
│       ├── application-dev.yaml            # 开发配置
│       └── application-prod.yaml           # 生产配置
├── pom.xml                                  # Maven依赖
└── sql/
    └── ai-chat-web.sql                      # 数据库脚本
```

### 3.3 分层架构

```
┌─────────────────────────────────────────────────────┐
│                   Controller层                       │
│  - 接收HTTP请求                                      │
│  - 参数验证                                          │
│  - 调用Service                                       │
│  - 返回响应                                          │
└──────────────────────┬──────────────────────────────┘
                       ↓
┌─────────────────────────────────────────────────────┐
│                    Service层                         │
│  - 业务逻辑处理                                      │
│  - 事务管理                                          │
│  - 调用Mapper                                        │
│  - 缓存处理                                          │
└──────────────────────┬──────────────────────────────┘
                       ↓
┌─────────────────────────────────────────────────────┐
│                    Mapper层                          │
│  - 数据库操作                                        │
│  - SQL映射                                           │
│  - 结果映射                                          │
└──────────────────────┬──────────────────────────────┘
                       ↓
┌─────────────────────────────────────────────────────┐
│                   Database层                         │
│  - MySQL（持久化存储）                               │
│  - Redis（缓存、会话）                               │
└─────────────────────────────────────────────────────┘
```

### 3.4 核心设计模式

#### 3.4.1 分层模式
```
用户请求 → Controller → Service → Mapper → Database
              ↓           ↓         ↓
           参数验证    业务逻辑   数据访问
```

#### 3.4.2 依赖注入模式
```java
@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {
    private final IAiService aiService;

    @PostMapping("/chat")
    public Flux<String> chat(@RequestParam String prompt) {
        return aiService.chat(prompt);
    }
}
```

#### 3.4.3 模板方法模式（MyBatis Plus）
```java
public interface UserMapper extends BaseMapper<User> {
}
```

#### 3.4.4 策略模式（AI模型切换）
```java
@Configuration
public class AiConfig {
    @Bean
    @ConditionalOnProperty(name = "ai.service", havingValue = "ollama")
    public ChatModel ollamaChatModel() {
        return new OllamaChatModel();
    }

    @Bean
    @ConditionalOnProperty(name = "ai.service", havingValue = "alibaba")
    public ChatModel alibabaChatModel() {
        return new AlibabaOpenAiChatModel();
    }
}
```

---

## 4. 数据库设计

### 4.1 ER图

```
┌────────────┐          ┌─────────────┐          ┌─────────────┐
│    User    │          │ ChatHistory │          │ ChatMessage │
│────────────│          │─────────────│          │─────────────│
│ id (PK)    │1       * │ id (PK)     │1       * │ id (PK)     │
│ username   │──────────│ user_id(FK) │──────────│ conversation│
│ password   │          │ conversation│          │ _id (FK)    │
│ email      │          │ _id         │          │ content     │
│ phone      │          │ message_    │          │ role        │
│ created_   │          │ title       │          │ sent_time   │
│ time       │          │ create_time │          │ model       │
│ updated_   │          │ last_active │          │ tokens      │
│ time       │          │ _time       │          │ user_id(FK) │
└────────────┘          └─────────────┘          └─────────────┘
      │1
      │
      │*
┌────────────┐          ┌─────────────┐
│CourseReser │          │   Course    │
│vation      │          │─────────────│
│────────────│          │ id (PK)     │
│ id (PK)    │*       1 │ name        │
│ user_id(FK)│──────────│ edu         │
│ course_id  │          │ type        │
│ (FK)       │          │ price       │
│ reserved_  │          │ duration    │
│ time       │          └─────────────┘
└────────────┘
```

### 4.2 核心表设计

#### 4.2.1 user（用户表）
```sql
CREATE TABLE user (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20) UNIQUE,
    created_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active TINYINT(1) DEFAULT 1,
    last_login TIMESTAMP
);
```

#### 4.2.2 chat_history（聊天历史表）
```sql
CREATE TABLE chat_history (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    conversation_id VARCHAR(64) NOT NULL,
    user_id VARCHAR(64),
    message_title VARCHAR(255) DEFAULT '新对话',
    create_time DATETIME,
    last_active_time DATETIME,
    INDEX idx_user_id (user_id),
    INDEX idx_conversation_id (conversation_id)
);
```

#### 4.2.3 chat_message（聊天消息表）
```sql
CREATE TABLE chat_message (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    conversation_id VARCHAR(255),
    content TEXT,
    role ENUM('user', 'assistant', 'ai'),
    sent_time DATETIME,
    model VARCHAR(50),
    tokens INT,
    user_id INT,
    INDEX idx_conversation_id (conversation_id),
    INDEX idx_user_id (user_id)
);
```

### 4.3 索引策略

| 表名 | 索引字段 | 索引类型 | 说明 |
|------|----------|----------|------|
| user | username | UNIQUE | 用户名唯一索引 |
| user | email | UNIQUE | 邮箱唯一索引 |
| chat_history | user_id | INDEX | 查询用户历史 |
| chat_history | conversation_id | INDEX | 查询会话 |
| chat_message | conversation_id | INDEX | 查询会话消息 |
| chat_message | user_id | INDEX | 查询用户消息 |

---

## 5. AI模型集成架构

### 5.1 模型架构图

```
┌────────────────────────────────────────────────────┐
│              Spring AI ChatClient                  │
│  ┌────────────────────────────────────────────┐   │
│  │         Unified ChatClient API             │   │
│  └───────────────┬────────────────────────────┘   │
│                  │                                 │
│       ┌──────────┴──────────┐                     │
│       │                     │                     │
│  ┌────▼─────┐        ┌─────▼────┐                │
│  │ Ollama   │        │ Alibaba  │                │
│  │ Adapter  │        │ Adapter  │                │
│  └────┬─────┘        └─────┬────┘                │
│       │                    │                      │
└───────┼────────────────────┼──────────────────────┘
        │                    │
        │                    │
┌───────▼────────┐   ┌───────▼───────┐
│  Ollama API    │   │  阿里云百炼    │
│  (本地11434)   │   │  (云端API)    │
│  ┌──────────┐  │   │  ┌─────────┐  │
│  │deepseek  │  │   │  │qwen-    │  │
│  │:7b       │  │   │  │turbo    │  │
│  └──────────┘  │   │  └─────────┘  │
│  ┌──────────┐  │   │  ┌─────────┐  │
│  │deepseek- │  │   │  │qwen-max │  │
│  │r1:latest │  │   │  └─────────┘  │
│  └──────────┘  │   │  ┌─────────┐  │
│                │   │  │qwen-vl- │  │
│                │   │  │max      │  │
│                │   │  └─────────┘  │
└────────────────┘   └───────────────┘
```

### 5.2 模型选择策略

```java
Flux<String> chat(String prompt, Boolean deep) {
    ChatClient client;

    if (deep) {
        client = ollamaChatClient.withModel("deepseek-r1:latest");
    } else if (aiService == "ollama") {
        client = ollamaChatClient.withModel("deepseek:7b");
    } else {
        client = alibabaChatClient.withModel("qwen-turbo-latest");
    }

    return client.prompt(prompt).stream().content();
}
```

### 5.3 流式输出架构

```
用户输入
  ↓
后端接收请求
  ↓
构建ChatClient（选择模型）
  ↓
调用 .stream().content()
  ↓
返回 Flux<String>（响应式流）
  ↓
Spring WebFlux逐段输出
  ↓
前端Fetch API接收流
  ↓
TextDecoder解码
  ↓
实时更新UI
```

---

## 6. 安全架构

### 6.1 认证授权流程

```
┌────────────┐
│ 用户登录    │
└──────┬─────┘
       ↓
┌──────────────────┐
│ 验证用户名密码    │
└──────┬───────────┘
       ↓
┌──────────────────┐
│ 生成JWT Token    │
│ (有效期24小时)    │
└──────┬───────────┘
       ↓
┌──────────────────┐
│ 返回Token给前端  │
└──────┬───────────┘
       ↓
┌──────────────────┐
│ 前端存储Token    │
│ (localStorage)   │
└──────┬───────────┘
       ↓
┌──────────────────┐
│ 后续请求携带Token│
│ Header:          │
│ Authorization    │
└──────┬───────────┘
       ↓
┌──────────────────┐
│ 后端拦截器验证   │
│ Token有效性      │
└──────┬───────────┘
       ↓
   ┌───┴───┐
   │有效？  │
   └───┬───┘
   Yes │  No
       ↓   ↓
  ┌────┐  ┌─────┐
  │放行│  │401  │
  └────┘  └─────┘
```

### 6.2 JWT配置

```yaml
campus:
  jwt:
    secret-key: campus                # 密钥
    ttl-millis: 86400000              # 有效期24小时
    token-name: Authorization         # Token名称
```

### 6.3 安全防护措施

| 威胁 | 防护措施 |
|------|----------|
| XSS攻击 | DOMPurify清理用户输入 |
| SQL注入 | MyBatis Plus参数化查询 |
| CSRF攻击 | JWT Token验证 |
| 暴力破解 | 验证码 + 速率限制（待实现） |
| 敏感信息泄露 | 密码BCrypt加密存储 |

---

## 7. 缓存架构

### 7.1 Redis缓存策略

```
┌────────────────────────────────────────┐
│            应用层                       │
└────────────┬───────────────────────────┘
             ↓
      ┌──────────────┐
      │ 查询请求      │
      └──────┬───────┘
             ↓
      ┌──────────────┐
      │ 检查Redis     │
      └──────┬───────┘
             ↓
        ┌────┴────┐
        │ 命中？   │
        └────┬────┘
     Yes │    │ No
         ↓    ↓
    ┌────┐  ┌──────────┐
    │返回│  │查询MySQL │
    └────┘  └────┬─────┘
                 ↓
            ┌─────────┐
            │写入Redis │
            └────┬────┘
                 ↓
            ┌────────┐
            │ 返回   │
            └────────┘
```

### 7.2 缓存key设计

| 业务 | Key格式 | 过期时间 |
|------|---------|----------|
| 用户信息 | `user:info:{userId}` | 30分钟 |
| 聊天历史 | `chat:history:{userId}` | 10分钟 |
| 会话消息 | `chat:messages:{conversationId}` | 30分钟 |
| 验证码 | `captcha:{uuid}` | 5分钟 |

### 7.3 缓存更新策略

- **写穿（Write Through）**：写入数据库后立即写入缓存
- **失效（Cache Invalidation）**：数据更新时删除缓存
- **过期（Expiration）**：设置合理的过期时间

---

## 8. 性能优化

### 8.1 前端优化

| 优化项 | 方案 | 效果 |
|--------|------|------|
| 图片加载 | 图片压缩（80%质量） | 减少50%文件大小 |
| 代码分割 | Vite自动代码分割 | 首屏加载加快 |
| 路由懒加载 | Vue Router动态导入 | 按需加载 |
| 组件缓存 | keep-alive | 避免重复渲染 |
| 防抖节流 | 输入防抖、滚动节流 | 减少不必要请求 |

### 8.2 后端优化

| 优化项 | 方案 | 效果 |
|--------|------|------|
| 数据库查询 | 索引优化 | 查询速度提升10倍 |
| 缓存 | Redis缓存热点数据 | 减少数据库压力 |
| 连接池 | Druid连接池 | 提高并发性能 |
| 异步处理 | Spring WebFlux | 提高吞吐量 |
| 分页查询 | MyBatis Plus分页 | 减少内存占用 |

---

## 9. 扩展性设计

### 9.1 水平扩展

```
┌─────────────┐
│  Nginx LB   │
└──────┬──────┘
       │
   ┌───┴───┐
   │       │
   ↓       ↓
┌─────┐ ┌─────┐
│App 1│ │App 2│
└──┬──┘ └──┬──┘
   │       │
   └───┬───┘
       ↓
┌──────────────┐
│ Redis Cluster│
└──────────────┘
       ↓
┌──────────────┐
│MySQL Master  │
│   + Slave    │
└──────────────┘
```

### 9.2 模块扩展

- **新增AI模型**：实现ChatModel接口，配置Bean
- **新增功能模块**：遵循分层架构，独立Service
- **新增数据源**：MyBatis Plus多数据源配置

---

## 10. 监控与日志

### 10.1 日志架构

```
应用日志 → Logback → 文件存储
                    ↓
              ELK Stack（待实现）
              - Elasticsearch（存储）
              - Logstash（收集）
              - Kibana（可视化）
```

### 10.2 监控指标

| 指标 | 工具 | 说明 |
|------|------|------|
| 应用性能 | Spring Boot Actuator | JVM、线程、内存 |
| 接口响应时间 | 日志记录 | API性能分析 |
| 数据库性能 | MySQL慢查询日志 | SQL优化 |
| Redis性能 | Redis Monitor | 缓存命中率 |

---

## 11. 部署架构

### 11.1 开发环境

```
开发机
  ↓
前端：npm run dev（http://localhost:5173）
后端：mvn spring-boot:run（http://localhost:8080）
MySQL：localhost:3306
Redis：localhost:6379
Ollama：localhost:11434
```

### 11.2 生产环境（建议）

```
┌────────────────────────────────────────┐
│              CDN（静态资源）            │
└────────────────┬───────────────────────┘
                 ↓
┌────────────────────────────────────────┐
│              Nginx（反向代理）          │
│  - 静态资源服务                         │
│  - 负载均衡                             │
│  - HTTPS终端                            │
└────────────────┬───────────────────────┘
                 ↓
        ┌────────┴────────┐
        ↓                 ↓
┌──────────────┐  ┌──────────────┐
│ Spring Boot  │  │ Spring Boot  │
│  Instance 1  │  │  Instance 2  │
└──────┬───────┘  └──────┬───────┘
       │                 │
       └────────┬────────┘
                ↓
       ┌────────────────┐
       │ Redis Cluster  │
       └────────────────┘
                ↓
       ┌────────────────┐
       │ MySQL Master   │
       │   + Slaves     │
       └────────────────┘
```

---

## 12. 技术决策

### 12.1 为什么选择Vue 3？
- 组合式API提供更好的逻辑复用
- 性能优于Vue 2
- TypeScript支持更好（可选）
- 生态成熟

### 12.2 为什么选择Spring Boot 3？
- JDK 21长期支持
- 性能提升
- Spring AI集成方便
- 响应式编程支持

### 12.3 为什么选择MyBatis Plus？
- 简化CRUD操作
- 代码生成器
- 分页插件
- 与Spring Boot无缝集成

### 12.4 为什么选择Redis？
- 高性能缓存
- 丰富的数据结构
- 持久化支持
- 分布式会话

---

**文档版本**：v1.0
**最后更新**：2025-10-25
**维护者**：开发团队
**状态**：初始版本
