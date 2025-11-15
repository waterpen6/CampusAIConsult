<template>
  <div class="app-container">
    <!-- 导航栏 -->
    <el-row class="nav" justify="space-between" align="middle">
      <el-col :span="4">
        <div class="logo">Heima AI Hub</div>
      </el-col>
      <el-col :span="4" class="text-right">
        <el-icon :size="24" :color="$colorPrimary">
          <Moon />
        </el-icon>
      </el-col>
    </el-row>

    <!-- 主标题 -->
    <h1 class="main-title">AI应用中心</h1>

    <!-- 应用卡片 -->
    <el-row class="card-container" :gutter="30">
      <el-col
        @click="handleRouteChange(app.path)"
        v-for="(app, index) in apps"
        :key="index"
        :xs="24"
        :sm="12"
        :md="8"
        :lg="6"
      >
        <el-card class="app-card" shadow="hover">
          <div class="card-icon">
            <el-icon :size="32" :color="$colorPrimary">
              <component :is="app.icon" />
            </el-icon>
          </div>
          <h3 class="card-title">{{ app.title }}</h3>
          <p class="card-desc">{{ app.description }}</p>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import EventEmitter from '@/utils/EventEmitter'
import { Moon, ChatRound, Headset, Files, VideoPlay } from '@element-plus/icons-vue'

const apps = ref([
  {
    title: 'AI聊天',
    icon: markRaw(ChatRound), // 使用 markRaw 标记组件
    description: '多模态对话机器人，支持图片、音频等',
    path: '/ai-chat',
  },
  // {
  //   title: '哄哄模拟器',
  //   icon: markRaw(VideoPlay), // 使用 markRaw 标记组件
  //   description: '一个帮助你练习哄女朋友开心的小游戏',
  //   path: '/giggle',
  // },
  // {
  //   title: '黑马智能客服',
  //   icon: markRaw(Headset), // 使用 markRaw 标记组件
  //   description: '24小时在线的智能课程咨询师',
  //   path: '/ai-customer',
  // },
  {
    title: 'ChatPDF',
    icon: markRaw(Files), // 使用 markRaw 标记组件
    description: '打造你的个人知识库，与知识库自由对话',
    path: '/ai-pdf',
  },
])
const handleRouteChange = (path) => {
  EventEmitter.emit('ROUTE_CHANGE', path)
}
</script>
<style lang="scss" scoped>
.app-container {
  background: $color-bg-base;
  min-height: 100vh;
  padding: 0;
  max-width: 1440px;
  margin: 0 auto;

  .nav {
    padding: $spacing-md 64px;
    background: rgba(255, 255, 255, 0.95);
    box-shadow: $shadow-md;
    position: sticky;
    top: 0;
    z-index: 1000;
    backdrop-filter: blur(8px);

    .logo {
      color: $color-text-primary;
      font-size: 28px;
      font-weight: 700;
      letter-spacing: 1px;
      background: linear-gradient(45deg, $color-primary 30%, $color-primary-hover 100%);
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
      transition: all $transition-base;
    }

    .el-icon {
      cursor: pointer;
      padding: $spacing-sm;
      border-radius: 50%;
      transition: all $transition-base;

      &:hover {
        background: $color-primary-light;
        transform: rotate(15deg);
      }
    }
  }

  .main-title {
    color: $color-text-primary;
    font-size: 40px;
    text-align: center;
    margin: 80px 0 60px;
    position: relative;
    font-weight: 600;

    &::after {
      content: '';
      display: block;
      width: 60px;
      height: 3px;
      background: $color-primary;
      margin: $spacing-md auto 0;
      border-radius: 2px;
    }
  }

  .card-container {
    padding: 0 64px;
    margin: 0 auto;

    .app-card {
      margin-bottom: 30px;
      border-radius: $radius-lg;
      border: 1px solid $color-border;
      transition: all $transition-slow;
      background: $color-bg-card;
      backdrop-filter: blur(8px);
      height: 240px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      text-align: center;
      cursor: pointer;

      &:hover {
        transform: translateY(-8px);
        box-shadow: $shadow-lg;
        border-color: $color-primary-light;
      }

      .card-icon {
        width: 56px;
        height: 56px;
        background: $color-primary-light;
        margin: 0 auto $spacing-md;
        border-radius: $radius-md;
        transition: all $transition-base;
        display: flex;
        justify-content: center;
        align-items: center;

        .el-icon {
          transition: all $transition-base;
        }
      }

      .card-title {
        color: $color-text-primary;
        font-size: 20px;
        margin-bottom: $spacing-sm;
        font-weight: 600;
        letter-spacing: 0.5px;
      }

      .card-desc {
        color: $color-text-secondary;
        font-size: 14px;
        line-height: 1.6;
        padding: 0 $spacing-md;
      }
    }

    :deep(.el-card__body) {
      padding: 40px $spacing-lg;
    }
  }

  @media (max-width: 768px) {
    .nav {
      padding: $spacing-sm $spacing-lg;

      .logo {
        font-size: 22px;
      }
    }

    .main-title {
      font-size: 32px;
      margin: 40px 0;
    }

    .card-container {
      padding: 0 $spacing-lg;

      .app-card {
        height: 200px;
      }
    }
  }
}
</style>
