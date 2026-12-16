# Révision QCM — Développement front avancé (R5.DWeb-DI.05)

20 questions · 30 minutes · une seule tentative
**Composants natifs (5) · React (7) · WebSocket (5) · API de haut niveau (3)**
Pas de code à écrire : comprendre **comment ça marche** et **pourquoi**.

---

## 0. Les bases JS / TS du cours (bloc A, S1)

Elles reviennent dans toutes les questions, même si elles ne sont pas un thème à part.

### Modules ES
- **Un fichier = un module.** Ce qui est `export` est visible, le reste est privé.
- L'**ordre de chargement** est calculé par l'outil (Vite), plus par toi. Avec des `<script>` empilés, l'ordre était à ta charge et tout était global.
- `import type` n'existe qu'à la compilation et disparaît du JS.

### npm et Vite
- `package.json` décrit le projet (scripts, dépendances).
- `npm install` remplit `node_modules/`, qui ne va **jamais** dans Git.
- `package-lock.json` fige les versions exactes : **on le commite**.
- `npm run dev` lance le serveur local avec rechargement à chaud (HMR).
- `npm run build` lance `tsc`, qui vérifie les types, puis Vite crée `dist/`.

### TypeScript strict
- `strictNullChecks` : `querySelector` renvoie `Element | null`, et il faut traiter le `null` **une fois, au bon endroit**.
- `?.` lit sans planter. `??` donne une valeur par défaut (`options.tickMs ?? 120`).
- `const` interdit la **réaffectation** de la variable, mais **ne rend pas l'objet immuable**. `let` signale « ça va changer ». `var` n'est plus utilisé.
- **Unions de littéraux** : `type Direction = 'up' | 'down' | 'left' | 'right'`. Avec un `switch` exhaustif, il n'y a pas besoin de `default`.
- `readonly` empêche de modifier un champ.
- `type` partout, sauf pour **augmenter** une interface existante, où on utilise `interface`.
- **Règle d'or : typer les frontières, inférer l'intérieur.** Les frontières sont les paramètres, le retour d'une fonction exportée, les props, les messages réseau et les réponses d'API.
- `unknown` **oblige** à vérifier avant d'utiliser. `any` **désactive** le compilateur, donc il est interdit.
- **Garde de type** : `function isLevel(v: unknown): v is Level`. Après le `if`, le type est rétréci.

### Immutabilité
- On copie, on ne modifie pas : `{ ...obj, x: 5 }`, `[nouveau, ...tableau]`, `slice`.
- **Pourquoi ?** Un état qu'on ne modifie jamais se **compare**, se **rejoue** et s'**envoie** sur le réseau.
- `map` transforme, `filter` garde, `some` répond à « au moins un ? », `find` donne le premier (ou `undefined`). **Aucune** de ces fonctions ne modifie le tableau d'origine.

### Git
- Un commit par étape qui marche, avec un message qui dit **quoi** (pas « update »).
- L'historique fait partie de la note.

---

## 1. Composants natifs (5 questions)

### C'est quoi un composant ?
1. **Une interface** : ce qu'on lui donne (attributs, propriétés) et ce qu'il émet (événements).
2. **Une encapsulation** : son rendu et son style ne fuient pas, et la page ne fuit pas dedans.
3. **Une réutilisation** : la même balise dans une autre page ou un autre projet.

### Custom Elements
```ts
class ScoreBoard extends HTMLElement { ... }
customElements.define('score-board', ScoreBoard)
```
- Le nom contient **obligatoirement un tiret** : c'est ce qui le distingue des balises natives.
- `define` s'appelle **une seule fois** par nom, sinon c'est une erreur.

### Cycle de vie
| Callback | Quand | À faire |
|---|---|---|
| `constructor` | création | **Ne touche pas** aux attributs ni aux enfants : l'élément n'est pas encore dans la page |
| `connectedCallback` | inséré dans le document | rendre, écouter, démarrer les timers |
| `disconnectedCallback` | retiré du document | **nettoyer** les timers et écouteurs |
| `adoptedCallback` | déplacé vers un autre document | rare |
| `attributeChangedCallback(name, old, new)` | un attribut **observé** change | re‑rendre |

- Tout ce qui est ajouté dans `connectedCallback` se retire dans `disconnectedCallback`.
- `attributeChangedCallback` n'est appelé **que** pour les attributs listés dans `static observedAttributes`.

### Attribut ou propriété ?
| | Attribut | Propriété |
|---|---|---|
| Où | dans le HTML : `value="12"` | dans le JS : `board.value = 12` |
| Type | **toujours une chaîne** | n'importe quoi (nombre, objet, fonction) |
| Lecture | `getAttribute('value')` | `this.value` |
| Bon pour | configuration initiale, CSS `[value]` | données vivantes, objets complexes |

- Une propriété « **reflétée** » a un setter qui fait `setAttribute`.

### Déclarer la balise pour TypeScript
```ts
declare global { interface HTMLElementTagNameMap { 'score-board': ScoreBoard } }
```
- Sans ça, `querySelector('score-board')` renvoie `Element | null`, et pas `ScoreBoard | null`.
- C'est une **augmentation d'interface** : ici, `interface` est le bon outil.

### Ce qui reste pénible en natif (bilan S2)
- Le **rendu** se fait à la main (`textContent`, `innerHTML`) à chaque changement.
- La synchronisation attribut → propriété → DOM est à écrire pour chaque champ.
- Le style : la page peut casser le composant, et l'inverse. Le Shadow DOM règle ça.

### Shadow DOM : un DOM privé
```ts
readonly #root = this.attachShadow({ mode: 'open' })
```
- Le **CSS à l'intérieur ne sort pas**, et le **CSS de la page n'entre pas**.
- **Exception** : les **propriétés héritées** (couleur, police) traversent par héritage depuis l'hôte.
- `mode: 'open'` rend le shadow accessible via `element.shadowRoot`, ce qui est pratique pour déboguer.
- `#root` est un **champ privé JS**, protégé à l'exécution. `private` en TypeScript n'existe qu'à la compilation.

### Styler depuis l'extérieur
- `:host` cible **l'élément hôte lui‑même**, et `:host([compact])` le cible selon ses attributs.
- `::part(nom)` : le composant met `part="score"` sur une zone, et la page peut la styler avec `game-hud::part(score)`. C'est le **contrat de style**.
- `adoptedStyleSheets` partage **une** feuille entre toutes les instances, sans `<style>` dupliqué.

### `<template>`
- Du HTML **inerte** : ni affiché, ni exécuté, ni chargé tant qu'il n'est pas cloné.
- `template.content.cloneNode(true)` crée une copie à insérer.
- C'est plus lisible qu'un long `innerHTML`.

### Slots : composer depuis l'extérieur
```html
<game-hud>
  <score-board slot="score"></score-board>
</game-hud>
```
- Le **contenu léger** (les enfants écrits dans la page) se **projette** dans le `<slot name="score">` du shadow.
- Un `<slot>` **sans nom** reçoit tout le reste.
- Le **contenu par défaut** d'un slot s'affiche si rien n'est projeté.
- L'événement `slotchange` prévient quand le contenu projeté change.
- C'est l'équivalent de **`children` en React**.

### Événements personnalisés (`CustomEvent`)
```ts
this.dispatchEvent(new CustomEvent('hud:restart', { bubbles: true, composed: true }))
```
| Option | Effet |
|---|---|
| `detail` | transporte une donnée : `{ detail: { score: 3 } }` |
| `bubbles: true` | **remonte** vers les parents, comme un clic |
| `composed: true` | **traverse le Shadow DOM**, sinon l'événement reste enfermé dedans |

- On type les événements en augmentant `HTMLElementEventMap`, et `addEventListener` devient typé.

### Le pont moteur ↔ DOM
- Le **moteur ne connaît pas le DOM**, parce qu'il doit pouvoir tourner sur le serveur.
- `main.ts` traduit : l'**émetteur typé** côté moteur devient un **`CustomEvent`** côté page.
- Le HUD écoute sur le canvas ou sur `document`, et ne connaît pas `Game`.

### Ce que le natif fait bien et ce qu'il laisse à ta charge
- ✅ Encapsuler (Shadow DOM), composer (slots), communiquer (CustomEvent), et fonctionner **partout, sans bibliothèque**, dans n'importe quel framework.
- ❌ Le **rendu** et la **synchronisation** données ↔ affichage restent à toi. C'est ce que React résout.

---

## 2. React (7 questions)

### Impératif ou déclaratif
- **Impératif** (natif) : « quand ça change, **je** mets à jour le DOM ».
- **Déclaratif** (React) : « voici l'interface **pour cet état** ». React calcule la différence et met à jour.

### JSX
- Du HTML dans du TypeScript, transformé en **appels de fonction** à la compilation.
- `{ }` accepte une **expression** (valeur, appel, ternaire, `map`), **pas une instruction** (`if`, `for`).
- On écrit `className` au lieu de `class`, `onClick` au lieu de `onclick`, `htmlFor` au lieu de `for`.
- **Un seul élément racine** par retour, ou un fragment `<>…</>`.
- Fichiers `.tsx` = TypeScript + JSX.

### Composants et props
- **Un composant = une fonction** qui renvoie du JSX.
- Le **nom commence par une majuscule** : `<Bonjour>` est un composant, `<bonjour>` est une balise HTML.
- Les **props** sont le paramètre de la fonction : un objet **en lecture seule**.
- `children` = ce qui est écrit **entre les balises**. C'est le `<slot>` du natif.
- `ReactNode` = tout ce que React sait afficher (élément, texte, tableau, `null`).

### Les 3 annotations TypeScript qui comptent en React
1. **Les props** : `type Props = { readonly value: number; readonly label?: string }`
2. **Un état dont la valeur initiale ne dit pas tout** : `useState<Player | null>(null)`
3. **`children`** : `ReactNode`

Tout le reste s'infère : `useState(0)` est un `number`, les gestionnaires en ligne sont typés, comme les résultats de `map`.

### `useState` et le re‑render
```ts
const [count, setCount] = useState(0)
```
- Appeler `setCount` **réexécute la fonction composant** avec la nouvelle valeur : c'est le **re‑render**.
- React **compare l'ancien et le nouveau JSX** et ne touche que ce qui diffère dans le DOM.
- Un composant est réexécuté à chaque changement de **son état** ou de **ses props**. Il doit donc être **pur** : mêmes entrées, même sortie, pas d'effet de bord dans le corps.
- On ne modifie **jamais** `count` directement.
- Les **hooks** s'appellent toujours **au même niveau**, **jamais dans un `if` ou une boucle**.

### Événements en React
- Les gestionnaires sont des **fonctions passées en prop**, pas des chaînes.
- En pratique, on n'a presque jamais besoin d'annoter `e` : React l'infère quand le gestionnaire est écrit en ligne.
- `e.preventDefault()` dans `onSubmit` empêche le rechargement de la page.

### Listes et clés
```tsx
{players.map((p) => <li key={p.id}>{p.name}</li>)}
```
- `key` = un identifiant **stable**, pour que React retrouve chaque ligne d'un rendu à l'autre.
- **Jamais l'index** si la liste peut bouger (suppression, tri), sinon les états internes se mélangent.

### Modifier une liste sans la modifier
| Opération | Patron |
|---|---|
| Ajouter | `setPlayers([...players, newPlayer])` |
| Retirer | `setPlayers(players.filter((p) => p.id !== id))` |
| Changer un élément | `setPlayers(players.map((p) => p.id === id ? { ...p, ready: !p.ready } : p))` |

- ⚠️ `players.push(x)` puis `setPlayers(players)` : c'est **la même référence**, donc **React ne voit rien** et rien ne s'affiche.

### Champs contrôlés
```tsx
<input value={name} onChange={(e) => setName(e.target.value)} />
```
- **L'état est la source de vérité** : le champ n'affiche que ce que l'état contient.
- À chaque frappe : `onChange` → `setName` → re‑render → le champ affiche la nouvelle valeur.
- La validation, la désactivation et la remise à zéro se font **sur l'état**, pas sur le DOM.

### Remontée d'état
- Si deux composants ont besoin de la même donnée, l'état va dans **l'ancêtre commun le plus proche**.
- Il **descend par les props** et **remonte par des callbacks** (`onAdd`, `onRemove`).
- L'enfant ne garde que ce qui ne regarde que lui, comme le texte en cours de saisie.
- Exemple du Tic‑Tac‑Toe : les cases n'ont pas d'état, c'est `Board` puis `Game` qui le tiennent.

### « Penser en React » en 5 étapes
1. Découper en composants (un composant = une responsabilité).
2. Faire une version statique (props seulement).
3. Trouver l'**état minimal** : ce qui **ne se calcule pas** à partir du reste.
4. Décider où il vit : l'ancêtre commun.
5. Ajouter le flux inverse : les callbacks.

👉 **Si ça se calcule, ça ne se stocke pas.** `canStart = players.every((p) => p.ready)` n'est **pas un état**, il est calculé au rendu.

### Débrief Tic‑Tac‑Toe : 3 idées
- **Immutabilité** : `squares.slice()` puis on modifie la copie, jamais `squares[i] = 'X'`.
- **Remontée d'état** : vers `Board`, puis vers `Game`.
- **Historique** : un tableau d'états. « Voyager dans le temps » revient à changer un index.

### Le web component natif dans React
- React 19 passe la valeur en **propriété** si elle existe sur l'élément, sinon en **attribut**.
- Pour que JSX connaisse la balise, on augmente `JSX.IntrinsicElements` (fichier `custom-elements.d.ts`).
- `DetailedHTMLProps` apporte `key`, `ref`, `style`, `className`… Sans lui, une liste de `<score-board>` refuse `key`.
- Un `CustomEvent` du composant s'écoute avec une **ref** et `addEventListener`.

### Asynchrone : Promise, `async` / `await`
- `fetch` renvoie une **Promise** : une valeur qui arrivera plus tard (ou une erreur).
- Le code continue sans attendre, et le navigateur n'est **jamais bloqué**.
- `await` suspend **cette fonction** jusqu'au résultat, **sans bloquer la page**.
- Une fonction `async` renvoie **toujours** une Promise. Un `throw` dedans donne une promesse **rejetée**.
- `response.json()` renvoie `any` : on le range dans une variable `unknown` puis on **valide** avec une garde de type.

### `useEffect` : parler au monde extérieur
```ts
useEffect(() => {
  let cancelled = false
  loadLevelIndex().then((list) => { if (!cancelled) setEntries(list) })
  return () => { cancelled = true }   // nettoyage
}, [])                                 // dépendances
```
- Les accès au **réseau**, les **timers**, les **abonnements** et le **DOM impératif** vont dans un effet, parce que le composant doit rester pur.
- L'effet s'exécute **après le rendu**.
- Le **nettoyage** s'exécute **avant le prochain effet** et **au démontage**.
- **Dépendances** : `[]` = une fois, au montage. `[level]` = à chaque changement de `level`.
- Règle : **un effet synchronise le composant avec quelque chose d'extérieur. Rien d'autre.**

### Quand NE PAS utiliser d'effet
| Besoin | Solution | Pourquoi |
|---|---|---|
| Calculer une valeur depuis les props ou l'état | calculer au rendu | c'est un dérivé |
| Réagir à un clic | le gestionnaire `onClick` | c'est un événement |
| Remettre un état à zéro quand une prop change | `key` sur le composant | React le remonte |
| Appeler une API au montage | ✅ un effet | c'est extérieur |

### `useRef`
- `ref.current` est **mutable**, et **le modifier ne déclenche aucun rendu**.
- Deux usages : **accéder à un élément DOM** (le canvas), et **garder une valeur entre deux rendus** (un timer, une instance de `Game`, un socket).
- Le canvas est le territoire du renderer : React ne le redessine pas.

### Le moteur dans React
- On **crée au montage** et on **défait tout au démontage** : `game.stop()` et les désabonnements.
- **StrictMode** (en dev) **monte, démonte puis remonte** les composants, ce qui révèle un nettoyage incomplet (par exemple, deux parties en même temps).

### `useEffectEvent` (React 19.2)
- **Problème** : `onOver` est une fonction **recréée à chaque rendu** du parent. Si elle est dans les dépendances, l'effet est relancé à chaque rendu, et la partie redémarre.
- **Solution** : `useEffectEvent` donne une fonction **stable** qui lit **toujours la dernière version**, sans être dans les dépendances.
- Avant, on faisait la même chose avec un `useRef` mis à jour à chaque rendu.

### `requestAnimationFrame` et le pas fixe
- Le navigateur appelle `frame` **avant chaque image** (60, 120 ou 144 Hz selon l'écran).
- L'**accumulateur** garantit qu'un tick dure `tickMs`, quel que soit l'écran.
- `setInterval(…, 1000/120)` **dérive**, saccade et **continue dans un onglet caché**.

### `localStorage`
- `useState(() => read(...))` : la fonction n'est appelée **qu'au premier rendu**. C'est la lecture paresseuse.
- `localStorage` peut lever une erreur (en navigation privée) : on met un `try`/`catch` et une valeur par défaut.
- Un **hook personnalisé** (`useBestScore`) regroupe un `use…`, un état et des effets.

---

## 3. WebSocket (5 questions)

### Node
- Node, c'est le **même JavaScript** (le moteur V8 de Chrome) **sans navigateur** : pas de `document`, pas de `window`.
- À la place, on a le réseau, les fichiers et les processus (`node:http`, `node:fs`, `process.env`).
- Depuis Node 22.6, `node --experimental-strip-types serveur.ts` exécute du TypeScript directement (sans drapeau en Node 24). Il faut écrire les extensions `.ts` dans les imports, utiliser `import type`, et se passer des `enum`.
- Un projet en 3 dossiers : `client/` (Vite), `server/` (Node), et `shared/` pour ce qui sert aux deux.

### Pourquoi HTTP ne suffit pas
**HTTP ne sait pas pousser** : c'est le client qui demande, et le serveur répond.

| Technique | Coût |
|---|---|
| **Polling** (une requête toutes les n s) | latence de n s, beaucoup de requêtes vides |
| **Long polling** (la réponse attend un événement) | une connexion par attente |
| **Server‑Sent Events** | une seule direction (serveur → client) : bien pour un fil d'actualité, **pas pour un jeu** |

Un jeu à plusieurs a besoin des **deux sens**, avec une **faible latence**, sur **une seule connexion**.

### WebSocket : une connexion, deux sens
1. Le client envoie une requête HTTP avec **`Upgrade: websocket`**.
2. Le serveur accepte : la connexion TCP **reste ouverte**.
3. Chacun envoie des **trames** quand il veut, dans les deux sens, jusqu'à la fermeture.

- `ws://` est en clair, `wss://` est chiffré. **`wss://` est obligatoire depuis une page en `https://`.**
- On envoie du texte (du JSON pour nous) ou du binaire.
- Il n'y a **pas de requête/réponse**, seulement des **messages**.

### L'API côté navigateur
- **4 événements** (`onopen`, `onmessage`, `onclose`, `onerror`), **une méthode** (`send`) et **une propriété** (`readyState`).
- ⚠️ Appeler `send` **avant `onopen`** lève une erreur. Il faut toujours vérifier `readyState === WebSocket.OPEN`.

### Côté serveur (paquet `ws`)
- **Une connexion = un socket**. Le serveur en a autant que de clients.
- Le serveur **ne fait rien avec un message avant de l'avoir validé**.
- `socket.on('close')` appelle `room.leave(id)`.

### Le protocole : une union discriminée
- Un champ **`type`** distingue les messages, et chaque côté a un **`switch` exhaustif**.
- Le fichier est dans **`shared/`** : un seul contrat, lu par le client **et** le serveur.
- C'est le même patron que `Direction` (S1) et que les actions du reducer (S6).

### Valider : ce qui arrive du réseau est `unknown`
- `JSON.parse` dans un `try`/`catch`, puis on vérifie le type, les champs et les **bornes** (par exemple, un texte de 200 caractères au maximum).
- **Côté serveur : validation stricte.** N'importe qui peut envoyer n'importe quoi sur `/ws`.
- **Côté client : validation légère.** Le serveur est de confiance, on vérifie juste la forme.

### Le hook `useWebSocket`
- Il **ouvre** la connexion dans un effet et la **ferme au nettoyage**.
- Il **valide** chaque message, puis appelle `onMessage` via `useEffectEvent`.
- `send` sérialise et n'envoie **que si la connexion est ouverte**.
- `status` vaut `'connecting' | 'open' | 'closed'`.
- Les messages du serveur sont **les actions du reducer** : `useReducer` reçoit des actions venues du réseau.

### Qui fait autorité ?
| Diffusion brute (relais) | **Serveur autoritaire** ✅ |
|---|---|
| Le serveur renvoie ce qu'il reçoit | Les clients envoient des **intentions** (`turn`) |
| Chaque client calcule sa partie | Le **serveur calcule** (`step`) et **diffuse l'état** |
| Simple, mais **divergence** et **triche libre** | **Une seule vérité** : le client n'est qu'un écran et un clavier |

- Pour le **chat**, le simple relais suffit.
- Pour une **partie**, si chaque client calcule, les parties **divergent** en quelques ticks (deux horloges, deux réseaux). Il faut une vérité : un état, un tick, un endroit, **le serveur**.
- Le client en ligne ne contient **aucune règle du jeu**.

### Salles et présence
- Une salle par code, rangées dans une `Map` côté serveur.
- `join` envoie `welcome` à l'arrivant et `presence` à tous. `leave` envoie `presence` à tous, et la partie s'arrête si la salle est vide.
- `broadcast` fait `JSON.stringify` **une seule fois**, puis `send` à chacun.
- **Présence** : qui est là, prêt ou pas, la position du curseur. Elle est **rediffusée à chaque changement**.
- Le **premier entré est l'hôte** : c'est le seul qui peut lancer la partie.

### Déconnexion et reconnexion
- Le réseau coupe (Wi‑Fi, veille, onglet suspendu) : **ce n'est pas une erreur, c'est la vie**.
- **Côté serveur** : `close` → `leave` → présence rediffusée.
- **Côté client** : réessayer avec une **attente croissante** (1 s, 2 s, 4 s, puis 8 s au maximum), puis **renvoyer `join`**, parce que **le serveur nous a oubliés**.
- Si c'est nous qui fermons (`closedByUs`, au démontage), on ne se reconnecte **pas**.

### Ordre, doublons, idempotence
- **Sur une même connexion**, les messages arrivent **dans l'ordre**.
- **Entre deux clients**, aucune garantie : c'est le **serveur qui ordonne**, et c'est tout l'intérêt.
- On diffuse l'**état complet** à chaque tick plutôt que des différences : un message **perdu ou en double ne casse rien**, le suivant remet tout d'aplomb. (Arène, c'est 30 × 22 cases et 10 joueurs, soit quelques kilooctets.)

### La boucle côté serveur
- `setInterval` côté serveur, **cette fois à bon escient** : il n'y a pas d'image à synchroniser.
- Le moteur (`createState`, `withTargets`, `step`) est **importé de `shared/`**, sans une ligne réécrite.
- Entre deux ticks, le serveur **accumule la dernière intention** de chacun : `inputs[id] = direction`.
- Au tick, tout le monde avance **en même temps**, avec les mêmes règles.
- Si un joueur envoie **deux virages en 120 ms**, **seul le dernier compte** : c'est le moteur qui décide, pas le clavier.

### Latence, interpolation, prédiction
- **Latence visible** : entre la touche et le virage, il y a un aller‑retour réseau, plus jusqu'à un tick.
- **Interpolation** : dessiner l'état précédent et **glisser** vers le nouveau. C'est plus fluide, avec **un tick de retard**.
- **Prédiction** : appliquer **localement** son propre virage sans attendre, puis se réconcilier avec le serveur. C'est la source du **« rubber‑banding »**.
- « La latence est une donnée, pas un bug. »

### Socket.IO
- Une bibliothèque au‑dessus de WebSocket : **reconnexion automatique**, **salles**, accusés de réception, événements nommés, **repli HTTP** si WebSocket est bloqué.
- **Coût** : un client **et** un serveur Socket.IO (protocole propre), et une dépendance de plus.

### Déploiement
- **Un seul service** : le serveur Node sert le client construit **et** le WebSocket, **sur le même port**.
- Build : `npm ci && npm run build`. Démarrage : `npm start`. Port : la variable **`PORT`** fournie par l'hébergeur.
- Une page en `https://` utilise `wss://` sur le même hôte, avec `/ws`. Il n'y a rien à configurer.

---

## 4. API de haut niveau (3 questions)

### Géolocalisation
```ts
navigator.geolocation.getCurrentPosition(ok, err, options)   // une fois
const id = navigator.geolocation.watchPosition(ok, err, options) // en continu
navigator.geolocation.clearWatch(id)                          // stop
```
- **Succès** : `coords.latitude`, `longitude`, `accuracy` (en **mètres**).
- **Erreurs** : `PERMISSION_DENIED`, `POSITION_UNAVAILABLE`, `TIMEOUT`.
- **Options** : `enableHighAccuracy` (GPS, consomme la batterie), `maximumAge` (cache), `timeout`.
- **Sources** : GPS, Wi‑Fi, antennes, adresse IP. Sur un poste fixe, la précision va de **50 m à 50 km**.

### Ce qui conditionne l'accès
- **Contexte sécurisé** : `https://` ou `localhost`. En `http://` ailleurs, c'est un **refus silencieux**.
- **Permission** : demandée à l'utilisateur, **mémorisée par site**. Refusée une fois, elle le reste jusqu'à ce qu'il change d'avis dans le navigateur.
- **Intention** : demander **au clic**, **jamais au chargement**. Une invite non sollicitée est refusée.
- En salle, on utilise la ville simulée, ou DevTools → Capteurs → Position.

### Partager la position
- Ce sont trois nombres (`lat`, `lon`, `accuracy`) dans le protocole, un message de plus dans l'union.
- **Les bornes font partie de la validation** : lat entre −90 et 90, lon entre −180 et 180, accuracy ≥ 0. Une latitude de 400 est un bug ou une attaque.

### Leaflet (cartes)
- C'est la bibliothèque de cartes libre de référence. `react-leaflet` la transforme en composants.
- Les tuiles viennent d'**OpenStreetMap** : il faut respecter leurs conditions et **garder l'attribution**.
- On utilise **`CircleMarker`** plutôt que `Marker` : pas d'image d'icône à empaqueter, et la couleur du joueur se voit.
- `useMap()` donne l'instance Leaflet **impérative**, qu'on pilote dans un **effet**, comme le canvas.
- Un composant peut **ne rien rendre** (`return null`) et n'exister que pour un effet (`FitToPlayers`).

### Vie privée : 3 règles (RGPD)
1. **À l'action** : demander la position au clic, et montrer à quoi elle sert.
2. **Réversible** : un bouton pour arrêter, et le partage s'arrête **vraiment** (`clearWatch`, plus aucun envoi).
3. **Minimale** : trois nombres, dégradés si possible, **jamais stockés** côté serveur au‑delà de la présence.

### Web Workers
- **Un seul thread** pour le JS, la mise en page, le dessin **et** le clavier.
- Un calcul de **50 ms = 3 images perdues** à 60 Hz, et un clic qui attend.
- ⚠️ **`async`/`await` n'y change rien** : l'asynchrone **attend**, il **ne calcule pas en parallèle**.
- Un **Worker** est **un autre thread, sans DOM** : pas de `document`, pas de `window`. Il **calcule**, il n'affiche pas.
- `self` désigne le worker. `onmessage` et `postMessage` sont ses **deux seuls liens** avec la page.
- Le worker n'importe que `shared/`. **Un import qui touche au DOM le fait planter.**

```ts
const worker = new Worker(new URL('./bots.worker.ts', import.meta.url), { type: 'module' })
worker.onmessage = (event) => { ... }
worker.postMessage(request)
worker.terminate()   // au nettoyage, comme close() pour un socket
```
- `new URL(…, import.meta.url)` : Vite empaquette le worker comme un **point d'entrée à part**.
- `postMessage` **copie** les données (**clonage structuré**) dans les deux sens. **Il n'y a pas de mémoire partagée.**

### Worker et WebSocket : le même patron
| | Réseau (S7) | Worker (S11) |
|---|---|---|
| Envoyer | `socket.send(JSON.stringify(m))` | `worker.postMessage(m)` |
| Recevoir | `socket.onmessage` | `worker.onmessage` |
| Contrat | `ClientMessage` / `ServerMessage` | `BotRequest` / `BotResponse` |
| Validation | `parseServerMessage` (l'autre bout est loin) | **le type suffit** (c'est ton propre code) |
| Fin | `socket.close()` | `worker.terminate()` |

👉 « Un worker, c'est un **serveur local** dont tu as écrit les deux bouts. »

### Les bots dans un worker
- À chaque tick, la page demande au worker, et la réponse arrive pendant le tick suivant : **les bots ont un tick de retard**.
- C'est le **même `chooseAll`** dans les deux modes : le worker **ne change pas le calcul**, il le **déplace**.
- **Coût** : 3^profondeur feuilles par bot et par tick. 3⁶ = 729 remplissages de grille. À profondeur 6 avec 4 bots, il faut environ 160 ms, ce qui est injouable sur le thread principal.
- **Mesurer avant de décider** : `performance.now()` avant et après, et l'onglet DevTools → Performance.

### Transferable, SharedArrayBuffer, Comlink
- **Clonage structuré** (par défaut) : il copie. Pour quelques Ko à 8 fois par seconde, c'est négligeable.
- **Transferable** : `postMessage(buffer, [buffer])` **déplace** un `ArrayBuffer` **sans copie**, mais **la page n'y a plus accès**. C'est fait pour les images, le son, les grilles binaires.
- **SharedArrayBuffer + Atomics** : de la mémoire partagée, avec des en‑têtes de sécurité stricts. Hors programme.
- **Comlink** : une bibliothèque qui transforme `postMessage` en appels de fonction (`await worker.chooseAll(...)`). C'est plus confortable, avec la même mécanique.

### Tour d'horizon d'autres API
| API | Ce qu'elle apporte | Idée |
|---|---|---|
| **Page Visibility** | savoir si l'onglet est visible | mettre en pause, couper la position |
| **IntersectionObserver** | savoir si un élément est à l'écran | charger une carte seulement quand on la voit |
| **Notifications** | prévenir hors de l'onglet (avec permission) | « la partie commence » |
| **Gamepad** | les manettes | piloter sa trace à la manette |
| **Web Audio** | le son | un son par cible |
| **Device Orientation** | l'inclinaison du téléphone | jouer en penchant le téléphone |

👉 **Toutes les API de haut niveau ont la même forme** : une **permission** (parfois), un **événement** ou une **promesse**, et un **nettoyage**.

---

## 5. Les pièges classiques du QCM

| Piège | La bonne réponse |
|---|---|
| `push` puis `setX(même tableau)` | React ne voit **rien** (même référence) |
| `key={index}` dans une liste qui bouge | les états se **mélangent** : il faut un id stable |
| Stocker une valeur calculable dans un état | **non**, on la calcule au rendu |
| Modifier `ref.current` | **aucun** re‑render |
| `async` pour un calcul lourd | ne règle **rien** : il faut un Worker |
| `CustomEvent` qui n'arrive pas à la page | il manque **`composed: true`** |
| `attributeChangedCallback` jamais appelé | l'attribut n'est pas dans **`observedAttributes`** |
| Toucher aux attributs dans le constructeur | **interdit** : l'élément n'est pas encore dans la page |
| CSS de la page dans le Shadow DOM | **n'entre pas**, sauf les propriétés héritées |
| Attribut HTML | **toujours une chaîne** |
| `send` avant `onopen` | **erreur** : vérifier `readyState` |
| `https://` + `ws://` | **refusé** : il faut `wss://` |
| Pourquoi un serveur autoritaire | **une seule vérité**, pas de divergence ni de triche |
| Pourquoi l'état complet | **robuste aux pertes et aux doublons** |
| Deux virages en un tick | **seul le dernier** compte |
| Pourquoi renvoyer `join` après une reconnexion | le serveur **nous a oubliés** (`leave`) |
| Ordre des messages entre deux clients | **aucune garantie** : le serveur ordonne |
| Géolocalisation en `http://` (hors localhost) | **refus silencieux** |
| Demander la position au chargement | **mauvaise pratique** : au clic |
| `postMessage` | **copie**, pas de mémoire partagée |
| Le worker et le DOM | **aucun accès** au DOM |
| Worker plus rapide ? | **non** : même calcul, mais **déplacé** hors du thread principal |
| `setInterval` côté client pour le jeu | **dérive**, préférer `requestAnimationFrame` à pas fixe |
| `setInterval` côté serveur | **OK** : il n'y a pas d'image à synchroniser |
| StrictMode en dev | monte, démonte, remonte : il **révèle les nettoyages incomplets** |
| Hook dans un `if` | **interdit** |
| `any` | désactive le compilateur ; préférer **`unknown`** puis valider |
| `const` et objet | `const` n'empêche que la **réaffectation**, pas la modification |
