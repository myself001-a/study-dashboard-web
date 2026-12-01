<template>
  <div class="p-8 space-y-6">
    <!-- 1. 顶部 4 个核心统计卡片 -->
    <StatCards />

    <!-- 2. 中部：左侧计时打卡 (占1列) + 右侧 AI 诊断报告 (占2列) -->
    <div class="grid grid-cols-3 gap-6">
      <CheckinTimerCard class="col-span-1" />
      <AiDiagnosisCard class="col-span-2" />
    </div>

    <!-- 3. 底部：左侧学习趋势图 (3列) + 右侧科目占比饼图 (2列) -->
    <div class="grid grid-cols-5 gap-6">
      <TrendChartCard class="col-span-3" />
      <SubjectPieCard class="col-span-2" />
    </div>
  </div>
</template>

<script setup>
import StatCards from '@/components/dashboard/StatCards.vue'
import CheckinTimerCard from '@/components/dashboard/CheckinTimerCard.vue'
import AiDiagnosisCard from '@/components/dashboard/AiDiagnosisCard.vue'
import TrendChartCard from '@/components/dashboard/TrendChartCard.vue'
import SubjectPieCard from '@/components/dashboard/SubjectPieCard.vue'
</script>