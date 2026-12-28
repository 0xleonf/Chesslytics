<script setup lang="ts">
import { computed } from 'vue'
import { useGameAnalysisStore } from '@chess-coach/chess-core'

const store = useGameAnalysisStore()
const score = computed(() => store.currentEvaluation)
const clamped = computed(() => Math.max(-5, Math.min(5, score.value ?? 0)))
const whitePercent = computed(() => `${((clamped.value + 5) / 10) * 100}%`)
</script>

<template>
  <div class="flex h-full min-h-64 w-12 flex-col items-center gap-2" aria-label="Position evaluation">
    <span class="text-xs font-semibold">{{ score === null ? '—' : `${score > 0 ? '+' : ''}${score.toFixed(1)}` }}</span>
    <div
      class="relative flex-1 w-6 overflow-hidden rounded border border-slate-500 bg-slate-950"
      role="meter"
      :aria-valuemin="-5"
      :aria-valuemax="5"
      :aria-valuenow="score ?? undefined"
      :aria-label="score === null ? 'Evaluation unavailable' : `Evaluation ${score.toFixed(1)} pawns, white perspective`"
    >
      <div class="absolute inset-x-0 bottom-0 bg-slate-100 transition-[height] duration-300" :style="{ height: whitePercent }" />
      <div class="absolute inset-x-0 top-1/2 border-t border-slate-500" />
    </div>
  </div>
</template>
