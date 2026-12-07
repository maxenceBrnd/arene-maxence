import { useState } from 'react'
import { MAX_PLAYERS } from '../state/session.ts'
import type { PlayerDraft } from '../state/session.ts'

type Props = {
  readonly players: readonly PlayerDraft[]
  readonly onAdd: (name: string, color: string) => void
  readonly onRemove: (id: string) => void
  readonly onToggleReady: (id: string) => void
}

export function Lobby({ players, onAdd, onRemove, onToggleReady }: Props) {
  const [name, setName] = useState('')
  const [color, setColor] = useState('#ff6b81')

  const full = players.length >= MAX_PLAYERS

  return (
    <section className="panel">
      <h2>Joueurs</h2>

      <ul>
        {players.map((p) => (
          <li key={p.id}>
            <span className="swatch" style={{ background: p.color }}></span>
            <span>{p.name}</span>
            <button onClick={() => onToggleReady(p.id)}>{p.ready ? 'Prêt ✓' : 'Pas prêt'}</button>
            <button aria-label={`Retirer ${p.name}`} onClick={() => onRemove(p.id)}>×</button>
          </li>
        ))}
      </ul>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (name.trim() === '') return
          onAdd(name.trim(), color)
          setName('')
        }}
      >
        <input value={name} onChange={(e) => setName(e.target.value)} disabled={full} />
        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
        <button type="submit" disabled={full}>Ajouter</button>
      </form>

      {full && <p>2 joueurs maximum (flèches et ZQSD)</p>}
    </section>
  )
}
