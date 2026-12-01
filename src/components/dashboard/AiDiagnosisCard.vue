<template>
  <div class="ai-border p-6 shadow-sm flex flex-col justify-between">
    <div>
      <div class="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
        <div class="flex items-center space-x-2">
          <span class="w-8 h-8 rounded-lg ai-gradient flex items-center justify-center text-white text-sm">
            <i class="fa-solid fa-robot"></i>
          </span>
          <div>
            <h2 class="font-bold text-slate-800">AI 学习习惯深度诊断与建议</h2>
            <p class="text-xs text-slate-400">由 Doubao-Seed-2.1-lite 基于您的真实打卡时间戳生成</p>
          </div>
        </div>
        <button @click="store.triggerAiAnalysis"
                :disabled="store.isAnalyzing"
                class="text-xs ai-gradient text-white px-3 py-1.5 rounded-lg shadow-sm hover:opacity-90 transition disabled:opacity-50">
          <i :class="store.isAnalyzing ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-arrows-rotate'" class="mr-1"></i>
          {{ store.isAnalyzing ? 'Doubao AI 深度分析中...' : '重新生成 AI 诊断' }}
        </button>
      </div>

      <div class="space-y-3 text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100 min-h-[260px]">
        <!-- 分析中：清空旧内容，显示占位反馈，避免转圈时误以为卡死 -->
        <div v-if="store.isAnalyzing" class="flex flex-col items-center justify-center py-12 text-center">
          <i class="fa-solid fa-robot text-3xl text-indigo-400 animate-bounce mb-3"></i>
          <p class="text-slate-700 font-medium animate-pulse">Doubao AI 正在深度分析您近 7 日的学习数据…</p>
          <p class="text-xs text-slate-400 mt-1">分析完成后将逐字呈现结果，请稍候</p>
          <p v-if="dispTime" class="text-xs text-slate-400 mt-6 flex items-center">
            <i class="fa-regular fa-clock mr-1"></i>上次更新于 {{ dispTime }}
          </p>
        </div>
        <template v-else>
          <p class="font-medium text-slate-800">
            👋 嗨，{{ store.currentUser?.nickname }}！近7日你累计学习了
            <span class="text-indigo-600 font-bold">{{ (store.currentWeekTotalMinutes / 60).toFixed(1) }} 小时</span>
            （占全周 168 小时总时长的 <span class="text-purple-600 font-bold">{{ ((store.currentWeekTotalMinutes / 10080) * 100).toFixed(1) }}%</span>），AI 专注度评分 <b class="text-pink-600">{{ store.aiReport.score }} 分</b>：
          </p>
          <div class="grid grid-cols-2 gap-4 my-2">
            <div class="bg-emerald-50/70 border border-emerald-100 p-3 rounded-lg">
              <p class="font-bold text-emerald-700 mb-1"><i class="fa-solid fa-thumbs-up mr-1"></i> 习惯亮点（继续保持）</p>
              <ul class="list-disc list-inside text-xs text-emerald-600 space-y-1">
                <li v-for="(item, i) in dispHighlights" :key="i">{{ item }}</li>
              </ul>
            </div>
            <div class="bg-amber-50/70 border border-amber-100 p-3 rounded-lg">
              <p class="font-bold text-amber-700 mb-1"><i class="fa-solid fa-triangle-exclamation mr-1"></i> 潜在问题（需要注意）</p>
              <ul class="list-disc list-inside text-xs text-amber-600 space-y-1">
                <li v-for="(item, i) in dispIssues" :key="i">{{ item }}</li>
              </ul>
            </div>
          </div>
          <p class="font-bold text-indigo-700"><i class="fa-regular fa-lightbulb mr-1"></i> Doubao AI 调整建议：</p>
          <p class="text-xs text-slate-600">
            {{ dispSuggestion }}<span v-if="typing" class="inline-block w-1.5 h-3.5 bg-indigo-500 ml-0.5 align-middle animate-pulse"></span>
            <a @click="store.currentTab = 'aicoach'" class="text-indigo-600 underline cursor-pointer ml-1">去让AI生成新计划 ></a>
          </p>
          <p v-if="dispTime" class="text-xs text-slate-400 flex items-center pt-2 mt-2 border-t border-slate-200">
            <i class="fa-regular fa-clock mr-1"></i>本次 AI 建议更新于 {{ dispTime }}
          </p>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, onUnmounted } from 'vue'
import { useStudyStore } from '@/stores/studyStore'
const store = useStudyStore()

// 打字机显示的本地副本（避免直接改 store，且支持渐进呈现）
const dispHighlights = ref([])
const dispIssues = ref([])
const dispSuggestion = ref('')
const dispTime = ref('')
const typing = ref(false)
let typeTimer = null
let seq = 0            // 播放序号：新播放开始时旧 interval 自动终止，避免竞态
let lastTick = store.aiRegenTick  // 记录上一次的重生成计数，用于区分来源

const clearTimer = () => { if (typeTimer) { clearInterval(typeTimer); typeTimer = null } }
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

// 判断是否为“加载中”占位数据（基于内容特征，不依赖 createTime，避免后端字段缺失导致误判）
const isPlaceholder = (r) => !r || r.suggestion === '正在加载数据...'

// 整份报告直接完整显示（刷新页面 / 打卡 / 初始化 时使用，不播放打字机）
const showFull = (r) => {
  seq++
  clearTimer()
  typing.value = false
  dispHighlights.value = [...(r.highlights || [])]
  dispIssues.value = [...(r.issues || [])]
  dispSuggestion.value = r.suggestion || ''
  dispTime.value = r.createTime || ''
}

// 逐字写入单个字符串 ref；mySeq 用于在新播放开始时终止旧 interval
const typeText = (text, targetRef, mySeq, speed = 30) => new Promise((resolve) => {
  let i = 0
  targetRef.value = ''
  clearTimer()
  typeTimer = setInterval(() => {
    if (mySeq !== seq) { clearTimer(); resolve(); return }
    if (i >= text.length) { clearTimer(); resolve(); return }
    targetRef.value += text[i++]
  }, speed)
})

// 逐字写入数组的指定索引位置（用于亮点 / 问题列表：每个列表项内部逐字，而非整句一次出现）
const typeIntoArray = (arrRef, idx, text, mySeq, speed = 35) => new Promise((resolve) => {
  let i = 0
  clearTimer()
  typeTimer = setInterval(() => {
    if (mySeq !== seq) { clearTimer(); resolve(); return }
    if (i >= text.length) { clearTimer(); resolve(); return }
    arrRef.value[idx] = (arrRef.value[idx] || '') + text[i++]
  }, speed)
})

// 仅手动重新生成时播放：立即显示时间 → 亮点逐字 → 问题逐字 → 建议逐字
const runTypewriter = async (report, mySeq) => {
  typing.value = true
  dispHighlights.value = []
  dispIssues.value = []
  dispSuggestion.value = ''
  dispTime.value = report.createTime || ''  // 更新时间一返回就立即显示
  await nextTick()
  const highs = report.highlights || []
  dispHighlights.value = highs.map(() => '')
  for (let idx = 0; idx < highs.length; idx++) {
    if (mySeq !== seq) return
    await typeIntoArray(dispHighlights, idx, highs[idx], mySeq, 35)
    if (mySeq !== seq) return
    await sleep(100)
  }
  const issues = report.issues || []
  dispIssues.value = issues.map(() => '')
  for (let idx = 0; idx < issues.length; idx++) {
    if (mySeq !== seq) return
    await typeIntoArray(dispIssues, idx, issues[idx], mySeq, 35)
    if (mySeq !== seq) return
    await sleep(100)
  }
  await typeText(report.suggestion || '', dispSuggestion, mySeq, 30)
  if (mySeq === seq) typing.value = false
}

// aiReport 变化（刷新 / 打卡 / 初始化 拉取）：若不是手动重新生成引起，则直接完整显示，不重播打字机
watch(() => store.aiReport, (r) => {
  if (!r) return
  if (isPlaceholder(r)) {
    dispHighlights.value = r.highlights || []
    dispIssues.value = r.issues || []
    dispSuggestion.value = r.suggestion || ''
    return
  }
  const curTick = store.aiRegenTick
  if (curTick !== lastTick) {
    // 本次变化伴随 aiRegenTick 自增 → 是手动重新生成，交给下方 watch 播放打字机
    lastTick = curTick
    return
  }
  showFull(r)
}, { deep: true, immediate: true })

// 仅当 aiRegenTick 变化（即手动点了“重新生成 AI 诊断”且成功返回）时，才播放逐字效果
watch(() => store.aiRegenTick, () => {
  lastTick = store.aiRegenTick
  const r = store.aiReport
  if (!r || isPlaceholder(r)) return
  seq++
  runTypewriter(r, seq)
})

onUnmounted(() => { seq++; clearTimer() })
</script>