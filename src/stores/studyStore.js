import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 前端 API 地址：优先读环境变量 VUE_APP_API_BASE，未配置时回退到本地 8080
// 本地开发时，根目录建 .env.local 写一行：VUE_APP_API_BASE=http://localhost:8080/api
// 线上在 Vercel/Railway/HF 的 Dashboard 里配置 VUE_APP_API_BASE=https://你的后端域名/api
const API_BASE = (process.env.VUE_APP_API_BASE || 'http://localhost:8080/api').replace(/\/$/, '')

export const useStudyStore = defineStore('study', () => {
  // 当前登录用户（持久化在 localStorage）
  const currentUser = ref(JSON.parse(localStorage.getItem('study_user') || 'null'))
  const currentTab = ref('dashboard')

  // 后端真实业务数据
  const tasks = ref([])
  const weeksData = ref([
    { label: '上一周期', dateRange: '', data: [0,0,0,0,0,0,0], xAxis: ['周一','周二','周三','周四','周五','周六','周日'], prevWeekTotal: 1 },
    { label: '近7日', dateRange: '', data: [0,0,0,0,0,0,0], xAxis: ['周一','周二','周三','周四','周五','周六','周日(今日)'], prevWeekTotal: 1 }
  ])
  const subjectMinutes = ref([])
  const streak = ref(1)
  const aiReport = ref({
    score: 88,
    highlights: ['正在加载数据...'],
    issues: ['正在加载数据...'],
    suggestion: '正在加载数据...'
  })
  const isAnalyzing = ref(false)
  // 仅在手动点“重新生成 AI 诊断”成功后自增；前端据此决定是否播放逐字效果
  const aiRegenTick = ref(0)

  // AI 规划对话记录（由后端数据库持久化，切换页面不丢失）
  const chatMessages = ref([])
  // 侧栏点击历史记录后需要定位的消息 id（AI 规划页监听后滚动到该消息）
  const chatFocusId = ref(null)
  const focusChatMessage = (id) => {
    chatFocusId.value = id
    currentTab.value = 'aicoach'
  }

  // 用户自定义打卡分类（来自 study_category 表）
  const categories = ref([])

  // 计时器状态
  const activeTaskId = ref(null)
  const activeStartTime = ref(null)
  const elapsedSeconds = ref(0)
  const fastForwardMode = ref(false)
  let timerInterval = null

  // 历史最高连续打卡天数（由后端返回）
  const bestStreak = ref(0)

  // ===== 计时本地持久化（刷新不中断；跨 0 点自动结算保存） =====
  const TIMER_KEY = 'study_active_timer'
  const sessionDayKey = ref('')
  const todayKey = () => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }
  const persistTimer = () => {
    if (activeTaskId.value === null) {
      localStorage.removeItem(TIMER_KEY)
      return
    }
    localStorage.setItem(TIMER_KEY, JSON.stringify({
      taskId: activeTaskId.value,
      startTime: activeStartTime.value,
      elapsed: elapsedSeconds.value,
      dayKey: sessionDayKey.value || todayKey()
    }))
  }
  const autoSettleAtMidnight = async () => {
    clearInterval(timerInterval)
    timerInterval = null
    const taskId = activeTaskId.value
    const addedMinutes = Math.max(1, Math.round(elapsedSeconds.value / 60))
    const startTimeStr = activeStartTime.value
    activeTaskId.value = null
    elapsedSeconds.value = 0
    localStorage.removeItem(TIMER_KEY)
    if (!currentUser.value || taskId === null) return
    try {
      await fetch(`${API_BASE}/checkin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.value.id, taskId, duration: addedMinutes, startTime: startTimeStr })
      })
      await fetchDashboardData()
    } catch (e) {
      console.error('跨天自动结算失败', e)
    }
  }
  const startTimerInterval = () => {
    clearInterval(timerInterval)
    timerInterval = setInterval(() => {
      if (todayKey() !== (sessionDayKey.value || todayKey())) {
        autoSettleAtMidnight()
        return
      }
      elapsedSeconds.value += fastForwardMode.value ? 60 : 1
      if (elapsedSeconds.value % 5 === 0) persistTimer()
    }, 1000)
  }
  const restoreTimer = () => {
    const raw = localStorage.getItem(TIMER_KEY)
    if (!raw) return
    try {
      const s = JSON.parse(raw)
      if (!s || s.taskId == null) { localStorage.removeItem(TIMER_KEY); return }
      activeTaskId.value = s.taskId
      activeStartTime.value = s.startTime
      elapsedSeconds.value = Number(s.elapsed) || 0
      sessionDayKey.value = s.dayKey || todayKey()
      if (sessionDayKey.value !== todayKey()) {
        autoSettleAtMidnight()
        return
      }
      startTimerInterval()
    } catch (e) {
      localStorage.removeItem(TIMER_KEY)
    }
  }

  // 计算属性
  const activeTask = computed(() => tasks.value.find(t => t.id === activeTaskId.value) || null)
  const todayTotalMinutes = computed(() => tasks.value.reduce((sum, t) => sum + t.current, 0))
  const completedTasksCount = computed(() => tasks.value.filter(t => t.current >= t.target).length)
  const currentWeekTotalMinutes = computed(() => weeksData.value[1]?.data?.reduce((a, b) => a + b, 0) || 0)

  // ================= 1. 从后端拉取全量仪盘表真实数据 =================
  const fetchDashboardData = async () => {
    if (!currentUser.value) return
    const res = await fetch(`${API_BASE}/dashboard/overview?userId=${currentUser.value.id}`)
    const json = await res.json()
    if (json.code === 200) {
      tasks.value = json.tasks
      weeksData.value = json.weeksData
      subjectMinutes.value = json.subjectMinutes
      streak.value = json.streak
      bestStreak.value = json.bestStreak || json.streak || 0
      aiReport.value = json.aiReport
    }
  }

  // ================= 2. 登录 / 注册 / 退出 =================
  const setUser = (user) => {
    currentUser.value = user
    localStorage.setItem('study_user', JSON.stringify(user))
    fetchDashboardData()
  }

  const logout = () => {
    currentUser.value = null
    chatMessages.value = []
    localStorage.removeItem('study_user')
  }

  // ================= 3. 计时打卡并落库 =================
  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0')
    const s = String(sec % 60).padStart(2, '0')
    return `${m}:${s}`
  }

  const startCheckin = (task) => {
    if (activeTaskId.value !== null) return
    activeTaskId.value = task.id
    // 记录本地 ISO 时间戳传给后端
    const now = new Date()
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
    activeStartTime.value = now.toISOString().slice(0, 19)
    elapsedSeconds.value = 0
    sessionDayKey.value = todayKey()
    persistTimer()
    startTimerInterval()
  }

  const stopCheckin = async (task) => {
    clearInterval(timerInterval)
    timerInterval = null
    const addedMinutes = Math.max(1, Math.round(elapsedSeconds.value / 60))
    const startTimeStr = activeStartTime.value
    activeTaskId.value = null
    elapsedSeconds.value = 0
    localStorage.removeItem(TIMER_KEY)

    await fetch(`${API_BASE}/checkin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: currentUser.value.id,
        taskId: task.id,
        duration: addedMinutes,
        startTime: startTimeStr
      })
    })
    await fetchDashboardData()
  }

  // ================= 4. 打卡项目 CRUD 与 AI 批量导入 =================
  const addTask = async (form) => {
    await fetch(`${API_BASE}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: currentUser.value.id,
        title: form.title,
        category: form.category,
        targetDuration: form.target,
        isAiGenerated: false
      })
    })
    await fetchDashboardData()
  }

  const updateTask = async (id, form) => {
    await fetch(`${API_BASE}/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: currentUser.value.id,
        title: form.title,
        category: form.category,
        targetDuration: form.target
      })
    })
    await fetchDashboardData()
  }

  const removeTask = async (id) => {
    await fetch(`${API_BASE}/tasks/${id}`, { method: 'DELETE' })
    await fetchDashboardData()
  }

  const importAiTasks = async (recommendedList) => {
    const payload = recommendedList.map(item => ({
      userId: currentUser.value.id,
      title: item.title,
      category: item.category,
      targetDuration: item.target,
      isAiGenerated: true
    }))
    await fetch(`${API_BASE}/tasks/batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    await fetchDashboardData()
    currentTab.value = 'dashboard'
  }

  // ================= 4.1 自定义分类 =================
  const fetchCategories = async () => {
    if (!currentUser.value) return
    try {
      const res = await fetch(`${API_BASE}/categories?userId=${currentUser.value.id}`)
      const json = await res.json()
      if (json.code === 200) categories.value = json.data || []
    } catch (e) {
      console.error('加载分类失败', e)
    }
  }

  const addCategory = async (name) => {
    if (!currentUser.value) return { ok: false, msg: '请先登录' }
    try {
      const res = await fetch(`${API_BASE}/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.value.id, name })
      })
      const json = await res.json()
      if (json.code === 200) {
        await fetchCategories()
        return { ok: true, data: json.data }
      }
      return { ok: false, msg: json.msg || '创建分类失败' }
    } catch (e) {
      return { ok: false, msg: e.message }
    }
  }

  // ================= 5. AI 规划对话（后端落库） =================
  const fetchChatHistory = async () => {
    if (!currentUser.value) return
    try {
      const res = await fetch(`${API_BASE}/ai/chat/history?userId=${currentUser.value.id}`)
      const json = await res.json()
      if (json.code === 200) chatMessages.value = json.data || []
    } catch (e) {
      console.error('加载 AI 对话历史失败', e)
    }
  }

  const sendChatMessage = async (text) => {
    if (!currentUser.value) return { ok: false, msg: '请先登录' }
    chatMessages.value.push({ role: 'user', content: text, recommendedTasks: [] })
    try {
      const res = await fetch(`${API_BASE}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.value.id, message: text })
      })
      const json = await res.json()
      if (json.code === 200) {
        chatMessages.value.push({ role: 'assistant', content: json.reply, recommendedTasks: json.recommendedTasks || [] })
        return { ok: true }
      }
      const msg = json.msg || 'AI 规划生成失败'
      chatMessages.value.push({ role: 'assistant', content: '⚠️ ' + msg, recommendedTasks: [] })
      return { ok: false, msg }
    } catch (e) {
      chatMessages.value.push({ role: 'assistant', content: '⚠️ 网络异常：' + e.message, recommendedTasks: [] })
      return { ok: false, msg: e.message }
    }
  }

  // ================= 6. 触发 Doubao AI 真实学习诊断 =================
  const triggerAiAnalysis = async () => {
    if (isAnalyzing.value) return
    isAnalyzing.value = true
    try {
      const res = await fetch(`${API_BASE}/ai/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.value.id })
      })
      const json = await res.json()
      if (json.code === 200) {
        aiReport.value = json.data
        aiRegenTick.value++
      }
    } finally {
      isAnalyzing.value = false
    }
  }

  // ================= 6.1 个人资料 / 密码 / 手机号 =================
  const syncUser = (u) => {
    if (!u) return
    currentUser.value = { ...currentUser.value, ...u }
    localStorage.setItem('study_user', JSON.stringify(currentUser.value))
  }

  const updateProfile = async ({ nickname, studyGoal, avatar }) => {
    try {
      const res = await fetch(`${API_BASE}/user/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.value.id, nickname, studyGoal, avatar })
      })
      const json = await res.json()
      if (json.code === 200) { syncUser(json.data); return { ok: true } }
      return { ok: false, msg: json.msg || '保存失败' }
    } catch (e) {
      return { ok: false, msg: e.message }
    }
  }

  const updatePassword = async (oldPassword, newPassword) => {
    try {
      const res = await fetch(`${API_BASE}/user/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: String(currentUser.value.id), oldPassword, newPassword })
      })
      const json = await res.json()
      if (json.code === 200) { syncUser(json.data); return { ok: true } }
      return { ok: false, msg: json.msg || '修改失败' }
    } catch (e) {
      return { ok: false, msg: e.message }
    }
  }

  const updatePhone = async (oldPhone, newPhone) => {
    try {
      const res = await fetch(`${API_BASE}/user/phone`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: String(currentUser.value.id), oldPhone, newPhone })
      })
      const json = await res.json()
      if (json.code === 200) { syncUser(json.data); return { ok: true } }
      return { ok: false, msg: json.msg || '修改失败' }
    } catch (e) {
      return { ok: false, msg: e.message }
    }
  }

  return {
    API_BASE, currentUser, currentTab, tasks, categories, weeksData, subjectMinutes, streak, aiReport, isAnalyzing, aiRegenTick, chatMessages, chatFocusId,
    activeTaskId, elapsedSeconds, fastForwardMode,
    activeTask, todayTotalMinutes, completedTasksCount, currentWeekTotalMinutes,
    fetchDashboardData, setUser, logout, formatTimer, startCheckin, stopCheckin,
    addTask, updateTask, removeTask, importAiTasks, triggerAiAnalysis,
    fetchCategories, addCategory,
    restoreTimer, updateProfile, updatePassword, updatePhone,
    bestStreak,
    fetchChatHistory, sendChatMessage, focusChatMessage
  }
})