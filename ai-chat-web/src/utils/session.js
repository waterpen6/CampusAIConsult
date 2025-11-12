import router from '@/router';
import { useUserStore } from '@/stores/modules/user-store';

export const forceLogoutAndRedirect = (redirectPath) => {
  const userStore = useUserStore();
  userStore.clearToken();
  const currentRoute = router.currentRoute && router.currentRoute.value;
  const fallback = redirectPath || (currentRoute && currentRoute.fullPath) || '/ai-chat';
  router.replace({ name: 'login', query: { redirect: fallback } });
};

