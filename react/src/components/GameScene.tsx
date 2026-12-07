import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Game } from '../engine/game.ts'
import type { GameState, Level, PlayerSetup } from '../engine/types.ts'
import { ARROWS, WASD, bindKeyboard } from '../input.ts'
import { createRenderer } from '../renderer.ts'

type Props = {
  readonly level: Level
  readonly players: readonly PlayerSetup[]
  readonly onOver: (final: GameState) => void
}

export function GameScene({ level, players, onOver }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [scores, setScores] = useState<Readonly<Record<string, number>>>({})
  const handleOver = useEffectEvent((final: GameState) => onOver(final))

  useEffect(() => {
    const canvas = canvasRef.current
    if (canvas === null) return
    const game = new Game(level, players)
    const draw = createRenderer(canvas, game.snapshot)
    draw(game.snapshot)
    const cleanups = [
      game.events.on('tick', draw),
      game.events.on('score', ({ playerId, score }) => setScores((s) => ({ ...s, [playerId]: score }))),
      game.events.on('over', handleOver),
      bindKeyboard(game, players[0].id, ARROWS),
    ]
    if (players.length > 1) cleanups.push(bindKeyboard(game, players[1].id, WASD))
    game.start()
    return () => {
      game.stop()
      cleanups.forEach((c) => c())
    }
  }, [level, players])

  return (
    <section className="panel">
      <div className="row">
        {players.map((p) => (
          <score-board key={p.id} value={scores[p.id] ?? 0} label={p.name} style={{ color: p.color }} />
        ))}
        <span className="muted" style={{ marginLeft: 'auto' }}>
          Niveau « {level.name} », {players.length} joueur(s)
        </span>
      </div>
      <canvas ref={canvasRef} width={600} height={440} />
    </section>
  )
}