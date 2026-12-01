<template>
  <Teleport to="body">
    <div v-if="visible" class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" @click.self="close">
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center border-b border-slate-100 pb-3">
          <h3 class="font-bold text-slate-800">个人设置</h3>
          <button @click="close" class="text-slate-400 hover:text-slate-600">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <!-- 头像 + 昵称 -->
        <div class="space-y-3">
          <div class="flex items-center space-x-4">
            <img :src="avatarPreview" class="w-16 h-16 rounded-full bg-indigo-100 shrink-0" />
            <div class="flex-1 min-w-0 space-y-2">
              <input v-model="avatarSeed" type="text" maxlength="30" placeholder="头像种子，例如 Felix"
                     @input="onSeedInput"
                     class="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500" />
              <div class="flex flex-wrap gap-1.5">
                <button v-for="s in seedOptions" :key="s" type="button" @click="pickSeed(s)"
                        class="text-[11px] px-2 py-1 rounded-full bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition">
                  {{ s }}
                </button>
              </div>
            </div>
          </div>
          <div>
            <label class="block text-slate-600 mb-1 text-sm font-medium">昵称</label>
            <input v-model="nickname" type="text" maxlength="20" placeholder="请输入昵称"
                   class="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500" />
          </div>
          <div>
            <label class="block text-slate-600 mb-1 text-sm font-medium">近期学习目标</label>
            <input v-model="studyGoal" type="text" maxlength="50" placeholder="例如：考研上岸 / 通过六级"
                   class="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500" />
          </div>
          <button @click="saveProfile"
                  class="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-xl text-sm font-medium transition">
            保存头像与昵称
          </button>
        </div>

        <div class="border-t border-slate-100 pt-4 space-y-3">
          <p class="text-sm font-medium text-slate-700">修改密码</p>
          <input v-model="oldPwd" type="password" placeholder="请输入原密码"
                 class="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500" />
          <input v-model="newPwd" type="password" placeholder="请输入新密码（至少 6 位）"
                 class="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500" />
          <input v-model="confirmPwd" type="password" placeholder="请再次输入新密码"
                 class="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500" />
          <button @click="savePassword"
                  class="w-full bg-slate-800 hover:bg-slate-900 text-white py-2 rounded-xl text-sm font-medium transition">
            确认修改密码
          </button>
        </div>

        <div class="border-t border-slate-100 pt-4 space-y-3">
          <p class="text-sm font-medium text-slate-700">修改手机号</p>
          <p class="text-xs text-slate-400">当前绑定：<span class="text-slate-700 font-medium">{{ maskedPhone }}</span></p>
          <input v-model="oldPhone" type="tel" maxlength="11" placeholder="请输入原手机号"
                 class="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500" />
          <input v-model="newPhone" type="tel" maxlength="11" placeholder="请输入新手机号"
                 class="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500" />
          <button @click="savePhone"
                  class="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-xl text-sm font-medium transition">
            确认修改手机号
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useStudyStore } from '@/stores/studyStore'

const props = defineProps({ visible: Boolean })
const emit = defineEmits(['close'])
const store = useStudyStore()

const nickname = ref('')
const studyGoal = ref('')
const avatarSeed = ref('Felix')
const avatarPreview = ref('')
const seedOptions = ['Felix', 'Aneka', 'Milo', 'Zoe', 'Leo', 'Nora']
const oldPwd = ref('')
const newPwd = ref('')
const confirmPwd = ref('')
const oldPhone = ref('')
const newPhone = ref('')
const PHONE_RE = /^1[3-9]\d{9}$/
const buildAvatar = (seed) =>
  `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed || 'Felix')}`

const maskedPhone = computed(() => {
  const p = store.currentUser?.phone || ''
  return p.length === 11 ? `${p.slice(0, 3)}****${p.slice(7)}` : (p || '未绑定')
})

const syncFromStore = () => {
  nickname.value = store.currentUser?.nickname || ''
  studyGoal.value = store.currentUser?.studyGoal || ''
  const av = store.currentUser?.avatar || ''
  avatarSeed.value = av.includes('seed=') ? decodeURIComponent(av.split('seed=')[1]) : 'Felix'
  avatarPreview.value = av || buildAvatar(avatarSeed.value)
  oldPwd.value = ''
  newPwd.value = ''
  confirmPwd.value = ''
  oldPhone.value = ''
  newPhone.value = ''
}

watch(() => props.visible, (v) => { if (v) syncFromStore() }, { immediate: true })

const onSeedInput = () => { avatarPreview.value = buildAvatar(avatarSeed.value) }
const pickSeed = (s) => { avatarSeed.value = s; avatarPreview.value = buildAvatar(s) }
const close = () => emit('close')

const saveProfile = async () => {
  if (!nickname.value.trim()) return alert('昵称不能为空')
  const r = await store.updateProfile({
    nickname: nickname.value.trim(),
    studyGoal: studyGoal.value.trim(),
    avatar: avatarPreview.value
  })
  if (!r.ok) return alert(r.msg || '保存失败')
  alert('头像与昵称已更新')
}

const savePassword = async () => {
  if (!oldPwd.value) return alert('请输入原密码')
  if (!newPwd.value || newPwd.value.length < 6) return alert('新密码至少 6 位')
  if (newPwd.value !== confirmPwd.value) return alert('两次输入的新密码不一致')
  const r = await store.updatePassword(oldPwd.value, newPwd.value)
  if (!r.ok) return alert(r.msg || '修改失败')
  oldPwd.value = ''
  newPwd.value = ''
  confirmPwd.value = ''
  alert('密码修改成功')
}

const savePhone = async () => {
  if (!oldPhone.value) return alert('请输入原手机号')
  if (!PHONE_RE.test(newPhone.value)) return alert('请输入正确的 11 位新手机号')
  const r = await store.updatePhone(oldPhone.value, newPhone.value)
  if (!r.ok) return alert(r.msg || '修改失败')
  oldPhone.value = ''
  newPhone.value = ''
  alert('手机号修改成功')
}
</script>