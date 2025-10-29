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

const isNewChatTitle = (title) => {
  const label = translate('chat.newConversation');
  return title === label || title === '新对话' || title === 'New Conversation';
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
    ollama: null,
  });
  const ollama = computed(() => query.value.ollama);

  const messageList = computed(() =>
    currentMessages.value
      ? currentMessages.value.map((message) => ({
          ...message,
          placement: message.role === MessageRole.USER ? Placement.END : Placement.START,
          isMarkdown: true,
          maxWidth: message.role === MessageRole.USER ? '500px' : '900px',
          variant: 'filled',
          avatar:
            message.role === MessageRole.ASSISTANT
              ? 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'
              : 'https://avatars.githubusercontent.com/u/76239030?v=4',
        }))
      : [],
  );

  const createMessage = (role, content) => ({
    role,
    content,
    sentTime: new Date(),
    placement: role === MessageRole.USER ? Placement.END : Placement.START,
    conversationId: chatId.value,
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

  const setParams = () => {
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
    if (!userInput.value.trim() && !selectedFiles.value.length) return;
    if (senderLoading.value) return;

    const historyStore = useHistoryStore();
    historyStore.moveChatToTop(chatId.value);

    try {
      senderLoading.value = true;
      const userMessage = createMessage(MessageRole.USER, userInput.value.trim());
      currentMessages.value.push(userMessage);

      setParams();
      userInput.value = '';
      const formData = new FormData();

      const currentLang = localStorage.getItem('language') || 'en';
      let promptToSend = userMessage.content;
      if (currentLang === 'en') {
        promptToSend = translate('chat.forceEnglishPrefix') + ' ' + promptToSend;
      }

      formData.append('prompt', promptToSend);
      selectedFiles.value.forEach((file) => formData.append('files', file));

      const assistantMessage = createMessage(MessageRole.ASSISTANT, '');
      currentMessages.value.push(assistantMessage);
      isStreaming.value = true;
      await nextTick(() => {
        if (bubbleListRef.value && typeof bubbleListRef.value.scrollToBottom === 'function') {
          bubbleListRef.value.scrollToBottom();
        }
      });

      const reader = await sendAiMessage(formData, chatId.value, query.value.deep, params);
      const updatedMessage = await handleStreamResponse(reader, assistantMessage);

      await saveAiChatService(userMessage);
      await saveAiChatService(updatedMessage);
      await updateTitle();
    } catch (error) {
      console.error('Submission error:', error);
      ElMessage.error(translate('chat.sendFailed'));
      currentMessages.value.pop();
    } finally {
      senderLoading.value = false;
      resetState();
    }
  };

  const updateTitle = async () => {
    const historyStore = useHistoryStore();
    const currentChat = historyStore.historyChat.find(
      (item) => item.conversationId === chatId.value,
    );
    const isFirstMessage = currentMessages.value.length === 2;

    if (currentChat && isNewChatTitle(currentChat.messageTitle) && isFirstMessage) {
      const titleContent = currentMessages.value[0].content
        .trim()
        .substring(0, 20)
        .replace(/[\r\n]/g, ' ');
      await historyStore.updateChatTitle(chatId.value, titleContent);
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
    ollama,
  };
});
