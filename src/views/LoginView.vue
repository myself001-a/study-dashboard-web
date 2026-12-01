<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-50 p-4">
    <div class="bg-white rounded-3xl shadow-xl border border-slate-100 w-full max-w-md p-8 space-y-6">
      <div class="text-center space-y-2">
        <div class="w-12 h-12 rounded-2xl ai-gradient flex items-center justify-center text-white text-xl font-bold mx-auto shadow-md shadow-purple-200">
          <i class="fa-solid fa-brain"></i>
        </div>
        <h1 class="text-2xl font-bold text-slate-800">智学迹 AI</h1>
        <p class="text-xs text-slate-400">AI 辅助的个人学习习惯分析仪盘表</p>
      </div>

      <!-- 登录/注册切换 -->
      <div class="bg-slate-100 p-1 rounded-xl grid grid-cols-2 text-sm">
        <button @click="isLogin = true" :class="isLogin ? 'bg-white text-indigo-600 font-medium shadow-sm' : 'text-slate-500'" class="py-2 rounded-lg transition">账号登录</button>
        <button @click="isLogin = false" :class="!isLogin ? 'bg-white text-indigo-600 font-medium shadow-sm' : 'text-slate-500'" class="py-2 rounded-lg transition">注册新账号</button>
      </div>

      <div class="space-y-4 text-sm">
        <div>
          <label class="block text-slate-600 mb-1 font-medium">登录账号</label>
          <input v-model="form.username" type="text" placeholder="请输入用户名"
                 class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500" />
        </div>
        <div>
          <label class="block text-slate-600 mb-1 font-medium">密码</label>
          <div class="relative">
            <input v-model="form.password" :type="showPwd ? 'text' : 'password'" placeholder="请输入密码"
                   class="w-full px-4 py-2.5 pr-11 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500" />
            <button type="button" @click="showPwd = !showPwd"
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600">
              <i :class="showPwd ? 'fa-eye-slash' : 'fa-eye'" class="fa-solid text-sm"></i>
            </button>
          </div>
        </div>
        <div v-if="!isLogin">
          <label class="block text-slate-600 mb-1 font-medium">手机号 <span class="text-rose-500">*</span></label>
          <input v-model="form.phone" type="tel" maxlength="11" placeholder="请输入 11 位手机号"
                 class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500" />
        </div>
        <div v-if="!isLogin">
          <label class="block text-slate-600 mb-1 font-medium">昵称 <span class="text-xs text-slate-400 font-normal">(选填)</span></label>
          <input v-model="form.nickname" type="text" placeholder="例如：Alex 同学"
                 class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500" />
        </div>
        <div v-if="!isLogin">
          <label class="block text-slate-600 mb-1 font-medium">近期学习目标 <span class="text-xs text-slate-400 font-normal">(选填)</span></label>
          <input v-model="form.studyGoal" type="text" placeholder="例如：考研上岸 / 通过六级"
                 class="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500" />
        </div>
      </div>

      <button @click="handleSubmit" class="w-full ai-gradient text-white py-3 rounded-xl font-medium text-sm shadow-md shadow-purple-200 hover:opacity-95 transition">
        {{ isLogin ? '立即进入仪盘表' : '注册并登录' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useStudyStore } from '@/stores/studyStore'

const store = useStudyStore()
const isLogin = ref(true)
const showPwd = ref(false)
const form = ref({ username: '', password: '', phone: '', nickname: '', studyGoal: '' })
const PHONE_RE = /^1[3-9]\d{9}$/

const handleSubmit = async () => {
  if (!form.value.username.trim()) return alert('请输入登录账号')
  if (!form.value.password) return alert('请输入密码')
  if (!isLogin.value && !PHONE_RE.test(form.value.phone)) return alert('请输入正确的 11 位手机号')
  try {
    const url = isLogin.value ? `${store.API_BASE}/auth/login` : `${store.API_BASE}/auth/register`
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form.value)
    })

    // 先拿到原始文本，防止空JSON报错
    const rawText = await res.text()
    console.log('后端返回原文：', rawText)

    if (!rawText) {
      alert('服务返回为空，请检查后端接口')
      return
    }

    const json = JSON.parse(rawText)

    if (json.code === 200) {
      store.setUser(json.data)
    } else {
      alert(json.msg || '操作失败')
    }
  } catch (err) {
    console.error('请求出错：', err)
    alert('网络或接口异常')
  }
}

</script>