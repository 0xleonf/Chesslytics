<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { TheChessboard } from 'vue3-chessboard'
import 'vue3-chessboard/style.css'
import type { BoardApi, BoardConfig } from 'vue3-chessboard'
import { useGameAnalysisStore } from '@chess-coach/chess-core'

const store = useGameAnalysisStore()
const boardApi = ref<BoardApi | null>(null)
const boardConfig = computed<BoardConfig>(() => ({
  fen: store.currentFen,
  viewOnly: true,
  coordinates: true,
  lastMove: store.currentMove ? [store.currentMove.from, store.currentMove.to] as BoardConfig['lastMove'] : [],
  highlight: { lastMove: true },
}))

function onBoardCreated(api: BoardApi) {
  boardApi.value = api
  if (store.game) api.loadPgn(store.game.pgn)
}

watch(() => store.currentPly, (ply) => boardApi.value?.viewHistory(ply))
watch(() => store.game?.pgn, (pgn) => {
  if (pgn) boardApi.value?.loadPgn(pgn)
})

</script>

<template>
  <div class="mx-auto aspect-square w-full max-w-[640px] overflow-hidden rounded-lg border-4 border-slate-700 shadow-xl">
    <ClientOnly>
      <TheChessboard
        :board-config="boardConfig"
        @board-created="onBoardCreated"
      />
      <template #fallback>
        <div class="grid h-full place-items-center bg-slate-800 text-slate-300">Loading chessboard…</div>
      </template>
    </ClientOnly>
  </div>
</template>
