import { v4 as uuidv4 } from 'uuid';
import {
  getAiHistoryService,
  createNewChatService,
  getAiMemoryService,
  updateChatTitleService,
  deleteAiChatService,
} from '@/api/ai';
import { useAiStore } from '@/stores';
import EventEmitter from '@/utils/EventEmitter';
import { useRoute } from 'vue-router';
import router from '@/router';
import i18n from '@/i18n';
import { storeToRefs } from 'pinia';

const translate = i18n.global.t.bind(i18n.global);

const isNewChatTitle = (title) => {
  const candidates = [
    translate('chat.newConversation'),
    '新对话',
    '开启新的智能对话',
    'New Conversation',
  ];
  return candidates.includes(title);
};

export const useHistoryStore = defineStore('historyStore', () => {
  const aiStore = useAiStore();
  const { chatId, currentMessages, isStreaming } = storeToRefs(aiStore);

  const historyChat = ref([]);
  const isLoading = ref(false);
  const route = useRoute();
  const scrollbarRef = ref(null);

  const activeTitle = computed(() => {
    const item = historyChat.value.find((entry) => entry.conversationId === chatId.value);
    return item ? item.messageTitle : '';
  });

  const groupedItems = computed(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today);
    weekAgo.setDate(today.getDate() - 7);
    const monthAgo = new Date(today);
    monthAgo.setDate(today.getDate() - 30);

    const groups = {
      today: [],
      lastWeek: [],
      lastMonth: [],
      earlier: [],
    };

    historyChat.value.forEach((item) => {
      const lastActiveTime = new Date(item.lastActiveTime);
      if (lastActiveTime >= today) {
        groups.today.push(item);
      } else if (lastActiveTime >= weekAgo) {
        groups.lastWeek.push(item);
      } else if (lastActiveTime >= monthAgo) {
        groups.lastMonth.push(item);
      } else {
        groups.earlier.push(item);
      }
    });

    return Object.entries(groups)
      .filter(([, items]) => items.length > 0)
      .map(([key, items]) => ({
        key,
        items: items.sort((a, b) => new Date(b.lastActiveTime) - new Date(a.lastActiveTime)),
      }));
  });

  const hasNewChat = () => historyChat.value.some((item) => isNewChatTitle(item.messageTitle));

  const loadHistory = async () => {
    try {
      isLoading.value = true;
      const { data } = await getAiHistoryService();
      historyChat.value = data.records;
    } catch (error) {
      ElMessage.error(translate('history.loadFailed'));
      console.error('Load history error:', error);
    } finally {
      isLoading.value = false;
    }
  };

  const switchChat = async (conversationId) => {
    if (conversationId === chatId.value) return;
    if (isStreaming.value) {
      ElMessage.warning(translate('history.waitStreaming'));
      return;
    }
    try {
      const { data } = await getAiMemoryService(conversationId);
      currentMessages.value = data;
      chatId.value = conversationId;
      EventEmitter.emit('ROUTE_CHANGE', `/ai-chat/${conversationId}`);
    } catch (error) {
      ElMessage.error(translate('history.switchFailed'));
      console.error('Switch chat error:', error);
    }
  };

  const createNewChat = async () => {
    if (hasNewChat()) {
      ElMessage.warning(translate('history.newChatExists'));
      return;
    }

    try {
      const newId = uuidv4();
      await createNewChatService(newId);

      const newChat = {
        conversationId: newId,
        lastActiveTime: new Date().toISOString(),
        messageTitle: translate('chat.newConversation'),
        uuid: newId,
      };

      historyChat.value.unshift(newChat);
      chatId.value = newId;
      currentMessages.value = [];
      EventEmitter.emit('ROUTE_CHANGE', `/ai-chat/${newId}`);
    } catch (error) {
      ElMessage.error(translate('history.createFailed'));
      console.error('Create chat error:', error);
    }
  };

  const updateChatTitle = async (conversationId, newTitle) => {
    try {
      await updateChatTitleService(conversationId, newTitle);
      const chatIndex = historyChat.value.findIndex(
        (item) => item.conversationId === conversationId,
      );
      if (chatIndex !== -1) {
        historyChat.value[chatIndex].messageTitle = newTitle;
      }
    } catch (error) {
      ElMessage.error(translate('history.renameFailed'));
      console.error('Update title error:', error);
    }
  };

  const deleteChat = async (conversationId) => {
    await ElMessageBox.confirm(translate('history.deleteConfirm'), translate('history.deleteTitle'), {
      confirmButtonText: translate('common.confirm'),
      cancelButtonText: translate('common.cancel'),
      type: 'warning',
    });
    historyChat.value = historyChat.value.filter((item) => item.conversationId !== conversationId);
    await deleteAiChatService(conversationId);
    EventEmitter.emit('ROUTE_CHANGE', '/ai-chat');
  };

  const moveChatToTop = (conversationId) => {
    const chatIndex = historyChat.value.findIndex((item) => item.conversationId === conversationId);
    if (chatIndex !== -1 && chatIndex !== 0) {
      const currentChat = historyChat.value.splice(chatIndex, 1)[0];
      currentChat.lastActiveTime = new Date().toISOString();
      historyChat.value.unshift(currentChat);
      if (scrollbarRef.value) {
        scrollbarRef.value.setScrollTop(0);
      }
    }
  };

  const initialize = async () => {
    await loadHistory();

    if (route.params.chatId) {
      const target = historyChat.value.find((item) => item.conversationId === route.params.chatId);

      if (target) {
        await switchChat(route.params.chatId);
      } else {
        ElMessage.warning(translate('history.chatNotFound'));
        router.replace('/ai');
      }
    }
  };

  onMounted(initialize);

  return {
    historyChat,
    groupedItems,
    activeTitle,
    chatId,
    isLoading,
    hasNewChat,
    loadHistory,
    switchChat,
    createNewChat,
    updateChatTitle,
    deleteChat,
    moveChatToTop,
    scrollbarRef,
  };
});

