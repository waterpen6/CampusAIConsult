# 国际化功能安装和使用说明

## 快速开始

### 1. 安装依赖

```bash
cd ai-chat-web
pnpm install
```

这将自动安装 `vue-i18n@9` 依赖。

### 2. 查看效果

启动项目后，顶部导航栏右侧会显示语言切换器。

默认语言：**English (en)**

### 3. 切换语言

点击语言切换器，选择对应语言：
- 🇺🇸 English
- 🇨🇳 中文

语言偏好会自动保存到浏览器localStorage。

---

## 核心功能

### ✅ 已实现

1. **优雅的语言切换器**
   - 位置：顶部导航栏右侧
   - 设计：绿色主题，符合项目UI风格
   - 交互：下拉菜单，点击外部自动关闭
   - 持久化：自动保存到localStorage

2. **AI语言自适应**
   - 英文环境：AI自动用英文回答
   - 中文环境：AI使用中文回答
   - 实现方式：自动在prompt前添加语言提示词

3. **完整的语言包**
   - 英文语言包：`src/i18n/locales/en.js`
   - 中文语言包：`src/i18n/locales/zh.js`
   - 包含10+个模块，100+条翻译

---

## 文件结构

```
ai-chat-web/src/
├── i18n/
│   ├── index.js              # i18n配置入口
│   └── locales/
│       ├── en.js             # 英文语言包 ⭐
│       └── zh.js             # 中文语言包 ⭐
├── components/
│   └── LanguageSwitcher.vue  # 语言切换组件 ⭐
├── layout/top/
│   └── index.vue             # 顶部布局（已集成语言切换器）
└── stores/modules/
    └── ai-store.js           # AI Store（已添加语言提示词）
```

---

## 使用示例

### 在模板中使用

```vue
<template>
  <h1>{{ $t('layout.title') }}</h1>
  <button>{{ $t('common.confirm') }}</button>
</template>
```

### 在脚本中使用

```vue
<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

ElMessage.success(t('auth.loginSuccess'))
</script>
```

### 带参数插值

```vue
<template>
  <p>{{ $t('chat.maxFilesExceeded', { count: 5 }) }}</p>
  <!-- 输出：Maximum 5 files allowed -->
</template>
```

---

## 待完成任务

以下页面需要手动添加国际化支持（参考 `docs/i18n_guide.md`）：

- [ ] 登录页面
- [ ] 注册页面
- [ ] AI聊天主页
- [ ] 侧边栏组件
- [ ] 底部组件

---

## 详细文档

完整的使用指南和最佳实践，请查看：

📖 **[国际化使用指南](../docs/i18n_guide.md)**

包含：
- 详细的API使用说明
- 实战示例代码
- 最佳实践建议
- 常见问题解答
- 完整的语言包说明

---

## 技术栈

- **Vue I18n 9.x** - 官方国际化解决方案
- **Composition API** - 现代化的Vue 3写法
- **localStorage** - 语言偏好持久化

---

## 支持

遇到问题？
1. 查看 `docs/i18n_guide.md`
2. 查看 Vue I18n官方文档：https://vue-i18n.intlify.dev/
3. 查看开发日志：`docs/development_log.md`

---

**最后更新**：2025-10-25
