// Les bots d'une partie solo : à chaque tick, calculer leurs directions pour le tick suivant,
// soit ici même (thread principal), soit dans un Web Worker. Même fonction chooseAll des deux côtés.

import { useEffect, useRef, useState } from 'react'
import { chooseAll } from '../../../shared/src/engine/bots.ts'
import type { Game } from '../../../shared/src/engine/game.ts'
import type { BotRequest, BotResponse } from '../workers/protocol.ts'

export type { BotRequest, BotResponse }

export type BotMode = 'main' | 'worker'

export type BotSettings = { readonly count: number; readonly depth: number; readonly mode: BotMode }

/** Renvoie le temps de calcul du dernier tick, en ms, pour l'afficher. */
export function useBots(game: Game | null, botIds: readonly string[], settings: BotSettings): number {
  const [elapsed, setElapsed] = useState(0)
  const workerRef = useRef<Worker | null>(null)

  // ACTIVITÉ S11 (40 min) : un effet dépendant de [game, botIds, settings.mode, settings.depth] :
  //   0. si game est null ou botIds vide : rien.
  //   1. mode 'worker' : créer le worker avec new Worker(new URL('../workers/bots.worker.ts', import.meta.url), { type: 'module' }),
  //      le garder dans workerRef ; onmessage(event: MessageEvent<BotResponse>) → pour chaque [id, direction]
  //      de event.data.directions : game.turn(id, direction) ; setElapsed(event.data.elapsedMs).
  //   2. s'abonner à game.events.on('tick', (state) => …) :
  //        mode 'worker'   → postMessage d'un BotRequest { type: 'choose', state, botIds, depth, tick: state.tick }
  //        mode 'main'     → performance.now(), chooseAll(state, botIds, depth), game.turn pour chacun, setElapsed
  //   3. nettoyage : désabonner, worker.terminate(), workerRef.current = null.
  useEffect(() => {
    if (game === null || botIds.length === 0) return
    const depth = settings.depth
    let worker: Worker | null = null

    if (settings.mode === 'worker') {
      worker = new Worker(new URL('../workers/bots.worker.ts', import.meta.url), { type: 'module' })
      workerRef.current = worker
      worker.onmessage = (event: MessageEvent<BotResponse>) => {
        for (const [id, d] of Object.entries(event.data.directions)) game.turn(id, d)
        setElapsed(event.data.elapsedMs)
      }
    }

    const unsubscribe = game.events.on('tick', (state) => {
      if (worker !== null) {
        const request: BotRequest = { type: 'choose', state, botIds, depth, tick: state.tick }
        worker.postMessage(request)
      } else {
        const started = performance.now()
        const directions = chooseAll(state, botIds, depth)
        for (const [id, d] of Object.entries(directions)) game.turn(id, d)
        setElapsed(performance.now() - started)
      }
    })

    return () => {
      unsubscribe()
      worker?.terminate()
      workerRef.current = null
    }
  }, [game, botIds, settings.mode, settings.depth])

  return elapsed
}