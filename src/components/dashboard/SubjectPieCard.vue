<template>
  <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
    <div>
      <div class="flex flex-col space-y-2.5 mb-2">
        <div class="flex justify-between items-center">
          <h2 class="font-bold text-slate-800">各科目时间投入占比</h2>
          <span class="text-xs text-slate-400">本周累计</span>
        </div>
        <div class="bg-slate-100 p-1 rounded-xl grid grid-cols-2 gap-1 text-xs">
          <button @click="pieMode = 'study'"
                  :class="pieMode === 'study' ? 'bg-white text-indigo-600 shadow-sm font-medium' : 'text-slate-500 hover:text-slate-700'"
                  class="py-1.5 px-2 rounded-lg transition text-center">
            占学习总时长比例
          </button>
          <button @click="pieMode = 'week'"
                  :class="pieMode === 'week' ? 'bg-white text-purple-600 shadow-sm font-medium' : 'text-slate-500 hover:text-slate-700'"
                  class="py-1.5 px-2 rounded-lg transition text-center">
            占全周总时长比例
          </button>
        </div>
      </div>

      <div ref="pieRef" class="w-full h-60"></div>
    </div>

    <div class="mt-2 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 bg-slate-50/70 px-3 py-2 rounded-xl">
      <template v-if="pieMode === 'study'">
        <span>统计基准：本周学习总计</span>
        <b class="text-indigo-600">{{ store.currentWeekTotalMinutes }} 分钟 ({{ (store.currentWeekTotalMinutes / 60).toFixed(1) }}h) = 100%</b>
      </template>
      <template v-else>
        <span>统计基准：全周 7天×24h</span>
        <b class="text-purple-600">10080 分钟 (168h) = 100%</b>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { useStudyStore } from '@/stores/studyStore'

const store = useStudyStore()
const pieRef = ref(null)
let pieInstance = null

const pieMode = ref('study') // 'study' | 'week'
const TOTAL_WEEK_MINUTES = 7 * 24 * 60 // 10080 分钟

const renderPie = () => {
  if (!pieInstance) return
  const isStudyMode = pieMode.value === 'study'
  const totalStudyMin = store.subjectMinutes.reduce((sum, item) => sum + item.value, 0)

  let chartData = store.subjectMinutes.map(item => ({
    value: item.value,
    name: item.name,
    itemStyle: { color: item.color }
  }))

  if (!isStudyMode) {
    const otherMin = Math.max(0, TOTAL_WEEK_MINUTES - totalStudyMin)
    chartData.push({
      value: otherMin,
      name: '其他时间(生活/休息)',
      itemStyle: { color: '#E2E8F0' }
    })
  }

  const centerTitle = isStudyMode ? '学习总时长' : '占全周168h'
  const centerValue = isStudyMode
    ? `${(totalStudyMin / 60).toFixed(1)}h`
    : `${((totalStudyMin / TOTAL_WEEK_MINUTES) * 100).toFixed(1)}%`

  pieInstance.setOption({
    tooltip: { trigger: 'item' },
    animationType: 'scale',
    animationDuration: 1200,
    animationEasing: 'cubicOut',
    animationThreshold: 2000,
    title: {
      text: centerValue,
      subtext: centerTitle,
      left: 'center',
      top: '36%',
      textStyle: { fontSize: 20, fontWeight: 'bold', color: isStudyMode ? '#4f46e5' : '#9333ea' },
      subtextStyle: { fontSize: 11, color: '#94a3b8' }
    },
    legend: { bottom: '0%', icon: 'circle', itemWidth: 10, itemHeight: 10, textStyle: { fontSize: 11 } },
    series: [{
      type: 'pie',
      radius: ['42%', '68%'],
      center: ['50%', '45%'],
      itemStyle: { borderRadius: 5, borderColor: '#fff', borderWidth: 2 },
      label: { show: true, formatter: '{b}\n{d}%', fontSize: 11, color: '#475569' },
      data: chartData,
      // 顺时针依次滑出：animationDelay 按 index 递增
      animationDelay: (idx) => idx * 120,
      startAngle: 90,
      roseType: false
    }]
  }, true)
}

watch([() => store.subjectMinutes, pieMode], () => {
  if (!pieInstance) return
  renderPie()
  pieInstance.resize()
}, { deep: true })

const handleResize = () => pieInstance?.resize()
onMounted(async () => {
  await nextTick()
  if (!pieRef.value) return
  pieInstance = echarts.init(pieRef.value)
  renderPie()
  pieInstance.resize()
  window.addEventListener('resize', handleResize)
})
onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  pieInstance?.dispose()
})
</script>