<template>
  <header class="h-16 bg-white/30 backdrop-blur border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10 shrink-0">
    <h1 class="text-xl font-bold text-slate-800">
      {{ pageTitle }}
    </h1>

    <div class="flex items-center space-x-4">
      <!-- 全局实时计时状态提示：哪怕切到其他页面也能看到正在计时的任务 -->
      <div v-if="store.activeTask"
           @click="store.currentTab = 'dashboard'"
           class="flex items-center bg-indigo-50 border border-indigo-200 text-indigo-700 px-3 py-1.5 rounded-full text-xs font-medium animate-pulse cursor-pointer"
           title="点击返回仪盘表结算">
        <span class="w-2 h-2 rounded-full bg-indigo-600 mr-2"></span>
        正在学习：【{{ store.activeTask.title }}】 {{ store.formatTimer(store.elapsedSeconds) }}
      </div>

      <span class="text-sm text-slate-500">
        <i class="fa-regular fa-calendar mr-1"></i> {{ currentDate }}
      </span>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useStudyStore } from '@/stores/studyStore'

const store = useStudyStore()

const pageTitle = computed(() => {
  const map = {
    dashboard: '学习数据中心 & AI 诊断',
    tasks: '打卡项目管理 (增删改查)',
    aicoach: 'AI 个人目标规划助手'
  }
  return map[store.currentTab] || '智学迹 AI'
})

// 获取当前日期格式化字符串
const currentDate = computed(() => {
  const d = new Date()
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
})
</script>