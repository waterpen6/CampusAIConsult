# CampusAIConsult 国际化(i18n)使用指南

## 概述

项目已集成Vue I18n国际化框架，支持中英文切换。默认语言为**英文(en)**，用户可通过顶部右侧的语言切换器自由切换。

## 快速开始

### 1. 安装依赖

```bash
cd ai-chat-web
pnpm install
# 这将自动安装 vue-i18n@9
```

### 2. 已完成的配置

#### 2.1 核心文件结构

```
ai-chat-web/src/
├── i18n/
│   ├── index.js           # i18n配置入口
│   └── locales/
│       ├── en.js          # 英文语言包
│       └── zh.js          # 中文语言包
├── components/
│   └── LanguageSwitcher.vue  # 语言切换组件
└── main.js                # 已集成i18n
```

#### 2.2 语言切换器

位置：顶部导航栏右侧

特性：
- 优雅的下拉菜单设计
- 国旗emoji标识
- 绿色主题配色，符合项目UI风格
- 自动保存到localStorage
- 点击外部自动关闭

#### 2.3 AI语言自适应

- 英文环境：AI自动用英文回答（在prompt前添加"Please respond in English."）
- 中文环境：AI正常使用中文回答

---

## 如何在页面中使用国际化

### 方式一：在Template中使用

```vue
<template>
  <div>
    <h1>{{ $t('layout.title') }}</h1>
    <button>{{ $t('common.confirm') }}</button>
    <p>{{ $t('chat.welcome') }}</p>
  </div>
</template>
```

### 方式二：在Script中使用

```vue
<script setup>
import { useI18n } from 'vue-i18n'

const { t, locale } = useI18n()

const showMessage = () => {
  ElMessage.success(t('auth.loginSuccess'))
}

const currentLang = locale.value // 'en' 或 'zh'
</script>

<template>
  <div>
    <p>{{ t('user.profile') }}</p>
    <button @click="showMessage">{{ t('common.submit') }}</button>
  </div>
</template>
```

### 方式三：动态参数插值

```vue
<template>
  <!-- 使用 {count} 占位符 -->
  <p>{{ $t('chat.maxFilesExceeded', { count: 5 }) }}</p>
  <!-- 输出：Maximum 5 files allowed (英文) -->
  <!-- 输出：最多只能上传5个文件 (中文) -->

  <p>{{ $t('history.total', { count: totalRecords }) }}</p>
</template>

<script setup>
const totalRecords = ref(25)
</script>
```

---

## 语言包说明

### 英文语言包 (`en.js`)

包含以下模块：

| 模块 | 说明 | 示例key |
|------|------|---------|
| common | 通用文字 | `common.confirm`, `common.cancel` |
| auth | 认证相关 | `auth.login`, `auth.register` |
| layout | 布局文字 | `layout.title`, `layout.userInfo` |
| chat | 聊天功能 | `chat.send`, `chat.newConversation` |
| model | AI模型 | `model.qwenTurbo`, `model.deepseek` |
| user | 用户信息 | `user.profile`, `user.editProfile` |
| history | 历史记录 | `history.today`, `history.yesterday` |
| error | 错误信息 | `error.400`, `error.network` |
| validation | 表单验证 | `validation.required`, `validation.email` |
| time | 时间格式 | `time.justNow`, `time.hoursAgo` |

### 中文语言包 (`zh.js`)

与英文语言包结构完全一致，确保key对应。

---

## 实战示例

### 示例1：修改登录页面

**修改前：**
```vue
<template>
  <div class="login-form">
    <h1>用户登录</h1>
    <el-form-item label="用户名">
      <el-input placeholder="请输入用户名" />
    </el-form-item>
    <el-button>登录</el-button>
  </div>
</template>
```

**修改后：**
```vue
<template>
  <div class="login-form">
    <h1>{{ $t('auth.login') }}</h1>
    <el-form-item :label="$t('auth.username')">
      <el-input :placeholder="$t('auth.usernamePlaceholder')" />
    </el-form-item>
    <el-button>{{ $t('auth.login') }}</el-button>
  </div>
</template>
```

### 示例2：修改消息提示

**修改前：**
```javascript
const onSubmit = async () => {
  if (!username.value) {
    ElMessage.error('用户名不能为空')
    return
  }
  ElMessage.success('登录成功')
}
```

**修改后：**
```javascript
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const onSubmit = async () => {
  if (!username.value) {
    ElMessage.error(t('auth.usernameRequired'))
    return
  }
  ElMessage.success(t('auth.loginSuccess'))
}
```

### 示例3：修改表单验证规则

**修改前：**
```javascript
const rules = {
  username: [
    { required: true, message: '用户名不能为空', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }
  ]
}
```

**修改后：**
```javascript
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const rules = computed(() => ({
  username: [
    { required: true, message: t('auth.usernameRequired'), trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: t('auth.emailInvalid'), trigger: 'blur' }
  ]
}))
```

### 示例4：Element Plus组件国际化

```vue
<template>
  <el-button>{{ $t('common.submit') }}</el-button>
  <el-dialog :title="$t('chat.newConversation')">
    <span>{{ $t('chat.conversationTitle') }}</span>
  </el-dialog>

  <el-popconfirm
    :title="$t('chat.deleteConfirm')"
    :confirm-button-text="$t('common.confirm')"
    :cancel-button-text="$t('common.cancel')"
  >
    <template #reference>
      <el-button>{{ $t('common.delete') }}</el-button>
    </template>
  </el-popconfirm>
</template>
```

---

## 添加新语言key

### 1. 在语言包中添加key

**英文 (`en.js`)：**
```javascript
export default {
  myModule: {
    hello: 'Hello, {name}!',
    goodbye: 'Goodbye'
  }
}
```

**中文 (`zh.js`)：**
```javascript
export default {
  myModule: {
    hello: '你好，{name}！',
    goodbye: '再见'
  }
}
```

### 2. 在页面中使用

```vue
<template>
  <p>{{ $t('myModule.hello', { name: 'Alice' }) }}</p>
  <p>{{ $t('myModule.goodbye') }}</p>
</template>
```

---

## 待完成任务清单

以下页面和组件需要手动添加国际化支持：

### 高优先级

- [x] 顶部导航栏 (`layout/top/index.vue`) - 已添加语言切换器
- [ ] 登录页面 (`views/login/index.vue`)
- [ ] 注册页面 (`views/register/index.vue`)
- [ ] AI聊天主页 (`views/AiChat/index.vue`)

### 中优先级

- [ ] 侧边栏组件 (`layout/side/`)
  - [ ] 用户信息 (`user-info.vue`)
  - [ ] 历史记录 (`history-record.vue`)
  - [ ] 创建对话 (`create-dialog.vue`)

- [ ] 底部组件 (`layout/footer/components/`)
  - [ ] AI服务选择 (`ai-service.vue`)
  - [ ] 深度思考切换 (`deep-think.vue`)
  - [ ] 文件上传 (`upload.vue`)
  - [ ] 模型选择 (`ollama.vue`)

### 低优先级

- [ ] PDF对话页面 (`views/ChatPDF/`)
- [ ] 功能列表页面 (`views/FunctionList/`)
- [ ] 其他通用组件

---

## 最佳实践

### 1. 命名规范

- 使用小驼峰命名：`loginSuccess` ✅
- 避免使用中划线：`login-success` ❌
- 模块名使用单数：`auth` ✅，避免 `auths` ❌

### 2. key组织

```javascript
// 推荐：按功能模块组织
{
  auth: {
    login: 'Login',
    register: 'Register'
  },
  user: {
    profile: 'Profile',
    settings: 'Settings'
  }
}

// 不推荐：扁平化结构
{
  authLogin: 'Login',
  authRegister: 'Register',
  userProfile: 'Profile'
}
```

### 3. 避免硬编码

**不推荐：**
```vue
<el-button>{{ locale.value === 'en' ? 'Confirm' : '确认' }}</el-button>
```

**推荐：**
```vue
<el-button>{{ $t('common.confirm') }}</el-button>
```

### 4. 动态内容处理

```javascript
// 使用参数插值，而非字符串拼接
t('validation.minLength', { field: t('auth.username'), min: 6 })
// 输出：Username must be at least 6 characters
```

---

## 常见问题

### Q1: 如何切换语言？

A: 点击顶部右侧的语言切换器，选择对应语言即可。语言偏好会自动保存到localStorage。

### Q2: AI的回复语言如何控制？

A: 系统会自动在英文环境下添加"Please respond in English."前缀到prompt中，AI会自动使用英文回答。

### Q3: 如何获取当前语言？

A: 使用 `locale.value`：

```javascript
import { useI18n } from 'vue-i18n'

const { locale } = useI18n()
console.log(locale.value) // 'en' 或 'zh'
```

### Q4: Element Plus组件如何国际化？

A: Element Plus组件的文本需要手动传入i18n的翻译：

```vue
<el-button :loading-text="$t('common.loading')">
  {{ $t('common.submit') }}
</el-button>
```

### Q5: 如何测试国际化？

1. 切换语言，检查所有文字是否正确翻译
2. 测试AI回复是否使用正确的语言
3. 检查表单验证消息
4. 测试Element Plus组件的提示信息

---

## package.json 依赖

请确保以下依赖已添加：

```json
{
  "dependencies": {
    "vue-i18n": "^9.0.0"
  }
}
```

安装命令：
```bash
pnpm add vue-i18n@9
```

---

## 技术支持

- Vue I18n文档：https://vue-i18n.intlify.dev/
- 项目文档：`docs/` 目录
- 开发日志：`docs/development_log.md`

---

**文档版本**：v1.0
**最后更新**：2025-10-25
**维护者**：开发团队
