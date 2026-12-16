# Banque de questions — QCM Développement front avancé

Environ 140 questions, avec leur réponse et une courte explication.
Cache la ligne « → », réponds dans ta tête, puis vérifie.

**Sommaire** : 0. Bases JS/TS (Q1–12) · 1. Composants natifs (Q13–40) · 2. React (Q41–80) · 3. WebSocket (Q81–105) · 4. API de haut niveau (Q106–120)

---

## 0. Bases JS / TS

**Q1.** Quel est l'avantage principal des modules ES sur des `<script>` empilés ?
→ **L'ordre de chargement est calculé par l'outil, et chaque fichier déclare ce qu'il exporte.** Avec des `<script>`, l'ordre était à ta charge, tout était global, et les dépendances n'étaient déclarées nulle part.

**Q2.** Dans un module, que devient une fonction qui n'est pas exportée ?
→ **Elle est privée au module.** Seul ce qui est `export` est visible de l'extérieur.

**Q3.** Que devient un `import type` après la compilation ?
→ **Il disparaît du JavaScript.** Il n'existe qu'à la compilation.

**Q4.** Doit‑on mettre `node_modules/` dans Git ?
→ **Non, jamais : `npm install` le recrée.** En revanche, on commite `package-lock.json`, qui fige les versions exactes.

**Q5.** À quoi sert `package-lock.json` ?
→ **À figer les versions exactes des dépendances.**

**Q6.** Que fait `npm run build` dans un projet Vite + TS ?
→ **`tsc` vérifie les types, puis Vite assemble un dossier `dist/` prêt à déployer.**

**Q7.** Avec `strict`, `document.querySelector('#arena')` renvoie :
→ **`Element | null`.** Le compilateur oblige à traiter le cas `null` une fois, au bon endroit.

**Q8.** Que vaut `options.tickMs ?? 120` si `tickMs` vaut `undefined` ?
→ **`120`.** `??` donne une valeur par défaut si la valeur est `null` ou `undefined`.

**Q9.** `const player = { score: 0 }` puis `player.score = 3`. Que se passe‑t‑il ?
→ **Ça marche : `const` interdit seulement de réaffecter la variable.** Pour empêcher la modification d'un champ, il faut `readonly` (et sans `readonly`, l'affectation passe).

**Q10.** Pourquoi le cours préfère‑t‑il `unknown` à `any` pour une donnée venant du réseau ?
→ **`unknown` oblige à vérifier le type avant d'utiliser la donnée, alors que `any` désactive le compilateur.**

**Q11.** Que signifie « typer les frontières, inférer l'intérieur » ?
→ **Annoter les paramètres, les retours exportés, les props et les messages réseau, et laisser TypeScript deviner le reste.**

**Q12.** Pourquoi le moteur d'Arène ne modifie‑t‑il jamais l'état, mais en crée un nouveau ?
→ **Un état immuable se compare, se rejoue et s'envoie facilement sur le réseau.**

---

## 1. Composants natifs

**Q13.** Quel nom est valide pour un Custom Element ?
→ **`score-board`.** Le nom doit **obligatoirement contenir un tiret**.

**Q14.** Pourquoi le tiret est‑il obligatoire ?
→ **Pour distinguer les balises personnalisées des balises natives, présentes et futures.**

**Q15.** Que se passe‑t‑il si on appelle deux fois `customElements.define('score-board', ...)` ?
→ **Une erreur.** `define` s'appelle une seule fois par nom.

**Q16.** Une classe de Custom Element étend :
→ **`HTMLElement`.**

**Q17.** Pourquoi ne pas lire les attributs dans le constructeur ?
→ **L'élément n'est pas encore dans la page : ses attributs et enfants ne sont pas fiables.**

**Q18.** Dans quel callback fait‑on le premier rendu et la mise en place des écouteurs ?
→ **`connectedCallback`.**

**Q19.** Quand `disconnectedCallback` est‑il appelé ?
→ **Quand l'élément est retiré du document.** C'est là qu'on nettoie les timers et les écouteurs.

**Q20.** À quoi sert `adoptedCallback` ?
→ **Quand l'élément est déplacé vers un autre document (c'est rare).**

**Q21.** Un `<x-timer>` lance `setInterval` dans `connectedCallback` mais ne l'arrête jamais. Que se passe‑t‑il quand on retire la balise ?
→ **Le timer continue de tourner en arrière‑plan (fuite).** Il faut un `clearInterval` dans `disconnectedCallback`.

**Q22.** `attributeChangedCallback` est appelé :
→ **Seulement pour les attributs listés dans `static observedAttributes`.**

**Q23.** `<score-board value="12">` : quel est le type de `getAttribute('value')` ?
→ **`string | null`.** Un attribut est **toujours une chaîne**, ou `null` s'il est absent.

**Q24.** Quelle affirmation sur les propriétés est vraie ?
→ **Une propriété vit dans l'objet JS et peut être de n'importe quel type (nombre, objet, fonction).**

**Q25.** Que veut dire « une propriété reflétée vers l'attribut » ?
→ **Le setter de la propriété appelle `setAttribute`, pour que l'attribut HTML suive la valeur.**

**Q26.** Pour quoi un attribut est‑il le meilleur choix ?
→ **Une configuration initiale écrite dans le HTML, ou un sélecteur CSS `[value]`.** Pour des données vivantes ou des objets complexes, on utilise une propriété.

**Q27.** À quoi sert la déclaration `HTMLElementTagNameMap` ?
→ **À ce que `querySelector('score-board')` renvoie `ScoreBoard | null` au lieu de `Element | null`.** C'est une augmentation d'interface (et ici, `interface` est le bon outil).

**Q28.** Avec le Shadow DOM, que devient une règle CSS `p { color: red }` du composant ?
→ **Elle reste dans le composant, sans en sortir.**

**Q29.** Le CSS de la page peut‑il atteindre l'intérieur d'un Shadow DOM ?
→ **Non, sauf les propriétés héritées (couleur, police), qui passent par héritage.**

**Q30.** Que permet `attachShadow({ mode: 'open' })` ?
→ **Accéder au shadow root via `element.shadowRoot`, ce qui est pratique pour déboguer.**

**Q31.** Quelle est la différence entre `#root` (champ privé JS) et `private root` (TypeScript) ?
→ **`#root` est protégé à l'exécution par JavaScript, alors que `private` n'existe qu'à la compilation.**

**Q32.** Que cible `:host` dans le CSS d'un composant ?
→ **L'élément hôte lui‑même (la balise `<game-hud>`).** `:host([compact])` le cible selon un attribut.

**Q33.** À quoi sert `::part(score)` ?
→ **À permettre à la page de styler une zone que le composant a marquée `part="score"` : c'est le contrat de style.**

**Q34.** Quel est l'intérêt d'`adoptedStyleSheets` ?
→ **Partager une seule feuille de style entre toutes les instances du composant, sans dupliquer de `<style>`.**

**Q35.** Que fait le contenu d'un `<template>` tant qu'il n'est pas cloné ?
→ **Rien : il est inerte (ni affiché, ni exécuté, ni chargé).** On l'utilise avec `template.content.cloneNode(true)`.

**Q36.** Dans `<game-hud><score-board slot="score"></score-board></game-hud>`, où s'affiche le `score-board` ?
→ **Dans le `<slot name="score">` du shadow DOM.** Le contenu léger est projeté dans le slot de même nom.

**Q37.** Que reçoit un `<slot>` sans attribut `name` ?
→ **Tout le contenu léger qui n'a pas de slot nommé.**

**Q38.** Quel est l'équivalent React d'un `<slot>` ?
→ **`children`.**

**Q39.** Un `CustomEvent` émis dans le Shadow DOM n'arrive pas à la page. Quelle option manque ?
→ **`composed: true`.** `composed: true` lui fait **traverser** le shadow DOM. `bubbles: true` le fait **remonter** vers les parents. En général, on met les deux.

**Q40.** Comment transporter une donnée dans un `CustomEvent` ?
→ **Dans `detail` : `new CustomEvent('game:score', { detail: { score: 3 } })`.**

**Q40 bis.** Pourquoi le moteur d'Arène émet‑il ses événements avec un émetteur typé, alors que c'est `main.ts` qui les transforme en `CustomEvent` ?
→ **Parce que le moteur ne doit pas connaître le DOM : il doit pouvoir tourner sur le serveur.**

**Q40 ter.** Qu'est‑ce que le natif laisse à ta charge, et que React règle ?
→ **Le rendu et la synchronisation données ↔ affichage.** Le natif sait encapsuler (Shadow DOM), composer (slots) et communiquer (CustomEvent).

---

## 2. React

**Q41.** Quelle est la différence entre impératif et déclaratif ?
→ **En impératif, je mets à jour le DOM moi‑même quand ça change. En déclaratif, je décris l'interface pour un état, et React calcule la différence.**

**Q42.** Que devient le JSX à la compilation ?
→ **Des appels de fonction.**

**Q43.** Que peut‑on mettre entre `{ }` en JSX ?
→ **Une expression (valeur, appel, ternaire, `map`).**

**Q44.** En JSX, on écrit :
→ **`className`.** De même : `onClick` et `htmlFor`.

**Q45.** Combien d'éléments racine un composant peut‑il renvoyer ?
→ **Un seul, ou un fragment `<>…</>`.**

**Q46.** Pourquoi un composant React doit‑il commencer par une majuscule ?
→ **C'est ce qui distingue `<Bonjour>` (un composant) de `<bonjour>` (une balise HTML).**

**Q47.** Les props d'un composant sont :
→ **Un objet en lecture seule, passé en paramètre.**

**Q48.** Que contient `children` ?
→ **Ce qui est écrit entre les balises du composant.**

**Q49.** Quel type utilise‑t‑on pour `children` ?
→ **`ReactNode`.** C'est tout ce que React sait afficher : un élément, du texte, un tableau ou `null`.

**Q50.** `const [count, setCount] = useState(0)` : quel est le type de `count` ?
→ **`number`, inféré de la valeur initiale.** Pas besoin d'écrire `useState<number>(0)`.

**Q51.** Quand faut‑il annoter `useState` ?
→ **Quand la valeur initiale ne suffit pas, par exemple `useState<Player | null>(null)`.**

**Q52.** Que se passe‑t‑il quand on appelle `setCount(count + 1)` ?
→ **La fonction composant est réexécutée (re‑render), puis React met à jour seulement ce qui diffère.**

**Q53.** Quand une fonction composant est‑elle réexécutée ?
→ **Quand son état ou ses props changent.**

**Q54.** Pourquoi une fonction composant doit‑elle être pure ?
→ **Elle est réexécutée à chaque rendu : un effet de bord dans le corps (un `fetch`, un timer) serait répété à chaque fois.**

**Q55.** Peut‑on appeler `useState` dans un `if` ?
→ **Non : les hooks s'appellent toujours au même niveau, jamais dans un `if` ou une boucle.**

**Q56.** Comment donne‑t‑on un gestionnaire d'événement en React ?
→ **Avec une fonction passée en prop : `onClick={() => f()}`.**

**Q57.** Dans un `onSubmit`, à quoi sert `e.preventDefault()` ?
→ **À empêcher le rechargement de la page par le navigateur.**

**Q58.** À quoi sert `key` dans une liste ?
→ **À ce que React retrouve chaque élément d'un rendu à l'autre.**

**Q59.** Quelle `key` choisir pour une liste de joueurs qu'on peut supprimer ?
→ **`p.id`, un identifiant stable.** L'index change quand la liste bouge, et les états se mélangent. Un `Math.random()` change à chaque rendu.

**Q60.** `players.push(p); setPlayers(players)` : que se passe‑t‑il ?
→ **Rien ne s'affiche : c'est la même référence, React ne voit pas de changement.**

**Q61.** Comment ajouter un joueur correctement ?
→ **`setPlayers([...players, p])`.**

**Q62.** Comment retirer le joueur `id` ?
→ **`setPlayers(players.filter((p) => p.id !== id))`.**

**Q63.** Comment inverser `ready` pour un joueur ?
→ **`setPlayers(players.map((p) => p.id === id ? { ...p, ready: !p.ready } : p))`.**

**Q64.** Qu'est‑ce qu'un champ contrôlé ?
→ **Un champ dont la valeur vient de l'état (`value={name}`) et qui met à jour l'état à chaque frappe (`onChange`).** L'état est la source de vérité.

**Q65.** Quel est l'avantage d'un champ contrôlé ?
→ **Validation, désactivation et remise à zéro se font sur l'état, pas sur le DOM.**

**Q66.** Deux composants frères ont besoin de la même donnée. Où met‑on l'état ?
→ **Dans l'ancêtre commun le plus proche.** C'est la remontée d'état.

**Q67.** Comment un enfant demande‑t‑il un changement d'état au parent ?
→ **Il appelle un callback reçu en prop (`onAdd`, `onRemove`).** Les données descendent par les props et remontent par les callbacks.

**Q68.** `canStart = players.every((p) => p.ready)`. Doit‑on en faire un état ?
→ **Non : c'est une valeur dérivée, calculée au rendu.** « Si ça se calcule, ça ne se stocke pas. »

**Q69.** Selon « Penser en React », c'est quoi l'état minimal ?
→ **Ce qui ne peut pas se calculer à partir du reste.**

**Q70.** Dans le Tic‑Tac‑Toe, que permet de faire « voyager dans le temps » ?
→ **Changer l'index dans un tableau d'états (l'historique).**

**Q71.** Que renvoie `fetch(url)` ?
→ **Une Promise : une valeur qui arrivera plus tard (ou une erreur).**

**Q72.** Que fait `await` ?
→ **Il suspend la fonction `async` jusqu'au résultat, sans bloquer la page.**

**Q73.** Que renvoie toujours une fonction `async` ?
→ **Une Promise.** Un `throw` dedans donne une promesse rejetée.

**Q74.** À quoi sert `useEffect` ?
→ **À synchroniser le composant avec l'extérieur (réseau, timers, abonnements, DOM impératif).**

**Q75.** Quand s'exécute un `useEffect(..., [])` ?
→ **Une fois, après le premier rendu (au montage).**

**Q76.** Quand s'exécute le nettoyage d'un effet ?
→ **Avant le prochain effet (quand une dépendance change) et au démontage.**

**Q77.** Tu dois remettre un formulaire à zéro quand la prop `userId` change. Que faire ?
→ **Mettre `key={userId}` sur le composant : React le remonte.**

**Q78.** Que se passe‑t‑il quand on modifie `ref.current` ?
→ **Aucun rendu.**

**Q79.** Pourquoi le StrictMode monte, démonte puis remonte‑t‑il les composants en dev ?
→ **Pour révéler les nettoyages incomplets (par exemple deux parties ou deux connexions en même temps).**

**Q80.** Pourquoi utiliser `useEffectEvent` pour un callback `onOver` reçu en prop ?
→ **Il est recréé à chaque rendu du parent : dans les dépendances, il relancerait l'effet. `useEffectEvent` donne une fonction stable qui lit toujours la dernière version.**

**Q80 bis.** Pourquoi `requestAnimationFrame` avec un accumulateur plutôt que `setInterval(…, 1000/120)` pour un jeu dans le navigateur ?
→ **`setInterval` dérive, saccade et continue dans un onglet caché. L'accumulateur garantit qu'un tick dure `tickMs`, quel que soit l'écran.**

**Q80 ter.** `useState(() => read(level))` : quand `read` est‑elle appelée ?
→ **Seulement au premier rendu (lecture paresseuse).**

**Q80 quater.** Pourquoi entourer `localStorage` d'un `try`/`catch` ?
→ **Il peut lever une erreur (navigation privée, quota) : il faut une valeur par défaut.**

**Q80 quinquies.** Comment React 19 passe‑t‑il une valeur à un Custom Element comme `<score-board value={3}>` ?
→ **En propriété si elle existe sur l'élément, sinon en attribut.**

**Q80 sexies.** Pourquoi faut‑il déclarer `'score-board'` dans `JSX.IntrinsicElements` ?
→ **Sinon TypeScript refuse la balise : « Property 'score-board' does not exist on type JSX.IntrinsicElements »**

---

## 3. WebSocket

**Q81.** Node, c'est :
→ **Le même JavaScript (moteur V8) sans navigateur : pas de `document` ni de `window`.**

**Q82.** Pourquoi HTTP ne suffit pas pour un jeu en temps réel ?
→ **Il ne sait pas pousser : c'est toujours le client qui demande.**

**Q83.** Quel est le défaut du polling ?
→ **Une latence égale à l'intervalle, et beaucoup de requêtes vides.**

**Q84.** Pourquoi les Server‑Sent Events ne conviennent pas à un jeu ?
→ **Ils ne vont que dans un sens (serveur → client).** C'est bien pour un fil d'actualité.

**Q85.** Comment une connexion WebSocket commence‑t‑elle ?
→ **Par une requête HTTP avec l'en‑tête `Upgrade: websocket`.** Ensuite, la connexion TCP reste ouverte.

**Q86.** Une fois la connexion WebSocket établie :
→ **Chacun envoie des messages quand il veut, dans les deux sens.**

**Q87.** Une page est servie en `https://`. Quelle adresse WebSocket faut‑il ?
→ **`wss://`.** `wss://` est obligatoire depuis une page `https://`.

**Q88.** Combien d'événements a l'objet `WebSocket` du navigateur ?
→ **4 : `open`, `message`, `close`, `error`.** Plus une méthode `send` et une propriété `readyState`.

**Q89.** Que se passe‑t‑il si on appelle `socket.send()` avant `onopen` ?
→ **Une erreur.** Il faut vérifier `readyState === WebSocket.OPEN`.

**Q90.** Côté serveur, combien de sockets y a‑t‑il ?
→ **Un par client connecté.**

**Q91.** Qu'est‑ce qu'une union discriminée dans le protocole ?
→ **Plusieurs types de messages qui ont un champ commun `type`, et un `switch` sur ce champ connaît chaque cas.**

**Q92.** Pourquoi le fichier du protocole est‑il dans `shared/` ?
→ **C'est un seul contrat, lu par le client et par le serveur.**

**Q93.** Pourquoi la validation est‑elle stricte côté serveur ?
→ **N'importe qui peut envoyer n'importe quoi sur `/ws`.**

**Q94.** Pourquoi la validation peut‑elle être plus légère côté client ?
→ **Le serveur est de confiance : on vérifie juste la forme.**

**Q95.** Dans la diffusion brute (relais), quel est le problème pour un jeu ?
→ **Chaque client calcule sa partie : elles divergent en quelques ticks, et la triche est libre.**

**Q96.** Dans un serveur autoritaire, que envoient les clients ?
→ **Des intentions (par exemple `turn`).** Le serveur calcule (`step`) et diffuse l'état.

**Q97.** Dans Arène en ligne, où se trouvent les règles du jeu ?
→ **Sur le serveur (le moteur de `shared/` tourne dans `Room.tick`), le client n'en contient aucune.**

**Q98.** Pourquoi le chat peut‑il se contenter d'un simple relais ?
→ **Il n'y a pas d'état partagé à calculer : chaque client garde sa liste, et elles se ressemblent.**

**Q99.** Qui est l'hôte d'une salle ?
→ **Le premier entré : c'est le seul qui lance la partie.**

**Q100.** Quand la présence est‑elle rediffusée ?
→ **À chaque changement (arrivée, départ, prêt, curseur…).**

**Q101.** Le réseau coupe. Que fait le client ?
→ **Il réessaie avec une attente croissante (1, 2, 4, puis 8 s au maximum), puis renvoie `join`.**

**Q102.** Pourquoi faut‑il renvoyer `join` après une reconnexion ?
→ **À la fermeture, le serveur a appelé `leave` : il nous a oubliés.**

**Q103.** Sur une même connexion WebSocket, les messages arrivent‑ils dans l'ordre ?
→ **Oui.** Mais **entre deux clients**, il n'y a aucune garantie : c'est le serveur qui ordonne.

**Q104.** Pourquoi diffuser l'état complet à chaque tick plutôt que les différences ?
→ **Un message perdu ou en double ne casse rien : le suivant remet tout d'aplomb.**

**Q105.** Un joueur envoie deux virages en moins d'un tick (120 ms). Que se passe‑t‑il ?
→ **Seul le dernier compte (`inputs[id] = direction`).** C'est le moteur qui décide, pas le clavier.

**Q105 bis.** Pourquoi `setInterval` est‑il acceptable côté serveur, alors qu'on l'évite côté client ?
→ **Il n'y a pas d'image à synchroniser sur le serveur.** `requestAnimationFrame` n'existe d'ailleurs pas sur Node.

**Q105 ter.** Qu'est‑ce que l'interpolation ?
→ **Dessiner l'état précédent et glisser vers le nouveau pendant un tick : c'est plus fluide, avec un tick de retard.**

**Q105 quater.** Qu'est‑ce que la prédiction côté client, et quel est son risque ?
→ **Appliquer localement son propre virage sans attendre le serveur, puis se réconcilier. Le risque est le « rubber‑banding »**

**Q105 quinquies.** Qu'apporte Socket.IO par rapport à WebSocket nu ?
→ **Reconnexion automatique, salles, accusés de réception, événements nommés et repli HTTP, au prix d'un protocole propre (client et serveur Socket.IO) et d'une dépendance de plus.**

**Q105 sexies.** En production, combien de services faut‑il pour Arène ?
→ **Un seul : le serveur Node sert le client construit et le WebSocket sur le même port.** Le port vient de la variable `PORT` fournie par l'hébergeur.

---

## 4. API de haut niveau

**Q106.** Quelle méthode suit la position en continu ?
→ **`watchPosition`.** On l'arrête avec `clearWatch(id)`.

**Q107.** En quelle unité est `coords.accuracy` ?
→ **Mètres.**

**Q108.** Quelles sont les 3 erreurs de la géolocalisation ?
→ **`PERMISSION_DENIED`, `POSITION_UNAVAILABLE`, `TIMEOUT`.**

**Q109.** Que fait l'option `enableHighAccuracy: true` ?
→ **Elle demande une position plus précise (le GPS), qui consomme plus de batterie.** `maximumAge` règle le cache, et `timeout` le délai maximum.

**Q110.** La géolocalisation ne marche pas sur `http://192.168.1.20:5173`. Pourquoi ?
→ **Il faut un contexte sécurisé (`https://` ou `localhost`). Sinon, c'est un refus silencieux.**

**Q111.** Quand faut‑il demander la position ?
→ **Au clic de l'utilisateur, quand il comprend à quoi elle sert.** Une invite non sollicitée est refusée.

**Q112.** Quelles sont les 3 règles de vie privée du cours ?
→ **À l'action, réversible, minimale.**

**Q113.** Pourquoi valider les bornes (lat entre −90 et 90, lon entre −180 et 180) côté serveur ?
→ **Une valeur hors bornes est un bug ou une attaque.**

**Q114.** Pourquoi `CircleMarker` plutôt que `Marker` dans Leaflet ?
→ **Il n'y a pas d'image d'icône à empaqueter, et la couleur du joueur se voit.**

**Q115.** Que renvoie `FitToPlayers`, et pourquoi ?
→ **`null` : c'est un composant qui ne rend rien et n'existe que pour son effet (recadrer la carte avec `useMap`).**

**Q116.** Pourquoi un calcul de 160 ms sur le thread principal fait‑il saccader le jeu ?
→ **Le JS, la mise en page, le dessin et le clavier partagent un seul thread : tant que le calcul tourne, rien d'autre ne se fait.** 50 ms représentent déjà 3 images perdues à 60 Hz.

**Q117.** Mettre ce calcul dans une fonction `async` règle‑t‑il le problème ?
→ **Non : l'asynchrone attend, il ne calcule pas en parallèle.** Il faut un Web Worker.

**Q118.** Un Web Worker peut‑il accéder à `document` ?
→ **Non : c'est un autre thread, sans DOM. Il calcule, il n'affiche pas.** Un import qui touche au DOM le fait planter au chargement.

**Q119.** Que fait `postMessage` avec les données ?
→ **Il les copie (clonage structuré) dans les deux sens.** Seul un `Transferable` (comme un `ArrayBuffer`) est **déplacé** sans copie, et la page n'y a alors plus accès.

**Q120.** Le Worker rend‑il le calcul des bots plus rapide ?
→ **Non : c'est le même `chooseAll`, simplement déplacé sur un autre thread. Le jeu reste fluide.** Contrepartie : les bots ont un tick de retard.

**Q120 bis.** Quel est l'équivalent, pour un Worker, de `socket.close()` ?
→ **`worker.terminate()`.** On l'appelle au nettoyage de l'effet.

**Q120 ter.** Pourquoi le message d'un worker n'a‑t‑il pas besoin d'être validé comme un message WebSocket ?
→ **Le type suffit : les deux bouts sont ton propre code, alors que l'autre bout d'un WebSocket est loin et pas forcément de confiance.**

**Q120 quater.** À quoi sert `new URL('./bots.worker.ts', import.meta.url)` ?
→ **À ce que Vite empaquette le worker comme un point d'entrée à part.**

**Q120 quinquies.** Combien de feuilles un bot explore‑t‑il à profondeur 6 ?
→ **3⁶ = 729.** Trois directions possibles à chaque coup, d'où 3^profondeur.

**Q120 sexies.** Quelle API permet de mettre le jeu en pause quand l'onglet est caché ?
→ **Page Visibility.**

**Q120 septies.** Quelle API dit si un élément est visible à l'écran (pour charger une carte seulement quand on la voit) ?
→ **IntersectionObserver.**

**Q120 octies.** Quelle forme ont toutes les API de haut niveau du cours ?
→ **Une permission (parfois), un événement ou une promesse, et un nettoyage.**