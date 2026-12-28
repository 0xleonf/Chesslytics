import { createError, defineEventHandler, getRouterParam } from 'h3'

const usernamePattern = /^[a-zA-Z0-9_-]{2,30}$/

async function fetchLichessGames(username: string) {
  const response = await fetch(
    `https://lichess.org/api/games/user/${encodeURIComponent(username)}?max=10&opening=true`,
    { headers: { Accept: 'application/x-chess-pgn' } },
  )

  if (response.status === 404) throw createError({ statusCode: 404, statusMessage: 'Lichess user not found' })
  if (!response.ok) throw createError({ statusCode: 502, statusMessage: 'Lichess API request failed' })

  return response.text()
}

async function fetchChessComGames(username: string) {
  const playerUrl = `https://api.chess.com/pub/player/${encodeURIComponent(username)}`
  const playerResponse = await fetch(playerUrl)

  if (playerResponse.status === 404) throw createError({ statusCode: 404, statusMessage: 'Chess.com user not found' })
  if (!playerResponse.ok) throw createError({ statusCode: 502, statusMessage: 'Chess.com API request failed' })

  const archivesResponse = await fetch(`${playerUrl}/games/archives`)
  if (!archivesResponse.ok) throw createError({ statusCode: 502, statusMessage: 'Chess.com archives request failed' })

  const archives = await archivesResponse.json() as { archives?: string[] }
  const latestArchive = archives.archives?.at(-1)
  if (!latestArchive) return []

  const gamesResponse = await fetch(latestArchive)
  if (!gamesResponse.ok) throw createError({ statusCode: 502, statusMessage: 'Chess.com games request failed' })

  const games = await gamesResponse.json() as { games?: unknown[] }
  return (games.games ?? []).slice(-10)
}

export default defineEventHandler(async (event) => {
  const username = getRouterParam(event, 'username')

  if (!username || !usernamePattern.test(username)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid username' })
  }

  const [lichess, chessCom] = await Promise.allSettled([
    fetchLichessGames(username),
    fetchChessComGames(username),
  ])

  if (lichess.status === 'rejected' && chessCom.status === 'rejected') {
    throw createError({ statusCode: 502, statusMessage: 'Could not load games from either provider' })
  }

  return {
    username,
    lichess: lichess.status === 'fulfilled' ? { pgn: lichess.value } : { error: 'Lichess games unavailable' },
    chessCom: chessCom.status === 'fulfilled' ? { games: chessCom.value } : { error: 'Chess.com games unavailable' },
  }
})
