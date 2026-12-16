// Rendu de l'état sur un canvas. Le renderer lit l'état, il ne le modifie jamais.

import type { GameState, Point } from '../../shared/src/engine/types.ts'

const COLORS = {
  background: '#141a2a',
  grid: '#1b2236',
  wall: '#3b4664',
  target: '#ffd166',
  freeze: '#7dd3fc',
  ghost: '#c4b5fd',
}

export function createRenderer(canvas: HTMLCanvasElement, state: GameState) {
  const context = canvas.getContext('2d')
  if (context === null) throw new Error('Canvas 2D indisponible')
  const cell = Math.floor(Math.min(canvas.width / state.level.width, canvas.height / state.level.height))

  const rect = (p: Point, color: string, inset = 1): void => {
    context.fillStyle = color
    context.fillRect(p.x * cell + inset, p.y * cell + inset, cell - 2 * inset, cell - 2 * inset)
  }

  return function draw(state: GameState): void {
    const { level } = state
    context.fillStyle = COLORS.background
    context.fillRect(0, 0, canvas.width, canvas.height)

    context.strokeStyle = COLORS.grid
    context.lineWidth = 1
    for (let x = 0; x <= level.width; x++) {
      context.beginPath()
      context.moveTo(x * cell + 0.5, 0)
      context.lineTo(x * cell + 0.5, level.height * cell)
      context.stroke()
    }
    for (let y = 0; y <= level.height; y++) {
      context.beginPath()
      context.moveTo(0, y * cell + 0.5)
      context.lineTo(level.width * cell, y * cell + 0.5)
      context.stroke()
    }

    level.walls.forEach((w) => rect(w, COLORS.wall, 0))

    state.targets.forEach((t) => {
      context.fillStyle = COLORS.target
      context.beginPath()
      context.arc(t.x * cell + cell / 2, t.y * cell + cell / 2, cell * 0.3, 0, Math.PI * 2)
      context.fill()
    })

    // La montre : un losange bleu. Le fantôme : un anneau violet.
    state.powerUps.forEach((b) => {
      const cx = b.x * cell + cell / 2
      const cy = b.y * cell + cell / 2
      const r = cell * 0.4
      if (b.kind === 'freeze') {
        context.fillStyle = COLORS.freeze
        context.beginPath()
        context.moveTo(cx, cy - r)
        context.lineTo(cx + r, cy)
        context.lineTo(cx, cy + r)
        context.lineTo(cx - r, cy)
        context.closePath()
        context.fill()
      } else {
        context.strokeStyle = COLORS.ghost
        context.lineWidth = 3
        context.beginPath()
        context.arc(cx, cy, r * 0.8, 0, Math.PI * 2)
        context.stroke()
      }
    })

    state.players.forEach((player) => {
      const ghost = state.tick < player.ghostUntil
      const frozen = state.tick < player.frozenUntil
      let alpha = 1
      if (!player.alive) alpha = 0.35
      else if (ghost) alpha = 0.4
      context.globalAlpha = alpha
      player.trail.forEach((p, i) => rect(p, player.color, i === 0 ? 1 : 3))
      context.globalAlpha = 1
      // Un joueur figé a un contour bleu autour de la tête.
      if (player.alive && frozen) {
        const head = player.trail[0]
        context.strokeStyle = COLORS.freeze
        context.lineWidth = 2
        context.strokeRect(head.x * cell + 1, head.y * cell + 1, cell - 2, cell - 2)
      }
    })
  }
}