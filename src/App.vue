<template>
  <!-- 未登录时展示登录注册页 -->
  <LoginView v-if="!store.currentUser" />

  <!-- 已登录展示主系统 -->
  <div v-else class="flex h-screen overflow-hidden text-slate-800">
    <SidebarNav />
    <main class="flex-1 flex flex-col overflow-y-auto">
      <HeaderBar />
      <DashboardView v-if="store.currentTab === 'dashboard'" />
      <TaskManagerView v-else-if="store.currentTab === 'tasks'" />
      <AiCoachView v-else-if="store.currentTab === 'aicoach'" />
    </main>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useStudyStore } from '@/stores/studyStore'
import LoginView from '@/views/LoginView.vue'
import SidebarNav from '@/components/layout/SidebarNav.vue'
import HeaderBar from '@/components/layout/HeaderBar.vue'
import DashboardView from '@/views/DashboardView.vue'
import TaskManagerView from '@/views/TaskManagerView.vue'
import AiCoachView from '@/views/AiCoachView.vue'

const store = useStudyStore()

onMounted(async () => {
  if (store.currentUser) {
    await store.fetchDashboardData()
    store.restoreTimer()
  }
})
</script>