<template>
  <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col h-[440px]">
    <div class="flex flex-col flex-1 min-h-0">
      <div class="flex justify-between items-center mb-4 shrink-0">
        <div>
          <h2 class="font-bold text-slate-800">今日打卡目标 (计时模式)</h2>
          <p class="text-xs text-slate-400 mt-0.5">点击开始记录时间，结算后自动更新下方图表</p>
        </div>
        <label class="flex items-center space-x-1 text-xs bg-amber-50 text-amber-700 px-2 py-1 rounded-md border border-amber-200 cursor-pointer">
          <input type="checkbox" v-model="store.fastForwardMode" class="rounded text-amber-600 focus:ring-0">
          <span>⚡1秒=1分(测试)</span>
        </label>
      </div>

      <div class="flex-1 min-h-0 overflow-y-auto pr-1 space-y-3.5">
        <div v-for="task in store.tasks" :key="task.id"
             :class="store.activeTaskId === task.id ? 'timing-active bg-indigo-50/30' : 'border-slate-100 bg-slate-50/50 hover:border-indigo-100'"
             class="p-3.5 rounded-xl border transition">
          <div class="flex justify-between items-center mb-2">
            <div class="flex items-center space-x-2">
              <span class="text-xs px-2 py-0.5 rounded bg-indigo-100 text-indigo-600 font-medium">{{ task.category }}</span>
              <span class="font-medium text-sm text-slate-800">{{ task.title }}</span>
              <i v-if="task.ai" class="fa-solid fa-wand-magic-sparkles text-xs text-purple-500" title="AI推荐创建"></i>
            </div>

            <div class="flex items-center space-x-2">
              <template v-if="store.activeTaskId === task.id">
                <span class="text-xs font-mono font-bold text-indigo-600 bg-indigo-100 px-2 py-1 rounded">
                  <i class="fa-solid fa-spinner fa-spin mr-1"></i>{{ store.formatTimer(store.elapsedSeconds) }}
                </span>
                <button @click="store.stopCheckin(task)" class="text-xs bg-rose-500 hover:bg-rose-600 text-white px-2.5 py-1 rounded-lg font-medium transition shadow-sm">
                  <i class="fa-solid fa-stop mr-1"></i>结束结算
                </button>
              </template>
              <template v-else>
                <span v-if="task.current >= task.target" class="text-xs text-emerald-500 font-medium mr-1">
                  <i class="fa-solid fa-circle-check"></i> 已达标
                </span>
                <button @click="store.startCheckin(task)"
                        :disabled="store.activeTaskId !== null"
                        :class="store.activeTaskId !== null ? 'opacity-40 cursor-not-allowed bg-slate-300 text-slate-600' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'"
                        class="text-xs px-2.5 py-1 rounded-lg font-medium transition">
                  <i class="fa-solid fa-play mr-1"></i>{{ task.current > 0 ? '继续学' : '开始' }}
                </button>
              </template>
            </div>
          </div>

          <div class="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
            <div :class="task.current >= task.target ? 'bg-emerald-500' : 'bg-indigo-600'"
                 class="h-full rounded-full transition-all duration-500"
                 :style="{ width: Math.min(100, (task.current / task.target) * 100) + '%' }"></div>
          </div>
          <div class="flex justify-between text-xs text-slate-400 mt-1.5">
            <span>今日累计：<b class="text-slate-600">{{ task.current }}</b> 分钟 <span v-if="task.sessions > 0">(已打卡 {{ task.sessions }} 次)</span></span>
            <span>目标：{{ task.target }} 分钟</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useStudyStore } from '@/stores/studyStore'
const store = useStudyStore()
</script>