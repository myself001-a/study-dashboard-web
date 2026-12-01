<template>
  <div class="flex-1 flex p-6 gap-6 overflow-hidden">
    <div class="flex-1 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
      
      <!-- 顶部对话提示条 -->
      <div class="px-6 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span><i class="fa-solid fa-circle-info text-indigo-500 mr-1.5"></i>你可以直接向 AI 描述你的近期备考目标与每日空闲时间，AI 将自动生成可导入的打卡配置单。</span>
        <span class="text-purple-600 font-medium">当前模型：Doubao-Seed-2.1-lite</span>
      </div>

      <!-- 聊天消息列表区 -->
      <div ref="chatContainer" class="flex-1 p-6 overflow-y-auto space-y-6">
        <!-- 空态：提示图入口 -->
        <div v-if="!store.chatMessages.length" class="h-full flex flex-col items-center justify-center text-center py-10">
          <i class="fa-solid fa-comments text-4xl text-indigo-200 mb-4"></i>
          <p class="text-slate-600 font-medium mb-1">还没有对话记录</p>
          <p class="text-xs text-slate-400 mb-6">点击下方提示图，快速开始一段学习规划对话</p>
          <div class="grid grid-cols-3 gap-4 w-full max-w-2xl">
            <button v-for="(h, i) in hintCards" :key="i" @click="openHint(h)"
                    class="bg-white border border-slate-200 rounded-xl p-4 text-left hover:border-indigo-400 hover:shadow-md transition">
              <div class="w-9 h-9 rounded-lg flex items-center justify-center text-white mb-2" :style="{ background: h.color }">
                <i :class="h.icon"></i>
              </div>
              <p class="text-sm font-bold text-slate-800 mb-1">{{ h.title }}</p>
              <p class="text-xs text-slate-400 leading-relaxed">{{ h.desc }}</p>
            </button>
          </div>
        </div>

        <div v-for="(msg, index) in store.chatMessages" :key="index"
             :id="msg.id ? 'chat-msg-' + msg.id : undefined">
          
          <!-- 用户发送的消息 -->
          <div v-if="msg.role === 'user'" class="flex justify-end">
            <div class="bg-indigo-600 text-white px-4 py-3 rounded-2xl rounded-tr-none max-w-lg text-sm shadow-sm">
              {{ msg.content }}
            </div>
          </div>

          <!-- AI 回复的消息 -->
          <div v-else class="flex justify-start space-x-3">
            <div class="w-9 h-9 rounded-full ai-gradient flex items-center justify-center text-white shrink-0 mt-1">
              <i class="fa-solid fa-wand-magic-sparkles text-sm"></i>
            </div>
            <div class="bg-slate-50 border border-slate-100 p-4 rounded-2xl rounded-tl-none max-w-2xl text-sm space-y-4">
              <p class="text-slate-700 leading-relaxed">{{ msg.content }}</p>

              <!-- 如果 AI 回复中包含推荐打卡目标数组，则渲染此导入卡片 -->
              <div v-if="msg.recommendedTasks && msg.recommendedTasks.length"
                   class="bg-white p-4 rounded-xl border border-purple-200 shadow-sm space-y-3">
                <div class="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span class="text-xs font-bold text-purple-600">
                    <i class="fa-solid fa-bolt mr-1"></i> AI 推荐打卡配置单
                  </span>
                  <span class="text-xs text-slate-400">
                    总计：{{ msg.recommendedTasks.reduce((s, t) => s + t.target, 0) }} 分钟/天
                  </span>
                </div>

                <div v-for="(item, idx) in msg.recommendedTasks" :key="idx"
                     class="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg">
                  <div>
                    <span class="text-xs bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded mr-2 font-medium">{{ item.category }}</span>
                    <span class="font-medium text-slate-800">{{ item.title }}</span>
                  </div>
                  <span class="text-xs font-bold text-slate-600">{{ item.target }} 分钟/天</span>
                </div>

                <button @click="handleImport(msg)"
                        :disabled="msg.imported"
                        :class="msg.imported ? 'bg-emerald-500 cursor-default' : 'ai-gradient hover:opacity-95 shadow-md shadow-purple-200'"
                        class="w-full text-white py-2.5 rounded-lg font-medium text-xs transition flex items-center justify-center">
                  <i :class="msg.imported ? 'fa-solid fa-check mr-2' : 'fa-solid fa-file-import mr-2'"></i>
                  {{ msg.imported ? '已成功导入打卡列表' : `一键将以上 ${msg.recommendedTasks.length} 个目标导入我的打卡列表` }}
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- 底部消息输入框 -->
      <div class="p-4 border-t border-slate-100 bg-slate-50">
        <div class="flex items-center space-x-3">
          <button @click="showHintPanel = !showHintPanel" title="提示图"
                  class="w-11 h-11 rounded-xl bg-white border border-slate-200 text-indigo-500 hover:border-indigo-400 transition flex items-center justify-center shrink-0">
            <i class="fa-regular fa-lightbulb"></i>
          </button>
          <div class="flex-1 relative">
            <input v-model="userInput"
                   @keyup.enter="sendMessage"
                   type="text"
                   maxlength="200"
                   :disabled="sending"
                   placeholder="告诉 AI 你的学习目标、空闲时间，例如：帮我制定每天2小时的考研英语和算法计划..."
                   class="w-full bg-white border border-slate-200 rounded-xl pl-4 pr-16 py-3 text-sm focus:outline-none focus:border-indigo-500 disabled:opacity-60" />
            <span class="absolute right-3 top-1/2 -translate-y-1/2 text-xs"
                  :class="userInput.length >= 200 ? 'text-rose-500 font-medium' : 'text-slate-400'">
              {{ userInput.length }}/200
            </span>
          </div>
          <button @click="sendMessage"
                  :disabled="sending || !userInput.trim()"
                  class="ai-gradient text-white px-6 py-3 rounded-xl text-sm font-medium shadow-sm hover:opacity-90 transition disabled:opacity-50 shrink-0">
            <i :class="sending ? 'fa-solid fa-spinner fa-spin mr-1' : 'fa-solid fa-paper-plane mr-1'"></i>
            {{ sending ? '生成中' : '发送' }}
          </button>
        </div>
        <!-- 有对话时，点灯泡展开提示图 -->
        <div v-if="showHintPanel && store.chatMessages.length" class="mt-3 grid grid-cols-3 gap-3">
          <button v-for="(h, i) in hintCards" :key="i" @click="openHint(h)"
                  class="bg-white border border-slate-200 rounded-xl p-3 text-left hover:border-indigo-400 hover:shadow-sm transition">
            <p class="text-xs font-bold text-slate-700 mb-1"><i :class="h.icon" class="mr-1" :style="{ color: h.color }"></i>{{ h.title }}</p>
            <p class="text-[11px] text-slate-400">{{ h.desc }}</p>
          </button>
        </div>
      </div>

    </div>

    <!-- 提示图弹窗：文本气泡逐个弹出演示 -->
    <Teleport to="body">
      <div v-if="showHint" class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50" @click.self="closeHint">
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 space-y-4">
          <div class="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 class="font-bold text-slate-800 flex items-center">
              <i :class="hint.icon" class="mr-2" :style="{ color: hint.color }"></i>{{ hint.title }}
            </h3>
            <button @click="closeHint" class="text-slate-400 hover:text-slate-600"><i class="fa-solid fa-xmark"></i></button>
          </div>
          <div class="space-y-3 min-h-[160px]">
            <div v-for="(b, i) in hint.bubbles" :key="i" class="flex" :class="b.role === 'user' ? 'justify-end' : 'justify-start'">
              <div class="px-4 py-2.5 rounded-2xl text-sm max-w-[85%] transition-all duration-300"
                   :class="[b.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-100 text-slate-700 rounded-tl-none',
                            visibleBubbles > i ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-3 scale-95']">
                {{ b.content }}
              </div>
            </div>
          </div>
          <button @click="useHint" class="w-full ai-gradient text-white py-2.5 rounded-xl text-sm font-medium hover:opacity-95">
            <i class="fa-solid fa-paper-plane mr-1"></i> 用这个提示开始对话
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted, onUnmounted, watch } from 'vue'
import { useStudyStore } from '@/stores/studyStore'

const store = useStudyStore()
const userInput = ref('')
const chatContainer = ref(null)
const sending = ref(false)
const showHintPanel = ref(false)
const showHint = ref(false)
const hint = ref({})
const visibleBubbles = ref(0)
const MAX_LEN = 200
let bubbleTimer = null

// 预设对话改为“提示图”：点击后弹窗演示气泡对话，不再预置到聊天记录
const hintCards = [
  {
    title: '考研冲刺', desc: '2 个月突击考研英语 + 数学',
    icon: 'fa-solid fa-graduation-cap', color: '#6366f1',
    prompt: '我想在2个月内突击考研英语和数学，每天有4小时空闲时间，帮我制定每日打卡计划。',
    bubbles: [
      { role: 'user', content: '我想2个月突击考研英语和数学，每天有4小时。' },
      { role: 'assistant', content: '好的！按 4 小时预算，建议英语「真题精读 + 高频词」、数学「章节刷题 + 错题复盘」双线并行。' },
      { role: 'assistant', content: '我已为你拆解出 3 个每日打卡目标，点击下方按钮即可一键导入打卡列表。' }
    ]
  },
  {
    title: '求职面试', desc: 'Java 后端八股 + 算法手撕',
    icon: 'fa-solid fa-briefcase', color: '#10b981',
    prompt: '我准备Java后端面试，每天有3.5小时，帮我安排八股文和算法刷题计划。',
    bubbles: [
      { role: 'user', content: '我准备 Java 后端面试，每天 3.5 小时。' },
      { role: 'assistant', content: '推荐「八股文 90 分钟 + 算法 60 分钟 + 复盘 60 分钟」的结构，先保基础再冲高频题。' },
      { role: 'assistant', content: '以下是为你生成的打卡配置单，可直接导入。' }
    ]
  },
  {
    title: '养成阅读', desc: '每天 30 分钟阅读习惯',
    icon: 'fa-solid fa-book-open', color: '#f59e0b',
    prompt: '我想养成每天阅读30分钟的习惯，请帮我制定一个阅读打卡计划。',
    bubbles: [
      { role: 'user', content: '我想养成每天阅读 30 分钟的习惯。' },
      { role: 'assistant', content: '习惯养成重在连续性与低门槛，建议固定睡前 30 分钟，配合每周一次读书笔记输出。' },
      { role: 'assistant', content: '我已生成对应的阅读打卡目标，点击即可导入。' }
    ]
  }
]

const scrollToBottom = async () => {
  await nextTick()
  if (chatContainer.value) chatContainer.value.scrollTop = chatContainer.value.scrollHeight
}

// 从侧栏历史记录跳转过来时，滚动定位到对应消息
const scrollToFocus = async () => {
  const id = store.chatFocusId
  if (!id) return
  await nextTick()
  const el = document.getElementById('chat-msg-' + id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  store.chatFocusId = null
}

watch(() => store.chatFocusId, (id) => { if (id) scrollToFocus() })

// 打开提示图弹窗：气泡逐个弹出
const openHint = (h) => {
  hint.value = h
  visibleBubbles.value = 0
  showHint.value = true
  if (bubbleTimer) clearInterval(bubbleTimer)
  bubbleTimer = setInterval(() => {
    if (visibleBubbles.value >= h.bubbles.length) { clearInterval(bubbleTimer); bubbleTimer = null; return }
    visibleBubbles.value++
  }, 550)
}

const closeHint = () => {
  showHint.value = false
  if (bubbleTimer) { clearInterval(bubbleTimer); bubbleTimer = null }
}

const useHint = () => {
  userInput.value = (hint.value.prompt || '').slice(0, MAX_LEN)
  closeHint()
  sendMessage()
}

// 发送消息：由 store 统一落库（后端保存），切换页面不丢失
const sendMessage = async () => {
  const text = userInput.value.trim()
  if (!text || sending.value) return
  if (text.length > MAX_LEN) { alert(`消息不能超过 ${MAX_LEN} 字`); return }
  sending.value = true
  userInput.value = ''
  await scrollToBottom()
  try {
    const r = await store.sendChatMessage(text)
    if (!r.ok) alert(r.msg || 'AI 回复失败')
  } finally {
    sending.value = false
    await scrollToBottom()
  }
}

onMounted(async () => {
  await store.fetchChatHistory()
  await scrollToBottom()
  await scrollToFocus()
})

onUnmounted(() => { if (bubbleTimer) clearInterval(bubbleTimer) })

// 一键导入到 Pinia Store 并跳转回仪盘表
const handleImport = (msg) => {
  if (msg.imported) return
  msg.imported = true
  store.importAiTasks(msg.recommendedTasks)
}
</script>