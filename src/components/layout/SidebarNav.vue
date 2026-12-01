<template>
  <aside class="w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0">
    <div>
      <!-- Logo 区域 -->
      <div class="h-16 flex items-center px-6 border-b border-slate-100">
        <div class="w-8 h-8 rounded-lg ai-gradient flex items-center justify-center text-white font-bold mr-3">
          <i class="fa-solid fa-brain"></i>
        </div>
        <span class="font-bold text-lg text-gradient">
          智学迹 AI
        </span>
      </div>

      <!-- 导航菜单 -->
      <nav class="p-4 space-y-2">
        <a @click="store.currentTab = 'dashboard'"
           :class="store.currentTab === 'dashboard' ? 'bg-indigo-50 text-indigo-600 font-medium' : 'text-slate-600 hover:bg-slate-50'"
           class="flex items-center px-4 py-3 rounded-xl cursor-pointer transition">
          <i class="fa-solid fa-chart-pie w-6"></i> 数据仪盘表
        </a>

        <a @click="store.currentTab = 'tasks'"
           :class="store.currentTab === 'tasks' ? 'bg-indigo-50 text-indigo-600 font-medium' : 'text-slate-600 hover:bg-slate-50'"
           class="flex items-center px-4 py-3 rounded-xl cursor-pointer transition">
          <i class="fa-solid fa-list-check w-6"></i> 打卡项目管理
          <span class="ml-auto text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{{ store.tasks.length }}</span>
        </a>

        <a @click="store.currentTab = 'aicoach'"
           :class="store.currentTab === 'aicoach' ? 'ai-gradient text-white font-medium shadow-md shadow-purple-200' : 'text-slate-600 hover:bg-slate-50'"
           class="flex items-center px-4 py-3 rounded-xl cursor-pointer transition">
          <i class="fa-solid fa-wand-magic-sparkles w-6"></i> AI 目标规划师
          <span :class="store.currentTab === 'aicoach' ? 'bg-white/20 text-white' : 'bg-purple-100 text-purple-600'"
                class="ml-auto text-xs px-2 py-0.5 rounded-full">核心</span>
        </a>

        
        <!-- 对话历史（AI 目标规划师下方，数据来自数据库） -->
        <div>
          <button @click="toggleHistory"
                  class="w-full flex items-center px-4 py-2.5 rounded-xl text-sm text-slate-500 hover:bg-slate-50 transition">
            <i class="fa-solid fa-clock-rotate-left w-6"></i> 对话历史
            <span class="ml-auto text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{{ historyList.length }}</span>
            <i :class="showHistory ? 'fa-chevron-up' : 'fa-chevron-down'" class="fa-solid text-[10px] ml-2"></i>
          </button>
          <div v-if="showHistory" class="mt-1 space-y-1 max-h-56 overflow-y-auto pr-1">
            <p v-if="!historyList.length" class="text-xs text-slate-400 px-4 py-2">暂无历史记录</p>
            <button v-for="h in historyList" :key="h.id" @click="openHistory(h)"
                    class="w-full text-left px-3 py-2 rounded-lg hover:bg-indigo-50 transition">
              <p class="text-xs text-slate-700 truncate">{{ h.content }}</p>
              <p class="text-[10px] text-slate-400 mt-0.5">{{ h.createTime }}</p>
            </button>
          </div>
        </div>
      </nav>
    </div>

    <!-- 底部当前登录用户信息（点击头像/昵称打开个人设置） -->
    <div class="p-4 border-t border-slate-100 flex items-center justify-between">
      <button @click="showProfile = true"
              class="flex items-center text-left hover:bg-slate-50 rounded-xl px-1 py-1 transition flex-1 min-w-0"
              title="个人设置">
        <img :src="store.currentUser?.avatar || defaultAvatar" class="w-10 h-10 rounded-full bg-indigo-100 shrink-0" />
        <div class="ml-3 min-w-0">
          <p class="text-sm font-medium text-slate-800 truncate">{{ store.currentUser?.nickname || store.currentUser?.username || '未命名用户' }}</p>
          <p class="text-xs text-slate-400 truncate">{{ store.currentUser?.studyGoal || '未设置' }}</p>
        </div>
      </button>
      <button class="text-slate-400 hover:text-rose-500 text-sm transition" title="退出登录" @click="store.logout">
        <i class="fa-solid fa-right-from-bracket"></i>
      </button>
    </div>

    <ProfileModal :visible="showProfile" @close="showProfile = false" />
  </aside>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStudyStore } from '@/stores/studyStore'
import ProfileModal from '@/components/layout/ProfileModal.vue'

const store = useStudyStore()
const showHistory = ref(false)
const showProfile = ref(false)
const defaultAvatar = 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix'

// 只展示用户提问，最多 20 条，最新的在最上方
const historyList = computed(() =>
  (store.chatMessages || [])
    .filter(m => m.role === 'user' && m.id)
    .slice(-20)
    .reverse()
)

const toggleHistory = async () => {
  showHistory.value = !showHistory.value
  if (showHistory.value && !store.chatMessages.length) await store.fetchChatHistory()
}

const openHistory = (h) => { store.focusChatMessage(h.id) }

onMounted(() => { store.fetchChatHistory() })
</script>