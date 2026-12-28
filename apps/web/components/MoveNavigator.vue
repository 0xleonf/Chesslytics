<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useGameAnalysisStore } from '@chess-coach/chess-core'

const store = useGameAnalysisStore()

function onKeydown(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    store.back()
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    store.forward()
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <aside class="rounded-xl border border-slate-800 bg-slate-900 p-4">
    <h2 class="mb-3 text-lg font-semibold">{{ store.game?.metadata.white ?? 'White' }} vs {{ store.game?.metadata.black ?? 'Black' }}</h2>
    <p class="mb-4 text-sm text-slate-400">Ply {{ store.currentPly }} / {{ store.game?.moves.length ?? 0 }} · {{ store.game?.metadata.result ?? '*' }}</p>
    <button
      class="mb-3 w-full rounded bg-emerald-700 px-4 py-3 font-semibold hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
      :disabled="!store.game || store.analysisStatus === 'running' || store.analysisStatus === 'complete'"
      @click="store.runStockfishAnalysis"
    >{{ store.analysisStatus === 'running' ? 'Analyzing…' : store.analysisStatus === 'complete' ? 'Analysis complete' : 'Analyze game' }}</button>
    <div v-if="store.analysisStatus === 'running'" class="mb-3" role="status" aria-live="polite">
      <p class="mb-1 text-sm text-slate-300">Analyzing {{ store.analysisProgress.completed }} / {{ store.analysisProgress.total }} positions</p>
      <progress class="h-2 w-full accent-emerald-500" :value="store.analysisProgress.completed" :max="Math.max(1, store.analysisProgress.total)" />
      <button class="mt-2 text-sm text-slate-400 underline" @click="store.cancelStockfishAnalysis">Cancel</button>
    </div>
    <p v-else-if="store.analysisStatus === 'complete'" class="mb-3 text-sm text-emerald-400" role="status">Analysis complete</p>
    <p v-if="store.analysisError" class="mb-3 text-sm text-red-300" role="alert">{{ store.analysisError }}</p>
    <nav class="mb-4 flex gap-2" aria-label="Move navigation">
      <button class="nav-button" aria-label="Go to start" :disabled="!store.currentPly" @click="store.start">⏮</button>
      <button class="nav-button" aria-label="Previous move" :disabled="!store.currentPly" @click="store.back">◀</button>
      <button class="nav-button" aria-label="Next move" :disabled="store.currentPly >= (store.game?.moves.length ?? 0)" @click="store.forward">▶</button>
      <button class="nav-button" aria-label="Go to end" :disabled="store.currentPly >= (store.game?.moves.length ?? 0)" @click="store.end">⏭</button>
    </nav>
    <ol class="max-h-[28rem] space-y-1 overflow-y-auto" aria-label="Moves">
      <li v-for="(move, index) in store.game?.moves ?? []" :key="move.ply">
        <button
          class="w-full rounded px-3 py-2 text-left text-sm hover:bg-slate-800"
          :class="store.currentPly === move.ply ? 'bg-emerald-900 text-emerald-200' : 'text-slate-300'"
          :aria-current="store.currentPly === move.ply ? 'step' : undefined"
          @click="store.goToPly(move.ply)"
        >{{ Math.floor(index / 2) + 1 }}{{ move.color === 'w' ? '.' : '...' }} {{ move.san }} <strong v-if="move.critical" class="ml-1 text-amber-300" :aria-label="move.critical">{{ move.critical === 'blunder' ? '??' : move.critical === 'mistake' ? '?' : '?!' }}</strong></button>
      </li>
    </ol>
  </aside>
</template>

<style scoped>
.nav-button {
  @apply min-h-11 min-w-11 rounded bg-slate-800 px-3 text-xl hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40;
}
</style>
