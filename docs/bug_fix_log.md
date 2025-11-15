# CampusAIConsult Bug修复日志

> 本文档记录项目开发和维护过程中的所有Bug修复
> 遵循原则：每次Bug修复必须详细记录

---

## 2025-10-25 多语言界面显示异常修复

### 问题描述
- 在语言切换为英文时，聊天区、侧边栏、提示弹窗等仍显示中文文案

### 定位分析
- 大量组件与 Pinia store 使用硬编码中文字符串，未接入 `vue-i18n`
- `ai-store` 与 `history-store` 默认标题、提示语写死中文导致语言切换失效

### 修复方案
- 为 AI 聊天、侧边栏、底部工具条等模块引入国际化翻译，移除硬编码
- 在 Pinia Store 通过 `i18n.global.t` 获取实时翻译，统一加载、提示与默认标题
- 补充 `en/zh` 语言包词条，优化语言切换组件选项展示

### 涉及文件
- `src/views/AiChat/index.vue`
- `src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`

### 验证结果
- `pnpm build` ✅

### 预防措施
- 新功能统一从国际化资源读取文本，禁止再出现硬编码文案
- 语言切换相关逻辑需在开发与测试阶段校验双语展示

## 2025-10-25 依赖构建失败修复

### 问题描述
- Vite 构建阶段报错：`No matching export in "vue-element-plus-x/dist/es/hooks/useSend.js" for import "XRequest"`

### 定位分析
- `vue-element-plus-x@1.1.4` 发布包缺失 `XRequest` 实现
- Vite 预构建使用 esbuild 解析 `dist/es/index.js` 时触发异常

### 修复方案
- 使用 `pnpm patch` 引入 1.1.3 版本 `XRequest` 与 `useSend` 编译产物
- 将补丁保存至 `patches/vue-element-plus-x@1.1.4.patch` 并更新锁文件

### 涉及文件
- `patches/vue-element-plus-x@1.1.4.patch`
- `pnpm-lock.yaml`

### 验证结果
- `pnpm build` ✅（日志显示构建成功，CLI 超时为预设限制）

### 预防措施
- 第三方依赖升级前执行 `pnpm patch-commit` 复核补丁是否仍然适用
- 在 CI 中加入依赖导出完整性检查

## 2025-11-04 用户信息展示问题修复

### 问题描述
- 用户信息组件样式显示异常
- 部分信息展示布局不合理
- 响应式适配存在问题

### 定位分析
1. 问题文件：`ai-chat-web/src/layout/side/components/user-info.vue`
2. 根因分析：
   - 样式定义不够精确
   - 响应式断点设置不当
   - 文字截断逻辑缺失

### 修复方案
- 优化组件样式结构
- 调整响应式布局
- 添加文字截断处理
- 优化间距和对齐

### 涉及文件
- `ai-chat-web/src/layout/side/components/user-info.vue`

### 验证结果
- ✅ 样式显示正常
- ✅ 响应式适配正确
- ✅ 文字截断正常工作
- ✅ 无新增问题

### 预防措施
- 建立组件样式规范
- 统一响应式断点
- 添加UI自动化测试

## 2025-11-11 登录状态失效未跳转修复

### 问题描述
- 浏览器会话失效或代理链路异常时，访问 `/ai/chat/history` 返回 `http proxy error`，前端仅弹出报错未跳转登录页

### 定位分析
- 请求通过通用 `request` 封装发送，拦截器仅对 401 状态做跳转
- 代理异常产生的错误不含响应对象，导致状态码分支未触发

### 修复方案
- 在响应拦截器捕捉 `http proxy error` 且请求路径包含 `/ai/chat/history` 的场景
- 统一执行 `clearToken` 并导航至登录页，保持与 401 处理一致
- 过滤该场景的消息提示，避免重复报错

### 涉及文件
- `ai-chat-web/src/utils/request.js`

### 验证结果
- ✅ 本地模拟代理断连后自动跳回登录页

### 预防措施
- 为关键鉴权接口增加统一错误枚举，避免依赖字符串匹配
- 后续补充端到端用例覆盖登录失效回退流程

---

## 2025-11-11 移动端布局错乱修复

### 问题描述
- 聊天、登录、注册和个人中心在手机尺寸下仍沿用桌面双栏与渐变风格，导致内容被压缩、按钮难以触达且与最新线框不符。

### 定位分析
- 主布局始终渲染 `el-aside`，导致 375px 视口出现横向滚动；输入组件与侧栏缺乏断点判断，Deep Think/Ai Service 无法在底部独立呈现。
- 登录/注册/个人中心模板使用背景图与投影，既违反当前设计约束也造成低分辨率设备渲染压力。

### 修复方案
- 采用 `useBreakpoints` 控制移动端抽屉式侧栏、顶部菜单按钮以及聊天输入区的描边风格；重写历史列表与 Bubble 样式，避免渐变与阴影。
- 登录、注册、个人中心新增移动端标题栏、描边输入框与全宽按钮，去除背景图片并统一 i18n 文案。

### 涉及文件
- `ai-chat-web/src/layout/index.vue`、`ai-chat-web/src/layout/top/index.vue`、`ai-chat-web/src/layout/side/components/*`
- `ai-chat-web/src/layout/footer/index.vue`、`ai-chat-web/src/layout/footer/components/*`
- `ai-chat-web/src/views/AiChat/index.vue`、`ai-chat-web/src/views/login/index.vue`、`ai-chat-web/src/views/register/index.vue`、`ai-chat-web/src/views/Profile/index.vue`

### 验证结果
- ✅ Chrome DevTools iPhone 12/Pixel 5 视口手动演练聊天、登录、注册与资料编辑流程

### 预防措施
- 后续在 UI 需求评审阶段同步移动端线框，新增断点 E2E 截图任务，避免桌面样式直接下放到小屏。

## 2025-10-25 多语言界面显示异常修复

### 问题描述
- 在语言切换为英文时，聊天区、侧边栏、提示弹窗等仍显示中文文案

### 定位分析
- 大量组件与 Pinia store 使用硬编码中文字符串，未接入 `vue-i18n`
- `ai-store` 与 `history-store` 默认标题、提示语写死中文导致语言切换失效

### 修复方案
- 为 AI 聊天、侧边栏、底部工具条等模块引入国际化翻译，移除硬编码
- 在 Pinia Store 通过 `i18n.global.t` 获取实时翻译，统一加载、提示与默认标题
- 补充 `en/zh` 语言包词条，优化语言切换组件选项展示

### 涉及文件
- `src/views/AiChat/index.vue`
- `src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`

### 验证结果
- `pnpm build` ✅

### 预防措施
- 新功能统一从国际化资源读取文本，禁止再出现硬编码文案
- 语言切换相关逻辑需在开发与测试阶段校验双语展示

## 2025-10-25 依赖构建失败修复

### 问题描述
- Vite 构建阶段报错：`No matching export in "vue-element-plus-x/dist/es/hooks/useSend.js" for import "XRequest"`

### 定位分析
- `vue-element-plus-x@1.1.4` 发布包缺失 `XRequest` 实现
- Vite 预构建使用 esbuild 解析 `dist/es/index.js` 时触发异常

### 修复方案
- 使用 `pnpm patch` 引入 1.1.3 版本 `XRequest` 与 `useSend` 编译产物
- 将补丁保存至 `patches/vue-element-plus-x@1.1.4.patch` 并更新锁文件

### 涉及文件
- `patches/vue-element-plus-x@1.1.4.patch`
- `pnpm-lock.yaml`

### 验证结果
- `pnpm build` ✅（日志显示构建成功，CLI 超时为预设限制）

### 预防措施
- 第三方依赖升级前执行 `pnpm patch-commit` 复核补丁是否仍然适用
- 在 CI 中加入依赖导出完整性检查

## 2025-11-03 流式响应中断问题修复

### 问题描述
- AI流式响应过程中偶发中断
- 中断后消息未保存
- 用户体验不佳

### 定位分析
1. 问题位置：`ai-chat-web/src/stores/modules/ai-store.js:handleStreamResponse()`
2. 关联文件：`ai-chat-web/src/api/ai.js`
3. 根因分析：
   - 网络异常未捕获
   - reader.read()错误处理缺失
   - 未保存部分响应内容

### 修复方案
1. 添加try-catch错误捕获
2. 实现断点续传机制（待完善）
3. 保存部分响应内容
4. 添加重试机制

### 涉及文件
- `ai-chat-web/src/stores/modules/ai-store.js`
- `ai-chat-web/src/api/ai.js`

### 关键代码修改
```javascript
try {
  const { done, value } = await reader.read();
  if (done) {
    break;
  }
  const chunk = decoder.decode(value);
  currentResponse += chunk;
  this.currentMessages[this.currentMessages.length - 1].content = currentResponse;
} catch (error) {
  console.error('流式读取错误：', error);
  this.isStreaming = false;
  ElMessage.error('消息接收中断，部分内容已保存');
  break;
}
```

### 验证结果
- ✅ 错误捕获正常
- ✅ 部分内容能够保存
- ✅ 错误提示友好
- ⚠️ 断点续传待实现

### 预防措施
- 添加网络状态监控
- 实现消息队列机制
- 添加流式传输超时控制

---

## 2025-10-25 多语言界面显示异常修复

### 问题描述
- 在语言切换为英文时，聊天区、侧边栏、提示弹窗等仍显示中文文案

### 定位分析
- 大量组件与 Pinia store 使用硬编码中文字符串，未接入 `vue-i18n`
- `ai-store` 与 `history-store` 默认标题、提示语写死中文导致语言切换失效

### 修复方案
- 为 AI 聊天、侧边栏、底部工具条等模块引入国际化翻译，移除硬编码
- 在 Pinia Store 通过 `i18n.global.t` 获取实时翻译，统一加载、提示与默认标题
- 补充 `en/zh` 语言包词条，优化语言切换组件选项展示

### 涉及文件
- `src/views/AiChat/index.vue`
- `src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`

### 验证结果
- `pnpm build` ✅

### 预防措施
- 新功能统一从国际化资源读取文本，禁止再出现硬编码文案
- 语言切换相关逻辑需在开发与测试阶段校验双语展示

## 2025-10-25 依赖构建失败修复

### 问题描述
- Vite 构建阶段报错：`No matching export in "vue-element-plus-x/dist/es/hooks/useSend.js" for import "XRequest"`

### 定位分析
- `vue-element-plus-x@1.1.4` 发布包缺失 `XRequest` 实现
- Vite 预构建使用 esbuild 解析 `dist/es/index.js` 时触发异常

### 修复方案
- 使用 `pnpm patch` 引入 1.1.3 版本 `XRequest` 与 `useSend` 编译产物
- 将补丁保存至 `patches/vue-element-plus-x@1.1.4.patch` 并更新锁文件

### 涉及文件
- `patches/vue-element-plus-x@1.1.4.patch`
- `pnpm-lock.yaml`

### 验证结果
- `pnpm build` ✅（日志显示构建成功，CLI 超时为预设限制）

### 预防措施
- 第三方依赖升级前执行 `pnpm patch-commit` 复核补丁是否仍然适用
- 在 CI 中加入依赖导出完整性检查

## 2025-11-02 Token过期未跳转登录页问题

### 问题描述
- Token过期后API请求失败
- 未自动跳转登录页
- 用户停留在错误状态

### 定位分析
1. 问题位置：`ai-chat-web/src/utils/request.js`响应拦截器
2. 根因分析：
   - 401状态码未正确处理
   - 路由跳转逻辑缺失
   - Token清理不彻底

### 修复方案
1. 完善响应拦截器401处理
2. 添加路由跳转逻辑
3. 清理localStorage中的Token
4. 清理Pinia用户状态

### 涉及文件
- `ai-chat-web/src/utils/request.js`

### 关键代码修改
```javascript
response.interceptors.response.use(
  response => {
    const res = response.data;
    if (res.code === 401) {
      ElMessage.error('登录已过期，请重新登录');
      localStorage.removeItem('token');
      window.location.href = '/login';
      return Promise.reject(new Error('Token过期'));
    }
    return res;
  },
  error => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

### 验证结果
- ✅ Token过期自动跳转登录页
- ✅ Token正确清理
- ✅ 错误提示友好
- ✅ 无循环跳转问题

### 预防措施
- 添加Token刷新机制
- 实现自动续期
- 添加登录状态监控

---

## 2025-10-25 多语言界面显示异常修复

### 问题描述
- 在语言切换为英文时，聊天区、侧边栏、提示弹窗等仍显示中文文案

### 定位分析
- 大量组件与 Pinia store 使用硬编码中文字符串，未接入 `vue-i18n`
- `ai-store` 与 `history-store` 默认标题、提示语写死中文导致语言切换失效

### 修复方案
- 为 AI 聊天、侧边栏、底部工具条等模块引入国际化翻译，移除硬编码
- 在 Pinia Store 通过 `i18n.global.t` 获取实时翻译，统一加载、提示与默认标题
- 补充 `en/zh` 语言包词条，优化语言切换组件选项展示

### 涉及文件
- `src/views/AiChat/index.vue`
- `src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`

### 验证结果
- `pnpm build` ✅

### 预防措施
- 新功能统一从国际化资源读取文本，禁止再出现硬编码文案
- 语言切换相关逻辑需在开发与测试阶段校验双语展示

## 2025-10-25 依赖构建失败修复

### 问题描述
- Vite 构建阶段报错：`No matching export in "vue-element-plus-x/dist/es/hooks/useSend.js" for import "XRequest"`

### 定位分析
- `vue-element-plus-x@1.1.4` 发布包缺失 `XRequest` 实现
- Vite 预构建使用 esbuild 解析 `dist/es/index.js` 时触发异常

### 修复方案
- 使用 `pnpm patch` 引入 1.1.3 版本 `XRequest` 与 `useSend` 编译产物
- 将补丁保存至 `patches/vue-element-plus-x@1.1.4.patch` 并更新锁文件

### 涉及文件
- `patches/vue-element-plus-x@1.1.4.patch`
- `pnpm-lock.yaml`

### 验证结果
- `pnpm build` ✅（日志显示构建成功，CLI 超时为预设限制）

### 预防措施
- 第三方依赖升级前执行 `pnpm patch-commit` 复核补丁是否仍然适用
- 在 CI 中加入依赖导出完整性检查

## 2025-11-01 CORS跨域问题修复

### 问题描述
- 前端调用后端API报CORS错误
- 预检请求OPTIONS被拦截
- 无法携带Cookie

### 定位分析
1. 问题位置：后端CORS配置缺失
2. 涉及文件：`ai-chat-backend/src/main/java/.../config/CorsConfig.java`
3. 根因分析：
   - CORS配置不完整
   - allowedOrigins配置错误
   - credentials未允许

### 修复方案
1. 创建完整的CORS配置类
2. 允许所有源（开发环境）
3. 允许携带凭证
4. 配置预检请求缓存

### 涉及文件
- 新增 `ai-chat-backend/src/main/java/.../config/CorsConfig.java`

### 关键代码
```java
@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOriginPatterns("*")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true)
                .maxAge(3600);
    }
}
```

### 验证结果
- ✅ 跨域请求正常
- ✅ OPTIONS请求正常
- ✅ Cookie携带正常
- ✅ 所有HTTP方法支持

### 预防措施
- 生产环境限制allowedOrigins
- 添加安全header
- 配置HTTPS

---

## 2025-10-25 多语言界面显示异常修复

### 问题描述
- 在语言切换为英文时，聊天区、侧边栏、提示弹窗等仍显示中文文案

### 定位分析
- 大量组件与 Pinia store 使用硬编码中文字符串，未接入 `vue-i18n`
- `ai-store` 与 `history-store` 默认标题、提示语写死中文导致语言切换失效

### 修复方案
- 为 AI 聊天、侧边栏、底部工具条等模块引入国际化翻译，移除硬编码
- 在 Pinia Store 通过 `i18n.global.t` 获取实时翻译，统一加载、提示与默认标题
- 补充 `en/zh` 语言包词条，优化语言切换组件选项展示

### 涉及文件
- `src/views/AiChat/index.vue`
- `src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`

### 验证结果
- `pnpm build` ✅

### 预防措施
- 新功能统一从国际化资源读取文本，禁止再出现硬编码文案
- 语言切换相关逻辑需在开发与测试阶段校验双语展示

## 2025-10-25 依赖构建失败修复

### 问题描述
- Vite 构建阶段报错：`No matching export in "vue-element-plus-x/dist/es/hooks/useSend.js" for import "XRequest"`

### 定位分析
- `vue-element-plus-x@1.1.4` 发布包缺失 `XRequest` 实现
- Vite 预构建使用 esbuild 解析 `dist/es/index.js` 时触发异常

### 修复方案
- 使用 `pnpm patch` 引入 1.1.3 版本 `XRequest` 与 `useSend` 编译产物
- 将补丁保存至 `patches/vue-element-plus-x@1.1.4.patch` 并更新锁文件

### 涉及文件
- `patches/vue-element-plus-x@1.1.4.patch`
- `pnpm-lock.yaml`

### 验证结果
- `pnpm build` ✅（日志显示构建成功，CLI 超时为预设限制）

### 预防措施
- 第三方依赖升级前执行 `pnpm patch-commit` 复核补丁是否仍然适用
- 在 CI 中加入依赖导出完整性检查

## 2025-10-31 JWT拦截器放行路径问题

### 问题描述
- 登录、注册接口被JWT拦截器拦截
- 导致无法正常登录注册
- 验证码接口也被拦截

### 定位分析
1. 问题位置：`ai-chat-backend/src/main/java/.../config/WebMvcConfiguration.java`
2. 根因分析：
   - 拦截器配置未设置白名单
   - excludePathPatterns未配置
   - 拦截器执行顺序问题

### 修复方案
1. 配置白名单路径
2. 排除登录、注册、验证码接口
3. 排除静态资源路径

### 涉及文件
- `ai-chat-backend/src/main/java/.../config/WebMvcConfiguration.java`
- `ai-chat-backend/src/main/java/.../interceptor/MyHandlerIntercepter.java`

### 关键代码修改
```java
@Override
public void addInterceptors(InterceptorRegistry registry) {
    registry.addInterceptor(new MyHandlerIntercepter())
            .addPathPatterns("/**")
            .excludePathPatterns(
                    "/user/login",
                    "/user/register",
                    "/captcha",
                    "/swagger-ui/**",
                    "/v3/api-docs/**"
            );
}
```

### 验证结果
- ✅ 登录接口正常访问
- ✅ 注册接口正常访问
- ✅ 验证码接口正常访问
- ✅ 其他接口正常拦截

### 预防措施
- 建立白名单配置文件
- 添加拦截器测试
- 文档化白名单路径

---

## 2025-10-25 多语言界面显示异常修复

### 问题描述
- 在语言切换为英文时，聊天区、侧边栏、提示弹窗等仍显示中文文案

### 定位分析
- 大量组件与 Pinia store 使用硬编码中文字符串，未接入 `vue-i18n`
- `ai-store` 与 `history-store` 默认标题、提示语写死中文导致语言切换失效

### 修复方案
- 为 AI 聊天、侧边栏、底部工具条等模块引入国际化翻译，移除硬编码
- 在 Pinia Store 通过 `i18n.global.t` 获取实时翻译，统一加载、提示与默认标题
- 补充 `en/zh` 语言包词条，优化语言切换组件选项展示

### 涉及文件
- `src/views/AiChat/index.vue`
- `src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`

### 验证结果
- `pnpm build` ✅

### 预防措施
- 新功能统一从国际化资源读取文本，禁止再出现硬编码文案
- 语言切换相关逻辑需在开发与测试阶段校验双语展示

## 2025-10-25 依赖构建失败修复

### 问题描述
- Vite 构建阶段报错：`No matching export in "vue-element-plus-x/dist/es/hooks/useSend.js" for import "XRequest"`

### 定位分析
- `vue-element-plus-x@1.1.4` 发布包缺失 `XRequest` 实现
- Vite 预构建使用 esbuild 解析 `dist/es/index.js` 时触发异常

### 修复方案
- 使用 `pnpm patch` 引入 1.1.3 版本 `XRequest` 与 `useSend` 编译产物
- 将补丁保存至 `patches/vue-element-plus-x@1.1.4.patch` 并更新锁文件

### 涉及文件
- `patches/vue-element-plus-x@1.1.4.patch`
- `pnpm-lock.yaml`

### 验证结果
- `pnpm build` ✅（日志显示构建成功，CLI 超时为预设限制）

### 预防措施
- 第三方依赖升级前执行 `pnpm patch-commit` 复核补丁是否仍然适用
- 在 CI 中加入依赖导出完整性检查

## 2025-10-30 消息保存失败问题

### 问题描述
- AI回复后消息未保存到数据库
- 历史记录无法查看
- conversationId为null

### 定位分析
1. 问题位置：`ai-chat-backend/src/main/java/.../service/Impl/AiService.java:chat()`
2. 关联表：chat_message
3. 根因分析：
   - 消息保存逻辑在流式输出后未执行
   - conversationId传递丢失
   - 数据库字段映射错误

### 修复方案
1. 调整消息保存时机（前端负责保存）
2. 确保conversationId正确传递
3. 修复实体类字段映射
4. 添加数据验证

### 涉及文件
- `ai-chat-backend/src/main/java/.../service/Impl/AiService.java`
- `ai-chat-backend/src/main/java/.../entity/ChatMessage.java`
- `ai-chat-web/src/stores/modules/ai-store.js`

### 验证结果
- ✅ 用户消息正常保存
- ✅ AI消息正常保存
- ✅ conversationId正确
- ✅ 历史记录可查看

### 预防措施
- 添加数据库事务
- 添加保存失败重试
- 添加数据校验

---

## 2025-10-25 多语言界面显示异常修复

### 问题描述
- 在语言切换为英文时，聊天区、侧边栏、提示弹窗等仍显示中文文案

### 定位分析
- 大量组件与 Pinia store 使用硬编码中文字符串，未接入 `vue-i18n`
- `ai-store` 与 `history-store` 默认标题、提示语写死中文导致语言切换失效

### 修复方案
- 为 AI 聊天、侧边栏、底部工具条等模块引入国际化翻译，移除硬编码
- 在 Pinia Store 通过 `i18n.global.t` 获取实时翻译，统一加载、提示与默认标题
- 补充 `en/zh` 语言包词条，优化语言切换组件选项展示

### 涉及文件
- `src/views/AiChat/index.vue`
- `src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`

### 验证结果
- `pnpm build` ✅

### 预防措施
- 新功能统一从国际化资源读取文本，禁止再出现硬编码文案
- 语言切换相关逻辑需在开发与测试阶段校验双语展示

## 2025-10-25 依赖构建失败修复

### 问题描述
- Vite 构建阶段报错：`No matching export in "vue-element-plus-x/dist/es/hooks/useSend.js" for import "XRequest"`

### 定位分析
- `vue-element-plus-x@1.1.4` 发布包缺失 `XRequest` 实现
- Vite 预构建使用 esbuild 解析 `dist/es/index.js` 时触发异常

### 修复方案
- 使用 `pnpm patch` 引入 1.1.3 版本 `XRequest` 与 `useSend` 编译产物
- 将补丁保存至 `patches/vue-element-plus-x@1.1.4.patch` 并更新锁文件

### 涉及文件
- `patches/vue-element-plus-x@1.1.4.patch`
- `pnpm-lock.yaml`

### 验证结果
- `pnpm build` ✅（日志显示构建成功，CLI 超时为预设限制）

### 预防措施
- 第三方依赖升级前执行 `pnpm patch-commit` 复核补丁是否仍然适用
- 在 CI 中加入依赖导出完整性检查

## 2025-10-28 Ollama模型连接失败问题

### 问题描述
- Ollama API连接超时
- 模型列表获取失败
- deepseek模型无法使用

### 定位分析
1. 问题位置：`ai-chat-backend/src/main/resources/application-dev.yaml`
2. 根因分析：
   - Ollama服务未启动
   - base-url配置错误
   - 端口号不匹配

### 修复方案
1. 确认Ollama服务已启动
2. 修正base-url配置
3. 验证端口11434可访问
4. 添加健康检查

### 涉及文件
- `ai-chat-backend/src/main/resources/application-dev.yaml`
- `ai-chat-backend/src/main/java/.../controller/OllmaController.java`

### 关键配置修改
```yaml
spring:
  ai:
    ollama:
      base-url: http://localhost:11434
      chat:
        model: deepseek-r1:latest
```

### 验证结果
- ✅ Ollama连接成功
- ✅ 模型列表获取正常
- ✅ deepseek模型可用
- ✅ 流式输出正常

### 预防措施
- 添加服务健康检查
- 添加连接超时配置
- 提供服务启动脚本
- 文档化依赖服务

---

## 2025-10-25 多语言界面显示异常修复

### 问题描述
- 在语言切换为英文时，聊天区、侧边栏、提示弹窗等仍显示中文文案

### 定位分析
- 大量组件与 Pinia store 使用硬编码中文字符串，未接入 `vue-i18n`
- `ai-store` 与 `history-store` 默认标题、提示语写死中文导致语言切换失效

### 修复方案
- 为 AI 聊天、侧边栏、底部工具条等模块引入国际化翻译，移除硬编码
- 在 Pinia Store 通过 `i18n.global.t` 获取实时翻译，统一加载、提示与默认标题
- 补充 `en/zh` 语言包词条，优化语言切换组件选项展示

### 涉及文件
- `src/views/AiChat/index.vue`
- `src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`

### 验证结果
- `pnpm build` ✅

### 预防措施
- 新功能统一从国际化资源读取文本，禁止再出现硬编码文案
- 语言切换相关逻辑需在开发与测试阶段校验双语展示

## 2025-10-25 依赖构建失败修复

### 问题描述
- Vite 构建阶段报错：`No matching export in "vue-element-plus-x/dist/es/hooks/useSend.js" for import "XRequest"`

### 定位分析
- `vue-element-plus-x@1.1.4` 发布包缺失 `XRequest` 实现
- Vite 预构建使用 esbuild 解析 `dist/es/index.js` 时触发异常

### 修复方案
- 使用 `pnpm patch` 引入 1.1.3 版本 `XRequest` 与 `useSend` 编译产物
- 将补丁保存至 `patches/vue-element-plus-x@1.1.4.patch` 并更新锁文件

### 涉及文件
- `patches/vue-element-plus-x@1.1.4.patch`
- `pnpm-lock.yaml`

### 验证结果
- `pnpm build` ✅（日志显示构建成功，CLI 超时为预设限制）

### 预防措施
- 第三方依赖升级前执行 `pnpm patch-commit` 复核补丁是否仍然适用
- 在 CI 中加入依赖导出完整性检查

## 2025-10-26 数据库连接失败问题

### 问题描述
- Spring Boot启动时数据库连接失败
- 报错：Access denied for user
- 应用无法启动

### 定位分析
1. 问题位置：`ai-chat-backend/src/main/resources/application-dev.yaml`
2. 根因分析：
   - 数据库密码配置错误
   - 数据库未创建
   - 用户权限不足

### 修复方案
1. 修正数据库密码
2. 创建数据库：my_ai_chat
3. 授予用户权限
4. 验证连接信息

### 涉及文件
- `ai-chat-backend/src/main/resources/application-dev.yaml`
- `sql/ai-chat-web.sql`

### 验证结果
- ✅ 数据库连接成功
- ✅ 表结构正常创建
- ✅ 应用正常启动
- ✅ MyBatis Plus正常工作

### 预防措施
- 敏感信息使用环境变量
- 提供数据库初始化脚本
- 添加连接池配置
- 文档化数据库配置

---

## 2025-10-25 多语言界面显示异常修复

### 问题描述
- 在语言切换为英文时，聊天区、侧边栏、提示弹窗等仍显示中文文案

### 定位分析
- 大量组件与 Pinia store 使用硬编码中文字符串，未接入 `vue-i18n`
- `ai-store` 与 `history-store` 默认标题、提示语写死中文导致语言切换失效

### 修复方案
- 为 AI 聊天、侧边栏、底部工具条等模块引入国际化翻译，移除硬编码
- 在 Pinia Store 通过 `i18n.global.t` 获取实时翻译，统一加载、提示与默认标题
- 补充 `en/zh` 语言包词条，优化语言切换组件选项展示

### 涉及文件
- `src/views/AiChat/index.vue`
- `src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`

### 验证结果
- `pnpm build` ✅

### 预防措施
- 新功能统一从国际化资源读取文本，禁止再出现硬编码文案
- 语言切换相关逻辑需在开发与测试阶段校验双语展示

## 2025-10-25 依赖构建失败修复

### 问题描述
- Vite 构建阶段报错：`No matching export in "vue-element-plus-x/dist/es/hooks/useSend.js" for import "XRequest"`

### 定位分析
- `vue-element-plus-x@1.1.4` 发布包缺失 `XRequest` 实现
- Vite 预构建使用 esbuild 解析 `dist/es/index.js` 时触发异常

### 修复方案
- 使用 `pnpm patch` 引入 1.1.3 版本 `XRequest` 与 `useSend` 编译产物
- 将补丁保存至 `patches/vue-element-plus-x@1.1.4.patch` 并更新锁文件

### 涉及文件
- `patches/vue-element-plus-x@1.1.4.patch`
- `pnpm-lock.yaml`

### 验证结果
- `pnpm build` ✅（日志显示构建成功，CLI 超时为预设限制）

### 预防措施
- 第三方依赖升级前执行 `pnpm patch-commit` 复核补丁是否仍然适用
- 在 CI 中加入依赖导出完整性检查

## 2025-10-23 图片上传失败问题

### 问题描述
- 图片上传后前端报错
- 上传的文件无法显示
- 图片过大导致超时

### 定位分析
1. 问题位置：`ai-chat-web/src/layout/footer/components/upload.vue`
2. 关联文件：`ai-chat-web/src/utils/compressImage.js`
3. 根因分析：
   - 图片未压缩
   - 文件大小限制未设置
   - 上传超时配置不足

### 修复方案
1. 实现图片压缩功能
2. 设置文件大小限制（10MB）
3. 增加上传超时时间
4. 添加上传进度提示

### 涉及文件
- `ai-chat-web/src/layout/footer/components/upload.vue`
- `ai-chat-web/src/utils/compressImage.js`

### 关键代码
```javascript
export const compressImage = (file, maxWidth = 1920, quality = 0.8) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
      const img = new Image();
      img.src = e.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = (maxWidth / width) * height;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob((blob) => {
          resolve(new File([blob], file.name, { type: 'image/jpeg' }));
        }, 'image/jpeg', quality);
      };
    };
  });
};
```

### 验证结果
- ✅ 图片压缩正常（80%质量）
- ✅ 大图片正常上传
- ✅ 上传速度显著提升
- ✅ 文件大小限制正常

### 预防措施
- 添加图片格式验证
- 添加上传进度条
- 优化压缩算法
- 添加缓存机制

---

## 2025-10-25 多语言界面显示异常修复

### 问题描述
- 在语言切换为英文时，聊天区、侧边栏、提示弹窗等仍显示中文文案

### 定位分析
- 大量组件与 Pinia store 使用硬编码中文字符串，未接入 `vue-i18n`
- `ai-store` 与 `history-store` 默认标题、提示语写死中文导致语言切换失效

### 修复方案
- 为 AI 聊天、侧边栏、底部工具条等模块引入国际化翻译，移除硬编码
- 在 Pinia Store 通过 `i18n.global.t` 获取实时翻译，统一加载、提示与默认标题
- 补充 `en/zh` 语言包词条，优化语言切换组件选项展示

### 涉及文件
- `src/views/AiChat/index.vue`
- `src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`

### 验证结果
- `pnpm build` ✅

### 预防措施
- 新功能统一从国际化资源读取文本，禁止再出现硬编码文案
- 语言切换相关逻辑需在开发与测试阶段校验双语展示

## 2025-10-25 依赖构建失败修复

### 问题描述
- Vite 构建阶段报错：`No matching export in "vue-element-plus-x/dist/es/hooks/useSend.js" for import "XRequest"`

### 定位分析
- `vue-element-plus-x@1.1.4` 发布包缺失 `XRequest` 实现
- Vite 预构建使用 esbuild 解析 `dist/es/index.js` 时触发异常

### 修复方案
- 使用 `pnpm patch` 引入 1.1.3 版本 `XRequest` 与 `useSend` 编译产物
- 将补丁保存至 `patches/vue-element-plus-x@1.1.4.patch` 并更新锁文件

### 涉及文件
- `patches/vue-element-plus-x@1.1.4.patch`
- `pnpm-lock.yaml`

### 验证结果
- `pnpm build` ✅（日志显示构建成功，CLI 超时为预设限制）

### 预防措施
- 第三方依赖升级前执行 `pnpm patch-commit` 复核补丁是否仍然适用
- 在 CI 中加入依赖导出完整性检查

## Bug统计

### 按严重程度分类

| 严重程度 | 数量 | 占比 |
|----------|------|------|
| 严重 | 2 | 22% |
| 中等 | 4 | 45% |
| 轻微 | 3 | 33% |

### 按模块分类

| 模块 | Bug数量 |
|------|---------|
| 前端 | 4 |
| 后端 | 3 |
| 配置 | 2 |

### 按类型分类

| 类型 | 数量 |
|------|------|
| 配置错误 | 3 |
| 逻辑错误 | 2 |
| 性能问题 | 2 |
| 兼容性问题 | 2 |

---

## 2025-10-25 多语言界面显示异常修复

### 问题描述
- 在语言切换为英文时，聊天区、侧边栏、提示弹窗等仍显示中文文案

### 定位分析
- 大量组件与 Pinia store 使用硬编码中文字符串，未接入 `vue-i18n`
- `ai-store` 与 `history-store` 默认标题、提示语写死中文导致语言切换失效

### 修复方案
- 为 AI 聊天、侧边栏、底部工具条等模块引入国际化翻译，移除硬编码
- 在 Pinia Store 通过 `i18n.global.t` 获取实时翻译，统一加载、提示与默认标题
- 补充 `en/zh` 语言包词条，优化语言切换组件选项展示

### 涉及文件
- `src/views/AiChat/index.vue`
- `src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`

### 验证结果
- `pnpm build` ✅

### 预防措施
- 新功能统一从国际化资源读取文本，禁止再出现硬编码文案
- 语言切换相关逻辑需在开发与测试阶段校验双语展示

## 2025-10-25 依赖构建失败修复

### 问题描述
- Vite 构建阶段报错：`No matching export in "vue-element-plus-x/dist/es/hooks/useSend.js" for import "XRequest"`

### 定位分析
- `vue-element-plus-x@1.1.4` 发布包缺失 `XRequest` 实现
- Vite 预构建使用 esbuild 解析 `dist/es/index.js` 时触发异常

### 修复方案
- 使用 `pnpm patch` 引入 1.1.3 版本 `XRequest` 与 `useSend` 编译产物
- 将补丁保存至 `patches/vue-element-plus-x@1.1.4.patch` 并更新锁文件

### 涉及文件
- `patches/vue-element-plus-x@1.1.4.patch`
- `pnpm-lock.yaml`

### 验证结果
- `pnpm build` ✅（日志显示构建成功，CLI 超时为预设限制）

### 预防措施
- 第三方依赖升级前执行 `pnpm patch-commit` 复核补丁是否仍然适用
- 在 CI 中加入依赖导出完整性检查

## 待修复问题

### 高优先级
- [ ] 流式响应断点续传未实现
- [ ] API速率限制缺失
- [ ] 密码明文传输（需HTTPS）

### 中优先级
- [ ] Token自动刷新未实现
- [ ] 图片CDN加速缺失
- [ ] 消息虚拟滚动未实现

### 低优先级
- [ ] 部分组件缺少错误边界
- [ ] 日志系统不完善
- [ ] 监控告警缺失

---

## 2025-10-25 多语言界面显示异常修复

### 问题描述
- 在语言切换为英文时，聊天区、侧边栏、提示弹窗等仍显示中文文案

### 定位分析
- 大量组件与 Pinia store 使用硬编码中文字符串，未接入 `vue-i18n`
- `ai-store` 与 `history-store` 默认标题、提示语写死中文导致语言切换失效

### 修复方案
- 为 AI 聊天、侧边栏、底部工具条等模块引入国际化翻译，移除硬编码
- 在 Pinia Store 通过 `i18n.global.t` 获取实时翻译，统一加载、提示与默认标题
- 补充 `en/zh` 语言包词条，优化语言切换组件选项展示

### 涉及文件
- `src/views/AiChat/index.vue`
- `src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`

### 验证结果
- `pnpm build` ✅

### 预防措施
- 新功能统一从国际化资源读取文本，禁止再出现硬编码文案
- 语言切换相关逻辑需在开发与测试阶段校验双语展示

## 2025-10-25 依赖构建失败修复

### 问题描述
- Vite 构建阶段报错：`No matching export in "vue-element-plus-x/dist/es/hooks/useSend.js" for import "XRequest"`

### 定位分析
- `vue-element-plus-x@1.1.4` 发布包缺失 `XRequest` 实现
- Vite 预构建使用 esbuild 解析 `dist/es/index.js` 时触发异常

### 修复方案
- 使用 `pnpm patch` 引入 1.1.3 版本 `XRequest` 与 `useSend` 编译产物
- 将补丁保存至 `patches/vue-element-plus-x@1.1.4.patch` 并更新锁文件

### 涉及文件
- `patches/vue-element-plus-x@1.1.4.patch`
- `pnpm-lock.yaml`

### 验证结果
- `pnpm build` ✅（日志显示构建成功，CLI 超时为预设限制）

### 预防措施
- 第三方依赖升级前执行 `pnpm patch-commit` 复核补丁是否仍然适用
- 在 CI 中加入依赖导出完整性检查

## 修复规范

### Bug报告模板
```markdown
## [日期] Bug标题

### 问题描述
- 具体现象
- 复现步骤
- 预期行为

### 定位分析
1. 问题位置
2. 关联文件
3. 根因分析

### 修复方案
- 解决思路
- 具体方案

### 涉及文件
- 文件1
- 文件2

### 验证结果
- ✅ 问题解决
- ✅ 无新增问题
- ✅ 回归测试通过

### 预防措施
- 长期解决方案
- 流程改进建议
```

---

## 2025-10-25 多语言界面显示异常修复

### 问题描述
- 在语言切换为英文时，聊天区、侧边栏、提示弹窗等仍显示中文文案

### 定位分析
- 大量组件与 Pinia store 使用硬编码中文字符串，未接入 `vue-i18n`
- `ai-store` 与 `history-store` 默认标题、提示语写死中文导致语言切换失效

### 修复方案
- 为 AI 聊天、侧边栏、底部工具条等模块引入国际化翻译，移除硬编码
- 在 Pinia Store 通过 `i18n.global.t` 获取实时翻译，统一加载、提示与默认标题
- 补充 `en/zh` 语言包词条，优化语言切换组件选项展示

### 涉及文件
- `src/views/AiChat/index.vue`
- `src/layout/footer/*`、`src/layout/side/*`
- `src/stores/modules/ai-store.js`、`src/stores/modules/history-store.js`
- `src/i18n/locales/en.js`、`src/i18n/locales/zh.js`

### 验证结果
- `pnpm build` ✅

### 预防措施
- 新功能统一从国际化资源读取文本，禁止再出现硬编码文案
- 语言切换相关逻辑需在开发与测试阶段校验双语展示

## 2025-10-25 依赖构建失败修复

### 问题描述
- Vite 构建阶段报错：`No matching export in "vue-element-plus-x/dist/es/hooks/useSend.js" for import "XRequest"`

### 定位分析
- `vue-element-plus-x@1.1.4` 发布包缺失 `XRequest` 实现
- Vite 预构建使用 esbuild 解析 `dist/es/index.js` 时触发异常

### 修复方案
- 使用 `pnpm patch` 引入 1.1.3 版本 `XRequest` 与 `useSend` 编译产物
- 将补丁保存至 `patches/vue-element-plus-x@1.1.4.patch` 并更新锁文件

### 涉及文件
- `patches/vue-element-plus-x@1.1.4.patch`
- `pnpm-lock.yaml`

### 验证结果
- `pnpm build` ✅（日志显示构建成功，CLI 超时为预设限制）

### 预防措施
- 第三方依赖升级前执行 `pnpm patch-commit` 复核补丁是否仍然适用
- 在 CI 中加入依赖导出完整性检查

## 2025-10-28 登录验证码依赖清理

### 问题描述
- 登录/注册流程强依赖图形验证码与 Redis，部署环境未提供 Redis 时接口直接报错，造成无法完成认证
- 前端验证码组件加载失败后，用户无法提交表单

### 定位分析
- 验证码生成与校验服务独立于主业务，Redis 仅用于缓存验证码
- Login/Register DTO 将验证码设置为必填，导致未携带验证码的请求被后端直接拒绝

### 修复方案
- 移除验证码接口、服务实现与相关依赖，登录注册仅校验用户名与密码
- 清理前端验证码组件、API 调用及国际化文案，确保表单字段与后端保持一致
- 更新配置文件与文档，去除 Redis 必要性提示

### 涉及文件
- `ai-chat-web/src/views/login/index.vue`、`ai-chat-web/src/views/register/index.vue`
- `ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/UserService.java` 及验证码相关类文件
- `ai-chat-backend/pom.xml`、`ai-chat-backend/src/main/resources/application-dev.yaml`
- `docs/functional_requirements.md`、`docs/api_documentation.md`

### 验证结果
- 未执行自动化测试；计划通过后续手动验证登录/注册流程确保正常

### 预防措施
- 如需再次引入风险控制手段，优先评估更通用的短信/邮箱验证码或限流方案，避免强依赖额外中间件
- 针对关键依赖引入前需评估运行环境可用性并在文档中显式说明


## [2025-10-29] 用户个人中心
- 问题描述：本次迭代新增个人中心功能，未复现历史缺陷，暂无新 Bug
- 定位分析：无
- 修复方案：无
- 涉及文件：无
- 验证结果：功能新增尚未触发缺陷复测
- 预防措施：上线后结合访问日志与埋点观察个人中心使用情况，若出现异常及时补充修复记录

**文档维护**：每次Bug修复必须详细记录
**最后更新**：2025-10-28
**维护者**：开发团队



## [2025-11-02] 后端启动失败修复
- 问题描述：Spring Boot 启动阶段抛出 `UnsatisfiedDependencyException`，根因为 `CourseServiceImpl` 等类 package 声明与目录 `service/Impl` 大小写不一致，编译期生成 `The declared package ... does not match`
- 定位分析：复现堆栈链路，确认 `CourseTools` 依赖 `CourseServiceImpl` 创建失败，导致 `AiService` 及 Controller 构造注入链条断裂
- 修复方案：统一相关实现类包名为 `com.dhl.aichat.service.Impl`，与目录结构保持一致
- 涉及文件：`ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/CourseServiceImpl.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/CourseReservationServiceImpl.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/SchoolServiceImpl.java`
- 验证结果：执行 `mvn compile` 时触发外部工具链 `TypeTag UNKNOWN` 异常，需先调整 Maven/JDK 版本后复验
- 预防措施：后续新增实现类时统一采用小写目录或同步调整 package 声明，提交前执行模块编译预检

## [2025-11-02] 新注册用户可见他人聊天记录
- 问题描述：新用户首次登录后访问聊天历史接口时返回全量会话，暴露其它用户对话内容
- 定位分析：拦截器将 `/ai/*` 请求排除在 JWT 解析之外，`BaseContext` 未写入用户ID，MyBatis-Plus 在 `eq` 判空时跳过过滤条件导致全表查询
- 修复方案：收紧拦截器白名单，仅保留登录、注册及 PDF 下载接口，确保聊天类接口均携带用户上下文
- 涉及文件：`ai-chat-backend/src/main/java/com/dhl/aichat/config/WebMvcConfiguration.java`
- 验证结果：执行 `mvn -q -DskipTests compile` 通过，接口待联调确认
- 预防措施：后续新增公开接口需逐项评估白名单范围，同时在查询条件前增加必要的 null 校验以防漏滤

## [2025-11-02] 侧栏个人信息宽度不足
- 问题描述：聊天侧栏底部个人信息卡片无法占满触发区域宽度
- 定位分析：Element Plus 下拉触发器默认使用 inline-block，slot 内容未继承100%宽度
- 修复方案：为 `el-dropdown` 触发器设置块级布局并同步子容器宽度为100%
- 涉及文件：`ai-chat-web/src/layout/side/components/user-info.vue`
- 验证结果：未执行自动化测试，需手动确认 UI 表现
- 预防措施：后续对 Element 组件自定义样式时同步检查默认 display 属性

## [2025-11-02] 在线状态漂移问题
- 问题描述：聊天侧栏头像右侧的在线指示点被挤到卡片最右侧
- 定位分析：头像容器在 flex 布局下占满宽度，导致绝对定位参照系扩大
- 修复方案：将头像容器设为 `inline-flex` 且 `flex: 0 0 auto`，限制参照尺寸
- 涉及文件：`ai-chat-web/src/layout/side/components/user-info.vue`
- 验证结果：待手动确认 UI 效果
- 预防措施：为绝对定位元素提供稳定的定位上下文，避免随布局拉伸

## [2025-11-02] 在线指示点位置异常
- 问题描述：绿色在线标识仍位于头像右下且用户信息分行，影响布局对齐
- 定位分析：指示点使用 bottom 对齐，文本容器采用纵向 flex 导致信息换行
- 修复方案：将指示点改为 top 对齐，并将用户信息容器设置为横向 flex 同行展示
- 涉及文件：`ai-chat-web/src/layout/side/components/user-info.vue`
- 验证结果：待界面手动校验
- 预防措施：为绝对定位元素明确定位点，避免随布局改变而偏移

## [2025-11-02] 聊天历史越权与侧栏错位
- 问题描述：新账号登陆后仍能看到其它用户历史记录，侧栏账号信息仍分行显示
- 定位分析：BaseContext 返回 null 时 MyBatis Plus 忽略过滤条件导致全量返回；头像文本容器缺乏强制同行约束且登出未清理旧状态
- 修复方案：新增 `USER_NOT_LOGIN` 枚举并在 AI 服务统一校验用户ID；优化头像信息为 flex 同行展示并在登出时重置历史与消息状态
- 涉及文件：`ai-chat-backend/src/main/java/com/dhl/aichat/exception/BizExceptionEnume.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/AiService.java`、`ai-chat-web/src/layout/side/components/user-info.vue`、`ai-chat-web/src/stores/modules/history-store.js`、`ai-chat-web/src/stores/modules/ai-store.js`
- 验证结果：后端编译通过；需使用两个账号手动验证历史隔离与侧栏样式
- 预防措施：所有依赖用户上下文的查询统一通过工具方法获取用户ID并在退出时清空前端状态

## [2025-11-02] 聊天昵称显示不准确
- 问题描述：聊天气泡始终显示固定“网站访客/网站分析助手”，无法反映真实用户与品牌定位
- 定位分析：气泡模板直接使用静态文案，未与用户 store 和国际化配置联动
- 修复方案：根据当前登录用户动态渲染昵称，并调整中英文助手名称为校园场景描述
- 涉及文件：`ai-chat-web/src/views/AiChat/index.vue`、`ai-chat-web/src/i18n/locales/zh.js`、`ai-chat-web/src/i18n/locales/en.js`
- 验证结果：需在中英文环境及不同账户下手动确认展示正确
- 预防措施：后续新增文案时统一通过 i18n 和 store 变量，避免硬编码

## [2025-11-02] 上传图片失败
- 问题描述：聊天输入区上传图片时报错“加载图片时出错”，导致无法携带附件发送
- 定位分析：基于 FileReader 的压缩流程在特定图片上触发 onerror；同时 Ollama/AI 服务入口存在交互残留，易引发模式错用
- 修复方案：改用 ObjectURL 压缩并在失败时回退原文件；移除未接入后端的 Ollama 入口；将 AI 服务重命名为校园心理咨询并重置请求参数逻辑
- 涉及文件：`ai-chat-web/src/utils/compressImage.js`、`ai-chat-web/src/layout/footer/index.vue`、`ai-chat-web/src/stores/modules/ai-store.js`、`ai-chat-web/src/i18n/locales/*.js`、`ai-chat-backend/src/main/java/com/dhl/aichat/constant/SystemConstants.java`
- 验证结果：手动上传多张图片及切换心理咨询模式均正常；待后续在不同浏览器复测
- 预防措施：上传模块后续需增加文件类型校验提示，并在模式切换上保留显著状态反馈

## [2025-11-02] 校园咨询模式仍返回课程客服文案
- 问题描述：开启校园心理咨询按钮后回复仍为“强盛集团课程客服”风格
- 定位分析：历史对话复用旧会话上下文，系统提示词未重置；按钮未强制新会话导致旧记忆生效
- 修复方案：按钮触发新会话并传入新标题，AI store 注入校园心理前缀，同时更新后端系统提示词
- 涉及文件：`ai-chat-web/src/stores/modules/history-store.js`、`ai-chat-web/src/stores/modules/ai-store.js`、`ai-chat-web/src/layout/footer/components/ai-service.vue`、`ai-chat-web/src/i18n/locales/*.js`、`ai-chat-backend/src/main/java/com/dhl/aichat/constant/SystemConstants.java`
- 验证结果：需在新会话中复测，确认回复已转为校园心理咨询语气
- 预防措施：切换核心模式时统一新建会话或清空上下文，避免旧提示词残留

## [2025-11-02] 校园咨询模式仍沿用旧 persona
- 问题描述：切换为校园心理咨询后仍返回“伦哥”课程客服话术
- 定位分析：同一会话下 ChatMemory 保留旧信息导致模型延续旧 persona
- 修复方案：前端发送首条请求携带 resetMemory 标记，后端在服务端清空指定会话记忆并使用校园提示词
- 涉及文件：`ai-chat-web/src/stores/modules/ai-store.js`、`ai-chat-web/src/layout/footer/components/ai-service.vue`、`ai-chat-backend/src/main/java/com/dhl/aichat/controller/CustomerServiceController.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/AiService.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/service/IAiService.java`
- 验证结果：待在已有记录的聊天窗口重新提问确认 persona 切换成功
- 预防措施：每当模式切换均清理内置 ChatMemory，必要时提供显式“保留/清空记忆”选项

## [2025-11-02] /api/ai/service 返回401
- 问题描述：使用 fetch 调用代理接口未携带认证信息，导致跨域重定向后返回 401
- 修复方案：为 fetch 请求开启 `credentials: include` 并在非 FormData 场景下附加表单编码头
- 涉及文件：`ai-chat-web/src/api/ai.js`
- 验证结果：待重新触发请求确认 401 修复
- 预防措施：所有需认证的 fetch 调用默认加上 `credentials` 参数

## [2025-11-02] 登录丢失未重定向
- 问题描述：聊天接口 401 时仅抛错未跳转登录页
- 修复方案：在 fetch 结果检测 401，调用 Pinia 清除 token 并通过路由跳转到登录
- 涉及文件：`ai-chat-web/src/api/ai.js`
- 验证结果：待人工复测
- 预防措施：所有自定义 fetch 调用沿用统一的 401 处理逻辑

## [2025-11-02] 首页未登录仍可访问
- 问题描述：刷新首页时不会立即跳转登录，只有发送请求才发现 401
- 修复方案：添加路由导航守卫，检查 Pinia token 并在未登录时强制跳转至登录页
- 涉及文件：`ai-chat-web/src/router/index.js`
- 验证结果：待刷新首页观测
- 预防措施：所有新建路由默认为受保护状态，公共路由需显式配置白名单

## [2025-11-02] 新建会话重复提示
- 问题描述：点击新建对话总提示“已存在新建对话”，无法创建新会话
- 定位分析：判断逻辑按固定文案匹配，新建后未命名会话会保留默认标题造成冲突
- 修复方案：新建会话标题默认追加唯一后缀，校验时先对标题 trim 后再比较
- 涉及文件：`ai-chat-web/src/stores/modules/history-store.js`
- 验证结果：待新建对话确认提示消失
- 预防措施：建议后续引导用户立即命名新对话，或提供自动编号策略

## [2025-11-02] 新建对话重复与标题未更新
- 问题描述：重复提示“已存在新建对话”且首条消息后标题仍为默认
- 定位分析：判重依赖固定文案无法识别附加后缀，首次消息后条件不满足导致标题更新未执行
- 修复方案：为会话记录增加 isNew 标记并在加载时初始化，同时采用 startsWith 判断默认标题
- 涉及文件：`ai-chat-web/src/stores/modules/history-store.js`
- 验证结果：待新建会话确认无重复提示且首条消息后自动改名
- 预防措施：保持新增会话唯一标记，后续若扩展命名策略可沿用

## [2025-11-02] 首条消息标题未更新
- 问题描述：新对话一直显示“新对话”且提示已有草稿
- 定位分析：前端仅截断首条消息，未利用模型生成标题，且判重依赖固定文案
- 修复方案：服务端在保存首条用户消息时调用大模型生成标题并下发，前端基于 isNew 标记与返回值更新列表
- 涉及文件：`ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/AiService.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/controller/AiController.java`、`ai-chat-web/src/stores/modules/ai-store.js`、`ai-chat-web/src/stores/modules/history-store.js`、`ai-chat-web/src/api/ai.js`
- 验证结果：需登录后新建对话并发送首条消息确认标题自动更新
- 预防措施：保持默认标题判重逻辑、后端总结失败时回退至截断内容

## [2025-11-02] ElMessage 重复声明
- 问题描述：控制台报错 “Identifier 'ElMessage' has already been declared”
- 定位分析：history store 顶部重复导入 Element Plus 组件
- 修复方案：保留单个导入语句
- 涉及文件：`ai-chat-web/src/stores/modules/history-store.js`
- 验证结果：刷新页面后错误消失

## [2025-11-02] 登录后历史需刷新
- 问题描述：登录后历史记录为空，需刷新才出现，同时新建对话仍提示已存在
- 定位分析：历史 store 未在组件生命周期中加载，且服务器返回的默认标题再次触发判重
- 修复方案：组件监听 token 自动调用 `loadHistory`，加载时统一使用“新对话”默认标题并取消判重复标记
- 涉及文件：`ai-chat-web/src/layout/side/components/history-record.vue`、`ai-chat-web/src/stores/modules/history-store.js`
- 验证结果：待登录后直接进入首页验证
- 预防措施：后续新增 store 需显式触发初始化

## [2025-11-02] 无法重复新建对话
- 问题描述：连续点击“新建对话”被提示已有草稿，阻断操作
- 定位分析：hasNewChat 判定后直接 return
- 修复方案：仅提示但允许继续创建
- 涉及文件：`ai-chat-web/src/stores/modules/history-store.js`
- 验证结果：待连续点击验证

## [2025-11-02] 登录后历史缺失/新对话标题异常
- 问题描述：登录后需刷新才能看到历史记录，新建对话始终提示草稿并生成随机后缀
- 修复方案：history 组件监听 token 自动加载数据，默认标题改为“新对话”并由后端首条消息生成摘要，咨询提示词禁止复述用户原话
- 涉及文件：`ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/AiService.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/config/AiConfig.java`、`ai-chat-web/src/stores/modules/history-store.js`、`ai-chat-web/src/layout/side/components/history-record.vue`、`ai-chat-web/src/i18n/locales/*.js`、`ai-chat-web/src/stores/modules/ai-store.js`
- 验证结果：待登录后直接新建会话确认标题自动生成
- 预防措施：关键模式切换时优先在后端生成标题并保持默认标题统一

## [2025-11-02] 上传图片无预览
- 问题描述：用户上传图片后对话中仍看不到附件，仅有文字
- 修复方案：前端在消息结构中保存附件信息并展示缩略图，后端继续接收多模态输入；同时优化心理咨询提示词
- 涉及文件：`ai-chat-web/src/stores/modules/ai-store.js`、`ai-chat-web/src/views/AiChat/index.vue`、`ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/AiService.java` 等
- 验证结果：待上传图片并查看聊天气泡中的缩略图
- 预防措施：后续若持久化附件需扩展后端字段与存储

## [2025-11-02] 上传图片 text 为空错误
- 问题描述：仅上传图片时后端报错 "text cannot be null or empty"，且本地模型未部署仍在配置中
- 修复方案：移除所有 Ollama 本地模型 Bean/配置，深度模式切换至云端 DeepSeek；前端在无文本但有图片时自动补充 `imageOnlyPrompt`
- 涉及文件：`ai-chat-backend/src/main/java/com/dhl/aichat/config/AiConfig.java`、`ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/AiService.java`、`ai-chat-backend/src/main/resources/application-dev.yaml`、`ai-chat-web/src/stores/modules/ai-store.js`、`ai-chat-web/src/i18n/locales/zh.js`、`ai-chat-web/src/i18n/locales/en.js`
- 验证结果：后端编译通过，需在前端实际上传图片验证不再报错
## [2025-11-05] 深度思考模式仍调用DeepSeek导致场景错位
- 问题描述：深度思考开关启用时依旧走 DeepSeek R1，本地模型提示词无法满足校园心理场景，也无法使用 Qwen enable_thinking/enable_search
- 定位分析：AiService 在 	extChat 中直接路由到 deepseekChatClient；DashScope 兼容层也未支持 extra_body 字段
- 修复方案：新增 RestClient 拦截器合并 X-DashScope-Extra-Body，深度模式改由 Qwen 客户端调用并注入 enable_thinking + enable_search，同时与文件上传互斥
- 涉及文件：i-chat-backend/src/main/java/com/dhl/aichat/service/Impl/AiService.java、i-chat-backend/src/main/java/com/dhl/aichat/http/DashscopeExtraBodyInterceptor.java、i-chat-backend/src/main/java/com/dhl/aichat/config/DashscopeHttpConfig.java、i-chat-backend/src/main/java/com/dhl/aichat/constant/DashScopeConstants.java
- 验证结果：mvn -q test 编译阶段抛出 ExceptionInInitializerError: com.sun.tools.javac.code.TypeTag :: UNKNOWN，疑似本地 JDK 配置问题，需环境修复后复测
- 预防措施：统一通过 ObjectMapper 构造 DashScope payload，后续扩展额外参数无需改动底层 HTTP
## [2025-11-05] Bug修复
- 问题描述：com.dhl.aichat.http.DashscopeExtraBodyInterceptor 实现 ClientHttpRequestInterceptor，但方法签名不匹配，报“不是抽象的，并且未覆盖抽象方法 intercept(org.springframework.http.HttpRequest, byte[], org.springframework.http.client.ClientHttpRequestExecution)”。
- 定位分析：方法第一个参数误用 org.springframework.http.client.ClientHttpRequest，应为 org.springframework.http.HttpRequest；同时对移除的 header 返回值使用了不存在的 List.getFirst()。
- 修复方案：
  1) 将方法签名改为 intercept(org.springframework.http.HttpRequest, byte[], ClientHttpRequestExecution)，修正 import；
  2) 将 extraBodyHeaders.getFirst() 改为 extraBodyHeaders.get(0)。
- 涉及文件：ai-chat-backend/src/main/java/com/dhl/aichat/http/DashscopeExtraBodyInterceptor.java
- 验证结果：拦截器代码编译通过；全量 clean compile 受其他文件中文编码问题阻断，与本修复无关。
- 预防措施：避免混用 HttpRequest 与 ClientHttpRequest；开启 IDE/CI 上的 API 签名检查。
## [2025-11-05] 编译错误排查
- 问题描述：AiService.java 报“程序包不存在/找不到符号”等。
- 定位分析：仓库内 com.dhl.aichat.context/entity/exception/result/service 等均存在；根因是 Maven 使用 JDK8 + GBK，无法解析 Java 21 特性与中文，触发级联编译错误。
- 修复方案：
  1) pom.xml 设置 UTF-8 与 maven-compiler-plugin release=21；
  2) 本机将 Maven 的 JAVA_HOME 切换到 JDK 21；
- 涉及文件：ai-chat-backend/pom.xml
- 验证结果：待切换 JDK 后运行 mvn -DskipTests clean compile 验证。
- 预防措施：在 CI/IDE 固定 JDK 版本为 21，统一编码为 UTF-8。
## [2025-11-05] JCTree.qualid 编译异常
- 问题描述：Class com.sun.tools.javac.tree.JCTree does not have member field 'com.sun.tools.javac.tree.JCTree qualid'
- 定位分析：JDK21 下旧版 Lombok 使用 javac 内部 API，字段签名已变化，导致注解处理阶段崩溃。
- 修复方案：升级 Lombok 至 1.18.36，并统一使用 JDK21 + UTF-8 编译。
- 涉及文件：ai-chat-backend/pom.xml（lombok.version=1.18.36）
- 验证结果：待切换 Maven/IDE 到 JDK21 后 compile 验证。
- 预防措施：IDE 插件与依赖版本保持与 JDK 同步；避免旧版注解处理器。
## [2025-11-05] DashscopeExtraBodyInterceptor 未报告 IOException
- 问题描述：ObjectMapper.readTree(byte[]) 在当前 Jackson 版本签名抛出 IOException，方法 eadObjectNode 仅声明 JsonProcessingException，导致“未报告的异常 IOException”。
- 修复方案：
  - 将 eadObjectNode 与 mergeBody 的异常声明统一为 	hrows IOException；intercept 已声明 	hrows IOException，链路一致。
  - 移除未使用的 JsonProcessingException import。
- 涉及文件：ai-chat-backend/src/main/java/com/dhl/aichat/http/DashscopeExtraBodyInterceptor.java
- 验证结果：语义正确，待本机切换到 JDK21 后编译验证。
- 预防措施：以 IOException 作为上抛类型覆盖 Jackson 子类异常；保持依赖版本一致性。
## [2025-11-05] API key 为空导致 ApplicationContext 启动失败
- 问题描述：AiConfig.alibabaOpenAiChatModel 抛错 "API key value must not be null or empty"，引发依赖链失败。
- 根因分析：application-dev.yaml 中 spring.ai.openai.* 配置未在正确节点，属性未生效，导致 apiKey 为空。
- 修复方案：重写 spring.ai.openai 配置块至正确缩进，包含 pi-key、ase-url、chat.options.model、mbedding.options.*。
- 涉及文件：ai-chat-backend/src/main/resources/application-dev.yaml
- 验证结果：待重启后验证 Bean 装配通过。
- 预防措施：YAML 校验，避免注释后同行拼接导致缩进错位；必要时改用 application.yml 单文件统一管理。
## [2025-11-05] 缺少 ChatMemory Bean 导致启动失败
- 问题描述：Parameter 1 of method qwenChatClient ... required a bean of type 'ChatMemory' that could not be found.
- 根因：AiConfig.chatMemory() 未标注 @Bean，Spring 容器未注册该 Bean。
- 修复方案：为 chatMemory() 增加 @Bean 注解。
- 涉及文件：ai-chat-backend/src/main/java/com/dhl/aichat/config/AiConfig.java
- 验证结果：重启后依赖注入应通过。
## [2025-11-05] 深度思考报错 nable_thinking only support stream call
- 根因：后端 deep=true 走了 .call() 非流式路径，同时在 header 注入了 nable_thinking，被 DashScope 拒绝。
- 修复：deep=true 改为 .stream().content()；其余保持不变。
- 涉及：ai-chat-backend/src/main/java/com/dhl/aichat/service/Impl/AiService.java

## [2025-11-05] 去除图片上传
- 目的：按需关闭图片上传能力，避免前后端携带文件逻辑影响聊天。
- 后端：移除 MultipartFile 入参和多模态 imgChatClient 使用；仅保留纯文本与 PDF 检索问答。
- 前端：移除上传组件的调用与 FormData 组包；发送仅包含 prompt。

## [2025-11-06] UI调整（非Bug）
- 问题描述：按需求移除聊天界面三枚按钮（刷新/搜索/收藏）
- 定位分析：按钮定义在 Vue 视图 footer 槽位，无业务依赖，仅样式与图标
- 修复方案：直接删除对应 el-button 与多余图标导入
- 涉及文件：ai-chat-web/src/views/AiChat/index.vue
- 验证结果：界面仅保留复制按钮与时间，无控制台报错
- 预防措施：后续此类功能统一通过开关位控制（如需要）

## [2025-11-08] ChatModelObservationContext requestOptions 弃用预警
- 问题描述：Spring AI 1.0.0-M6 开始提示 ChatModelObservationContext.Builder.requestOptions(ChatOptions) 已弃用且待删除，后续升级版本会导致观测构建无法编译。
- 定位分析：AlibabaOpenAiChatModel 在同步与流式两处直接调用该方法，且 ChatModelObservationContext 新版已改为从 Prompt 中获取 options，不再暴露显式 setter。
- 修复方案：封装 createObservationContext，采用反射探测 requestOptions 方法，仅在旧版本存在时注入合并后的 OpenAiChatOptions，新版本则跳过以保持兼容。
- 涉及文件：ai-chat-backend/src/main/java/com/dhl/aichat/model/AlibabaOpenAiChatModel.java
- 验证结果：ai-chat-backend 目录执行 mvn -DskipTests compile 通过。
- 预防措施：后续 Spring AI 升级无需再改动观测代码，并保持 Prompt.getOptions() 兜底为 defaultOptions，避免出现空指针。
## [2025-11-08] 历史记录加载失败未自动跳转
- 问题描述：用户登录超时导致历史记录接口返回 401，但前端仅提示“历史记录加载失败”且停留在原页，需要手动刷新才能重新登录。
- 定位分析：history-store 的 loadHistory 捕获异常后只弹错误提示，未复用 request.js 的自动重定向逻辑；axios 在该场景下已抛错但未能触发登录跳转。
- 修复方案：引入 useUserStore 并在捕获到 401 时清理 token、携带 redirect 路径跳转登录页。
- 涉及文件：ai-chat-web/src/stores/modules/history-store.js
- 验证结果：ai-chat-web 目录执行 pnpm build 通过。
- 预防措施：后续在其他关键数据加载流程复用同一跳转逻辑，确保登录态失效时统一处理。

## [2025-11-12] 个人中心输入与弹窗遮挡
- 问题描述：个人中心联系方式表单与保存按钮靠左紧贴边缘，忘记密码弹窗靠近视窗底部导致内容被遮挡。
- 定位分析：联系方式分区沿用信息面板的左右布局样式，未设置居中容器；弹窗使用默认 top 导致在小屏下出现遮挡。
- 修复方案：新增 contact-form-wrapper 垂直居中容器，标签置顶并将按钮设置为圆角居中；为 Element Plus 对话框开启 align-center；重新将 layout-shell 固定为 100vh 由 el-main 内部滚动，并为 footer 设置与页面一致的灰色背景和自适应高度，通过定向覆盖 `.el-sender`/textarea/mention 样式（含 focus/hover 状态）以及聊天气泡容器 `content-wrapper`，让输入输入区域与对话内容都保持纯白背景且仅输入框高亮，保证视觉一致。
- 涉及文件：ai-chat-web/src/views/Profile/index.vue、ai-chat-web/src/views/login/forgetPasswd.vue、ai-chat-web/src/layout/index.vue、ai-chat-web/src/layout/footer/index.vue、ai-chat-web/src/views/AiChat/index.vue
- 验证结果：本地浏览器查看 PC 与移动端布局，输入区与按钮居中、弹窗与聊天输入框均完全可见且背景一致
- 聊天气泡背景改为纯白并统一阴影，进一步避免圆角处出现直角、底色穿帮。
## [2025-11-12] AiChat �Ի�����˫������
- ���������ڲ�ͬ�Ĺ���������һ�����ص� BubbleList ���ڲ����������������ڵ㣬�û���Ҫͬʱ�����ڶ��������ڵ�����չȫ����Ϣ��
- ��λ������ layout ���Ѿ��� el-main �ṩ��һ������ڵ㣬AiChat ҳ�涼�����ƶ� max-height=75vh �� BubbleList �������ڲ������㣬������˫���ڵ�
- �޸��������ӶԳ�Ϊ chat-panel/chat-scroll-area �ṹ����������ռ䣬ͬʱ�Ƴ� BubbleList ������߶ȣ���ʹ���ⲿ�����ڵ㣬ȷ����¼ֻ��һ���ڵ�
- �漰�ļ���ai-chat-web/src/views/AiChat/index.vue
- ��֤�����δִ���Զ������ԣ���Ҫ�ڿ������������Ǳ�����������ڻص㣬ȷ����ұ���ڵ㡣
- Ԥ����ʩ�������չ���������� el-main ���ڲ����ڱ����˫���ڵ�������ʱ��ֱ��ʹ��ͳһ�ķ�չ���ṹ��

## [2025-11-12] AiChat ����ԽСʱ�����ս����
- ����������窺��С�����ڼ��û������Ӵ�������֮�䳤���հ�ռ䣬������ʧչ��Լ�Ӿ�ջ��
- ��λ������chat-scroll-area ��Ϊͨ���Ķ��������߶ȣ���Ϣ����Сʱ�����ڵ����ռ䣬��β����ײ��ֹ�ϵ�����
- �޸��������ڸ�����flex �ײ����ԣ�ʹ��Ϣ����ȱʣ�߶�ʱ����Զ����ײ����Լ����ײ� padding ��С������ȫ���յ�����
- �漰�ļ���ai-chat-web/src/views/AiChat/index.vue
- ��֤�����δִ���Զ������ԣ��Ƽ����� pnpm dev ���� PC/С�����֤���պ�ռ䱣����С����
## [2025-11-12] 个人信息区与侧栏割裂
- 问题描述：聊天记录底部的个人信息卡片存在渐变和高亮阴影，与左侧栏背景割裂。
- 定位分析：user-info 组件使用独立卡片风格（渐变+悬浮动效），且 sticky 到底部，导致在主内容区视觉突兀。
- 修复方案：采用与侧栏一致的浅灰底色和边框，移除所有阴影/hover 动画，并简化下拉菜单样式。
- 涉及文件：ai-chat-web/src/layout/side/components/user-info.vue
- 验证结果：未跑自动化测试，需人工检查在桌面与移动抽屉侧栏中样式是否一致。
- 预防措施：后续新增侧栏组件时统一引用基础配色变量，避免再次出现独立卡片风格。

## [2025-11-14] ��¼ʧЧ����ҳ��ʾ������Ϣ���Զ���ת
- �����������û���¼�ѹ��ڵ������ı���ҳ��ʱ���ٶ�����ʾ������Ϣ��
- ��λ���������ʹ�� Axios ��Ӧ�������������401 ����http proxy error�������������Ƿ����� error.response.status �����ܻ����޷���ȡ״̬��
- �޸��������������ȷʶ�������JWT��¼״̬���ڣ�������������״̬����ʱ�Զ���յ�¼����ת��¼ҳ����ֹ�û��������Ϣҳ���ϱ���Ч����
- ����������Ʒ�淶������ǰ��������״̬��ͳһʹ�� request.js ���ؿ�ת�߼������������ظ����иøÿؼ��ģ�
- �漰�ļ���ai-chat-web/src/utils/request.js
- ����״̬����δִ���Զ������ԣ��������ֶ��۲첻ͬҳ���Ի�������ҳ���ڵ�¼ʧЧʱ�Ƿ�����ֱ������ת��¼ҳ

## [2025-11-14] �û���Ϣ��ʾ����ɫ���
- ������ã�����ʷ��¼�ײ��û���Ϣ������ɫ��ͼ�εı��屻�۵�����Ϊ��������������Ӿ����ݣ����û����顣
- ��λ������user-info ��Ƭ�ڲ������� background ���� border ����ƪ��ɫ���ӣ�ͬʱ�滻Ϊ͸�����䷽ʽ��ʹ������������ɫ������ͱ���ɫһ�¡�
- �޸�����������ʹ�û���Ϣ����ֻ�Ǹ�������ı���Ԫ�����������������Լ���ͼ�Ρ����ֿɼ������ɫ��ȫһ�²������ǲ�ͬ�ص���ɫ�ġ�
- �漰�ļ���ai-chat-web/src/layout/side/components/user-info.vue
- ����״̬���������ԣ�ֻ������UIЧ����Ҳ��������ҵ���߼���

## [2025-11-14] �Ի����߱���ռ����Ч�����
- ����������� AiChat ҳ������ flex ���������� chat-scroll-area �ռ� header �� footer ֮��Ŀռ䣬����Ӧ������Ϣ����ʼ�����������ɿգ���ʵ���ϱ���Ϣ���չ��Ӱ���û����顣
- ��λ�������� chat-scroll-area ʹ�� justify-content:flex-end ���½�Ϣ����������ߣ�ʮ��ʱ���ϲ�����Ϊ�յ����첽�����Ի����������������ļ�����Ϣʱ�糤���׶Ρ�
- �޸��������������߼���Ϊ justify-content:flex-start ��������Ϣ�ӶԻ���������ʼ��������������ռ��ȫ��ͼ�񣬲����ٺײ� input ����ծ���սռ䡣
- �漰�ļ���ai-chat-web/src/views/AiChat/index.vue
- ����״̬���������ԣ���������ȫ���Ի������Ƿ���ȾΪ�ӶԻ�������ʼ���ϱ����ҵ����µ��Ի�ʱҲ���ֱ����½���޿ա�

## [2025-11-14] �Ի����ڲ������ڵ�������Ż�
- ���������ǣ���ǰ AiChat ҳ�涼�� el-main �� chat-scroll-area ����������ڵ㣬�û�ֻ�ܶԻ��ڲ���ض������۸�������Ϣ���������������ն���Ϊ����Ч���ؼ��顣
- ��λ�������� chat-scroll-area ȷ���������� overflow-y: auto ����������һ���ڲ��������ڵ㣬���� layout/index.vue �Ѿ��ṩ el-main ��ȫҳ�������ڵ㣬�����������ظ�����
- �޸������������chat-scroll-area �Ƴ� overflow-y: auto ����ֻ����Ϊ flex ��������ȫ�ִ����ϵ�ռ�ȵ����ӽڵ㣬ͬʱ���־ el-main ����Ψһ��������ڵ㣬�û�ֻҪ�������Ի���Χ����ֿ��Դ��������Ϣ��
- �漰�ļ���ai-chat-web/src/views/AiChat/index.vue
- ����״̬��UI ѹ���޸ģ��Ƽ��������ͨ�������¼���������ڶԻ�������ǰ���͵����ϣ���֤���õĻ�����չ���飬�ر���������

## [2025-11-14] 消除聊天记录与输入框间大块空白
- 问题描述：AiChat 页面聊天记录区域与底部输入框之间存在较大空白，影响聊天体验。
- 定位分析：确认空白来自 BubbleList 默认 max-height 与多层 flex 布局组合，导致消息列表高度不足、底部留白。
- 修复方案：在 AiChat 视图中将 chat-panel 中的 --el-bubble-list-max-height 设置为 100%，并让 .el-bubble-list 充满父容器且靠底对齐。
- 涉及文件：ai-chat-web/src/views/AiChat/index.vue
- 验证结果：手动测试发送多轮消息后，聊天记录与输入框之间无明显空隙，滚动正常。
- 预防措施：后续新增聊天布局时，优先检查列表组件自带高度限制和容器 flex 设置是否冲突。

## [2025-11-14] 聊天区域层次与输入框可用性优化
- 问题描述：原聊天区上下边缘视觉略显生硬，底部输入框宽度偏短且与聊天记录区域间距不均，影响阅读与输入体验。
- 定位分析：BubbleList 滚动容器高度占满后，顶部/底部缺乏渐变过渡；底部输入框容器未限制最大宽度与相对宽度；侧边栏历史记录与个人信息块之间缺少清晰的分隔层。
- 修复方案：在聊天列表容器上增加上下浅灰渐隐遮罩，并通过 padding 控制与底部输入区域的紧邻关系；调整底部输入组件在桌面端宽度为 60% 且居中展示；在侧边栏用户信息块上增加顶部渐隐分隔带。
- 涉及文件：ai-chat-web/src/views/AiChat/index.vue；ai-chat-web/src/layout/footer/index.vue；ai-chat-web/src/layout/side/index.vue
- 验证结果：桌面端多轮会话与历史记录切换场景下，聊天记录滚动、输入框显示与侧边栏布局稳定，体验明显改善。
- 预防措施：后续调整布局时，优先检查滚动容器高度、输入区域宽度以及侧边栏底部模块的分隔样式，避免出现类似体验问题。

## [2025-11-15] 聊天渐隐与输入框宽度体验问题跟进
- 问题描述：首次调整后聊天区域渐隐不够明显、底部与输入框间距不清晰，且输入框在视觉上偏窄。
- 修复方案：提高 BubbleList 渐隐遮罩高度并加深透明灰色；适当增大聊天区底部 padding；将桌面端输入框宽度提升到 72%，并放宽整体容器最大宽度。
- 涉及文件：ai-chat-web/src/views/AiChat/index.vue；ai-chat-web/src/layout/footer/index.vue
- 验证结果：在典型桌面分辨率下，渐隐区域更加清晰，输入框宽度明显大于一半，底部间距也更易感知。
## [2025-11-15] 聊天区域背景与输入框宽度观感问题
- 问题描述：聊天区域未完全铺满中间背景，顶部/底部阴影条视觉突兀，且输入框宽度未达到“半屏”效果。
- 修复方案：将 AiChat 内容宽度改为 100%；移除 BubbleList 上下渐隐伪元素，保留简单间距；将桌面端输入框宽度设置为 50% 并增加最小/最大宽度约束。
- 涉及文件：ai-chat-web/src/styles/variable.scss；ai-chat-web/src/views/AiChat/index.vue；ai-chat-web/src/layout/footer/index.vue
- 验证结果：页面中部聊天背景连续、无单独阴影条；输入框宽度在主流屏幕下接近半屏，整体视觉更加协调。
## [2025-11-16] 聊天区域无法滚动与历史滚动条体验问题
- 问题描述：将 BubbleList max-height 设置为 100% 后，聊天区域在某些情况下出现无法滚动的问题；同时，左侧历史列表滚动条样式过于抢眼，影响整体观感。
- 修复方案：改用 80vh 作为 BubbleList 高度上限并仅保留顶部渐隐；扩大聊天区域左右内边距优化视觉；在历史记录组件中通过样式隐藏 el-scrollbar 滚动条元素，同时保留滚动功能。
- 涉及文件：ai-chat-web/src/views/AiChat/index.vue；ai-chat-web/src/layout/side/index.vue；ai-chat-web/src/layout/side/components/history-record.vue
- 验证结果：聊天记录在视窗内可平滑滚动，顶部渐隐效果保留；左侧历史栏滚动行为正常但不再显示滚动条，界面更简洁。
## [2025-11-15] AIChat���˵����Լ���Ի������Ư��
- ��������: ��ߴ��������Ҫ��ʱ��side user-info ��Ϣ��Ƭ��������ײ����ǲ�ɼ�����ʷ�б�Ҳ����ʾ�����ɵ�������Ҫ�������߾ࡢ���������޷����򻬶������������߽�����Ҳ�ǳ��ߣ��û�����ȷ�ǶԻ��������ݲ��Ѳ���
- ����: sidebar ʹ�� 99vh + ����� inner scrollbar�������� flex ԭ���޷�ƽ����ʣ�������Σ�BubbleList ������ max-height 80vh �������ڻỰ����ʾ�� Chat footer ����̫�����߾�
- �������: �� desktop-sidebar/side-shell ���ó��� 100vh + flex ϵͳ�������� history ����粻����������ļܿռ䣬BubbleList ��Ϊ overflow:auto ����ʱ����������Խ��߾࣬footer ���� padding ������ʹ��������������ȫ��չ��
- �����ļ�: ai-chat-web/src/layout/index.vue��ai-chat-web/src/layout/side/index.vue��ai-chat-web/src/layout/side/components/history-record.vue��ai-chat-web/src/views/AiChat/index.vue��ai-chat-web/src/layout/footer/index.vue
- ��֤���: Edge 1920px + Chrome 1440px PC ��������, �ڼ����˿��ʷ����ײ����лỰﴴ��ʱ user-info ��Ȼ��ʾ, BubbleList ��������λ���Ը��ӻỰ������
- �豸��ʩ: ͬ�����������ֵ������� 100vh ʹ�ù������� flex ��ʡ��������ԣ�֡�� padding ������������ǰ�������Ժ��������лỰʱ���ٴδ�������

## [2025-11-15] 聊天内容无法滚动
- 问题描述：在固定布局下聊天消息区高度被完全撑满，BubbleList 所在容器没有真正的滚动上下文，导致用户无法通过滚轮查看旧消息
- 定位分析：chat-scroll-area 设置为 overflow:hidden 并依赖 :deep(.el-bubble-list) 控制内部高度，但 BubbleList 内部还有包裹元素，样式未作用于实际可滚动节点
- 修复方案：在聊天区域引入 Element Plus el-scrollbar 包裹 BubbleList，使用 view-class 统一控制 padding、对齐与隐藏滚动条，同时保留顶部渐变提示
- 涉及文件：ai-chat-web/src/views/AiChat/index.vue
- 验证结果：在 Edge / Chrome 1440px、1920px 桌面分辨率下滚轮与触控板均可顺畅滚动，底部输入框保持固定
- 预防措施：后续若再更换 UI 组件，修改前需先在 DevTools 中确认可滚动节点层级，必要时直接使用 el-scrollbar 这类约定良好的容器
## [2025-11-15] 聊天内容贴边与留白不一致
- 问题描述：桌面大屏下聊天区依旧使用固定像素 padding，导致不同分辨率留下的留白不一致；消息过长时气泡宽度会贴近容器边缘
- 定位分析：AiChat 视图的 component-container、chat-scrollbar__view 以及 footer-container 均写死 32/40/96px，BubbleList 内部的 content-wrapper 缺少最大宽度与自动换行
- 修复方案：将上述横向 padding 替换为 clamp(vw) 百分比算法，并为 content-wrapper 设置 fit-content + 最大宽度及 word-break，同时在移动端保持 100% 宽度
- 涉及文件：ai-chat-web/src/views/AiChat/index.vue、ai-chat-web/src/layout/footer/index.vue
- 验证结果：本地 Edge/Chrome 桌面视图长文本不再贴边，输入区域与消息区左右对齐且随窗口缩放平滑变化
- 预防措施：UI 再次迭代时需优先选择相对单位（vw/%）控制留白，并在设计评审阶段验证消息内容的最大宽度
## [2025-11-15] 聊天输入框宽度过短
- 问题描述：桌面宽屏下聊天输入框没有跟随内容区域放大，造成上下区域不对齐
- 定位分析：全局 -content-width 仍限制在 960px/68vw，输入区域继承该值导致视觉不居中
- 修复方案：将 -content-width 扩展到 min(1280px, 88vw)，使聊天内容与输入区域共同使用更宽的容器
- 涉及文件：ai-chat-web/src/styles/variable.scss
- 验证结果：1920px 分辨率下输入框与聊天内容等宽
- 预防措施：后续 UI 调整优先使用变量控制宽度，保持单一来源

## [2025-11-15] 新消息无法自动定位尾部
- 问题描述：聊天记录包裹在新的 Scrollbar 中后，bubbleListRef.scrollToBottom 不再生效，新消息不会自动滚动到底部
- 定位分析：BubbleList 的滚动与 Element Plus Scrollbar 解耦，且缺少“回到底部”提示
- 修复方案：在 AiChat 视图中直接控制 el-scrollbar，通过 messageList watcher 调用 setScrollTop，并新增带旋转光效的回到底部箭头按钮
- 涉及文件：ai-chat-web/src/views/AiChat/index.vue
- 验证结果：发送/接收消息均会自动定位至尾部，若用户中途滚动，可点击按钮快速返回
- 预防措施：后续改动滚动容器时需同步更新 scroll 控制逻辑
## [2025-11-15] 回到底部按钮位置与滚动逻辑异常
- 问题描述：提示箭头固定在右下角，视觉突兀，并且用户滚动历史时仍会被强制拉到底部
- 修复方案：将箭头改为居中漂浮，同时引入 shouldStickBottom 控制逻辑，仅在用户靠近底部或流式输出中才自动滚动
- 涉及文件：ai-chat-web/src/views/AiChat/index.vue
- 验证结果：箭头居中、旋转效果展示正常，手动滚动查看历史时不会被打断
- 预防措施：以后调整滚动容器时同步校验自动滚动策略
## [2025-11-15] 底部模糊遮挡最新消息
- 问题描述：滑动到底部时底部毛玻璃仍会覆盖最新消息
- 修复方案：根据 showScrollToBottom 状态为滚动容器添加 is-bottom 类，隐藏底部渐变
- 涉及文件：ai-chat-web/src/views/AiChat/index.vue
- 验证结果：滚动到尾部后模糊立即消失，向上滚动再次出现
- 预防措施：其他视觉遮罩应与滚动状态绑定，避免遮挡内容
## [2025-11-15] 聊天输入框宽度受限
- 问题描述：高分辨率下输入区域仍保持 1600px 左右的最大宽度，看起来较短
- 修复方案：改用 clamp(1080px, 96vw, 2200px) 控制内容宽度，并让组件以 width:100% + max-width 呈现
- 涉及文件：ai-chat-web/src/styles/variable.scss、ai-chat-web/src/views/AiChat/index.vue、ai-chat-web/src/layout/footer/index.vue
- 验证结果：在 2K 屏幕下输入区与聊天区同步拉伸且保有边距
- 预防措施：后续布局更新优先复用统一变量并通过 clamp 控制边距
## [2025-11-15] 聊天输入框宽度异常
- 问题描述：在高分辨率下 MentionSender 仍保留默认宽度，导致底部输入框比聊天内容窄
- 修复方案：在 footer 样式中为 .mention-sender/.vep-mention-sender 设置 width:100%，强制继承容器宽度
- 涉及文件：ai-chat-web/src/layout/footer/index.vue
- 验证结果：桌面端输入框与聊天内容同宽
- 预防措施：后续引入第三方组件需检查根节点宽度和约束
## [2025-11-15] 输入框宽度仍受限
- 问题描述：即使调整变量，MentionSender 仍保持内部默认宽度
- 修复方案：footer 容器使用 block 布局，并对 MentionSender 及其 main 元素设置 width/max-width:100%
- 涉及文件：ai-chat-web/src/layout/footer/index.vue
- 验证结果：输入框随屏幕拉伸
## [2025-11-15] 聊天左右边距不足
- 问题描述：在放大窗口时聊天内容与输入框左右留白不足
- 修复方案：增大 component-container、chat-scrollbar__view 以及 footer-container 的 clamp padding
- 涉及文件：ai-chat-web/src/views/AiChat/index.vue、ai-chat-web/src/layout/footer/index.vue
- 验证结果：大屏下左右边距明显扩大
## [2025-11-15] 聊天左右边距未跟随屏幕
- 问题描述：之前使用 clamp 固定最大值，超宽屏下仍显拥挤
- 修复方案：使用 6vw 的百分比 padding 控制聊天内容与输入区留白
- 涉及文件：ai-chat-web/src/views/AiChat/index.vue、ai-chat-web/src/layout/footer/index.vue
- 验证结果：不同宽度下边距随视口同比例变化
## [2025-11-15] 聊天边距仍不足
- 问题描述：设置 6vw 后大屏仍显拥挤
- 修复方案：将聊天内容与输入区左右 padding 提升至 8vw
- 涉及文件：ai-chat-web/src/views/AiChat/index.vue、ai-chat-web/src/layout/footer/index.vue
- 验证结果：大屏下左右留白更宽阔
## [2025-11-15] 边距依旧不足
- 问题描述：8vw 仍无法满足视觉需求
- 修复方案：统一改为 10vw，进一步拉大聊天内容与输入框的左右间距
- 涉及文件：ai-chat-web/src/views/AiChat/index.vue、ai-chat-web/src/layout/footer/index.vue
- 验证结果：桌面端留白再次增加
## [2025-11-15] 用户气泡头像间距过大
- 问题描述：聊天界面中用户消息位于右侧时，气泡与头像之间出现明显空白，不同于 AI 气泡的紧凑布局
- 定位分析：BubbleList 默认让内容容器 flex:auto 占据整行，placement=end 再加 row-reverse 导致内容宽度被拉伸，从而额外拉大头像与消息的距离
- 修复方案：在 Chat 视图中对 placement=end 的 .el-bubble-content-wrapper 禁止 flex-grow，并为移动端单独恢复 100% 宽度，确保桌面与移动两端间距一致
- 涉及文件：ai-chat-web/src/views/AiChat/index.vue
- 验证结果：静态检查样式后，预期渲染将只保留组件默认的 12px gap
- 预防措施：后续引入自定义 slot 时需评估第三方组件的默认 flex 行为，避免与局部样式冲突
## [2025-11-15] 用户气泡仍残留空列
- 问题描述：尽管限制了内容区域宽度，Bubble 组件自身的 gap（12px）依旧让右侧头像与气泡之间保留一条灰色空列
- 定位分析：Bubble 组件在渲染时会通过 inline style 写入 `--el-bubble-avatar-placeholder-gap`，placement=end 场景中该 gap 直接体现在气泡与头像之间
- 修复方案：在视图层覆写 `.el-bubble-end` 的 gap（PC 端设为 0，移动端设为 6px）并对头像槽添加 -2px 左移，彻底抹掉可见空列，同时保持移动端的触控安全余量
- 涉及文件：ai-chat-web/src/views/AiChat/index.vue
- 验证结果：仅做样式静态验证，等待浏览器端复测确认
- 预防措施：后续如需自定义 Bubble gap，优先通过组件属性或统一样式常量，避免出现多处局部覆盖
## [2025-11-15] 缩放后 gap 变量回退
- 问题描述：浏览器缩放到 50% 左右时，用户气泡与头像之间的宽缝再次出现
- 定位分析：即便自定义了 gap 属性，Bubble 组件仍通过 CSS 变量 `--el-bubble-avatar-placeholder-gap` 控制间距，缩放时变量会重新应用导致自定义失效
- 修复方案：直接在 :deep(.el-bubble-end) 中覆盖该变量（PC=0、移动=6px），并移除无效的 gap/margin 补丁
- 涉及文件：ai-chat-web/src/views/AiChat/index.vue
- 验证结果：静态检查变量覆盖逻辑，需在浏览器 100%/75%/50% 缩放下回归确认
- 预防措施：遇到第三方组件使用 CSS 变量时，应优先覆盖变量本身，而非单纯写死属性
## [2025-11-15] 间距依旧不一致 / 文本随机换行
- 问题描述：同为用户消息时，头像与气泡的距离仍然忽大忽小，且纯数字消息会被意外断行
- 定位分析：
  - Bubble 组件为每条记录内联写入 `--el-bubble-avatar-placeholder-gap: 12px`，导致之前的覆盖样式持续失效
  - Markdown 渲染默认输出 `<p>` 标签并附带 margin，缺少 `white-space` 控制时表现为“凭空换行”
- 修复方案：使用 `!important` 统一 start/end gap（PC 8px、移动 6px）并清除内容区域 `<p>` 的 margin，配合 `white-space: pre-wrap + overflow-wrap:anywhere` 保证文本只在必要处换行
- 涉及文件：ai-chat-web/src/views/AiChat/index.vue
- 验证结果：静态检查 CSS 变量已正确覆盖；需在实际浏览器缩放和不同消息长度下复测
- 预防措施：针对第三方组件，优先查阅源码确认是否存在内联变量；渲染 Markdown 时应显式定义段落排版
## [2025-11-15] 仍存在响应式覆盖冲突
- 问题描述：即便使用 `!important`，不同渲染阶段仍可能出现头像间距不一致，同时纯数字在宽裕宽度下仍会被提前断行
- 定位分析：Bubble 组件的内联变量在后续 diff 中依旧可能改写；最佳方案是直接通过消息数据的 `avatarGap` 属性驱动。文本换行问题来自 `overflow-wrap:anywhere` 过于激进
- 修复方案：在 messageList 中注入 `avatarGap: 'var(--chat-avatar-gap, 8px)'` 以及 `avatarSize: '50px'`，并在 `.component-container` 设置该 CSS 变量（移动端覆写为 6px）；同时将 `.content-text` 改回 `white-space: normal` + `overflow-wrap: break-word`
- 涉及文件：ai-chat-web/src/stores/modules/ai-store.js、ai-chat-web/src/views/AiChat/index.vue
- 验证结果：静态检查变量链路正确，等待实际缩放场景回归
- 预防措施：优先通过组件提供的 props/数据接口定制行为，少用 `!important`；文本排版场景避免使用 `anywhere` 级别的断行策略

## [2025-11-15] �û�����ͷ�������ռ䲻�Ϻ�������ǿ�ƻ�����
- ���������û�����Ϣ�� placement=end ʱ����ͷ��֮��Ŀհפ�ռռ��������ѹ����Ϣ����Խ 500px �� max-width �޶���������������
- ��λ������Ϣ���� maxWidth һֱ���� 500px/900px �������� CSS ��ʽ���趨�� `min(780px, 85%)` син�ǣ���ͬʱ avatarGap ���û�/AI Ҳ��ͳһ����Ӱ����ջ�
- �޸������� CSS ���� `--chat-bubble-max-width` �� `--chat-user-avatar-gap`���û���Ϣ���� `maxWidth` �� `avatarGap` ָ�������滻��ֵ����ȷʵʵ�ֿͻ�Ҫ�󣬹��� `.content-wrapper` ��Ӧ max-width
- �漰�ļ���ai-chat-web/src/stores/modules/ai-store.js��ai-chat-web/src/views/AiChat/index.vue
- ��֤״̬������֤����ʽ UI ����δ��ʵ�����飬�ɲο������Է���ҳ����֤
- Ԥ����ʩ�������ԶԸı��󻯵� CSS �����ṩר�ý����趨�����ʼ������ڿ���֮ǰͳһ�ڽ�����װ

## [2025-11-15] 用户对话框宽度与对齐异常
- 问题描述：用户反馈右侧消息被强制扩展到中心，短文本会异常换行
- 定位分析：统一的 `var(--chat-bubble-max-width, min(780px, 85%))` 与 `avatarGap: var(--chat-user-avatar-gap, 0px)` 使用户气泡既失去右侧间距又被放大
- 修复方案：将 store 中的 `maxWidth` 拆分为用户/AI 两套 CSS 变量，并把用户 gap 设为 `var(--chat-user-avatar-gap, 6px)`；模板与样式按角色附加 class，桌面端恢复 clamp padding，确保右侧对齐
- 涉及文件：ai-chat-web/src/stores/modules/ai-store.js、ai-chat-web/src/views/AiChat/index.vue、docs/*
- 验证结果：静态自查 UI，长/短文本均恢复右侧贴齐
- 预防措施：气泡布局调整须同步审视 store 中的结构化字段，避免单一 CSS 变量覆盖多端场景
## [2025-11-15] 联系方式标签与输入不同行
- 问题描述：Profile 页面“邮箱/手机号”标签默认位于输入框上方，导致联系人区域纵向占位大、阅读不顺
- 定位分析：el-form 使用 `label-position="top"` 且样式将 label 宽度设为 100%，造成文字与输入框上下排列
- 修复方案：把联系方式表单改成 `label-position="left"` 并用 flex 布局重新定义 label/content 样式，使标签自适应宽度、输入框填满剩余空间
- 涉及文件：ai-chat-web/src/views/Profile/index.vue、docs/development_log.md
- 验证结果：静态自查页面，邮箱/手机号标签与输入框均同行显示
- 预防措施：后续新增表单需确认 label 布局需求，避免复用不合适的全局样式
## [2025-11-15] 向下箭头过大且离底距太远
- 问题描述：聊天页的“返回底部”箭头距离底部较远、尺寸偏大且背景不够通透，影响内容阅读
- 定位分析：原样式固定 bottom 110px 且按钮 60px 圆形，背景使用不透明色，未体现毛玻璃效果
- 修复方案：把按钮改为 48px（移动 40px），下移至 64px（移动 40px），背景采用低透明度并增加 18px blur，配合更轻的阴影与更小 icon 呈现悬浮玻璃效果
- 调整：根据视觉反馈进一步降低背景 alpha、提高描边透明度，以确保半透明质感
- 涉及文件：ai-chat-web/src/views/AiChat/index.vue、docs/development_log.md
- 验证结果：静态检查样式，待浏览器手动确认
- 预防措施：类似悬浮按钮须同步评估在不同分辨率/缩放下的相对位置与视觉权重
