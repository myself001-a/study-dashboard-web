<template>
  <div class="grid grid-cols-4 gap-6">
    <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
      <div>
        <p class="text-sm text-slate-400 mb-1">今日学习总时长</p>
        <p class="text-3xl font-bold text-slate-800">
          {{ (store.todayTotalMinutes / 60).toFixed(1) }}
          <span class="text-sm font-normal text-slate-500">小时 ({{ store.todayTotalMinutes }}分)</span>
        </p>
        <p class="text-xs text-pink-500 mt-2"><i class="fa-solid fa-circle-dot mr-1"></i>已与下方今日图表实时联动</p>
      </div>
      <div class="w-12 h-12 rounded-xl bg-pink-50 text-pink-500 flex items-center justify-center text-xl">
        <i class="fa-regular fa-clock"></i>
      </div>
    </div>

    <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
      <div>
        <p class="text-sm text-slate-400 mb-1">连续打卡 (Streak)</p>
        <p class="text-3xl font-bold text-slate-800">{{ store.streak }} <span class="text-sm font-normal text-slate-500">天</span></p>
        <p class="text-xs text-slate-400 mt-2">历史最高：{{ Math.max(store.bestStreak, store.streak) }} 天</p>
      </div>
      <div class="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center text-xl">
        <i class="fa-solid fa-fire"></i>
      </div>
    </div>

    <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
      <div>
        <p class="text-sm text-slate-400 mb-1">今日目标达标率</p>
        <p class="text-3xl font-bold text-slate-800">
          {{ Math.round((store.completedTasksCount / store.tasks.length) * 100) }}
          <span class="text-sm font-normal text-slate-500">%</span>
        </p>
        <p class="text-xs text-slate-400 mt-2">已达标 {{ store.completedTasksCount }}/{{ store.tasks.length }} 个项目</p>
      </div>
      <div class="w-12 h-12 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center text-xl">
        <i class="fa-solid fa-bullseye"></i>
      </div>
    </div>

    <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
      <div>
        <p class="text-sm text-slate-400 mb-1">AI 综合专注度评分</p>
        <p class="text-3xl font-bold">
          <span class="text-gradient">{{ store.aiReport.score }}</span>
          <span class="text-sm font-normal text-slate-500">分</span>
        </p>
        <p class="text-xs mt-2" :class="scoreStatus.cls">状态：{{ scoreStatus.text }}</p>
      </div>
      <div class="w-12 h-12 rounded-xl bg-purple-50 text-purple-500 flex items-center justify-center text-xl">
        <i class="fa-solid fa-wand-magic-sparkles"></i>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useStudyStore } from '@/stores/studyStore'
const store = useStudyStore()

const scoreStatus = computed(() => {
  const s = Number(store.aiReport?.score) || 0
  if (s >= 90) return { text: '极佳 ✨', cls: 'text-emerald-600' }
  if (s >= 80) return { text: '优秀 💪', cls: 'text-indigo-600' }
  if (s >= 70) return { text: '良好 👍', cls: 'text-purple-600' }
  if (s >= 60) return { text: '待提升 ⚠️', cls: 'text-amber-600' }
  return { text: '需改善 🔧', cls: 'text-rose-600' }
})
</script>