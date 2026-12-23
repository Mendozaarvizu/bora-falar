# Bora Falar

Bora Falar is a Brazilian Portuguese learning app that runs in the browser. It teaches by immersion: the whole interface is in Portuguese, with notes on European Portuguese where the two differ. It is built for a Spanish speaker, so it points out "portunhol" mistakes.

## What's in it

- **Trilha (path):** lessons grouped by CEFR level (A1, A2, …). Each lesson has recognition exercises, typed answers, "Monte a frase" sentence building, and review words from earlier lessons. A2 also offers **Caminho opcional B** (Optional Path B), a separate 12-chapter path that does not count toward finishing the level.
- **Cartões:** spaced-repetition flashcards in rounds of 20, with the word shown in an example sentence.
- **Ouvir:** short AI-written stories with comprehension questions (6 built-in stories as a fallback), minimal pairs, "Repita comigo", quick dictation, and "Fale a diferença" (say both words of a pair and see which one speech recognition heard).
- **Sons e gramática:**
  - *Trilha de sons:* a pronunciation path (8 units).
  - *Gramática:* grammar topics that unlock as you finish path lessons, with a practice quiz for each topic.
  - A search box covers both, and each lesson links to its grammar pages.
- **Conversa:** role-play chats with an AI partner matched to your level.
- **Meus erros:** mistakes from lessons, quizzes and sound exercises, gathered for review.
- **Progress:** XP, streaks, goals, and badges.

## How it runs

Plain HTML and JavaScript, with no build step and no dependencies. `index.html` loads the scripts in order.

| Files | Purpose |
|---|---|
| `data-*.js` | Content: lessons, levels, sounds, grammar, quiz questions |
| `core.js` | State, saving, home screen, profile |
| `lessons.js` | Path and lesson exercises |
| `practice.js` | Flashcards, dictation, listening drills |
| `sons.js`, `trilha-sons.js` | Sound lab and pronunciation path |
| `gramatica.js` | Grammar section and quizzes |
| `escuta.js` | Short listening stories |
| `chat.js` | AI conversation (starts the app) |
| `tutor.js` | Weak points, AI-written practice, "Por quê?" explanations |
| `voz.js` | Speech recognition (speaking exercises, spoken chat) and the voice test |
| `pares.js` | "Fale a diferença" speaking check for minimal pairs |
| `music.js` | Background music player (no tracks yet; the button stays hidden until some are added) |

The app is published as a Claude artifact. It uses the artifact runtime (`window.claude`) for AI features and for syncing progress across devices. Without that runtime, lessons, cards, and drills still work and progress is kept in `localStorage`. AI stories and chat are unavailable. Speech uses the browser's built-in voices.

To try it locally, serve the folder with any static file server and open `index.html`:

```bash
python3 -m http.server 8000
```

## Content notes

- Lesson text, exercises, grammar explanations, and quiz questions were written for this app.
- Optional Path B follows the chapter topics of a commercial A2 Portuguese course book. Its lessons, sentences, and exercises were written for this app and do not reproduce the book's text.

## License

The code and content are under the [MIT License](LICENSE), **except** `data-path-b-1.js`, `data-path-b-2.js` and `data-path-b-3.js` (Optional Path B).

Those files are not licensed, and all rights are reserved. Leave them out when reusing this repository, for example as training data. The rest of the app is built to work without them; Path B just won't appear.
