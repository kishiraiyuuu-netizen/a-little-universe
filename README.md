# A Little Universe Called You

A personalized, responsive digital love gift from Jian to Cha. Explore the notes, open the letter, discover all twenty stars, and keep the little reminders at your own pace.

## Run locally

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Vite prints a local URL (usually `http://localhost:5173/a-little-universe/`). To create and preview the production build:

```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages

The repository includes `.github/workflows/deploy.yml`. It builds the site and publishes `dist/` to GitHub Pages whenever a commit is pushed to `main`, or when the workflow is run manually.

1. Push the project to the `main` branch of `kishiraiyuuu-netizen/a-little-universe`.
2. In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
3. Open **Actions → Deploy to GitHub Pages** and wait for both jobs to complete successfully.
4. The public URL will be **https://kishiraiyuuu-netizen.github.io/a-little-universe/**.

The Vite base path is set to `/a-little-universe/`, including the favicon and generated assets. GitHub Pages publishes the static build; no server, account, personal data, or analytics are required.

## Personalization

- Website copy, the appreciation cards, the twenty star messages, letter, time capsule, and year note live in `src/data/content.ts`.
- Layout and interactive section behavior live in `src/App.tsx`; visual styles and responsive behavior live in `src/styles.css`.
- To add optional background music, provide a properly licensed audio file at `public/music.mp3`, then replace the disabled music control in `src/App.tsx` with an audio player that references `${import.meta.env.BASE_URL}music.mp3`. Sound is intentionally never autoplayed.
- The social preview artwork is `public/social-card.svg`; the favicon is `public/favicon.svg`.

## Accessibility and performance

The site supports keyboard-operable controls, visible focus states, reduced-motion preferences, touch interactions, responsive layouts, and a lightweight CSS/SVG star field. The music control remains disabled until a licensed track is added.
