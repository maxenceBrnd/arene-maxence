// Tests des bonus : la montre (freeze) et le fantôme (ghost).

import { describe, expect, it } from 'vitest'
import { createState, movePlayer, spawnPowerUp, step, wrap } from './rules.ts'
import { FREEZE_TICKS, GHOST_TICKS, MAX_POWER_UPS, POWER_UP_EVERY, type Direction, type GameState, type Level, type Point } from './types.ts'

const setups = [
  { id: 'a', name: 'A', color: 'red' },
  { id: 'b', name: 'B', color: 'blue' },
]

// Une grille de 8 × 6 entourée de murs, avec un mur au milieu en (4, 3).
function borderWalls(width: number, height: number): Point[] {
  const walls: Point[] = []
  for (let x = 0; x < width; x++) {
    walls.push({ x, y: 0 })
    walls.push({ x, y: height - 1 })
  }
  for (let y = 1; y < height - 1; y++) {
    walls.push({ x: 0, y })
    walls.push({ x: width - 1, y })
  }
  return walls
}

const level: Level = {
  name: 'bordure',
  width: 8,
  height: 6,
  walls: [...borderWalls(8, 6), { x: 4, y: 3 }],
  spawns: [
    { x: 6, y: 1, direction: 'right' },
    { x: 1, y: 4, direction: 'up' },
  ],
}

function running(): GameState {
  return { ...createState(level, setups), status: 'running' }
}

describe('createState', () => {
  it('commence sans bonus et sans effet', () => {
    const state = running()
    expect(state.powerUps).toEqual([])
    expect(state.players.every((p) => p.frozenUntil === 0 && p.ghostUntil === 0)).toBe(true)
  })
})

describe('la montre', () => {
  it('fige les autres joueurs pendant FREEZE_TICKS, pas celui qui la prend', () => {
    const state: GameState = { ...running(), powerUps: [{ x: 1, y: 3, kind: 'freeze' }] }
    const next = step(state, {}, () => 0.5)
    expect(next.powerUps).toEqual([])
    expect(next.players[1].frozenUntil).toBe(0)
    expect(next.players[0].frozenUntil).toBe(1 + FREEZE_TICKS)
  })
  it('un joueur figé ne bouge pas et ignore ses touches', () => {
    const state = running()
    const frozen = { ...state.players[1], frozenUntil: 10 }
    expect(movePlayer(state, frozen, 'right')).toBe(frozen)
  })
  it("l'effet s'arrête au tick frozenUntil", () => {
    const state: GameState = { ...running(), tick: 10 }
    const player = { ...state.players[1], frozenUntil: 10 }
    expect(movePlayer(state, player, undefined).trail[0]).toEqual({ x: 1, y: 3 })
  })
})

describe('le fantôme', () => {
  it("s'applique à celui qui le prend pendant GHOST_TICKS", () => {
    const state: GameState = { ...running(), powerUps: [{ x: 1, y: 3, kind: 'ghost' }] }
    const next = step(state, {}, () => 0.5)
    expect(next.players[1].ghostUntil).toBe(1 + GHOST_TICKS)
    expect(next.players[0].ghostUntil).toBe(0)
  })
  it('wrap renvoie de l\'autre côté, juste à l\'intérieur de la bordure', () => {
    expect(wrap(level, { x: 7, y: 1 })).toEqual({ x: 1, y: 1 })
    expect(wrap(level, { x: 0, y: 2 })).toEqual({ x: 6, y: 2 })
    expect(wrap(level, { x: 3, y: 0 })).toEqual({ x: 3, y: 4 })
    expect(wrap(level, { x: 3, y: 5 })).toEqual({ x: 3, y: 1 })
  })
  it('en fantôme, toucher le bord fait ressortir de l\'autre côté', () => {
    const state = running()
    const ghost = { ...state.players[0], ghostUntil: 50 }
    const moved = movePlayer(state, ghost, undefined)
    expect(moved.alive).toBe(true)
    expect(moved.trail[0]).toEqual({ x: 1, y: 1 })
  })
  it('sans fantôme, toucher le bord tue', () => {
    const state = running()
    expect(movePlayer(state, state.players[0], undefined).alive).toBe(false)
  })
  it('en fantôme, les murs du milieu tuent toujours', () => {
    const state = running()
    const right: Direction = 'right'
    const ghost = { ...state.players[0], trail: [{ x: 3, y: 3 }], direction: right, ghostUntil: 50 }
    expect(movePlayer(state, ghost, undefined).alive).toBe(false)
  })
})

describe('spawnPowerUp', () => {
  it('pose un bonus tous les POWER_UP_EVERY ticks', () => {
    const state: GameState = { ...running(), tick: POWER_UP_EVERY }
    expect(spawnPowerUp(state, () => 0).powerUps).toHaveLength(1)
    expect(spawnPowerUp({ ...state, tick: POWER_UP_EVERY + 1 }, () => 0).powerUps).toHaveLength(0)
  })
  it('ne dépasse pas MAX_POWER_UPS', () => {
    const state: GameState = { ...running(), tick: POWER_UP_EVERY, powerUps: [{ x: 3, y: 2, kind: 'ghost' }] }
    expect(spawnPowerUp(state, () => 0).powerUps).toHaveLength(MAX_POWER_UPS)
  })
})