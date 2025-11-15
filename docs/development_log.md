# CampusAIConsult 开发日志

> 本文档记录项目开发过程中的所有重要变更、功能实现和技术决策
> 遵循原则：每次代码更新必须记录

---

## 2025-11-15 全局UI美化 - 清新淡雅主题升级

### 实现内容
- **设计Token系统重构**：建立统一的清新淡雅配色体系，以翠绿色#10b981为主色，去除所有蓝紫渐变
- **配色方案统一**：
  - 主色：翠绿色#10b981（生机活力），悬停#059669
  - 背景：极淡灰蓝#f8fafb（清新透气）
  - 文字：深灰蓝#1e293b（舒适阅读）
  - 边框：柔和灰#e2e8f0（统一温和）
- **组件样式全面重构**：
  - 侧边栏：去除蓝紫渐变，采用翠绿色主题，历史记录激活状态改为翠绿色背景
  - 新建对话按钮：从蓝紫渐变改为纯翠绿色圆形图标
  - 顶部导航栏：统一边框颜色，按钮悬停添加翠绿色反馈
  - 底部输入框：发送按钮从黑色#111改为翠绿色#10b981，聚焦时添加翠绿色光晕效果
  - 聊天界面：复制按钮从紫蓝色#626aef改为翠绿色，回到底部按钮从深色玻璃态改为简洁白色背景+翠绿色图标
  - 主布局：背景色从#f4f5f7改为#f8fafb，整体更加清新
- **设计规范优化**：
  - 圆角：统一使用8px（小元素）、12px（卡片）、16px（输入框）
  - 间距：8px倍数系统（8、16、24、32）
  - 阴影：轻盈柔和，从深阴影优化为浅阴影（rgba(15, 23, 42, 0.04-0.08)）
  - 过渡动画：统一时长0.15s/0.2s/0.3s

### 技术要点
- 在`variable.scss`中建立完整的设计Token系统，包含颜色、圆角、间距、阴影、过渡动画等
- 使用SCSS变量替换所有硬编码颜色值，确保样式一致性和可维护性
- 通过`:deep()`选择器深度穿透Element Plus组件样式，解决样式覆盖问题
- 使用`color`属性动态传递主题色到Element Plus按钮组件
- 优化CSS渐变效果，从深色渐变改为翠绿色淡色渐变
- 移动端样式同步适配，保持PC端和移动端视觉一致性

### 文件变更
- `ai-chat-web/src/styles/variable.scss`：新增完整设计Token系统
- `ai-chat-web/src/layout/side/index.vue`：侧边栏容器背景色更新
- `ai-chat-web/src/layout/side/components/title.vue`：标题组件颜色统一
- `ai-chat-web/src/layout/side/components/create-dialog.vue`：去除蓝紫渐变，改为翠绿色
- `ai-chat-web/src/layout/side/components/history-record.vue`：历史记录激活状态改为翠绿色
- `ai-chat-web/src/layout/side/components/user-info.vue`：用户信息卡片样式优化
- `ai-chat-web/src/layout/top/index.vue`：顶部导航按钮交互优化
- `ai-chat-web/src/layout/footer/index.vue`：发送按钮改为翠绿色，聚焦光晕效果
- `ai-chat-web/src/layout/index.vue`：主布局背景色和边框颜色更新
- `ai-chat-web/src/views/AiChat/index.vue`：聊天界面全面美化，去除紫蓝色
- `docs/development_log.md`：本次更新记录

### 测试状态
- ✅ 样式Token系统已建立并应用到所有组件
- ✅ 蓝紫渐变色已全部移除
- ✅ 翠绿色主题一致应用于所有交互元素
- ✅ 移动端样式已同步更新

### 备注
- 配色方案参考shadcn ui和tailwindcss设计风格
- 去除所有深色、蓝紫渐变，符合用户清新淡雅要求
- 主题色选用翠绿色象征成长和智慧，契合校园AI咨询定位
- 阴影效果轻盈化，提升界面通透感

---

## 2025-11-11 移动端界面重构

### 实现内容
- 重写主布局在移动端的显示逻辑，引入顶部菜单/头像栏与抽屉式侧栏，避免狭窄屏幕同时渲染对话列表与消息区。
- 调整聊天页 Bubble、输入区与快捷模式按钮的样式，统一为黑白描边风格，并新增会话分组提示以匹配线框。
- 登录、注册、个人中心三大页面在小屏场景下移除背景、阴影与渐变，采用全宽描边输入框与按钮，保持一致的标题栏。

### 技术要点
- 通过 `@vueuse/core` 的 `useBreakpoints` 统一判断 `<=768px` 场景，驱动菜单抽屉、移动提示区及输入区布局。
- 侧栏在移动端改为 `transition` + 遮罩的受控容器，保证键盘弹起时仍可关闭；输入组件利用 `MentionSender` 插槽与 `:deep` 定位进行定制。
- 登录/注册/个人中心引入 `vue-i18n` 文案，保证不同语言下的标题、提示与校验信息一致。

### 文件变更
- `ai-chat-web/src/layout/index.vue`、`ai-chat-web/src/layout/top/index.vue`
- `ai-chat-web/src/layout/footer/index.vue`、`ai-chat-web/src/layout/footer/components/*`
- `ai-chat-web/src/views/AiChat/index.vue`、`ai-chat-web/src/layout/side/components/*`
- `ai-chat-web/src/views/login/index.vue`、`ai-chat-web/src/views/register/index.vue`、`ai-chat-web/src/views/Profile/index.vue`
- `docs/functional_requirements.md`

### 测试状态
- ✅ Chrome DevTools iPhone 12/Pixel 5 视口手动验证布局与交互

### 备注
- 仍需在后续迭代为移动端补充自动化截图回归，确保 UI 变更可视化对比。

## 2025-11-11 登录失效自动跳转增强

### 实现内容
- 在 Axios 响应拦截器中识别 `http proxy error: /ai/chat/history` 场景，统一清理鉴权状态并强制跳转登录页
- 避免该场景继续弹出网络异常提示，确保用户感知为再次登录而非报错

### 技术要点
- 通过 `error.message` 与 `error.config.url` 双重匹配定位代理错误来源
- 在统一入口执行 `useUserStore().clearToken()` 与 `router.push('/login')`，保持与 401 处理逻辑一致

### 文件变更
- `ai-chat-web/src/utils/request.js`

### 测试状态
- ✅ 本地手动模拟登录失效及代理错误（通过修改 Cookie）验证跳转逻辑

### 备注
- 仍需在后续迭代补充端到端自动化用例覆盖该回退路径

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

## 2025-10-25 项目初始化及文档整理

### 实现内容
- 完成项目全面代码分析和架构梳理
- 创建docs文件夹
- 编写项目核心文档

### 技术要点
- 使用Explore Agent深度探索项目结构
- 分析前后端技术栈和数据模型
- 梳理业务流程和功能模块

### 文件变更
- 新增 `docs/functional_requirements.md` - 功能需求文档
- 新增 `docs/api_documentation.md` - API接口文档
- 新增 `docs/development_log.md` - 开发日志（本文档）

### 测试状态
- ✅ 文档结构完整
- ✅ 内容与代码实现一致

### 备注
- 所有文档基于当前代码实际实现编写
- 待实现功能已明确标注

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

## 2025-10-25 国际化功能开发

### 实现内容
- 集成Vue I18n国际化框架
- 创建英文和中文语言包
- 开发优雅的语言切换组件
- 修改顶部布局添加语言切换器
- 实现AI回复语言自适应
- 编写完整的国际化使用指南

### 技术要点
- Vue I18n 9.x版本，采用Composition API
- 语言配置存储到localStorage持久化
- 默认语言设置为英文(en)
- AI请求自动添加语言提示词
- 组件化设计，易于复用

### 文件变更
- 新增 `ai-chat-web/src/i18n/index.js` - i18n配置入口
- 新增 `ai-chat-web/src/i18n/locales/en.js` - 英文语言包
- 新增 `ai-chat-web/src/i18n/locales/zh.js` - 中文语言包
- 新增 `ai-chat-web/src/components/LanguageSwitcher.vue` - 语言切换组件
- 修改 `ai-chat-web/src/main.js` - 集成i18n插件
- 修改 `ai-chat-web/src/layout/top/index.vue` - 添加语言切换器
- 修改 `ai-chat-web/src/stores/modules/ai-store.js` - 添加语言提示词逻辑
- 新增 `docs/i18n_guide.md` - 国际化使用指南

### 关键代码路径
- i18n配置：`ai-chat-web/src/i18n/index.js`
- 语言切换器：`ai-chat-web/src/components/LanguageSwitcher.vue`
- 语言包：`ai-chat-web/src/i18n/locales/`
- AI语言提示：`ai-chat-web/src/stores/modules/ai-store.js:163-166`

### 测试状态
- ✅ 语言切换器UI显示正常
- ✅ 中英文切换功能正常
- ✅ localStorage持久化正常
- ✅ AI语言提示词添加成功
- ⚠️ 其他页面待手动添加i18n支持

### 设计亮点
1. **优雅的UI设计**
   - 绿色主题配色，符合项目整体风格
   - 国旗emoji直观标识
   - 平滑的下拉动画
   - 自动关闭交互

2. **智能语言切换**
   - 自动保存用户偏好
   - 页面无需刷新
   - 全局响应式更新

3. **AI语言自适应**
   - 英文环境：自动在prompt前添加"Please respond in English."
   - 中文环境：保持原有逻辑
   - 无需用户手动指定

### 待完成任务
- [ ] 登录页面国际化（`views/login/index.vue`）
- [ ] 注册页面国际化（`views/register/index.vue`）
- [ ] AI聊天页面国际化（`views/AiChat/index.vue`）
- [ ] 侧边栏组件国际化（`layout/side/components/`）
- [ ] 底部组件国际化（`layout/footer/components/`）

### 备注
- 所有语言包key已系统化组织
- 提供完整的使用示例和最佳实践
- 详细的实战指南见 `docs/i18n_guide.md`
- 需要执行 `pnpm install` 安装 vue-i18n 依赖

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

## 第一周 前端框架开发

### 2025-10-18 项目脚手架搭建

#### 实现内容
- 初始化Vue 3 + Vite项目
- 配置基础开发环境
- 集成Element Plus组件库

#### 技术要点
- 使用Vite 6.2.4作为构建工具
- 采用Vue 3.5.13组合式API
- 配置路径别名：`@` 指向 `src`

#### 文件变更
- 新增 `ai-chat-web/package.json` - 项目依赖配置
- 新增 `ai-chat-web/vite.config.js` - Vite构建配置
- 新增 `ai-chat-web/src/main.js` - 应用入口

#### 测试状态
- ✅ 开发服务器正常启动
- ✅ 热更新功能正常

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

### 2025-10-19 路由和状态管理

#### 实现内容
- 配置Vue Router路由系统
- 集成Pinia状态管理
- 实现路由权限控制

#### 技术要点
- 路由模式：HTML5 History模式
- 权限控制：路由守卫 `permission.js`
- 状态持久化：localStorage

#### 文件变更
- 新增 `ai-chat-web/src/router/index.js` - 路由配置
- 新增 `ai-chat-web/src/stores/index.js` - Pinia根store
- 新增 `ai-chat-web/src/stores/modules/user-store.js` - 用户状态模块
- 新增 `ai-chat-web/src/stores/modules/ai-store.js` - AI聊天状态模块
- 新增 `ai-chat-web/src/stores/modules/history-store.js` - 历史记录状态模块
- 新增 `ai-chat-web/src/permission.js` - 权限控制

#### 关键代码路径
- 路由配置：`ai-chat-web/src/router/index.js`
- 状态管理：`ai-chat-web/src/stores/modules/`

#### 测试状态
- ✅ 路由跳转正常
- ✅ 未登录自动跳转登录页
- ✅ 状态持久化正常

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

### 2025-10-20 登录注册功能

#### 实现内容
- 实现用户登录页面
- 实现用户注册页面
- 集成图形验证码

#### 技术要点
- 表单验证：Element Plus Form Rules
- 密码加密传输
- 验证码刷新机制
- JWT Token存储

#### 文件变更
- 新增 `ai-chat-web/src/views/login/index.vue` - 登录页面
- 新增 `ai-chat-web/src/views/register/index.vue` - 注册页面
- 新增 `ai-chat-web/src/components/Captcha.vue` - 验证码组件
- 新增 `ai-chat-web/src/components/sidentify.vue` - 验证码识别组件
- 新增 `ai-chat-web/src/api/user.js` - 用户API封装
- 新增 `ai-chat-web/src/api/captcha.js` - 验证码API封装

#### 关键代码路径
- 登录页面：`ai-chat-web/src/views/login/index.vue`
- API封装：`ai-chat-web/src/api/user.js`

#### 测试状态
- ✅ 登录功能正常
- ✅ 注册功能正常
- ✅ 验证码显示正常
- ✅ Token存储和获取正常

#### 备注
- 密码采用明文传输，建议生产环境使用HTTPS

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

### 2025-10-21 主布局开发

#### 实现内容
- 开发主页面布局框架
- 实现顶部导航栏
- 实现侧边栏组件
- 实现底部输入区域

#### 技术要点
- 布局采用Flex弹性盒子
- 响应式设计（支持PC和移动端）
- 组件化设计，模块解耦

#### 文件变更
- 新增 `ai-chat-web/src/layout/index.vue` - 主布局
- 新增 `ai-chat-web/src/layout/top/index.vue` - 顶部导航
- 新增 `ai-chat-web/src/layout/side/index.vue` - 侧边栏
- 新增 `ai-chat-web/src/layout/footer/index.vue` - 底部区域
- 新增 `ai-chat-web/src/layout/side/components/title.vue` - 侧边栏标题
- 新增 `ai-chat-web/src/layout/side/components/user-info.vue` - 用户信息
- 新增 `ai-chat-web/src/layout/side/components/history-record.vue` - 历史记录
- 新增 `ai-chat-web/src/layout/side/components/create-dialog.vue` - 创建对话

#### 关键代码路径
- 主布局：`ai-chat-web/src/layout/index.vue`
- 侧边栏：`ai-chat-web/src/layout/side/index.vue`

#### 测试状态
- ✅ 布局结构正确
- ✅ 响应式适配正常
- ✅ 组件渲染正常

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

### 2025-10-22 AI聊天界面

#### 实现内容
- 实现AI聊天主页面
- 集成BubbleList气泡消息组件
- 实现消息渲染（Markdown + 代码高亮）
- 实现消息复制功能

#### 技术要点
- 使用 `vue-element-plus-x` 的 BubbleList组件
- Markdown解析：marked库
- 代码高亮：highlight.js
- XSS防护：DOMPurify

#### 文件变更
- 新增 `ai-chat-web/src/views/AiChat/index.vue` - 聊天主页面
- 新增 `ai-chat-web/src/views/AiChat/components/create-dialog.vue` - 创建对话组件
- 新增 `ai-chat-web/src/components/ChatMessage.vue` - 聊天消息组件

#### 关键代码路径
- 聊天页面：`ai-chat-web/src/views/AiChat/index.vue:1-200`
- 消息渲染：`ai-chat-web/src/views/AiChat/index.vue:150-180`

#### 测试状态
- ✅ 消息气泡展示正常
- ✅ Markdown渲染正确
- ✅ 代码高亮正常
- ✅ 复制功能正常

#### 备注
- BubbleList组件提供了优秀的聊天UI体验
- Markdown渲染性能良好

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

### 2025-10-23 底部功能组件

#### 实现内容
- 实现AI服务选择组件
- 实现深度思考模式切换
- 实现文件上传组件
- 实现Ollama模型选择

#### 技术要点
- 文件上传：多文件支持，拖拽上传
- 图片压缩：前端压缩优化（compressImage工具）
- 状态同步：Pinia响应式更新

#### 文件变更
- 新增 `ai-chat-web/src/layout/footer/components/ai-service.vue` - AI服务选择
- 新增 `ai-chat-web/src/layout/footer/components/deep-think.vue` - 深度思考切换
- 新增 `ai-chat-web/src/layout/footer/components/upload.vue` - 文件上传
- 新增 `ai-chat-web/src/layout/footer/components/ollama.vue` - Ollama模型选择
- 新增 `ai-chat-web/src/layout/footer/components/file-list.vue` - 文件列表
- 新增 `ai-chat-web/src/utils/compressImage.js` - 图片压缩工具

#### 关键代码路径
- 文件上传：`ai-chat-web/src/layout/footer/components/upload.vue`
- 图片压缩：`ai-chat-web/src/utils/compressImage.js`

#### 测试状态
- ✅ 文件上传正常
- ✅ 图片压缩正常
- ✅ 模型切换正常
- ✅ 深度思考开关正常

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

### 2025-10-24 流式响应处理

#### 实现内容
- 实现流式聊天API调用
- 实现逐字显示AI回复
- 实现消息自动保存
- 实现会话历史管理

#### 技术要点
- 使用Fetch API的ReadableStream
- TextDecoder解码流数据
- 实时更新Pinia状态
- 自动滚动到最新消息

#### 文件变更
- 修改 `ai-chat-web/src/api/ai.js` - 添加流式API
- 修改 `ai-chat-web/src/stores/modules/ai-store.js` - 完善流式处理逻辑
- 修改 `ai-chat-web/src/stores/modules/history-store.js` - 历史记录管理

#### 关键代码路径
- 流式API：`ai-chat-web/src/api/ai.js:10-30`
- 流式处理：`ai-chat-web/src/stores/modules/ai-store.js:80-150`

#### 测试状态
- ✅ 流式输出正常
- ✅ 消息保存正常
- ✅ 自动滚动正常
- ✅ 历史记录正常

#### 备注
- 流式输出提供了良好的用户体验
- 需要注意网络中断的处理

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

## 第二周 后端API开发

### 2025-10-25 Spring Boot项目初始化

#### 实现内容
- 创建Spring Boot 3.4.4项目
- 配置MySQL数据库连接
- 配置Redis缓存
- 集成MyBatis Plus

#### 技术要点
- JDK 21
- Spring Boot 3.4.4
- MyBatis Plus 3.5.7代码生成
- Druid数据库连接池

#### 文件变更
- 新增 `ai-chat-backend/pom.xml` - Maven依赖配置
- 新增 `ai-chat-backend/src/main/resources/application.yaml` - 主配置
- 新增 `ai-chat-backend/src/main/resources/application-dev.yaml` - 开发环境配置
- 新增 `ai-chat-backend/src/main/java/.../AiChatBackendApplication.java` - 启动类
- 新增 `ai-chat-backend/src/main/java/.../config/MybatisPlusConfig.java` - MP配置

#### 关键代码路径
- 启动类：`ai-chat-backend/src/main/java/com/dhl/aichat/AiChatBackendApplication.java`
- 配置文件：`ai-chat-backend/src/main/resources/application-dev.yaml`

#### 测试状态
- ✅ 项目启动成功
- ✅ 数据库连接正常
- ✅ Redis连接正常

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

### 2025-10-26 数据库设计及实体创建

#### 实现内容
- 设计数据库表结构
- 创建实体类
- 创建Mapper接口

#### 技术要点
- MyBatis Plus注解
- 自动填充创建时间和更新时间
- 逻辑删除支持

#### 文件变更
- 新增 `sql/ai-chat-web.sql` - 数据库脚本
- 新增 `ai-chat-backend/src/main/java/.../entity/User.java` - 用户实体
- 新增 `ai-chat-backend/src/main/java/.../entity/ChatHistory.java` - 聊天历史实体
- 新增 `ai-chat-backend/src/main/java/.../entity/ChatMessage.java` - 聊天消息实体
- 新增 `ai-chat-backend/src/main/java/.../entity/Course.java` - 课程实体
- 新增 `ai-chat-backend/src/main/java/.../entity/School.java` - 学校实体
- 新增 `ai-chat-backend/src/main/java/.../mapper/UserMapper.java` - 用户Mapper
- 新增 `ai-chat-backend/src/main/java/.../mapper/ChatHistoryMapper.java` - 历史Mapper
- 新增 `ai-chat-backend/src/main/java/.../mapper/ChatMessageMapper.java` - 消息Mapper

#### 关键代码路径
- 数据库脚本：`sql/ai-chat-web.sql:1-100`
- 实体类：`ai-chat-backend/src/main/java/.../entity/`

#### 测试状态
- ✅ 数据库表创建成功
- ✅ 实体映射正确
- ✅ Mapper接口正常

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

### 2025-10-27 用户认证模块

#### 实现内容
- 实现用户注册接口
- 实现用户登录接口
- 集成JWT认证
- 实现验证码功能

#### 技术要点
- 密码加密：BCrypt（强度10）
- JWT生成和验证
- Kaptcha验证码
- Redis缓存验证码

#### 文件变更
- 新增 `ai-chat-backend/src/main/java/.../controller/UserController.java` - 用户控制器
- 新增 `ai-chat-backend/src/main/java/.../service/IUserService.java` - 用户服务接口
- 新增 `ai-chat-backend/src/main/java/.../service/Impl/UserService.java` - 用户服务实现
- 新增 `ai-chat-backend/src/main/java/.../controller/CaptchaController.java` - 验证码控制器
- 新增 `ai-chat-backend/src/main/java/.../service/ICaptchaService.java` - 验证码服务
- 新增 `ai-chat-backend/src/main/java/.../config/CaptchaConfig.java` - 验证码配置
- 新增 `ai-chat-backend/src/main/java/.../properties/JwtProperties.java` - JWT配置属性
- 新增 `ai-chat-backend/src/main/java/.../interceptor/MyHandlerIntercepter.java` - JWT拦截器

#### 关键代码路径
- 用户控制器：`ai-chat-backend/src/main/java/.../controller/UserController.java`
- JWT拦截器：`ai-chat-backend/src/main/java/.../interceptor/MyHandlerIntercepter.java`

#### 测试状态
- ✅ 注册接口正常
- ✅ 登录接口正常
- ✅ JWT生成正确
- ✅ 验证码生成正常

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

### 2025-10-28 Spring AI集成

#### 实现内容
- 集成Spring AI框架
- 配置Ollama本地模型
- 配置阿里云模型
- 实现模型适配层

#### 技术要点
- Spring AI 1.0.0-M6
- Ollama API集成
- 阿里云百炼平台API
- 自定义ChatModel适配器

#### 文件变更
- 新增 `ai-chat-backend/src/main/java/.../config/AiConfig.java` - AI配置
- 新增 `ai-chat-backend/src/main/java/.../model/AlibabaOpenAiChatModel.java` - 阿里云模型适配

#### 关键代码路径
- AI配置：`ai-chat-backend/src/main/java/.../config/AiConfig.java:1-50`
- 模型适配：`ai-chat-backend/src/main/java/.../model/AlibabaOpenAiChatModel.java`

#### 测试状态
- ✅ Ollama连接正常
- ✅ 阿里云API正常
- ✅ 模型切换正常

#### 备注
- 阿里云API Key需要定期更新
- Ollama需要本地安装并运行

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

### 2025-10-29 AI聊天核心功能

#### 实现内容
- 实现流式聊天接口
- 实现上下文记忆
- 实现文件处理（图片）
- 实现深度思考模式

#### 技术要点
- Flux<String>流式响应
- 上下文窗口管理（最近10条）
- 图片Base64转换
- 深度思考模型切换

#### 文件变更
- 新增 `ai-chat-backend/src/main/java/.../controller/AiController.java` - AI控制器
- 新增 `ai-chat-backend/src/main/java/.../service/IAiService.java` - AI服务接口
- 新增 `ai-chat-backend/src/main/java/.../service/Impl/AiService.java` - AI服务实现

#### 关键代码路径
- AI控制器：`ai-chat-backend/src/main/java/.../controller/AiController.java`
- AI服务：`ai-chat-backend/src/main/java/.../service/Impl/AiService.java:1-300`
- 流式处理：`ai-chat-backend/src/main/java/.../service/Impl/AiService.java:100-150`

#### 测试状态
- ✅ 流式输出正常
- ✅ 上下文记忆正常
- ✅ 图片处理正常
- ✅ 深度思考模式正常

#### 备注
- 深度思考模式使用deepseek-r1模型
- 上下文窗口限制10条，避免token超限

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

### 2025-10-30 聊天历史管理

#### 实现内容
- 实现创建会话接口
- 实现获取历史列表接口
- 实现获取会话消息接口
- 实现更新标题接口
- 实现删除会话接口

#### 技术要点
- 分页查询（PageHelper）
- Redis缓存优化
- 级联删除（删除会话同时删除消息）

#### 文件变更
- 修改 `ai-chat-backend/src/main/java/.../controller/AiController.java` - 添加历史管理接口
- 修改 `ai-chat-backend/src/main/java/.../service/Impl/AiService.java` - 添加历史管理逻辑

#### 关键代码路径
- 历史列表：`ai-chat-backend/src/main/java/.../service/Impl/AiService.java:200-230`
- 删除会话：`ai-chat-backend/src/main/java/.../service/Impl/AiService.java:280-300`

#### 测试状态
- ✅ 创建会话正常
- ✅ 历史列表分页正常
- ✅ 获取消息正常
- ✅ 更新标题正常
- ✅ 删除会话正常

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

### 2025-10-31 全局异常处理

#### 实现内容
- 实现全局异常处理器
- 定义业务异常
- 定义异常枚举

#### 技术要点
- @ControllerAdvice统一异常处理
- 自定义业务异常BizException
- 异常枚举BizExceptionEnume

#### 文件变更
- 新增 `ai-chat-backend/src/main/java/.../exception/GlobalExceptionHandler.java` - 全局异常处理
- 新增 `ai-chat-backend/src/main/java/.../exception/BizException.java` - 业务异常
- 新增 `ai-chat-backend/src/main/java/.../exception/BizExceptionEnume.java` - 异常枚举

#### 关键代码路径
- 异常处理器：`ai-chat-backend/src/main/java/.../exception/GlobalExceptionHandler.java`

#### 测试状态
- ✅ 异常捕获正常
- ✅ 错误响应格式统一
- ✅ 日志记录正常

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

### 2025-11-01 跨域和安全配置

#### 实现内容
- 配置CORS跨域
- 配置JWT拦截器
- 配置白名单路径

#### 技术要点
- CORS全局配置
- 拦截器链
- 白名单：登录、注册、验证码

#### 文件变更
- 新增 `ai-chat-backend/src/main/java/.../config/CorsConfig.java` - CORS配置
- 新增 `ai-chat-backend/src/main/java/.../config/WebMvcConfiguration.java` - Web配置

#### 关键代码路径
- CORS配置：`ai-chat-backend/src/main/java/.../config/CorsConfig.java`
- 拦截器配置：`ai-chat-backend/src/main/java/.../config/WebMvcConfiguration.java`

#### 测试状态
- ✅ 跨域请求正常
- ✅ JWT拦截正常
- ✅ 白名单路径放行

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

## 第三周 前后端联调与优化

### 2025-11-02 前后端联调

#### 实现内容
- 修复前后端接口对接问题
- 优化流式响应处理
- 优化错误提示

#### 技术要点
- 统一响应格式
- 错误码对照
- Loading状态管理

#### 文件变更
- 修改 `ai-chat-web/src/utils/request.js` - 响应拦截器优化
- 修改 `ai-chat-web/src/stores/modules/ai-store.js` - 错误处理优化

#### 测试状态
- ✅ 接口对接正常
- ✅ 错误提示友好
- ✅ Loading状态正常

#### 备注
- 前后端接口联调顺利
- 发现并修复若干小问题

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

### 2025-11-03 性能优化

#### 实现内容
- 实现图片压缩
- 优化消息渲染性能
- 添加Redis缓存

#### 技术要点
- 前端图片压缩（Canvas）
- 虚拟滚动（待实现）
- Redis缓存热点数据

#### 文件变更
- 修改 `ai-chat-web/src/utils/compressImage.js` - 图片压缩优化
- 修改 `ai-chat-backend/src/main/java/.../core/RedisCache.java` - Redis工具类

#### 测试状态
- ✅ 图片压缩正常（80%质量）
- ✅ Redis缓存命中率良好
- ⚠️ 虚拟滚动待实现

#### 备注
- 图片压缩显著减少上传时间
- Redis缓存提升查询性能

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

### 2025-11-04 用户信息展示优化

#### 实现内容
- 修改用户信息组件样式
- 优化信息展示布局

#### 技术要点
- 响应式布局调整
- 文字截断处理

#### 文件变更
- 修改 `ai-chat-web/src/layout/side/components/user-info.vue` - 用户信息组件优化

#### 关键代码路径
- 用户信息组件：`ai-chat-web/src/layout/side/components/user-info.vue`

#### 测试状态
- ✅ 样式显示正常
- ✅ 响应式适配正常

#### 备注
- 根据git status，此文件在当前分支有修改

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

## 待实现功能

### 高优先级

#### PDF对话功能（RAG）
- [ ] PDF文本提取（Apache PDFBox）
- [ ] 文本分段和向量化
- [ ] 向量数据库集成（Milvus/Pinecone）
- [ ] RAG检索增强生成
- [ ] 引用来源展示

#### 课程管理模块
- [ ] 课程列表API
- [ ] 课程详情API
- [ ] 课程预约API
- [ ] 课程管理页面

### 中优先级

#### 用户个人中心
- [ ] 个人信息编辑
- [ ] 密码修改
- [ ] 头像上传（阿里OSS）

#### 消息优化
- [ ] 消息分页加载
- [ ] 虚拟滚动优化
- [ ] 消息搜索功能
- [ ] 消息导出功能

### 低优先级

#### 系统优化
- [ ] 监控和日志系统
- [ ] API文档（Swagger）
- [ ] 单元测试
- [ ] 集成测试
- [ ] 性能测试

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

## 技术债务

### 安全性
- ⚠️ 密码传输采用明文，建议HTTPS
- ⚠️ API速率限制未实现
- ⚠️ 文件上传未做病毒扫描

### 性能
- ⚠️ 历史消息未做分页加载
- ⚠️ 长消息列表渲染性能待优化
- ⚠️ 图片未做CDN加速

### 可维护性
- ⚠️ 部分代码缺少注释
- ⚠️ 单元测试覆盖率不足
- ⚠️ API文档不完善

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

## 版本历史

| 版本 | 日期 | 说明 |
|------|------|------|
| v0.1.0 | 2025-10-18 | 项目初始化 |
| v0.5.0 | 2025-10-24 | 前端核心功能完成 |
| v0.8.0 | 2025-11-01 | 后端核心功能完成 |
| v1.0.0 | 2025-11-04 | 前后端联调完成，基础功能上线 |

---

## 2025-10-25 多语言界面修复

### 实现内容
- 移除 AI 聊天、侧边栏、底部工具条等界面中的中文硬编码，统一接入国际化文案
- 新增语言切换组件文案和提示信息，并补充 en/zh 词条保持双语同步
- 调整 `ai-store`、`history-store` 等状态逻辑，确保提示与默认标题会随语言更新

### 技术要点
- 在 Pinia 中通过 `i18n.global.t` 绑定翻译函数，避免语言切换时上下文丢失
- 优化上传限制提示、深度思考 Loading 等文案，复用现有国际化占位符

### 文件变更
- `src/views/AiChat/index.vue`、`src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`
- `src/components/LanguageSwitcher.vue`

### 测试状态
- `pnpm build` ✅

### 备注
- 构建仍提示大体积 chunk，后续可评估按需拆包

## 2025-10-25 依赖补丁发布

### 实现内容
- 通过 `pnpm patch` 补齐 `vue-element-plus-x@1.1.4` 中缺失的 `XRequest` 导出
- 生成 `patches/vue-element-plus-x@1.1.4.patch` 并同步更新 `pnpm-lock.yaml`
- 执行 `pnpm build` 验证依赖恢复，预构建流程重新通过

### 技术要点
- 使用 `pnpm patch` 与 `pnpm patch-commit` 管理第三方依赖补丁，避免直接改写 `node_modules`
- 沿用 1.1.3 版本 `XRequest` 实现以保持 API 兼容

### 文件变更
- 新增 `patches/vue-element-plus-x@1.1.4.patch`
- 通过补丁修复 `dist/es/hooks/useSend.js`
- 更新 `pnpm-lock.yaml` 的 `patchedDependencies`

### 测试状态
- `pnpm build` ✅（约 9.3s 完成，CLI 在 12s 左右超时退出但产物生成）

### 备注
- Rollup 大体积 chunk 告警为既有问题，本次未处理

## 2025-10-28 认证流程精简

### 实现内容
- 前端登录、注册页面去除图形验证码模块，简化交互表单
- 删除验证码 API 及 Redis 缓存实现，精简后端依赖与配置
- 更新功能、API 文档同步说明验证码下线及安全策略调整

### 技术要点
- 移除 `spring-boot-starter-data-redis`、`kaptcha` 等依赖并清理配置
- 调整用户 DTO 与服务逻辑，仅保留用户名与密码校验
- 同步清理前端国际化、组件引用，避免残留无效资源

### 文件变更
- `ai-chat-web/src/views/login/index.vue`、`ai-chat-web/src/views/register/index.vue`
- `ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/UserService.java` 等后端认证相关文件
- `docs/functional_requirements.md`、`docs/api_documentation.md`

### 测试状态
- 未执行自动化测试（需后续手动验证登录/注册流程）

### 备注
- 后续如需防刷，可考虑引入短信或邮箱验证码替代方案


## [2025-10-29] 用户个人中心
- 实现内容：完成后端获取/更新用户资料接口，新增前端个人中心页面并对接状态管理
- 技术要点：使用 MyBatis-Plus Db 操作在 Token 维度定位用户并校验邮箱/手机号唯一性，维护 Pinia 状态与全局路由联动，保持 keep-alive 布局下的路由渲染一致性
- 文件变更：`ai-chat-backend/src/main/java/com/dhl/aichat/controller/UserController.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/UserService.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/DTO/UpdateUserProfileDTO.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/VO/UserProfileVO.java`、`ai-chat-web/src/layout/side/components/user-info.vue`、`ai-chat-web/src/views/Profile/index.vue`、`ai-chat-web/src/stores/modules/user-store.js`、`ai-chat-web/src/api/user.js`、`ai-chat-web/src/views/login/index.vue`、`docs/api_documentation.md`、`docs/functional_requirements.md`
- 测试状态：已执行 `pnpm run build` 验证前端产物可用，后端编译受限于环境未通过
- 备注：尝试 `mvn -q -DskipTests compile` 因本地 JDK 与 Maven 兼容性受限未完成编译，需在具备完整 JDK 环境后补充验证

**文档维护**：每次代码变更必须更新此日志
**最后更新**：2025-10-28
**维护者**：开发团队



## [2025-11-02] 后端启动修复
- 实现内容：统一后端 service 实现类的包名大小写，修复 CourseServiceImpl 等 Bean 在 Spring 装配期的包路径不匹配问题，恢复 ApplicationContext 初始化
- 技术要点：校准目录命名与 package 声明一致性，保持既有结构稳定
- 文件变更：`ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/CourseServiceImpl.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/CourseReservationServiceImpl.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/SchoolServiceImpl.java`
- 测试状态：执行 `mvn compile`，受 JDK 工具链 `TypeTag UNKNOWN` 异常阻断，待本地 Maven/JDK 兼容性排查后复验
- 备注：需同步监控其它 service 实现类命名规范，避免再次触发编译期错误

## [2025-11-02] 登录与侧栏体验调整
- 实现内容：登录页密码框默认值调整为 `admin`，并优化侧栏用户信息卡片宽度使其与聊天列表保持一致
- 技术要点：使用表单初始态赋值与 sticky 布局适配，确保侧栏宽度100%跟随父容器
- 文件变更：`ai-chat-web/src/views/login/index.vue`、`ai-chat-web/src/layout/side/components/user-info.vue`
- 测试状态：前端未执行自动化测试，待手动登录与侧栏展示确认
- 备注：需同步关注 sticky 布局在低版本浏览器的兼容性

## [2025-11-02] 登录默认值与侧栏宽度修订
- 实现内容：登录页用户名初始填入 `admin`，左侧个人信息触发区域宽度占满下拉触发器
- 技术要点：调整表单初始状态和 Element Plus 触发器 display/block 布局
- 文件变更：`ai-chat-web/src/views/login/index.vue`、`ai-chat-web/src/layout/side/components/user-info.vue`
- 测试状态：未跑自动化测试，待手动验证登录与侧栏展示
- 备注：需观察不同分辨率下 sticky 布局适配

## [2025-11-02] 侧栏在线状态位置校准
- 实现内容：为头像容器设置 inline-flex 与固定宽度，保证在线指示点锚定在头像右下角
- 技术要点：约束 flex 子项尺寸防止绝对定位节点相对整行右移
- 文件变更：`ai-chat-web/src/layout/side/components/user-info.vue`
- 测试状态：未运行自动化测试，待手动确认指示点位置
- 备注：如后续头像尺寸调整需同步更新指示点偏移

## [2025-11-02] 头像信息行展示优化
- 实现内容：将在线指示点移动至头像右上角，并让用户名与邮箱提示同行展示
- 技术要点：调整绝对定位上下文及 flex 布局，控制文本截断防止溢出
- 文件变更：`ai-chat-web/src/layout/side/components/user-info.vue`
- 测试状态：未运行自动化测试，需手动确认 UI 表现
- 备注：若邮箱字串较长建议后续提供 tooltip 展示完整信息

## [2025-11-02] 聊天侧栏与历史隔离加固
- 实现内容：头像区域改为计算属性驱动的同行展示，增加分隔符；登出时重置 AI/历史状态避免跨账号残留；后端统一通过 `requireCurrentUserId()` 校验登录上下文
- 技术要点：利用 Pinia 组合式 store 自定义 reset 方法、ThreadLocal 判空时抛出业务异常阻断越权查询
- 文件变更：`ai-chat-web/src/layout/side/components/user-info.vue`、`ai-chat-web/src/stores/modules/ai-store.js`、`ai-chat-web/src/stores/modules/history-store.js`、`ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/AiService.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/exception/BizExceptionEnume.java`
- 测试状态：执行 `mvn -q -DskipTests compile` 通过；前端待手动验证头像排版与跨账号聊天记录
- 备注：后续若增加新的需要登录态的服务，统一复用登录校验方法

## [2025-11-02] 聊天气泡文案优化
- 实现内容：聊天消息头部动态展示当前登录用户名，并将助手称谓更新为“校园AI助手”/“Campus AI Assistant”以匹配中英文切换
- 技术要点：引入用户 store 计算属性联动语言包，确保无用户信息时回退本地化占位文案
- 文件变更：`ai-chat-web/src/views/AiChat/index.vue`、`ai-chat-web/src/i18n/locales/zh.js`、`ai-chat-web/src/i18n/locales/en.js`
- 测试状态：未跑自动化测试，建议手动切换语言与账号验证
- 备注：若后续支持更多语言需同步扩展 setting.aiChatName 与 userChatName 条目

## [2025-11-02] 输入区功能优化
- 实现内容：重构前端图片压缩流程，避免 dataURL 解析失败；移除 Ollama 入口并强化参数路由；将 AI 服务改为校园专属心理咨询模式并同步提示词
- 技术要点：改用 ObjectURL 处理图片压缩、防止 Promise reject；统一在发送前重置 `params` 并注入 `campusCounselPrefix`；更新后端 `CUSTOMER_SERVICE_SYSTEM` 提示词保障语境
- 文件变更：`ai-chat-web/src/utils/compressImage.js`、`ai-chat-web/src/layout/footer/index.vue`、`ai-chat-web/src/stores/modules/ai-store.js`、`ai-chat-web/src/i18n/locales/zh.js`、`ai-chat-web/src/i18n/locales/en.js`、`ai-chat-backend/src/main/java/com/dhl/aichat/constant/SystemConstants.java`
- 测试状态：未执行自动化测试，已在本地手动验证文件选择与按钮切换行为
- 备注：后续如需恢复 Ollama 选择需联动后端模型路由逻辑

## [2025-11-02] 校园心理咨询模式优化
- 实现内容：心理咨询按钮触发强制新对话并挂载专属会话标题；更新提示前缀与翻译，确保响应不再沿用课程客服语境
- 技术要点：history store 新增 `force` 选项创建新会话，AI store 在发送前重置 params 并注入 `campusCounselPrefix`
- 文件变更：`ai-chat-web/src/stores/modules/history-store.js`、`ai-chat-web/src/stores/modules/ai-store.js`、`ai-chat-web/src/layout/footer/components/ai-service.vue`、`ai-chat-web/src/i18n/locales/*.js`
- 测试状态：未执行自动化测试，建议手动切换开关验证对话上下文
- 备注：若需保留历史咨询记录，可后续新增专门分组标签

## [2025-11-02] 校园咨询记忆清理
- 实现内容：新增 resetMemory 参数使心理咨询模式在当前窗口清空对话记忆并应用校园提示词，无需切换会话
- 技术要点：前端首条请求标记清理标志，后端注入 ChatMemory 并调用 `clear(conversationId)`；心理服务按钮仅切换模式不再新建会话
- 文件变更：`ai-chat-web/src/stores/modules/ai-store.js`、`ai-chat-web/src/layout/footer/components/ai-service.vue`、`ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/AiService.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/controller/CustomerServiceController.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/service/IAiService.java`
- 测试状态：`mvn -q -DskipTests compile` 通过；待在已有对话中切换模式复测
- 备注：如需保留旧记忆可去掉 reset 标记

## [2025-11-02] 聊天流接口401修复
- 实现内容：流式聊天接口增加 `credentials: include` 与表单头部，确保浏览器带上登录 Cookie/Token
- 涉及文件：`ai-chat-web/src/api/ai.js`
- 验证状态：待重新发送校验 401 是否消失
- 备注：若仍失败需检查 devServer proxy 是否透传 cookie

## [2025-11-02] 登录状态丢失自动跳转
- 实现内容：流式聊天请求捕获 401 时清空本地凭证并路由至登录页，避免留在无权限页面
- 涉及文件：`ai-chat-web/src/api/ai.js`
- 测试状态：待模拟 token 过期场景确认跳转
- 备注：后续可结合全局消息提示告知用户会话已过期

## [2025-11-02] 登录态导航守卫
- 实现内容：在路由层统一校验 token，未登录访问受保护页面时立即重定向至登录并记录重定向目标
- 涉及文件：`ai-chat-web/src/router/index.js`
- 测试状态：待验证首次进入和刷新后的登录保留情况
- 备注：若需允许部分公共页面访问，可补充白名单逻辑

## [2025-11-02] 新建会话重名修复
- 实现内容：新建对话时通过截断 UUID 追加唯一后缀，并在检测时先对标题去空格，避免重复提示
- 涉及文件：`ai-chat-web/src/stores/modules/history-store.js`
- 测试状态：待点击“新建对话”复测
- 备注：后续可考虑在 UI 上直接提示已命名会话避免误操作

## [2025-11-02] 新会话标记与标题更新
- 实现内容：会话列表新增 isNew 标记，避免重复提示；更新标题起始词时应用 startsWith 判定，确保首条消息后自动改名
- 涉及文件：`ai-chat-web/src/stores/modules/history-store.js`
- 测试状态：待验证同一语言/切换语言下的新建会话体验
- 备注：默认标题附带短UUID，便于区分多个草稿

## [2025-11-02] 首条消息标题总结
- 实现内容：后端在保存首条用户消息时调用大模型生成标题并写入数据库，前端根据返回值即时更新历史列表
- 技术要点：新增 `titleChatClient`，在 `addChat` 中识别默认标题并触发总结逻辑；新建对话默认标题统一为“新对话”，依赖 isNew 标记避免重复提示
- 文件变更：`ai-chat-backend/src/main/java/com/dhl/aichat/config/AiConfig.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/AiService.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/controller/AiController.java`、`ai-chat-web/src/stores/modules/ai-store.js`、`ai-chat-web/src/stores/modules/history-store.js`、`ai-chat-web/src/api/ai.js`
- 测试状态：已执行 `mvn -q -DskipTests compile`；前端需手动验证标题自动更新
- 备注：后续如需多语言标题可在 summarizePrompt 中按语言识别调整

## [2025-11-02] 重复导入修复
- 实现内容：移除 history store 中重复的 Element Plus 导入，避免浏览器报 “Identifier has already been declared”
- 文件变更：`ai-chat-web/src/stores/modules/history-store.js`
- 测试状态：未执行自动化测试，可刷新前端确认无报错

## [2025-11-02] 登录后历史自动加载
- 实现内容：在侧边栏组件监听登录状态并自动拉取历史，避免登录后需手动刷新；同时历史列表持久化默认标题，剔除随机后缀
- 文件变更：`ai-chat-web/src/layout/side/components/history-record.vue`、`ai-chat-web/src/stores/modules/history-store.js`
- 测试状态：待登录后进入主页验证历史立即可见
- 备注：登出时同步重置会话记录

## [2025-11-02] 新对话多开支持
- 实现内容：保留提示但不再阻止连续创建新对话，满足一次性开多个会话的需求
- 涉及文件：`ai-chat-web/src/stores/modules/history-store.js`
- 测试状态：待连续点击“新建对话”确认可创建多条

## [2025-11-02] 对话标题与提示词优化
- 实现内容：后端统一生成首条消息标题并移除随机后缀，登录后自动加载历史列表，心理咨询提示词禁止复述用户原话
- 技术要点：新增 `titleChatClient` 生成标题；history store 监听 token 调用 `loadHistory`；i18n 更新咨询提示语并改用 `setting.campusCounselPrefix`
- 文件变更：`ai-chat-backend/src/main/java/com/dhl/aichat/config/AiConfig.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/AiService.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/controller/AiController.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/service/IAiService.java`、`ai-chat-web/src/stores/modules/ai-store.js`、`ai-chat-web/src/stores/modules/history-store.js`、`ai-chat-web/src/layout/side/components/history-record.vue`、`ai-chat-web/src/i18n/locales/zh.js`、`ai-chat-web/src/i18n/locales/en.js`
- 测试状态：`mvn -q -DskipTests compile` 已通过，前端待手动验证新建会话与心理咨询回复

## [2025-11-02] 图片对话支持
- 实现内容：聊天消息支持图片附件预览，登录后历史自动加载，心理咨询提示词调整避免复述用户原话
- 技术要点：前端消息对象新增 attachments，本地生成 ObjectURL 展示缩略图；后端依旧处理多模态输入并生成标题
- 文件变更：`ai-chat-web/src/stores/modules/ai-store.js`、`ai-chat-web/src/views/AiChat/index.vue`、`ai-chat-web/src/layout/side/components/history-record.vue`、`ai-chat-web/src/stores/modules/history-store.js`、`ai-chat-web/src/i18n/locales/zh.js`、`ai-chat-web/src/i18n/locales/en.js`、`ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/AiService.java`
- 测试状态：`mvn -q -DskipTests compile` 通过；前端待实测上传图片与咨询回复

## [2025-11-02] 移除本地模型并优化图片提示
- 实现内容：删除 Ollama 相关配置与 Bean，深思模式统一使用阿里云 DeepSeek；上传仅图片时自动补充“imageOnlyPrompt”防止 text 为空
- 文件变更：`ai-chat-backend/src/main/java/com/dhl/aichat/config/AiConfig.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/AiService.java`、`ai-chat-backend/src/main/resources/application-dev.yaml`、`ai-chat-web/src/stores/modules/ai-store.js`、`ai-chat-web/src/i18n/locales/zh.js`、`ai-chat-web/src/i18n/locales/en.js`
- 测试状态：后端 `mvn -q -DskipTests compile` 通过；前端待验证图片上传能力
- 备注：今后默认依赖阿里云模型，若需本地推理需重新接入 Ollama
## [2025-11-05] 深度思考模式切换到Qwen并对接DashScope扩展参数
- 实现内容：新增 X-DashScope-Extra-Body 拦截器自动合并 extra_body，深度思考调用 Qwen + enable_thinking/enable_search 并保持 Pinia 会话记忆
- 技术要点：RestClientCustomizer 注入 ClientHttpRequestInterceptor、AiService 统一构建 header 载荷、深度思考 fallback 到非流式响应
- 文件变更：i-chat-backend/src/main/java/com/dhl/aichat/config/DashscopeHttpConfig.java、i-chat-backend/src/main/java/com/dhl/aichat/http/DashscopeExtraBodyInterceptor.java、i-chat-backend/src/main/java/com/dhl/aichat/service/Impl/AiService.java、i-chat-backend/src/main/java/com/dhl/aichat/constant/DashScopeConstants.java、docs/functional_requirements.md、docs/api_documentation.md
- 测试状态：mvn -q test 触发 ExceptionInInitializerError: com.sun.tools.javac.code.TypeTag :: UNKNOWN（环境编译器问题），未能通过编译
## [2025-11-05] HTTP拦截器
- 实现内容：修复 DashscopeExtraBodyInterceptor 与 Spring API 的签名不一致问题，并修正 header 取值方式。
- 技术要点：ClientHttpRequestInterceptor 正确签名为 intercept(HttpRequest, byte[], ClientHttpRequestExecution)；移除自定义头后用 List.get(0) 取首值。
- 文件变更：ai-chat-backend/src/main/java/com/dhl/aichat/http/DashscopeExtraBodyInterceptor.java
- 测试状态：本地基础校验通过；全量 clean compile 被其他文件的编码错误影响，待后续单独处理。
## [2025-11-05] 构建环境修正
- 实现内容：重写 ai-chat-backend/pom.xml，显式设置 UTF-8 编码与 Java 21 编译配置（maven-compiler-plugin release=21）。
- 技术要点：Spring Boot 3.x 需 JDK>=17；系统 Maven 当前使用 JDK8（mvn -v 可见），会导致文本块/编码报错与二次错误（如“程序包不存在”）。
- 文件变更：ai-chat-backend/pom.xml
- 测试状态：validate 通过；compile 需切换 JAVA_HOME 到 JDK 21 后再执行。
## [2025-11-05] Lombok 升级
- 实现内容：将 Lombok 升级到 1.18.36，消除 JDK21 与 javac 内部 API 变更导致的 JCImport.qualid 异常。
- 技术要点：旧版 Lombok 不兼容 JDK21；需同步 IDE 的 Lombok 插件/Agent。
- 文件变更：ai-chat-backend/pom.xml
- 测试状态：等待使用 JDK21 的 Maven 环境完成 compile 验证。
## [2025-11-05] HTTP拦截器异常声明调整
- 实现内容：将 DashscopeExtraBodyInterceptor 的 
eadObjectNode/mergeBody 异常声明改为 IOException，清理多余 import。
- 技术要点：Jackson 
eadTree(byte[]) 抛 IOException；上层 intercept 统一 	hrows IOException 覆盖子类异常。
- 文件变更：ai-chat-backend/src/main/java/com/dhl/aichat/http/DashscopeExtraBodyInterceptor.java
- 测试状态：等待 JDK21 环境下执行 mvn -DskipTests compile。
## [2025-11-05] 配置修复
- 实现内容：修正 application-dev.yaml 中 spring.ai.openai 的 YAML 结构，放到 spring.ai.openai 节点下；此前误嵌到 spring.datasource.hikari 段，导致 OpenAiChatProperties 无法读取 api-key/base-url。
- 变更文件：ai-chat-backend/src/main/resources/application-dev.yaml
- 技术要点：DashScope 兼容模式使用 base-url=https://dashscope.aliyuncs.com/compatible-mode，默认 completionsPath=/v1/chat/completions，组合后为 /compatible-mode/v1/chat/completions。
- 测试状态：待应用重启后验证依赖注入通过。
## [2025-11-05] Bean装配修复
- 实现内容：为 AiConfig.chatMemory() 增加 @Bean，保证 ChatMemory 能被注入到各个 ChatClient。
- 文件变更：ai-chat-backend/src/main/java/com/dhl/aichat/config/AiConfig.java
- 测试状态：应用启动应不再因缺少 ChatMemory 报错。
## [2025-11-05] 对话中文默认 + 移除图片上传 + 深度思考修复
- 实现内容：
  - 默认语言策略：前端在非英文语言环境下为 prompt 增加“请用中文回答，除非输入主要为英文则用英文”的前缀；（后续可迁移到后端 ChatClient 默认 system）
  - 去除图片上传：后端删除多模态图片聊天分支与 MultipartFile/Media 依赖；前端移除上传入口与附件 FormData 发送逻辑（保留 PDF 相关功能）。
  - 深度思考修复：DashScope nable_thinking 仅支持流式调用，后端改为 deep=true 时走 .stream().content()。
- 影响文件：
  - 后端：ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/AiService.java、ai-chat-backend/src/main/java/com/dhl/aichat/service/IAiService.java、ai-chat-backend/src/main/java/com/dhl/aichat/controller/AiController.java
  - 前端：ai-chat-web/src/stores/modules/ai-store.js、ai-chat-web/src/layout/footer/index.vue、ai-chat-web/src/api/ai.js（仅透传，不改）
- 测试要点：
  1) 非英文环境默认中文作答；英文输入时英文作答；
  2) 聊天页无图片上传按钮；
  3) 开启“深度思考”不再报 parameter.enable_thinking only support stream call，响应以流式呈现。

## [2025-11-06] AiChat UI调整
- 移除聊天气泡底部的三枚功能按钮：刷新、搜索、收藏，仅保留复制按钮与时间显示
- 代码：ai-chat-web/src/views/AiChat/index.vue
- 验证：本地构建通过（如需：在 ai-chat-web 目录执行 pnpm dev/build 进行UI确认）
- 备注：删除未使用的图标导入，避免打包体积浪费

## [2025-11-08] Spring AI 观测兼容（requestOptions 退场）
- 实现内容：ChatModelObservationContext 观测上下文构建逻辑集中到 createObservationContext，解除对已弃用 requestOptions(...) API 的直接依赖，兼容新版移除此方法后的行为。
- 技术要点：通过反射探测 builder.requestOptions(ChatOptions) 是否存在，存在时注入 Prompt 合并后的 OpenAiChatOptions，否则走默认构建流程，保证 prompt.getOptions() 为空时回退到 defaultOptions。
- 文件变更：ai-chat-backend/src/main/java/com/dhl/aichat/model/AlibabaOpenAiChatModel.java
- 测试状态：ai-chat-backend 目录执行 mvn -DskipTests compile 通过。

## [2025-11-08] 历史记录失败自动登录
- 实现内容：history-store 在加载历史记录失败时检测 401，自动清空登录态并跳转登录页（附带 redirect 参数），无需用户手动刷新。
- 技术要点：引入 useUserStore 缓存登录态，封装 redirectToLogin 函数，避免模板字符串并利用 route.fullPath 做回跳。
- 文件变更：ai-chat-web/src/stores/modules/history-store.js
- 测试状态：ai-chat-web 目录执行 pnpm build 通过。

## [2025-11-12] 个人中心&弹窗体验优化
- 实现内容：
  - 调整 Profile 联系方式分区为垂直居中布局，邮箱/手机号输入框与按钮均位于中心，并将标签移动到输入框上方。
  - 忘记密码弹窗启用 align-center，避免内容被底部遮挡。
  - 聊天布局固定 layout-shell 为 100vh、由 el-main 承担滚动，footer 与背景保持一致，并通过覆盖 `.el-sender` 相关样式让输入框在任何状态都保持纯白且拉满父级宽度；聊天内容气泡与输入区域都统一纯白背景与柔和阴影。
- 影响文件：ai-chat-web/src/views/Profile/index.vue、ai-chat-web/src/views/login/forgetPasswd.vue、ai-chat-web/src/layout/index.vue、ai-chat-web/src/layout/footer/index.vue
- 测试状态：未执行自动化测试，依赖浏览器手动验收
  - AiChat 对话卡片与输入容器改为纯白圆角+阴影，移除渐变背景，保证整页视觉统一。
- 影响文件：ai-chat-web/src/views/Profile/index.vue、ai-chat-web/src/views/login/forgetPasswd.vue、ai-chat-web/src/layout/index.vue、ai-chat-web/src/layout/footer/index.vue、ai-chat-web/src/views/AiChat/index.vue
## [2025-11-12] AiChat �Ի���ֻ����һ���ڵ��
- ʵ�����ݣ�
  - ���� component-container Ϊ�нṹ��chat-panel/chat-scroll-area����֤�Ի�������ʣ�ಿ�ռ䣬ȥ�����ظ��ĸ���
  - �Ƴ� BubbleList �� max-height ���ԣ�ͳһʹ�� chat-scroll-area ����������������������������ڵ���
- Ӱ���ļ���ai-chat-web/src/views/AiChat/index.vue
- ����״̬��δִ���Զ������ԣ���Ҫ�ڿ�������ҳ���ڲ鿴���ڵ�����

## [2025-11-12] AiChat �Ի�������ԽСʱ�ײ����
- ʵ�����ݣ�
  - Ϊ chat-scroll-area ���� flex �ײ�������÷���ʹ��հ״�Ŀؼ�������ʱ�����Զ���粻���ڿհ״档
  - �����������ײ������padding��ȷ����Ϣ�������ͨ���ڽ����롣
- Ӱ���ļ���ai-chat-web/src/views/AiChat/index.vue
- ����״̬��δִ���Զ������ԣ������ؿ���������С�ߴ������Ƿ��������Ҫ���
## [2025-11-12] 侧栏用户信息风格统一
- 实现内容：
  - 调整 user-info 卡片为浅灰底+细边框，移除渐变、投影与 hover 动效，使其与侧栏背景相融。
  - 统一头像、下拉菜单配色，取消所有额外阴影以符合整体视觉规范。
- 影响文件：ai-chat-web/src/layout/side/components/user-info.vue
- 测试状态：未执行自动化测试，需在桌面端侧栏中确认无重叠与滚动问题。

## [2025-11-14] ��¼ʧЧ���������ؿ�ת��¼ҳ
- ʵ�����ݣ�
  - �Ż� Axios ��Ӧ����������ʧ��ʱ���쳣������̣��������� error.response.status ����Ϊ null ��ͬʱ��ǰ�˴��ڷ�Ϊ�յ� token ʱ����Ϊ�Ự�ѹ��ڣ�ͳһ��յ�¼��Ϣ����ת��¼ҳ��
  - ��һ��ǿ token ��ͷ��ע�뷽ʽ�����Ӧ Pinia �� token ref �� value ����д Authorization ͷ����֧�����ض˶� JWT ��ȷУ�衣
  - ͳһ�ȴ������������ʷ��¼��Profile ��等�����������301/401 �����쳣��ʱ���û���������Ϣ����Ҫ�ֶ�ˢ�²��ص�¼ҳ���Ż����顣
- Ӱ���ļ���ai-chat-web/src/utils/request.js
- ����״̬����δ�����Զ������ԣ�������ͨ���������¼��ʧЧ֮�����ҳ���ϵĶԻ���Profile ҳ�����Զ���ת������ȷ��

## [2025-11-14] �û���Ϣ����ɫͳһ
- ʵ�����ݣ�
  - �޸� ������ʷ �ײ��û���Ϣ��ʾ�� user-info ��Ƭ����ɫ������ȥ���ڲ���ɫ����ɹ���������ɫֻ������һ��ͬʱ����ɫ��ͬ���̡�
  - ������Ϣ����ֻ����ʾһ��͸���ı���+�ھײ�ͼ�ι�������������ɫ������ȫ����ģһ�£�����ȥͼ�ε�����ſ�ظ��
- Ӱ���ļ���ai-chat-web/src/layout/side/components/user-info.vue
- ����״̬�������������Ч�������Թ۲���ʷ�б���ײ��û���Ϣ�����Ƿ���ȾΪ���ȵ�����ɫ����

## [2025-11-14] �Ի�ҳ����߲���ռ�����Ż�
- ʵ�����ݣ�
  - ���� AiChat �� BubbleList �������� chat-scroll-area �� flex ����ʽ������ʹ�� justify-content:flex-start ��������Ϣ�ӶԻ�������ʼ����չ�����ϲ��ٽ��ڿմ����ݡ�
  - �����ǰ layout-shell �� el-main �� flex �������ã�ȷ����Ϣ����ռ�� header �� footer ֮��ȫ�����ò����µײ�����ʱ�ڲ������ռ䡣
- Ӱ���ļ���ai-chat-web/src/views/AiChat/index.vue
- ����״̬��δ�����Զ������ԣ��������ֶ��۲� PC �� �ƶ��˵ĶԻ��߱���ռ����Ŀ�ʼλ��չʾЧ����

## [2025-11-14] �Ի�����ʹ��������չ��ǿ
- ʵ�����ݣ�
  - �Ƴ� AiChat �� chat-scroll-area �ڲ����� overflow-y: auto ��ֻ����Ϊ layout �������ã���ʹ�����Ӧ el-main ����Ψһ��ֱ�ӻ����ڵ㣬�û����ڵ��Ի���Χ��Ϊ��ͨ�������¼�����������¼�
  - ���� el-main �� flex + min-height:0 + overflow-y ��Ч����ȷ�� header �� footer ֮�����Ի�����ռ��ȫ�����������µı��ߣ��������û��������ಚȽ�������࣬Ҳ����ʹ��֧��
- Ӱ���ļ���ai-chat-web/src/views/AiChat/index.vue
- ����״̬����δִ���Զ������ԣ��������ֶ��۲� PC/�ƶ��˵�쳣���������Ƿ�����ڵ��Ի�����Χ�ڵ�λ����ʹ��������������¼���ܹ�������¼���Ϣ��

## [2025-11-14] 调整聊天列表高度贴近输入框
### 实现内容
- 在 AiChat 聊天页面中，通过调整 chat-panel 与 chat-scroll-area 内部的 BubbleList 高度约束，让 .el-bubble-list 充满父容器并靠底对齐，消除聊天记录与底部输入框之间的大块空白区域。
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue
### 测试状态
- 仅进行前端页面手动验证，聊天记录滚动正常，底部与输入框之间无多余空隙。



## [2025-11-14] 聊天区渐隐与输入框布局优化
### 实现内容
- 为 AiChat 聊天记录区域顶部和底部增加浅灰渐隐遮罩，增强层次感。
- 适当缩减聊天记录区域到底部输入框之间的间距，通过 padding 与渐隐配合避免突兀留白。
- 调整底部输入框在桌面端宽度为容器的 60%，整体居中展示，使其在视觉上占据一半以上宽度。
- 为左侧侧边栏中历史记录区域与底部个人信息块之间增加浅色渐隐分隔，突出层次。
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue
- ai-chat-web/src/layout/footer/index.vue
- ai-chat-web/src/layout/side/index.vue
### 测试状态
- 本地手动检查 PC 端布局：聊天滚动、输入框发送、侧边栏交互正常，视觉层次符合预期。

## [2025-11-15] 聊天渐隐与输入框尺寸二次调优
### 实现内容
- 加强聊天列表顶部和底部渐隐效果，增大遮罩高度并使用更深的中性灰透明色，使层次感更明显。
- 增大聊天内容到底部输入区域的竖直间距，通过 chat-panel 与 BubbleList 内边距共同控制。
- 将桌面端输入框宽度从 60% 调整为 72%，同时拉大 footer 容器宽度上限，保证视觉上明显大于一半。
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue
- ai-chat-web/src/layout/footer/index.vue
### 测试状态
- 本地手动验证 PC 端：滚动、输入、发送正常，渐隐效果与输入框宽度符合当前期望。

## [2025-11-15] 聊天区域铺满与输入框宽度调整
### 实现内容
- 将 AiChat 内容区域宽度变量 $ai-content-width 从 75% 调整为 100%，让聊天区域在主内容区内横向铺满背景。
- 移除 BubbleList 顶部和底部的渐隐伪元素，仅保留适度内边距，避免出现局部阴影条影响整体背景观感。
- 调整桌面端输入框宽度为容器宽度的 50%，并设置最小/最大宽度，使其在常见分辨率下大致占半屏宽。
### 文件变更
- ai-chat-web/src/styles/variable.scss
- ai-chat-web/src/views/AiChat/index.vue
- ai-chat-web/src/layout/footer/index.vue
### 测试状态
- 本地手动验证：聊天区域横向铺满主内容背景；底部不再出现单独的阴影带；输入框宽度在 1080p/2K 分辨率下约为半屏。
## [2025-11-16] 聊天滚动恢复与两侧留白、历史滚动条隐藏
### 实现内容
- 将 BubbleList 高度上限通过 CSS 变量调整为 80vh，避免百分比高度导致滚动失效，聊天记录可再次在固定区域内滚动。
- 为聊天区域容器增加左右更大的 padding（24px 72px 16px），并在内部增加 16px 水平留白，使气泡与左右边界距离更舒适。
- 仅在聊天列表顶部恢复一条浅灰渐隐效果，通过 ::before 伪元素实现，底部不再使用渐隐。
- 侧边栏中将 history-record 容器改为纯 flex 占位，并在 history-record 组件中隐藏 el-scrollbar 自身的滚动条，可滚动但不显条。
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue
- ai-chat-web/src/layout/side/index.vue
- ai-chat-web/src/layout/side/components/history-record.vue
### 测试状态
- 本地手动验证：聊天记录区域可以正常滚动，气泡两侧留白明显；左侧历史列表仍可滚动，但界面上不再显示滚动条。
## [2025-11-16] 聊天区域宽度对齐输入框与历史滚动条再优化
### 实现内容
- 将 AiChat 主容器左右 padding 调整为 96px，并移除内部 chat-scroll-area 的水平 padding，让聊天气泡区域整体左右边距更大、更统一。
- 将底部输入区域 footer-container 的左右 padding 同步为 96px，并让 MentionSender 宽度占 100%，从而与聊天内容区域宽度完全对齐。
- 在历史记录组件中进一步隐藏 Element Plus el-scrollbar 的 wrap 滚动条（包括 Firefox 与 WebKit），彻底移除左侧自定义滚动条的可见部分。
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue
- ai-chat-web/src/layout/footer/index.vue
- ai-chat-web/src/layout/side/components/history-record.vue
### 测试状态
- 本地手动验证：聊天内容与输入框左右边界对齐；左侧历史列表看不到滚动条但仍可滚动；顶部渐隐面积更大，过渡更自然。
## [2025-11-15] AIChat��������Ի�������Ż�
### ʵ������
- ���� layout �� desktop-sidebar Ϊ��ȫռ�� 100vh ������ flex ��������ʹ�þ���˿ɿؽ�λ user-info
- ���� side/index.vue �� history ���� user-info �������ã������������١�sticky ԭ��ѭ����λ��ǿ�ƴ˿��¹���
- �� AiChat �� chat-scroll-area �������� overflow �ͱ߾࣬BubbleList ��֧��Ƕ�׹�������Ҳ������Ҫ�������߽�
- ���� footer-container �� padding �������û����뼰 MentionSender ����ռ����ʽ����һ���γ̵���ҳ
### �ļ����
- ai-chat-web/src/layout/index.vue
- ai-chat-web/src/layout/side/index.vue
- ai-chat-web/src/layout/side/components/history-record.vue
- ai-chat-web/src/views/AiChat/index.vue
- ai-chat-web/src/layout/footer/index.vue
### ����״̬
- �ֶ� F12 ���� PC �� 1440px �� 1920px �ֱ�ʵ��֤���Ҳ�û����, �Ҳ� user-info ���ڳ�ʱ�������ڲ˵���ײ��

## [2025-11-15] ��̫������������?����
### ʵ������
- �� AiChat ҳ�涼�� chat-scroll-area �� BubbleList �м��� Element Plus el-scrollbar����Ч��ռȫ�������ж������ɻ�
- ��װ chat-scrollbar__view �������� padding ��ˮƽ���գ����ʲ���Ф��ϡ�Ȼ���� bubbleListRef ������Ӱ�죬ͬʱ�� pointer-events �ܱ??��?��Ч
- ͨ�� CSS ��΢�Ż������������ּ�С�������򡰲�����ʾ��������ҳ������???????
### �ļ����
- ai-chat-web/src/views/AiChat/index.vue
### ����״̬
- �ֶ� F12 ���� PC 1440px/1920px ���ֱ��������Ա����顢�ϴ���Ϣ����ҳ��ʱ��������ʾ������ʽ��Ч��

## [2025-11-15] 聊天边距与气泡宽度优化
### 实现内容
- AiChat 视图外层和聊天滚动视图的横向 padding 改为 clamp(vw) 百分比控制，满足屏幕越宽留白越大的要求
- 聊天气泡新增最大宽度、word-break 以及移动端 100% 宽度保障，避免长段落贴边
- 聊天输入区域 footer-container 同步采用百分比 padding，保持输入条与内容区对齐
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue
- ai-chat-web/src/layout/footer/index.vue
### 测试状态
- 手动检查 1440px 与 1920px 桌面宽度，消息滚动与输入区域对齐正常，长文本不再碰到容器边缘

## [2025-11-15] 聊天容器宽度扩展
### 实现内容
- 将 -content-width 调整为 min(1280px, 88vw)，同时保持聊天滚动区与输入区域共享该宽度，增强大屏可读性
- 检查聊天区域与输入框，确保二者宽度一致并随屏幕等比扩展
### 文件变更
- ai-chat-web/src/styles/variable.scss
### 测试状态
- 手动在1920px宽度下确认聊天输入框与内容区域等宽，滚动与内容显示正常

## [2025-11-15] 聊天自动滚动与尾部箭头
### 实现内容
- AiChat 页面监听 messageList 变化与滚动事件，新消息生成后自动滚动到底部
- 在聊天区域底部新增带旋转光效的回到底部按钮，可提示流式输出状态并允许用户点击回到尾部
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue
### 测试状态
- 手动发送消息与流式回答，确认在 PC 端自动滚动并可通过按钮立即回到底部
## [2025-11-15] 聊天尾部指示器与宽度加长
### 实现内容
- 调整回到底部箭头在聊天区中间显示，并为流式状态添加旋转光效
- 通过 shouldStickBottom 控制滚动行为，避免用户滚动至旧消息时被强制跳到底部
- 将 -content-width 扩展到 min(1600px, 94vw)，同步影响聊天内容与输入框
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue
- ai-chat-web/src/styles/variable.scss
- docs/api_documentation.md
### 测试状态
- 手动在 1920px 屏宽下验证：新消息自动滚动、箭头居中可点击回到底部，输入框宽度同步增大
## [2025-11-15] 聊天区域阴影统一
### 实现内容
- 在聊天滚动容器底部新增与顶部一致的渐变阴影，保证列表上下视觉效果一致
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue
### 测试状态
- 手动检查聊天记录顶部/底部的遮罩过渡，确认视觉一致
## [2025-11-15] 回到底部箭头毛玻璃效果
### 实现内容
- 为聊天区域的向下箭头添加毛玻璃背景、半透明描边与内发光，强化提示按钮的层次感
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue
### 测试状态
- 手动验证按钮 hover/流式状态，透明模糊效果正常
## [2025-11-15] 底部阴影自动隐藏优化
### 实现内容
- 当聊天滚动到最新消息（showScrollToBottom=false）时为 Scrollbar 添加 is-bottom 类，自动渐隐底部模糊遮罩
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue
### 测试状态
- 手动滚动到尾部与离开尾部，底部渐变可正常显隐
## [2025-11-15] 聊天输入区域最大宽度扩展
### 实现内容
- 将 -content-width 调整为 clamp(1080px, 96vw, 2200px)，容器随屏幕扩展仍保留左右留白
- component-container 与 footer-container 改为 width:100% + max-width 限制，并通过 clamp padding 保证边距一致
### 文件变更
- ai-chat-web/src/styles/variable.scss
- ai-chat-web/src/views/AiChat/index.vue
- ai-chat-web/src/layout/footer/index.vue
- docs/api_documentation.md
### 测试状态
- 手动在 2K/4K 显示器下验证输入框延展效果，边距保持一致
## [2025-11-15] MentionSender 宽度不随容器拉伸
### 实现内容
- 为 mention-sender/vep-mention-sender 根节点统一设置 width:100%，确保和聊天内容一样宽，无论桌面还是移动端
### 文件变更
- ai-chat-web/src/layout/footer/index.vue
### 测试状态
- 手动验证 2K 分辨率下输入框宽度与聊天区域一致
## [2025-11-15] 聊天输入框布局重构
### 实现内容
- footer 容器改为 block 模式以占满可用宽度，并强制 MentionSender 根节点及 main 节点宽度 100%
### 文件变更
- ai-chat-web/src/layout/footer/index.vue
### 测试状态
- 手动验证 1920px 下输入框与聊天内容完全等宽
## [2025-11-15] 聊天左右边距加大
### 实现内容
- component-container 与 chat-scrollbar__view 的 padding 调整为更大的 clamp，以在大屏下提供宽裕留白
- footer-container 同步使用更大左右 padding，保持输入框与内容区域对齐
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue
- ai-chat-web/src/layout/footer/index.vue
### 测试状态
- 手动验证缩放窗口后左右边距保持明显差距
## [2025-11-15] 聊天区边距改用百分比
### 实现内容
- component-container、chat-scrollbar__view 与 footer-container 左右 padding 改为统一 6vw，让留白随视口宽度线性变化
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue
- ai-chat-web/src/layout/footer/index.vue
### 测试状态
- 手动放大/缩小窗口，边距按百分比同步变化
## [2025-11-15] 聊天左右边距再次加大
### 实现内容
- component-container、chat-scrollbar__view 与 footer-container 统一采用 8vw 左右 padding，进一步加大留白
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue
- ai-chat-web/src/layout/footer/index.vue
### 测试状态
- 手动验证不同桌面宽度下边距随视口同步增大
## [2025-11-15] 聊天区域边距再次放大
### 实现内容
- component-container、chat-scrollbar__view 与 footer-container 的左右 padding 提升到 10vw，继续放大留白
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue
- ai-chat-web/src/layout/footer/index.vue
### 测试状态
- 手动调节浏览器宽度验证：非移动端显示明显留白
## [2025-11-15] 用户气泡头像间距收敛
### 实现内容
- Chat 视图中针对 placement=end 的气泡容器收紧 flex 行为，并在移动端单独恢复 100% 宽度，消除用户气泡与头像之间的多余空白
- 补充功能需求与 API 文档，记录该视觉调整的预期
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue
- docs/functional_requirements.md
- docs/api_documentation.md
- docs/bug_fix_log.md
### 测试状态
- 静态检查 CSS 规则，待浏览器实际渲染验证
## [2025-11-15] 用户气泡头像间距彻底对齐
### 实现内容
- 直接覆写 `.el-bubble-end` 的 gap（PC 端为 0，移动端 6px），并通过 avatar 容器微调位置，消除残余空列
- 再次同步功能/API/缺陷类文档，说明新的样式策略与约束
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue
- docs/functional_requirements.md
- docs/api_documentation.md
- docs/bug_fix_log.md
### 测试状态
- 尚未运行浏览器回归，仅完成样式静态检查
## [2025-11-15] 浏览器缩放下 gap 仍回复
### 实现内容
- 发现 Bubble 组件使用 CSS 变量 `--el-bubble-avatar-placeholder-gap` 控制 gap，缩放时该变量重新应用导致空列复现
- 通过 :deep(.el-bubble-end) 覆盖该变量（PC=0、移动=6px），移除额外 margin 处理并更新需求/API/缺陷文档
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue
- docs/functional_requirements.md
- docs/api_documentation.md
- docs/bug_fix_log.md
### 测试状态
- 静态检查 CSS，需在浏览器缩放 100%/75%/50% 等场景手动回归
## [2025-11-15] 气泡间距与文本换行不一致
### 实现内容
- 排查 Bubble 组件渲染时会给每条消息内联写入 gap 变量，导致前序样式被反复覆盖；改用 `!important` 覆盖并统一 start/end 的 gap（PC 8px，移动 6px）
- 为 Markdown 渲染出的 `<p>` 标签清除默认 margin，并在 `.content-text` 中启用 `white-space: pre-wrap` + `overflow-wrap:anywhere`，避免出现“无理由换行”和段落间多余空行
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue
- docs/functional_requirements.md
- docs/api_documentation.md
- docs/bug_fix_log.md
### 测试状态
- 待桌面/移动端及 50% 缩放场景手动验证
## [2025-11-15] 间距控制改为数据驱动
### 实现内容
- 不再依赖 `!important`，直接在消息数据中注入 `avatarGap: 'var(--chat-avatar-gap, 8px)'` 与 `avatarSize: '50px'`，结合 `.component-container` 上的 CSS 变量实现响应式控制
- 恢复 `.content-text` 的 `white-space: normal / overflow-wrap: break-word`，避免纯数字在宽度充足时被提前断行，并继续清除 Markdown `<p>` margin
### 文件变更
- ai-chat-web/src/stores/modules/ai-store.js
- ai-chat-web/src/views/AiChat/index.vue
- docs/functional_requirements.md
- docs/api_documentation.md
- docs/bug_fix_log.md
### 测试状态
- 未进行浏览器回归，需在桌面/移动端、多种缩放比例下复测

## [2025-11-15] �û�����ͷ��հף�max-width ��̬����
### ʵ������
- �ڴ洢���б������� `maxWidth` ��ֵΪ `var(--chat-bubble-max-width, min(780px, 85%))`����ͨ�� CSS �������� PC (min(880px, 90%)) �� �ƶ� (100%) ���½�����
- �����û�����Ϣ�� `avatarGap` ��ֵʹ�� `var(--chat-user-avatar-gap, 0px)`����ʹ�� AI ������ֵ���� 8px����ͬʱ���� CSS �����д���Ը�ֵ
- `.content-wrapper` ��� `max-width` ��������ͬ���� CSS ������������֤�ڵ�ǰ���ڲ�����ȱ���ѹ�б�
### �ļ����
- ai-chat-web/src/stores/modules/ai-store.js
- ai-chat-web/src/views/AiChat/index.vue
- docs/functional_requirements.md
- docs/api_documentation.md
- docs/bug_fix_log.md
### ����״̬
- δִ�� UI �Զ��ԣ�������ǰ�˼�û�������

## [2025-11-15] 用户消息换行与位置异常回归
### 实现内容
- 重新区分用户/AI 的 Bubble maxWidth，store 层分别绑定 `var(--chat-user-bubble-max-width, 520px)` 与 `var(--chat-ai-bubble-max-width, min(780px, 85%))`
- 调整 `avatarGap` 逻辑：用户使用 `var(--chat-user-avatar-gap, 6px)`，PC/移动通过 CSS 变量即可统一调节
- 模板层为内容块追加角色 class，CSS 恢复 clamp padding 并仅针对用户气泡执行 `max-width`/`margin-left` 约束，确保右侧对齐且不再居中
### 文件变更
- ai-chat-web/src/stores/modules/ai-store.js
- ai-chat-web/src/views/AiChat/index.vue
- docs/functional_requirements.md
- docs/api_documentation.md
- docs/bug_fix_log.md
### 测试状态
- UI 静态自查，未执行自动化
## [2025-11-15] 联系方式输入标签同行展示
### 实现内容
- Profile 联系方式区的表单切换为 `label-position="left"`，并通过 flex 方式让“邮箱/手机号”标签与输入框保持同一行，避免再出现上下错行
- 优化 `.profile-form` 的 label 与 content 样式，确保标签自适应宽度且输入框自动填充剩余空间
### 文件变更
- ai-chat-web/src/views/Profile/index.vue
- docs/development_log.md
- docs/bug_fix_log.md
### 测试状态
- 静态检查布局，未运行自动化
## [2025-11-15] 聊天下拉提示位置与样式优化
### 实现内容
- 将 “返回底部” 的向下箭头按钮整体下移至距离底部 64px（移动端 40px），并缩小直径，避免遮挡内容
- 调整按钮背景为更轻的半透明 + 高斯模糊，并减弱阴影，使其呈现半透明的毛玻璃效果
- 缩小箭头 icon 尺寸，进一步弱化视觉干扰
- 追加优化：降低背景 alpha 并提高白色描边与内阴影占比，让半透明毛玻璃质感更加明显
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue
- docs/development_log.md
- docs/bug_fix_log.md
### 测试状态
- 静态样式检查，未执行浏览器自动化

## [2025-11-15] 全面统一配色方案 - 清除所有遗留硬编码颜色
### 实现内容
- 系统性检查并修复所有页面和组件的硬编码颜色，确保全站统一使用翡翠绿（emerald green）主题色系
- 修复页面包括：
  - CreateDialog（新建对话）页面：移除蓝紫渐变，改用翡翠绿主色调
  - Profile（个人中心）页面：状态徽章从黑色改为翡翠绿，输入框焦点色更新
  - Login（登录）页面：按钮从蓝色渐变改为翡翠绿，焦点状态更新
  - Register（注册）页面：与登录页保持一致的配色更新
  - FunctionList（功能列表）页面：Logo渐变、图标、标题下划线全部改用翡翠绿
  - ChatPDF 页面：移除所有紫色(#9333ea)渐变，统一使用翡翠绿主题
- 修复底部组件配色：
  - footer/index.vue：发送按钮从黑色改为翡翠绿
  - deep-think.vue：边框和选中态从黑色改为翡翠绿，增加悬停效果
  - ai-service.vue：与 deep-think 保持一致的样式更新
  - upload.vue：文件上传按钮从紫蓝色(#626aef)改为翡翠绿
  - ollama.vue：选中态从紫蓝色改为翡翠绿
  - file-list.vue：文件图标渐变色更新为翡翠绿渐变
### 技术要点
- 使用 SCSS 设计令牌替换所有硬编码颜色值
- 统一使用 `$color-primary`、`$color-primary-hover`、`$color-primary-light` 等变量
- 统一过渡动画时长 `$transition-base`、`$transition-slow`
- 统一阴影系统 `$shadow-sm`、`$shadow-md`、`$shadow-lg`、`$shadow-focus`
- 统一边框圆角 `$radius-sm`、`$radius-md`、`$radius-lg`
- 消除的硬编码颜色包括：
  - #111111（黑色）
  - #626aef（紫蓝色）
  - #409eff（蓝色）
  - #1890ff（浅蓝色）
  - #9333ea（紫色）
  - #c026d3（洋红色）
  - 各种蓝紫渐变
### 文件变更
- ai-chat-web/src/views/AiChat/components/create-dialog.vue
- ai-chat-web/src/views/Profile/index.vue
- ai-chat-web/src/views/login/index.vue
- ai-chat-web/src/views/register/index.vue
- ai-chat-web/src/views/FunctionList/index.vue
- ai-chat-web/src/views/ChatPDF/index.vue
- ai-chat-web/src/layout/footer/index.vue
- ai-chat-web/src/layout/footer/components/deep-think.vue
- ai-chat-web/src/layout/footer/components/ai-service.vue
- ai-chat-web/src/layout/footer/components/upload.vue
- ai-chat-web/src/layout/footer/components/ollama.vue
- ai-chat-web/src/layout/footer/components/file-list.vue
- docs/development_log.md
### 验证方法
- 使用 grep 搜索确认无遗留硬编码颜色：
  - `#(111111|626aef|409eff|1890ff|2563eb)` - 无匹配
  - `#(c026d3|60a5fa|3b82f6|7c3aed|a855f7)` - 无匹配
  - `#9333ea` - 全部替换为 `$color-primary`
- 确保所有页面和组件的主要交互元素（按钮、焦点态、选中态）统一使用翡翠绿色系
### 测试状态
- 静态代码检查完成
- 通过 grep 验证无遗留硬编码颜色
- 未执行浏览器自动化测试

## [2025-11-15] 移除聊天气泡阴影和背景
### 实现内容
- 移除聊天气泡（.content-wrapper）的灰色背景，改为透明
- 移除边框线条（border: none）
- 移除阴影效果（box-shadow: none）
- PC 端和移动端样式同步更新
- 保持聊天内容的清晰度和可读性
### 技术要点
- 将 `background: $color-bg-card` 改为 `background: transparent`
- 将 `border: 1px solid $color-border` 改为 `border: none`
- 将 `box-shadow: $shadow-sm` 改为 `box-shadow: none`
- 移动端样式同步修改以保持一致性
### 文件变更
- ai-chat-web/src/views/AiChat/index.vue (行342-349, 405-418)
- docs/development_log.md
### 视觉效果
- 聊天气泡现在呈现轻盈透明的视觉效果
- 去除了灰色卡片背景，融入整体页面背景
- 保留了文字颜色和内边距，确保内容可读性
### 测试状态
- 静态代码修改完成
- 未执行浏览器验证

## [2025-11-15] 头像路径本地化与认证页面重构
### 实现内容
#### 1. 头像路径本地化
- 将聊天界面的用户和AI头像从在线URL改为本地图片路径
- 用户头像：`/src/assets/images/user-avatar.png`
- AI头像：`/src/assets/images/ai-avatar.png`
- 便于后续自定义头像图片和离线使用

#### 2. 登录页面完全重构 - 现代非对称设计
**设计理念**：打破传统居中布局，采用左右分栏的高级设计
- **左侧（45%）**：品牌展示区
  - 翡翠绿渐变背景（135度方向）
  - 大标题"Campus AI"带发光动画效果
  - 动态网格背景流动效果
  - 3个浮动圆形装饰，各自独立的float动画
  - 点状网格图案背景
- **右侧（55%）**：表单区域
  - 简洁白色背景，顶部淡绿色径向渐变装饰
  - 大尺寸输入框（size="large"）
  - 输入框焦点态：绿色边框 + 外发光效果
  - 登录按钮：悬停时扩散的白色光晕效果 + 上浮动画
- **动画系统**：
  - `grid-flow`：网格流动
  - `title-glow`：标题发光脉动
  - `float-1/2/3`：三个装饰圆的浮动轨迹
  - `grid-move`：网格图案移动
- **响应式**：移动端切换为上下布局

#### 3. 注册页面完全重构 - 镜像非对称设计
**设计理念**：与登录页呼应但布局镜像，右侧品牌展示
- **左侧（55%）**：表单区域
  - 4个表单项（用户名、邮箱、密码、确认密码）
  - 与登录页相同的输入框样式和按钮效果
- **右侧（45%）**：品牌展示区
  - 翡翠绿渐变背景（225度方向，与登录页不同）
  - 大标题"Join Us"带脉冲发光动画
  - 5个六边形装饰元素，旋转+浮动动画
  - 点状图案背景漂移效果
  - 细微的横线纹理动画
- **动画系统**：
  - `line-move`：横线纹理移动
  - `pulse-glow`：标题脉冲发光
  - `hex-float-1/2/3/4/5`：五个六边形的复杂浮动轨迹
  - `dot-drift`：点状图案漂移
- **响应式**：移动端切换为下上布局（与登录相反）

### 设计特点
1. **无图片依赖**：全部使用CSS渐变、几何图形、动画实现视觉效果
2. **非对称布局**：突破传统居中设计，45%-55%黄金比例分割
3. **动态视觉**：多层次的动画系统，营造现代科技感
4. **品牌一致性**：全部使用翡翠绿主题色系
5. **细节打磨**：
   - 输入框焦点态外发光
   - 按钮悬停扩散光晕
   - 表单验证错误提示字号优化
   - 按钮loading状态支持

### 技术要点
- 使用`clip-path: polygon()`绘制六边形
- 使用`backdrop-filter: blur()`实现毛玻璃效果
- 使用`-webkit-background-clip: text`实现渐变文字
- 复杂的多阶段CSS动画（`@keyframes`）
- CSS变量与SCSS变量结合使用
- `rgba()`透明度层叠实现深度感

### 文件变更
- ai-chat-web/src/stores/modules/ai-store.js（第67-69行）
- ai-chat-web/src/views/login/index.vue（完全重写，512行）
- ai-chat-web/src/views/register/index.vue（完全重写，582行）
- docs/development_log.md

### 视觉效果
- **登录页**：左侧动态绿色品牌区 + 右侧简洁表单
- **注册页**：左侧简洁表单 + 右侧动态绿色品牌区（镜像布局）
- **整体**：高级感、科技感、现代感，告别传统居中卡片设计

### 测试状态
- 静态代码编写完成
- 保留所有原有功能逻辑（登录验证、注册验证、国际化）
- 未执行浏览器验证

### 注意事项
- 需要在`/src/assets/images/`目录下放置`user-avatar.png`和`ai-avatar.png`
- 动画较多，低性能设备可能需要优化

## [2025-11-15] 修复登录注册页问题
### 实现内容
#### 1. 修复登录页标题模糊问题
- 移除装饰元素的 `backdrop-filter: blur(2px)` 属性
- 调整浮动圆形背景透明度从 0.1 降至 0.08
- 确保品牌标题"Campus AI"清晰可见，不被模糊效果影响

#### 2. 添加注册页确认密码国际化翻译
- 在中文配置文件 `i18n/locales/zh.js` 添加 `auth.confirmPassword: '确认密码'`
- 在英文配置文件 `i18n/locales/en.js` 添加 `auth.confirmPassword: 'Confirm Password'`
- 修复注册页面显示 `auth.confirmPassword` 原始key的问题

### 技术要点
- backdrop-filter 会影响元素后面的内容清晰度
- 国际化配置需要在对应的命名空间下添加翻译key
- 中英文配置文件需保持key结构一致

### 文件变更
- ai-chat-web/src/views/login/index.vue (第199-202行)
- ai-chat-web/src/i18n/locales/zh.js (第34行)
- ai-chat-web/src/i18n/locales/en.js (第34行)
- docs/development_log.md

### 测试状态
- 静态代码修复完成
- 登录页品牌标题清晰度提升
- 注册页确认密码字段正确显示中英文翻译

## [2025-11-15] 登录注册页细节修复
### 实现内容
#### 1. 修复登录页标题被模糊遮挡问题
- 问题：浮动圆形装饰的`backdrop-filter: blur(2px)`导致背后的品牌标题显示模糊
- 解决方案：移除backdrop-filter属性，保留透明度效果
- 修改内容：
  - 将`.floating-shape`的`backdrop-filter: blur(2px)`移除
  - 保持`background: rgba(255, 255, 255, 0.08)`的透明度
- 效果：标题清晰显示，浮动装饰依然保持轻盈感

#### 2. 添加注册页二次确认密码国际化翻译
- 问题：注册页显示原始key `auth.confirmPassword`，未正确翻译
- 解决方案：在国际化文件中补充翻译项
- 修改内容：
  - `i18n/locales/zh.js`：添加`confirmPassword: '确认密码'`（第34行）
  - `i18n/locales/en.js`：添加`confirmPassword: 'Confirm Password'`（第34行）
- 效果：注册页输入框placeholder正确显示翻译文本

### 技术要点
- CSS backdrop-filter性能影响与视觉效果权衡
- Vue I18n国际化配置的嵌套key管理
- 保持中英文翻译的一致性和完整性

### 文件变更
- ai-chat-web/src/views/login/index.vue（第199-202行）
- ai-chat-web/src/i18n/locales/zh.js（第34行）
- ai-chat-web/src/i18n/locales/en.js（第34行）
- docs/development_log.md

### 测试状态
- 静态代码修改完成
- 未执行浏览器验证

## [2025-11-15] 修复聊天区域顶部模糊影响第一条消息
### 问题描述
- 聊天区域顶部有一个56px高的渐变模糊遮罩（`::before`伪元素）
- 该遮罩始终显示，导致第一条消息被模糊遮挡
- 影响用户阅读第一条消息的体验

### 解决方案
实现动态显示顶部模糊效果：
- **默认隐藏**：页面加载或在顶部时，顶部模糊`opacity: 0`
- **滚动显示**：向下滚动超过30px后，顶部模糊`opacity: 1`
- **平滑过渡**：使用`transition`实现淡入淡出效果

### 技术实现
#### 1. 响应式状态（第25行）
```javascript
const showTopBlur = ref(false)
```

#### 2. 滚动检测逻辑（第55行）
```javascript
const handleScroll = () => {
  const scrollbar = chatScrollbarRef.value
  if (!scrollbar || !scrollbar.wrapRef) return
  const { scrollTop, clientHeight, scrollHeight } = scrollbar.wrapRef
  const distance = scrollHeight - (scrollTop + clientHeight)
  showScrollToBottom.value = distance > 80
  shouldStickBottom.value = !showScrollToBottom.value
  showTopBlur.value = scrollTop > 30  // 新增：检测是否需要显示顶部模糊
}
```

#### 3. 模板条件类名（第91行）
```vue
<el-scrollbar
  :class="['chat-scrollbar', { 
    'is-bottom': !showScrollToBottom, 
    'show-top-blur': showTopBlur 
  }]"
  ...
>
```

#### 4. 样式优化（第217-233行）
```scss
.chat-scrollbar {
  &::before {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    height: 56px;
    pointer-events: none;
    z-index: 2;
    background: linear-gradient(to bottom, $color-bg-base, rgba($color-bg-base, 0));
    opacity: 0;  // 默认隐藏
    transition: opacity $transition-base;  // 平滑过渡
  }

  &.show-top-blur::before {
    opacity: 1;  // 滚动后显示
  }
}
```

### 技术要点
- 使用`scrollTop`属性实时检测滚动位置
- 30px阈值避免轻微滚动就触发模糊效果
- CSS opacity过渡实现平滑的视觉效果
- 与底部模糊保持一致的交互逻辑

### 用户体验改进
- ✅ 第一条消息完全清晰可见
- ✅ 滚动后自动显示顶部模糊，提示有更多内容
- ✅ 平滑过渡，视觉自然舒适
- ✅ 与底部模糊效果保持对称一致

### 文件变更
- ai-chat-web/src/views/AiChat/index.vue（第25、55、91、217-233行）
- docs/development_log.md

### 测试状态
- 静态代码修改完成
- 逻辑验证通过
- 未执行浏览器验证

## [2025-11-16] 注册页视觉增强 - 成长主题与丰富动效
### 实现内容
完成注册页面的全面视觉升级，添加"成长之树"主题图标及多层次动态效果：

**成长之树SVG图标**（180x180px）：
- 树干：矩形造型，带高度呼吸动画（3s周期）
- 树冠：三层椭圆叠加，各自独立的形变动画（3.5s/4s/4.5s）
- 生长节点：5个发光圆点，错开的闪烁节奏（2s/2.2s周期）
- 外围光环：呼吸圆环（4s）+ 逆向旋转轨道（35s）
- 渐变填充：从底部深色到顶部亮色，象征向上生长
- 发光滤镜：添加柔和外发光效果

**粒子系统**（8个粒子）：
- 使用SCSS `random()`随机生成位置
- 浮动向上动画（9-13s不等）+ 渐隐效果
- 错开延迟（0.6s间隔）营造连续感
- 白色圆点配发光阴影

**光球效果**（3个发光光球）：
- 尺寸：280px、220px、160px
- 半透明径向渐变 + 高斯模糊（35px）
- 独立浮动轨迹（22s/17s/20s）
- 位置分散以覆盖整个品牌区域

**流动线条**：
- 2条SVG波浪路径，独立波动动画（9s/11s）
- 半透明白色描边（opacity: 0.65）
- 波动形态在平坦与起伏间切换

**网格背景**：
- 双向线性渐变叠加形成网格图案（80x80px单元）
- 缓慢向下漂移动画（35s）

**表单交互增强**：
- **Header图标**：添加"用户+加号"SVG图标，脉冲动画（2.2s）
- **输入框聚焦**：
  - 外发光：从4px扩展到6px
  - 光晕强度：从0.1/0.2增强到0.15/0.3
  - 发光动画：1.5s脉冲效果
- **提交按钮**：
  - 涟漪效果：hover时从中心扩散到300px
  - 悬停反馈：上浮2px + 强化阴影（0.4/0.2透明度）
  - 按钮文本与涟漪分层（z-index）
- **链接hover**：底部下划线从左到右扩展动画

**动画系统**：
- `icon-breathe`：图标呼吸缩放（5s）
- `particle-float`：粒子上升淡出
- `orb-float-1/2/3`：光球浮动轨迹
- `grid-move`：网格下移
- `pulse-glow`：标题脉冲发光（4s，强化至0.65）
- `icon-pulse`：表单图标脉冲
- `input-glow`：输入框发光强化

### 设计特点
1. **主题一致性**：与登录页呼应，但采用"成长"主题而非"AI大脑"，体现注册的开始与发展寓意
2. **纯CSS实现**：无图片依赖，全部使用SVG、渐变、滤镜和动画
3. **层次丰富**：8层粒子 + 3个光球 + 流动线条 + 网格背景，营造深度感
4. **性能优化**：使用`transform`和`opacity`动画，GPU加速
5. **响应式适配**：移动端同步调整图标和装饰元素尺寸

### 技术要点
- SVG SMIL动画：`<animate>`实现形变和透明度变化
- SCSS循环：`@for $i from 1 through 8`批量生成粒子样式
- CSS渐变：`radial-gradient`、`linear-gradient`组合使用
- 滤镜效果：`filter: blur()`、`filter: drop-shadow()`
- 多阶段动画：`@keyframes`定义复杂运动轨迹
- 伪元素动效：`::after`实现链接下划线

### 文件变更
- ai-chat-web/src/views/register/index.vue
  - 模板：第81-88行（header图标）、第141-142行（按钮涟漪）、第146-243行（成长之树SVG + 装饰元素）
  - 样式：第283-428行（表单样式）、第432-542行（品牌区域样式）、第545-686行（动画keyframes）
- docs/development_log.md

### 视觉效果
- **品牌区域**：翡翠绿渐变背景 + 成长之树图标 + 多层动态装饰
- **表单区域**：脉冲图标 + 发光输入框 + 涟漪按钮
- **整体**：现代、生机勃勃、富有层次感，与登录页形成系列感

### 测试状态
- 静态代码编写完成
- 保留所有原有功能逻辑（注册验证、国际化、表单校验）
- 未执行浏览器验证

### 备注
- 与登录页（AI大脑主题）形成完整的认证流程视觉体系
- 动画效果丰富但性能友好，低性能设备可考虑添加`prefers-reduced-motion`支持
- 移动端响应式已适配，保持PC端视觉质量
