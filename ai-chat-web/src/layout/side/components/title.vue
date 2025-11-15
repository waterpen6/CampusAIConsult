<script setup>
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
</script>

<template>
  <div class="title-box">
    <span>{{ t('layout.title') }}</span>
  </div>
</template>

<style lang="scss" scoped>
.title-box {
  padding: $spacing-sm;
  width: 100%;
  height: $header-height;
  display: flex;
  align-items: center;
  justify-content: center;

  span {
    font-size: 1.1rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: $color-text-primary;
    transition: color $transition-base;
  }
}
</style>
