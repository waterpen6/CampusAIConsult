<template>
  <div class="language-switcher">
    <div class="lang-toggle" @click="toggleLanguage">
      <div class="lang-icon">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      </div>
      <span class="lang-text">{{ currentLangText }}</span>
      <div class="lang-arrow" :class="{ active: showMenu }">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>
    </div>

    <transition name="slide-fade">
      <div v-if="showMenu" class="lang-menu">
        <div
          class="lang-option"
          :class="{ active: currentLang === 'en' }"
          @click="switchLanguage('en')"
        >
          <span class="abbr">EN</span>
          <span class="name">{{ t('common.languageEnglish') }}</span>
          <el-icon v-if="currentLang === 'en'" class="check">
            <Check />
          </el-icon>
        </div>
        <div
          class="lang-option"
          :class="{ active: currentLang === 'zh' }"
          @click="switchLanguage('zh')"
        >
          <span class="abbr">ZH</span>
          <span class="name">{{ t('common.languageChinese') }}</span>
          <el-icon v-if="currentLang === 'zh'" class="check">
            <Check />
          </el-icon>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { Check } from '@element-plus/icons-vue';

const { locale, t } = useI18n();
const showMenu = ref(false);

const currentLang = computed(() => locale.value);

const currentLangText = computed(() => (currentLang.value === 'en' ? 'EN' : 'ZH'));

const toggleLanguage = () => {
  showMenu.value = !showMenu.value;
};

const switchLanguage = (lang) => {
  locale.value = lang;
  localStorage.setItem('language', lang);
  showMenu.value = false;
  document.documentElement.setAttribute('lang', lang);
};

const handleClickOutside = (event) => {
  const switcher = event.target.closest('.language-switcher');
  if (!switcher && showMenu.value) {
    showMenu.value = false;
  }
};

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
  document.documentElement.setAttribute('lang', currentLang.value);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>

<style scoped>
.language-switcher {
  position: relative;
  user-select: none;
}

.lang-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.lang-toggle:hover {
  border-color: #67c23a;
  background: #f5fdf5;
}

.lang-icon {
  display: flex;
  align-items: center;
  color: #67c23a;
}

.lang-text {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  min-width: 36px;
}

.lang-arrow {
  display: flex;
  align-items: center;
  color: #909399;
  transition: transform 0.3s ease;
}

.lang-arrow.active {
  transform: rotate(180deg);
}

.lang-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 160px;
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  z-index: 1000;
}

.lang-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.lang-option:hover {
  background: #f5fdf5;
}

.lang-option.active {
  background: #f0f9f0;
  color: #67c23a;
}

.lang-option .abbr {
  font-size: 14px;
  font-weight: 600;
  width: 28px;
}

.lang-option .name {
  flex: 1;
  font-size: 14px;
  font-weight: 500;
}

.lang-option .check {
  color: #67c23a;
}

.slide-fade-enter-active {
  transition: all 0.2s ease;
}

.slide-fade-leave-active {
  transition: all 0.15s ease;
}

.slide-fade-enter-from {
  transform: translateY(-10px);
  opacity: 0;
}

.slide-fade-leave-to {
  transform: translateY(-5px);
  opacity: 0;
}
</style>
