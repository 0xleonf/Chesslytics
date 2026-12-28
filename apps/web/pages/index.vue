<script setup lang="ts">
import { useGameAnalysisStore } from '@chess-coach/chess-core'

const store = useGameAnalysisStore()
const samplePgn = `[Event "Casual Game"]
[Site "?"]
[Date "2025.01.02"]
[White "White"]
[Black "Black"]
[Result "*"]

1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 *`

onMounted(() => store.loadPgn(samplePgn))
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-8 text-slate-100 sm:px-6">
    <header class="mb-6">
      <p class="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-400">Chesslytics</p>
      <h1 class="mt-2 text-3xl font-bold">Interactive game review</h1>
      <p class="mt-1 text-slate-400">Sample PGN loaded. Use arrows or move list to navigate.</p>
    </header>
    <div class="grid gap-6 lg:grid-cols-[minmax(0,640px)_1fr]">
      <div class="flex items-stretch gap-3">
        <EvalBar class="shrink-0" />
        <Chessboard class="min-w-0 flex-1" />
      </div>
      <MoveNavigator />
    </div>
  </section>
</template>
