<p align="center">
  <img src="assets/branding/cover.webp" width="840" alt="VideoLingua Kids — project cover artwork">
</p>

<h1 align="center"><img src="assets/branding/logo.svg" width="44" alt=""> VideoLingua Kids</h1>
<p align="center"><b>Video-based English learning prototype</b></p>
<p align="center">
  <img src="https://img.shields.io/badge/React-FFB6D9?style=for-the-badge&logo=react&logoColor=8B315E" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-EED9FF?style=for-the-badge&logo=typescript&logoColor=6446A1" alt="TypeScript">
  <img src="https://img.shields.io/badge/Prototype-FFB6D9?style=for-the-badge" alt="Prototype">
</p>

## 🌷 Overview

VideoLingua Kids is an educational web prototype for practicing English through video, interactive questions, writing and speech exercises.

The repository contains a React/TypeScript application built with TanStack Start and Vite, including sample lessons and integrations that require external service configuration.

## Main components

| Component | Purpose |
| --- | --- |
| Video and lesson interface | Select a lesson, load a YouTube video and navigate captions |
| Questions | Practice comprehension and track answers |
| Writing practice | Request feedback, with Gemini integration and local feedback logic |
| Voice lab | Practice speaking with browser speech recognition where supported |
| Quiz generation | Server-side quiz generation from available video lesson content |

## Code organization

- `src/routes/index.tsx` — Main learning interface.
- `src/data/lessons.ts` — Sample topics and lesson data.
- `src/lib/english.ts` — English practice and video/feedback utilities.
- `src/lib/video-quiz.server.ts` — Server-side quiz generation.
- `src/test/` — Application routing tests.

## Run locally

Use a compatible Node.js environment and install dependencies with the repository lockfile.

```bash
npm ci
npm run dev
```

Other available commands include `npm run build`, `npm run lint` and `npm test`.

External integrations require appropriate Google configuration and API access. Never commit an API key or OAuth client secret. A browser OAuth client ID is a public identifier; configure authorized origins for the environment where the app runs.

## Status

Learning prototype. The source includes the components listed above; a fresh production deployment and end-to-end integration checks have not been verified in this documentation update.

<p align="center">Built by <a href="https://github.com/Niccielikestocode">Nicolle Useche</a> 🌷</p>
