<p align="center">
  <img src="assets/branding/cover.webp" width="840" alt="VideoLingua Kids — project cover artwork">
</p>

<h1 align="center"><img src="assets/branding/logo.svg" width="44" alt=""> VideoLingua Kids</h1>
<p align="center"><b>English practice for Spanish-speaking kids</b></p>
<p align="center">
  <img src="https://img.shields.io/badge/React-FFB6D9?style=for-the-badge&logo=react&logoColor=8B315E" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-EED9FF?style=for-the-badge&logo=typescript&logoColor=6446A1" alt="TypeScript">
  <img src="https://img.shields.io/badge/Prototype-FFB6D9?style=for-the-badge" alt="Prototype">
</p>

## 🌷 A lesson in four steps

A child spots the tiger in a jungle scene, reads *He has black stripes*, answers *Who has black stripes?*, then writes and says a sentence. Profe Búho keeps track of the four activities. The interface and hints are in Spanish.

<p align="center">
  <a href="docs/classroom.webp"><img src="docs/classroom.webp" width="74%" alt="Desktop classroom with a jungle story, four activities and three other lessons"></a>
  <a href="docs/mobile.webp"><img src="docs/mobile.webp" width="21%" alt="Mobile reading view showing a tiger with English and Spanish captions"></a>
</p>

| Activity | How it works |
| --- | --- |
| Watch or read | Four illustrated, 30-second stories cover animals, the ocean, colors and food. Pause, seek or step through six bilingual lines per story. A local English voice can read along. |
| Quiz | Three comprehension questions per story, an optional Spanish hint, immediate feedback and a retry button. |
| Write | Short, rule-based hints explain common mistakes. This check covers a few grammar and punctuation patterns only. |
| Speak | Listen and repeat, or type the phrase from memory. Word matching measures the transcript, not accent or pronunciation quality. |

**Mi progreso** shows the best quiz score for each lesson. Each correct answer in that best attempt earns a star. Reading, writing and speaking each award one star at most. A perfect quiz completes that part of the mission. The built-in stories work without API keys, a Google account or a microphone.

## Run locally

Use Node.js 24 and npm from the project root.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Try **Animales de la selva**, turn on **Español** and press **Frase siguiente**. Finish the reading or choose another activity from **Tu misión**.

```sh
npm run check
npm audit
npm run preview
```

`check` runs TypeScript, ESLint, Vitest and a production build. The local preview serves the built worker on [127.0.0.1:4173](http://127.0.0.1:4173). Rebuild after changing source or build flags.

## Add a video with an adult

1. Review a video before sharing it with a child. In **Añadir video**, paste a YouTube URL or its 11-character ID.
2. To create a quiz, provide two or more distinct English lines. Use varied vocabulary and at least three words per line. Add a Spanish translation after a vertical bar if you wish.

   ```text
   The green turtle swims. | La tortuga verde nada.
   Little fish swim together. | Los pececitos nadan juntos.
   A starfish lives on the ocean floor. | Una estrella de mar vive en el fondo del océano.
   ```

3. Confirm that you reviewed the material. The app keeps up to 30 usable lines and makes two or three fill-in-the-blank questions from those lines. SRT text is accepted. Timestamps are discarded, so you advance the practice cards by hand.

The app does not fetch transcripts. With the player enabled, a link alone gives you the video, writing and speaking practice. Without the player, add text to create a reading lesson. Quizzes are never borrowed from another topic.

**Production builds disable external playback by default.** In local development, the player connects to YouTube only when you click **Cargar video**. Before enabling playback on a published child-directed site, read the [privacy and release notes](SECURITY.md). The four included lessons need no external video service.

## Project map

| Location | Responsibility |
| --- | --- |
| [Classroom](src/components/Classroom.tsx) | Navigation, lesson selection and progress |
| [Player](src/components/Player.tsx) | Illustrated reader, practice cards and optional YouTube frame |
| [Activities](src/components/Activities.tsx) | Quizzes, writing hints and speaking practice |
| [Family](src/components/Family.tsx) | Video import, removal and progress reset |
| [Lesson data](src/data/lessons.ts) | Bilingual stories, prompts and answers |
| [Local services](src/lib) | Input validation, storage migration, speech and HTTP security headers |
| [Tests](src/test) | Learning flow, permissions, scoring, input validation and storage |

The app uses React, TypeScript, TanStack Start and Vite with a Nitro worker build. Illustrations are generated for the lessons. [Nunito](public/fonts/OFL.txt) is served locally under the SIL Open Font License.

<p align="center">Built by <a href="https://github.com/Niccielikestocode">Nicolle Useche</a> 🌷</p>
