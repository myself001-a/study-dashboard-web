<template>
  <div class="p-8 space-y-6">
    <!-- 顶部操作栏：搜索 + 分类筛选 + 新增按钮 -->
    <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-wrap justify-between items-center gap-4">
      <div class="flex items-center space-x-3">
        <!-- 搜索框 -->
        <div class="relative">
          <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-3 text-slate-400 text-xs"></i>
          <input v-model="searchQuery" type="text" placeholder="搜索打卡项目名称..."
                 class="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 w-64" />
        </div>

        <!-- 分类过滤（自定义下拉：固定高度 + 内部滚动） -->
        <div class="relative" @click.stop>
          <button type="button" @click="filterCatOpen = !filterCatOpen"
                  class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600 focus:outline-none flex items-center justify-between w-36">
            <span class="truncate">{{ filterCategory || '全部分类' }}</span>
            <i :class="filterCatOpen ? 'fa-chevron-up' : 'fa-chevron-down'" class="fa-solid text-[10px] ml-2 text-slate-400"></i>
          </button>
          <div v-if="filterCatOpen"
               class="absolute z-30 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg max-h-48 overflow-y-auto py-1">
            <button type="button" @click="pickFilterCategory('')"
                    :class="!filterCategory ? 'text-indigo-600 font-medium' : 'text-slate-600'"
                    class="w-full text-left px-3 py-2 text-sm hover:bg-indigo-50 truncate">全部分类</button>
            <button v-for="c in categoryOptions" :key="c" type="button" @click="pickFilterCategory(c)"
                    :class="filterCategory === c ? 'text-indigo-600 font-medium' : 'text-slate-600'"
                    class="w-full text-left px-3 py-2 text-sm hover:bg-indigo-50 truncate">{{ c }}</button>
          </div>
        </div>
      </div>

      <button @click="openModal()" class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition shadow-sm flex items-center">
        <i class="fa-solid fa-plus mr-2"></i> 新增打卡项目
      </button>
    </div>

    <!-- 打卡项目数据表格 -->
    <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-slate-50 border-b border-slate-100 text-xs text-slate-400 uppercase">
            <th class="py-3.5 px-6">项目名称</th>
            <th class="py-3.5 px-6">所属科目</th>
            <th class="py-3.5 px-6">每日目标时长</th>
            <th class="py-3.5 px-6">今日已学进度</th>
            <th class="py-3.5 px-6">创建来源</th>
            <th class="py-3.5 px-6 text-right">操作</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 text-sm">
          <tr v-for="task in filteredTasks" :key="task.id" class="hover:bg-slate-50/60 transition">
            <td class="py-4 px-6 font-medium text-slate-800">{{ task.title }}</td>
            <td class="py-4 px-6">
              <span class="text-xs px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-600 font-medium">{{ task.category }}</span>
            </td>
            <td class="py-4 px-6 text-slate-600">{{ task.target }} 分钟/天</td>
            <td class="py-4 px-6">
              <div class="flex items-center space-x-2">
                <div class="w-28 bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div :class="task.current >= task.target ? 'bg-emerald-500' : 'bg-indigo-600'"
                       class="h-full rounded-full"
                       :style="{ width: Math.min(100, (task.current / task.target) * 100) + '%' }"></div>
                </div>
                <span class="text-xs text-slate-500">{{ task.current }}/{{ task.target }}分</span>
              </div>
            </td>
            <td class="py-4 px-6">
              <span v-if="task.ai" class="inline-flex items-center text-xs text-purple-600 bg-purple-50 px-2.5 py-1 rounded-full">
                <i class="fa-solid fa-wand-magic-sparkles mr-1"></i> AI 推荐
              </span>
              <span v-else class="inline-flex items-center text-xs text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                手动创建
              </span>
            </td>
            <td class="py-4 px-6 text-right space-x-3">
              <button @click="openModal(task)" class="text-indigo-600 hover:text-indigo-800 text-xs font-medium">
                <i class="fa-regular fa-pen-to-square mr-1"></i>编辑
              </button>
              <button @click="deleteTask(task.id)" class="text-rose-500 hover:text-rose-700 text-xs font-medium">
                <i class="fa-regular fa-trash-can mr-1"></i>删除
              </button>
            </td>
          </tr>
          <tr v-if="filteredTasks.length === 0">
            <td colspan="6" class="py-12 text-center text-slate-400">暂无匹配的打卡项目</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 新增/编辑弹窗 (Modal) -->
    <div v-if="showModal" class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-5">
        <div class="flex justify-between items-center border-b border-slate-100 pb-3">
          <h3 class="font-bold text-slate-800">{{ editingTask ? '编辑打卡项目' : '新增打卡项目' }}</h3>
          <button @click="showModal = false" class="text-slate-400 hover:text-slate-600">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div class="space-y-4 text-sm">
          <div>
            <label class="block text-slate-600 mb-1 font-medium">项目名称</label>
            <input v-model="form.title" type="text" maxlength="50" placeholder="例如：背诵考研高频词"
                   @input="titleError = false"
                   :class="titleError ? 'border-rose-500 ring-2 ring-rose-100' : 'border-slate-200 focus:border-indigo-500'"
                   class="w-full px-3.5 py-2 border rounded-xl focus:outline-none" />
            <div class="flex items-center justify-between mt-1">
              <p v-if="titleError" class="text-xs text-rose-500">
                <i class="fa-solid fa-circle-exclamation mr-1"></i>项目名称不能为空且不超过 50 字
              </p>
              <span v-else></span>
              <p class="text-[11px] text-slate-400">{{ form.title.length }}/50</p>
            </div>
          </div>
          <div>
            <label class="block text-slate-600 mb-1 font-medium">所属科目分类</label>
            <div class="flex items-center space-x-2">
              <div class="relative flex-1" @click.stop>
                <button type="button" @click="formCatOpen = !formCatOpen"
                        class="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none flex items-center justify-between text-left">
                  <span class="truncate">{{ form.category || '请选择分类' }}</span>
                  <i :class="formCatOpen ? 'fa-chevron-up' : 'fa-chevron-down'" class="fa-solid text-[10px] ml-2 text-slate-400"></i>
                </button>
                <div v-if="formCatOpen"
                     class="absolute z-30 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg max-h-48 overflow-y-auto py-1">
                  <button v-for="c in categoryOptions" :key="c" type="button" @click="pickFormCategory(c)"
                          :class="form.category === c ? 'text-indigo-600 font-medium' : 'text-slate-600'"
                          class="w-full text-left px-3.5 py-2 text-sm hover:bg-indigo-50 truncate">{{ c }}</button>
                </div>
              </div>
              <button type="button" @click="showCatInput = !showCatInput"
                      class="shrink-0 px-3 py-2 rounded-xl border border-dashed border-indigo-300 text-indigo-600 text-xs font-medium hover:bg-indigo-50 transition">
                <i class="fa-solid fa-plus mr-1"></i>新建
              </button>
            </div>
            <div v-if="showCatInput" class="mt-2">
              <div class="flex items-center space-x-2">
                <input v-model="newCategory" type="text" maxlength="50" placeholder="输入新分类名称"
                       class="flex-1 px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500" />
                <button type="button" @click="createCategory"
                        class="shrink-0 px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700">添加</button>
              </div>
              <p class="text-[11px] text-slate-400 mt-1 text-right">{{ newCategory.length }}/50</p>
            </div>
          </div>
          <div>
            <label class="block text-slate-600 mb-1 font-medium">每日目标时长 (分钟)</label>
            <input v-model.number="form.target" type="number" min="5" max="360" step="5"
                   @input="targetError = false"
                   :class="[targetError ? 'border-rose-500 ring-2 ring-rose-100' : 'border-slate-200 focus:border-indigo-500', shake && 'animate-shake']"
                   class="w-full px-3.5 py-2 border rounded-xl focus:outline-none" />
            <p v-if="targetError" class="text-xs text-rose-500 mt-1.5">
              <i class="fa-solid fa-circle-exclamation mr-1"></i>请输入 5 ~ 480 之间的整数分钟数
            </p>
          </div>
        </div>

        <div class="flex justify-end space-x-3 pt-2">
          <button @click="showModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm hover:bg-slate-50">取消</button>
          <button @click="saveTask" class="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { useStudyStore } from '@/stores/studyStore'

const store = useStudyStore()
const searchQuery = ref('')
const filterCategory = ref('')
const targetError = ref(false)
const titleError = ref(false)
const shake = ref(false)
const filterCatOpen = ref(false)
const formCatOpen = ref(false)
const pickFilterCategory = (c) => { filterCategory.value = c; filterCatOpen.value = false }
const pickFormCategory = (c) => { form.value.category = c; formCatOpen.value = false }
const closeDropdowns = () => { filterCatOpen.value = false; formCatOpen.value = false }
const showCatInput = ref(false)
const newCategory = ref('')
const DEFAULT_CATEGORIES = ['编程', '外语', '算法', '阅读']
const categoryOptions = computed(() =>
  store.categories && store.categories.length ? store.categories.map(c => c.name) : DEFAULT_CATEGORIES
)

// 弹窗表单状态
const showModal = ref(false)
const editingTask = ref(null)
const form = ref({ title: '', category: '编程', target: 60 })

// 过滤后的项目列表
const filteredTasks = computed(() => {
  return store.tasks.filter(t => {
    const matchTitle = t.title.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchCat = !filterCategory.value || t.category === filterCategory.value
    return matchTitle && matchCat
  })
})

const openModal = (task = null) => {
  if (!store.categories.length) store.fetchCategories()
  targetError.value = false
  titleError.value = false
  shake.value = false
  formCatOpen.value = false
  showCatInput.value = false
  newCategory.value = ''
  editingTask.value = task
  if (task) {
    form.value = { title: task.title, category: task.category, target: task.target }
  } else {
    form.value = { title: '', category: '编程', target: 60 }
  }
  showModal.value = true
}

const isTargetValid = () => {
  const v = Number(form.value.target)
  return Number.isInteger(v) && v >= 5 && v <= 480
}

const triggerShake = async () => {
  targetError.value = true
  shake.value = false
  await nextTick()
  shake.value = true
  setTimeout(() => { shake.value = false }, 450)
}

const createCategory = async () => {
  const name = newCategory.value.trim()
  if (!name) return alert('请输入分类名称')
  if (name.length > 50) return alert('分类名称不能超过 50 字')
  const r = await store.addCategory(name)
  if (!r.ok) return alert(r.msg || '创建分类失败')
  form.value.category = name
  newCategory.value = ''
  showCatInput.value = false
}

onMounted(() => {
  store.fetchCategories()
  document.addEventListener('click', closeDropdowns)
})
onUnmounted(() => { document.removeEventListener('click', closeDropdowns) })

const saveTask = async () => {
  const title = form.value.title.trim()
  if (!title || title.length > 50) { titleError.value = true; return }
  if (!isTargetValid()) { triggerShake(); return }
  form.value.title = title
  if (editingTask.value) {
    await store.updateTask(editingTask.value.id, form.value)
  } else {
    await store.addTask(form.value)
  }
  showModal.value = false
}

const deleteTask = async (id) => {
  if (store.activeTaskId === id) return alert('该项目正在计时学习中，请先结束计时再删除！')
  if (confirm('确定要删除该打卡项目吗？')) {
    await store.removeTask(id)
  }
}
</script>

<style scoped>
@keyframes shake-x {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  40% { transform: translateX(6px); }
  60% { transform: translateX(-4px); }
  80% { transform: translateX(4px); }
}
.animate-shake {
  animation: shake-x 0.4s ease-in-out;
}
</style>