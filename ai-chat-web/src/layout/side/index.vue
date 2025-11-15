<script setup>
import TopTitle from '@/layout/side/components/title.vue'
import CreateDialog from '@/layout/side/components/create-dialog.vue'
import historyRecord from './components/history-record.vue'
import userInfo from './components/user-info.vue'
</script>

<template>
  <!-- 使用 flex 布局 -->
  <div class="side-shell">
    <top-title></top-title>
    <div class="create-dialog">
      <create-dialog />
    </div>
    <!-- 让 history-record 占据剩余空间 -->
    <div class="history-record">
      <history-record />
    </div>
    <div class="user-info">
      <user-info />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.side-shell {
  height: 100vh;
  max-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 0 $radius-md $radius-md;
  box-sizing: border-box;
  overflow: hidden;
  background: $color-bg-sidebar;
}

.create-dialog {
  margin-top: 10px;
}

.history-record {
  margin-top: $spacing-sm;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.user-info {
  position: relative;
  margin-top: auto;
  padding-top: $spacing-sm;
  flex-shrink: 0;

  &::before {
    content: '';
    position: absolute;
    left: -$radius-md;
    right: -$radius-md;
    top: 0;
    height: $spacing-md;
    background: linear-gradient(to top, rgba(16, 185, 129, 0.04), rgba(16, 185, 129, 0));
    pointer-events: none;
  }
}
</style>
