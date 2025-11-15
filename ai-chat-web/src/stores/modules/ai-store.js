import { sendAiMessage, saveAiChatService } from '@/api/ai.js';
import { useHistoryStore } from '@/stores';
import { ElLoading, ElMessage } from 'element-plus';
import i18n from '@/i18n';

const translate = i18n.global.t.bind(i18n.global);

const MessageRole = {
  USER: 'user',
  ASSISTANT: 'assistant',
};

const Placement = {
  END: 'end',
  START: 'start',
};

const aiBubbleMaxWidth = 'var(--chat-ai-bubble-max-width, min(780px, 85%))';
const userBubbleMaxWidth = 'var(--chat-user-bubble-max-width, 520px)';
const defaultAvatarGap = 'var(--chat-avatar-gap, 8px)';
const userAvatarGap = 'var(--chat-user-avatar-gap, 6px)';

const isNewChatTitle = (title) => {
  const normalized = (title || '').trim();
  if (!normalized) return false;
  const candidates = [
    translate('chat.newConversation'),
    '新对话',
    '开启新的智能对话',
    'New Conversation',
  ]
    .map((item) => (item || '').trim())
    .filter(Boolean);
  return candidates.some((base) => normalized === base || normalized.startsWith(`${base} `));
};

export const useAiStore = defineStore('aiStore', () => {
  let loadingInstance;
  const chatId = ref('');
  const userInput = ref('');
  const senderLoading = ref(false);
  const currentMessages = ref([]);
  const selectedFiles = ref([]);
  const isStreaming = ref(false);
  const fileInput = ref(null);
  const bubbleListRef = ref(null);
  let params = 'chat';
  const query = ref({
    aiService: false,
    javaService: false,
    deep: false,
    resetServiceMemory: false,
  });

  const messageList = computed(() =>
    currentMessages.value
      ? currentMessages.value.map((message) => {
          const isUserMessage = message.role === MessageRole.USER;
          return {
            ...message,
            placement: isUserMessage ? Placement.END : Placement.START,
            isMarkdown: true,
            maxWidth: isUserMessage ? userBubbleMaxWidth : aiBubbleMaxWidth,
            variant: 'filled',
            avatarGap: isUserMessage ? userAvatarGap : defaultAvatarGap,
            avatarSize: '50px',
            avatar: isUserMessage
              ? 'https://avatars.githubusercontent.com/u/76239030?v=4'
              : 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
          };
        })
      : [],
  );

const createMessage = (role, content, attachments = []) => ({
  role,
  content,
  sentTime: new Date(),
  placement: role === MessageRole.USER ? Placement.END : Placement.START,
  conversationId: chatId.value,
  attachments,
});

  const handleStreamResponse = async (reader, assistantMessage) => {
    const decoder = new TextDecoder('utf-8');
    let accumulatedContent = '';
    let updatedMessage = assistantMessage;

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        if (loadingInstance) {
          loadingInstance.close();
          loadingInstance = null;
        }
        accumulatedContent += decoder.decode(value);
        await nextTick(() => {
          updatedMessage = {
            ...updatedMessage,
            content: accumulatedContent,
            isMarkdown: true,
          };
          const lastIndex = currentMessages.value.length - 1;
          currentMessages.value.splice(lastIndex, 1, updatedMessage);
        });
      }
      return updatedMessage;
    } catch (error) {
      console.error('Stream reading error:', error);
      throw error;
    }
  };

  const resetState = () => {
    selectedFiles.value = [];
    fileInput.value = null;
    senderLoading.value = false;
    isStreaming.value = false;
  };

  const resetStore = () => {
    chatId.value = '';
    userInput.value = '';
    currentMessages.value = [];
    selectedFiles.value = [];
    isStreaming.value = false;
    fileInput.value = null;
    query.value = {
      aiService: false,
      javaService: false,
      deep: false,
      resetServiceMemory: false,
    };
    params = 'chat';
  };

  const setParams = () => {
    params = 'chat';
    if (query.value.aiService) {
      params = 'service';
    }
    if (query.value.javaService) {
      params = 'java';
    }
    if (query.value.deep) {
      loadingInstance = ElLoading.service({
        lock: true,
        text: translate('chat.deepThinkLoading'),
        background: 'rgba(0, 0, 0, 0.7)',
      });
    }
  };

  const handleSubmit = async () => {
    if (!userInput.value.trim()) return;
    if (senderLoading.value) return;

    const historyStore = useHistoryStore();
    historyStore.moveChatToTop(chatId.value);

    try {
      senderLoading.value = true;
      const attachments = [];
      const userMessage = createMessage(MessageRole.USER, userInput.value.trim(), attachments);
      currentMessages.value.push(userMessage);

      setParams();
      userInput.value = '';
      

      const currentLang = localStorage.getItem('language') || 'en';
      let promptToSend = userMessage.content;
      if (query.value.aiService) {
        promptToSend = `${translate('setting.campusCounselPrefix')}\n${promptToSend}`;
      }
            if (currentLang === 'en') {
        promptToSend = translate('chat.forceEnglishPrefix') + ' ' + promptToSend;
      } else {
        promptToSend = '请用中文回答，除非我的输入主要为英文，则请用英文回答。' + '\n' + promptToSend;
      }
      if (!promptToSend.trim() && attachments.length) {
        promptToSend = translate('chat.imageOnlyPrompt');
      }

      const { attachments: userAttachments, ...userPayload } = { ...userMessage };
      const userSaveRes = await saveAiChatService(userPayload);
      const serverTitle =
        userSaveRes && userSaveRes.code === 1 && typeof userSaveRes.data === 'string'
          ? userSaveRes.data
          : '';

      const assistantMessage = createMessage(MessageRole.ASSISTANT, '');
      currentMessages.value.push(assistantMessage);
      isStreaming.value = true;
      await nextTick(() => {
        if (bubbleListRef.value && typeof bubbleListRef.value.scrollToBottom === 'function') {
          bubbleListRef.value.scrollToBottom();
        }
      });

      const reader = await sendAiMessage(promptToSend, chatId.value, query.value.deep, params);
      const updatedMessage = await handleStreamResponse(reader, assistantMessage);

      const { attachments: assistantAttachments, ...assistantPayload } = { ...updatedMessage };
      await saveAiChatService(assistantPayload);
      await updateTitle(serverTitle);
    } catch (error) {
      console.error('Submission error:', error);
      ElMessage.error(translate('chat.sendFailed'));
      currentMessages.value.pop();
    } finally {
      senderLoading.value = false;
      resetState();
    }
  };

  const updateTitle = async (summaryTitle) => {
    const historyStore = useHistoryStore();
    const currentChat = historyStore.historyChat.find(
      (item) => item.conversationId === chatId.value,
    );
    const isFirstMessage = currentMessages.value.length === 2;

    if (!currentChat || !isFirstMessage) {
      return;
    }
    const baseTitle = (summaryTitle || '').trim();
    if (baseTitle) {
      await historyStore.updateChatTitle(chatId.value, baseTitle, { sync: false });
      return;
    }
    if (isNewChatTitle(currentChat.messageTitle)) {
      const fallback = currentMessages.value[0].content
        .trim()
        .substring(0, 20)
        .replace(/[\r\n]/g, ' ');
      await historyStore.updateChatTitle(chatId.value, fallback);
    }
  };

  const scrollToBottom = () => bubbleListRef.value?.scrollToBottom?.();
  const scrollToTop = () => bubbleListRef.value?.scrollToTop?.();
  const scrollToBubble = (num) => bubbleListRef.value?.scrollToBubble(num);

  return {
    chatId,
    userInput,
    handleSubmit,
    senderLoading,
    currentMessages,
    messageList,
    bubbleListRef,
    selectedFiles,
    fileInput,
    scrollToBottom,
    scrollToTop,
    scrollToBubble,
    isStreaming,
    query,
    resetStore,
  };
});




