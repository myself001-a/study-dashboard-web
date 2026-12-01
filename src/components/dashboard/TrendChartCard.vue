<template>
  <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
    <div>
      <div class="flex flex-wrap justify-between items-center gap-2 mb-4">
        <div class="flex items-center space-x-3">
          <h2 class="font-bold text-slate-800">学习时长趋势</h2>
          <div class="flex items-center bg-slate-100 rounded-lg p-1 text-xs">
            <button @click="changeWeek(-1)" :disabled="currentWeekIndex === 0" :class="currentWeekIndex === 0 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-600 hover:bg-white hover:shadow-sm'" class="px-2 py-1 rounded-md transition">
              <i class="fa-solid fa-chevron-left mr-1"></i>上一周
            </button>
            <span class="px-3 font-medium text-slate-700">
              {{ currentWeekData.dateRange }} <span class="text-indigo-600">({{ currentWeekData.label }})</span>
            </span>
            <button @click="changeWeek(1)" :disabled="currentWeekIndex === store.weeksData.length - 1" :class="currentWeekIndex === store.weeksData.length - 1 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-600 hover:bg-white hover:shadow-sm'" class="px-2 py-1 rounded-md transition">
              下一周<i class="fa-solid fa-chevron-right ml-1"></i>
            </button>
          </div>
          <div v-if="currentWeekIndex === 1" class="flex items-center space-x-3 text-xs pl-2 border-l border-slate-200">
            <span class="flex items-center text-slate-500"><i class="w-2.5 h-2.5 rounded-sm bg-indigo-500 mr-1.5"></i>往日数据</span>
            <span class="flex items-center text-pink-600 font-medium"><i class="w-2.5 h-2.5 rounded-sm bg-pink-500 mr-1.5 animate-pulse"></i>今日数据 (实时)</span>
          </div>
        </div>

        <div class="flex items-center space-x-2">
          <div class="bg-slate-100 p-1 rounded-lg flex text-xs">
            <button @click="trendChartType = 'line'" :class="trendChartType === 'line' ? 'bg-white text-indigo-600 shadow-sm font-medium' : 'text-slate-500'" class="px-2.5 py-1 rounded-md transition">
              <i class="fa-solid fa-chart-line mr-1"></i>折线图
            </button>
            <button @click="trendChartType = 'bar'" :class="trendChartType === 'bar' ? 'bg-white text-indigo-600 shadow-sm font-medium' : 'text-slate-500'" class="px-2.5 py-1 rounded-md transition">
              <i class="fa-solid fa-chart-column mr-1"></i>柱状图
            </button>
          </div>
          <div class="bg-slate-100 p-1 rounded-lg flex text-xs">
            <button @click="trendUnit = 'min'" :class="trendUnit === 'min' ? 'bg-white text-indigo-600 shadow-sm font-medium' : 'text-slate-500'" class="px-2.5 py-1 rounded-md transition">分钟</button>
            <button @click="trendUnit = 'hour'" :class="trendUnit === 'hour' ? 'bg-white text-indigo-600 shadow-sm font-medium' : 'text-slate-500'" class="px-2.5 py-1 rounded-md transition">小时</button>
          </div>
        </div>
      </div>

      <div ref="chartRef" class="w-full h-60"></div>
    </div>

    <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 bg-slate-50/70 px-4 py-2.5 rounded-xl">
      <div class="flex items-center space-x-6">
        <span>周期总时长：<b class="text-slate-800 text-sm">{{ formatValue(summary.total) }}</b></span>
        <span>日均学习：<b class="text-slate-800 text-sm">{{ formatValue(Math.round(summary.total / 7)) }}</b></span>
        <span>单日最高：<b class="text-indigo-600 text-sm">{{ formatValue(summary.max) }}</b></span>
      </div>
      <div class="flex items-center">
        <span>对比上一周 ({{ formatValue(summary.prevTotal) }})：</span>
        <span :class="summary.diff >= 0 ? 'text-emerald-600 bg-emerald-50 border-emerald-200' : 'text-rose-600 bg-rose-50 border-rose-200'" class="px-2 py-0.5 rounded border font-bold ml-1">
          <i :class="summary.diff >= 0 ? 'fa-solid fa-arrow-trend-up' : 'fa-solid fa-arrow-trend-down'" class="mr-1"></i>
          {{ summary.diff >= 0 ? '+' : '' }}{{ formatValue(summary.diff) }} ({{ summary.percent }}%)
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { useStudyStore } from '@/stores/studyStore'

const store = useStudyStore()
const chartRef = ref(null)
let chartInstance = null

const trendChartType = ref('bar')
const trendUnit = ref('min')
const currentWeekIndex = ref(1)

const currentWeekData = computed(() => store.weeksData[currentWeekIndex.value])

const summary = computed(() => {
  const data = currentWeekData.value.data
  const total = data.reduce((a, b) => a + b, 0)
  const max = Math.max(...data)
  const prevTotal = currentWeekData.value.prevWeekTotal
  const diff = total - prevTotal
  const percent = ((diff / prevTotal) * 100).toFixed(1)
  return { total, max, prevTotal, diff, percent }
})

const formatValue = (valInMin) => {
  return trendUnit.value === 'hour' ? (valInMin / 60).toFixed(1) + ' 小时' : valInMin + ' 分钟'
}

const changeWeek = (step) => {
  const next = currentWeekIndex.value + step
  if (next >= 0 && next < store.weeksData.length) currentWeekIndex.value = next
}

const renderChart = () => {
  if (!chartInstance) return
  const rawMinutes = currentWeekData.value.data
  const isHour = trendUnit.value === 'hour'
  const isCurrentWeek = currentWeekIndex.value === 1
  const todayIndex = 6

  const rawValues = rawMinutes.map(m => isHour ? +(m / 60).toFixed(1) : m)
  const maxVal = Math.max(...rawValues)
  const yAxisMax = isHour ? Math.ceil(maxVal + 0.8) : Math.ceil((maxVal + 40) / 60) * 60
  const unitSuffix = isHour ? ' h' : ' min'
  const xAxisData = ['周一', '周二', '周三', '周四', '周五', '周六', isCurrentWeek ? '周日(今日)' : '周日']

  const styledSeriesData = rawValues.map((val, idx) => {
    const isToday = isCurrentWeek && idx === todayIndex
    if (!isToday) {
      return {
        value: val,
        itemStyle: { color: '#6366f1', borderRadius: trendChartType.value === 'bar' ? [6, 6, 0, 0] : 0 }
      }
    }
    return {
      value: val,
      symbolSize: 12,
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#ec4899' },
          { offset: 1, color: '#a855f7' }
        ]),
        borderRadius: trendChartType.value === 'bar' ? [6, 6, 0, 0] : 0
      },
      label: {
        show: true,
        position: 'top',
        formatter: `今日\n{c}${unitSuffix}`,
        color: '#db2777',
        fontWeight: 'bold',
        fontSize: 11
      }
    }
  })

  const isLine = trendChartType.value === 'line'
  chartInstance.setOption({
    tooltip: { trigger: 'axis' },
    animationDuration: 1500,
    animationEasing: isLine ? 'linear' : 'elasticOut',
    grid: { left: '2%', right: '3%', bottom: '3%', top: '16%', containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: !isLine,
      data: xAxisData,
      axisLabel: {
        color: (val) => val.includes('今日') ? '#db2777' : '#64748b',
        fontWeight: (val) => val.includes('今日') ? 'bold' : 'normal'
      }
    },
    yAxis: {
      type: 'value',
      name: isHour ? '单位：小时 (h)' : '单位：分钟 (min)',
      max: yAxisMax,
      axisLabel: { formatter: `{value}${unitSuffix}` }
    },
    series: [{
      type: trendChartType.value,
      barWidth: '38%',
      smooth: true,
      symbolSize: 7,
      lineStyle: { color: '#6366f1', width: 3 },
      data: styledSeriesData,
      // 折线图：从左到右逐点显现；柱状图：弹性升起
      animationDuration: isLine ? 1500 : 1200,
      animationEasing: isLine ? 'linear' : 'elasticOut',
      animationDelay: isLine ? (idx) => idx * 80 : 0,
      // 折线图首次渲染时整条线按 dataIndex 延迟画出
      ...(isLine ? {
        showSymbol: true,
        symbolSize: 8
      } : {})
    }]
  }, true)
}

// 监听打卡数据变化或切换按钮变化，自动刷新图表（数据晚到时补渲染 + 重算尺寸）
watch([() => store.weeksData, trendChartType, trendUnit, currentWeekIndex], () => {
  if (!chartInstance) return
  renderChart()
  chartInstance.resize()
}, { deep: true })

const handleResize = () => chartInstance?.resize()
onMounted(async () => {
  await nextTick()
  if (!chartRef.value) return
  chartInstance = echarts.init(chartRef.value)
  renderChart()
  chartInstance.resize()
  window.addEventListener('resize', handleResize)
})
onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
})
</script>