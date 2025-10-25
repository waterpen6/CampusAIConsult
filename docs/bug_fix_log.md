# CampusAIConsult Bug修复日志

> 本文档记录项目开发和维护过程中的所有Bug修复
> 遵循原则：每次Bug修复必须详细记录

---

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

---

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

**文档维护**：每次Bug修复必须详细记录
**最后更新**：2025-10-25
**维护者**：开发团队
