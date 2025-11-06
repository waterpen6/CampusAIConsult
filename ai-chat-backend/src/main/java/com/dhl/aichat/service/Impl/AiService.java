package com.dhl.aichat.service.Impl;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.toolkit.Db;
import com.dhl.aichat.constant.DashScopeConstants;
import com.dhl.aichat.context.BaseContext;
import com.dhl.aichat.entity.ChatHistory;
import com.dhl.aichat.entity.ChatMessage;
import com.dhl.aichat.exception.BizException;
import com.dhl.aichat.result.PageResult;
import com.dhl.aichat.service.IAiService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.openai.OpenAiChatOptions;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import reactor.core.publisher.Flux;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import static com.dhl.aichat.constant.PageConstant.DEFAULT_PAGE_CURRENT;
import static com.dhl.aichat.constant.PageConstant.DEFAULT_PAGE_SIZE;
import static com.dhl.aichat.exception.BizExceptionEnume.USER_NOT_LOGIN;
import static org.springframework.ai.chat.client.advisor.AbstractChatMemoryAdvisor.CHAT_MEMORY_CONVERSATION_ID_KEY;

/**
 * AiService 类实现了 IAiService 接口，提供了与 AI 聊天相关的服务方法。
 * 该类使用 Spring 的 @Service 注解标记为服务层组件，并通过 Lombok 的 @RequiredArgsConstructor 注解自动生成构造函数。
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AiService implements IAiService {
    /**
     * 注入的聊天客户端，用于与 AI 模型进行交互。
     */
    private final ChatClient qwenChatClient;
    private final ChatClient serviceChatClient;
    private final ChatClient titleChatClient;
    private final ChatMemory chatMemory;
    private final ObjectMapper objectMapper;

    /**
     * 创建一个新的聊天记录。
     *
     * @param conversationId 聊天会话的 ID
     */
    @Override
    public void createChat(String conversationId) {
        // 获取当前用户的 ID
        Long userId = requireCurrentUserId();
        // 构建聊天历史对象
        ChatHistory chatHistory = ChatHistory.builder()
                .userId(userId)
                .conversationId(conversationId)
                .messageTitle("新对话")
                .lastActiveTime(LocalDateTime.now())
                .build();
        // 保存聊天历史到数据库
        Db.save(chatHistory);
    }

    /**
     * 获取用户的聊天历史记录。
     *
     * @return 包含聊天历史记录的分页结果对象
     */
    @Override
    public PageResult getChatHistory() {
        // 获取当前用户的 ID
        Long userId = requireCurrentUserId();
        log.info("getChatHistory: {}", userId);
        // 创建分页对象，使用默认的当前页和每页大小
        IPage<ChatHistory> page = new Page<>(DEFAULT_PAGE_CURRENT, DEFAULT_PAGE_SIZE);
        // 查询用户的聊天历史记录，并按创建时间降序排序
        Db.lambdaQuery(ChatHistory.class)
                .eq(ChatHistory::getUserId, userId)
                .orderByDesc(ChatHistory::getLastActiveTime) // 按照 lastActiveTime 字段降序排序
                .page(page);
        // 返回分页结果对象
        return new PageResult(page.getTotal(), page.getRecords());
    }

    /**
     * 获取指定聊天会话的聊天记忆（消息记录）。
     *
     * @param conversationId 聊天会话的 ID
     * @return 聊天消息记录列表
     */
    @Override
    public List<ChatMessage> getChatMemory(String conversationId) {
        // 获取当前用户的 ID
        Long userId = requireCurrentUserId();
        log.info("getChatMemory: {}", conversationId);
        // 查询用户在指定会话中的聊天消息记录，并按发送时间升序排序
        return Db.lambdaQuery(ChatMessage.class)
                .eq(ChatMessage::getUserId, userId)
                .eq(ChatMessage::getConversationId, conversationId)
                .orderByAsc(ChatMessage::getSentTime)
                .list();
    }

    /**
     * 添加一条新的聊天消息。
     *
     * @param chatMessage 要添加的聊天消息对象
     */
    @Override
    public String addChat(ChatMessage chatMessage) {
        Long userId = requireCurrentUserId();
        chatMessage.setUserId(userId);
        if (chatMessage.getSentTime() == null) {
            chatMessage.setSentTime(LocalDateTime.now());
        }
        if (!StringUtils.hasText(chatMessage.getModel())) {
            chatMessage.setModel("deepseek:R1-7b");
        }
        Db.save(chatMessage);
        String conversationId = chatMessage.getConversationId();
        Db.lambdaUpdate(ChatHistory.class).eq(ChatHistory::getUserId, userId)
                .eq(ChatHistory::getConversationId, conversationId)
                .set(ChatHistory::getLastActiveTime, LocalDateTime.now())
                .update();

        String generatedTitle = null;
        if ("user".equalsIgnoreCase(chatMessage.getRole())) {
            ChatHistory history = Db.lambdaQuery(ChatHistory.class)
                    .eq(ChatHistory::getUserId, userId)
                    .eq(ChatHistory::getConversationId, conversationId)
                    .one();
            if (history != null && isDefaultTitle(history.getMessageTitle())) {
                generatedTitle = summarizeTitle(chatMessage.getContent());
                if (!StringUtils.hasText(generatedTitle)) {
                    generatedTitle = fallbackTitle(chatMessage.getContent());
                }
                Db.lambdaUpdate(ChatHistory.class)
                        .eq(ChatHistory::getUserId, userId)
                        .eq(ChatHistory::getConversationId, conversationId)
                        .set(ChatHistory::getMessageTitle, generatedTitle)
                        .update();
            }
        }
        return generatedTitle;
    }
    /**
     * 更新指定聊天会话的标题。
     *
     * @param conversationId 聊天会话的 ID
     * @param newTitle       新的聊天标题
     */
    @Override
    public void updateChatTitle(String conversationId, String newTitle) {
        // 获取当前用户的 ID
        Long userId = requireCurrentUserId();
        // 更新用户指定会话的聊天标题
        Db.lambdaUpdate(ChatHistory.class)
                .eq(ChatHistory::getUserId, userId)
                .eq(ChatHistory::getConversationId, conversationId)
                .set(ChatHistory::getMessageTitle, newTitle)
                .update();
    }

    /**
     * 处理聊天请求，根据是否有文件进行不同类型的聊天。
     *
     * @param prompt     用户输入的聊天提示
     * @param chatId     聊天会话的 ID
     * @param files      用户上传的文件列表
     * @param deep       是否使用深度模式
     * @return 包含聊天回复的响应式流
     */
    @Override
    public Flux<String> chat(String prompt, String chatId, Boolean deep) {
        
        return textChat(prompt, chatId, deep);
    }

    @Override
    public void deleteChatHistory(String conversationId) {
        Long userId = requireCurrentUserId();
        Db.lambdaUpdate(ChatHistory.class)
               .eq(ChatHistory::getUserId, userId)
               .eq(ChatHistory::getConversationId, conversationId)
               .remove();

        Db.lambdaUpdate(ChatMessage.class)
              .eq(ChatMessage::getUserId, userId)
              .eq(ChatMessage::getConversationId, conversationId)
              .remove();
    }

    @Override
    public Flux<String> serviceChat(String prompt, String chatId, boolean resetMemory) {
        if (resetMemory) {
            chatMemory.clear(chatId);
        }
        return serviceChatClient.prompt()
                .user(prompt)
                .advisors(a -> a.param(CHAT_MEMORY_CONVERSATION_ID_KEY, chatId))
                .stream()
                .content();
    }

    /**
     * 处理多媒体聊天请求，支持用户上传文件进行聊天。
     *
     * @param prompt  用户输入的聊天提示
     * @param chatId  聊天会话的 ID
     * @param files   用户上传的文件列表
     * @return 包含聊天回复的响应式流
     */
    private boolean isDefaultTitle(String title) {
        if (!StringUtils.hasText(title)) {
            return true;
        }
        String normalized = title.trim();
        List<String> defaults = List.of("新对话", "开启新的智能对话", "New Conversation");
        return defaults.stream().anyMatch(normalized::equalsIgnoreCase)
                || defaults.stream().anyMatch(base -> normalized.startsWith(base + " "));
    }

    private String summarizeTitle(String userContent) {
        if (!StringUtils.hasText(userContent)) {
            return null;
        }
        String sanitized = userContent.replaceAll("\\s+", " ").trim();
        String prompt = "请作为校园AI聊天助手，根据以下用户首条消息生成一个不超过12个字的精炼标题。" +
                "回答内容不得包含引号、句号、编号或额外解释，仅返回标题本身。如内容为英文则输出英文标题。消息：" + sanitized;
        try {
            String response = titleChatClient.prompt()
                    .user(prompt)
                    .call()
                    .content()
                    .trim();
            if (StringUtils.hasText(response)) {
                String cleaned = response.replaceAll("[\"'。！？!?.]", "").trim();
                if (cleaned.length() > 20) {
                    return cleaned.substring(0, 20);
                }
                return cleaned;
            }
        } catch (Exception ex) {
            log.warn("生成对话标题失败: {}", ex.getMessage());
        }
        return null;
    }

    private String fallbackTitle(String content) {
        if (!StringUtils.hasText(content)) {
            return "新对话";
        }
        String cleaned = content.replaceAll("\\s+", " ").trim();
        if (cleaned.length() > 20) {
            return cleaned.substring(0, 20);
        }
        return cleaned;
    }
    
    /**
     * 处理纯文本聊天请求。
     *
     * @param prompt 用户输入的聊天提示
     * @param chatId 聊天会话的 ID
     * @param deep 是否使用深度模式
     * @return 包含聊天回复的响应式流
     */
    /**
     * �������ı���������
     *
     * @param prompt �û������������ʾ
     * @param chatId ����Ự�� ID
     * @param deep �Ƿ�ʹ�����ģʽ
     * @return ��������ظ�����Ӧʽ��
     */
    private Flux<String> textChat(String prompt, String chatId, Boolean deep) {
        if (Boolean.TRUE.equals(deep)) {
            return qwenChatClient.prompt()
                    .options(buildDeepThinkingOptions())
                    .user(prompt)
                    .advisors(a -> a.param(CHAT_MEMORY_CONVERSATION_ID_KEY, chatId))
                    .stream()
                    .content();
        }
        return qwenChatClient.prompt()
                .user(prompt)
                .advisors(a -> a.param(CHAT_MEMORY_CONVERSATION_ID_KEY, chatId))
                .stream()
                .content();
    }

    private Long requireCurrentUserId() {
        Long userId = BaseContext.getCurrentId();
        if (userId == null) {
            throw new BizException(USER_NOT_LOGIN);
        }
        return userId;
    }

    private OpenAiChatOptions buildDeepThinkingOptions() {
        Map<String, Object> extraBody = new HashMap<>();
        extraBody.put("enable_thinking", true);
        extraBody.put("enable_search", true);
        extraBody.put("search_options", Map.of("forced_search", true));
        try {
            String payload = objectMapper.writeValueAsString(extraBody);
            return OpenAiChatOptions.builder()
                    .httpHeaders(Map.of(DashScopeConstants.EXTRA_BODY_HEADER, payload))
                    .build();
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Failed to build DashScope extra body payload", e);
        }
    }
}




