# Meeting Agent Web

An Expo Router and React Native Web starter using the Meeti![alt text](image.png)ng Agent design system. The welcome screen opens at `/`. Its sign-in and sign-up controls explain availability while authentication is pending. Open `/playground` directly for the sample meeting workflow. It previews an invitation without sending one and renders sample notes, a workflow diagram, and a PDF.

## Run locally

Use Node.js 24 or newer and Bun 1.4.5.

```sh
cd app-react
bun install --frozen-lockfile
bun run start
```

Expo prints the local development URL. To build and preview the production site:

```sh
bun run build
bun run preview
```

Open `http://localhost:4173`. The build produces static files in `dist/`. On a production static host, map `/app` and `/app/` to `app.html`, and `/meetings` and `/meetings/` to `meetings.html`. Keep query strings intact so legacy links can reach the client-side redirect. Other pages use the host's standard clean-URL support.

## Checks

```sh
bun run lint
bun run typecheck
bun run test
```

## Project layout

- `src/app/` holds the Expo Router stack and routes.
- `src/components/` holds the product primitives, browser dialog, artwork, and lazy attachment previews.
- `src/features/invitations/` owns the meeting-link schema.
- `global.css` maps the Meeting Agent tokens to Tailwind, Uniwind, and HeroUI Native. Update theme values here and consult [DESIGN.md](DESIGN.md) when extending the playground.

The notes, workflow, and PDF use bundled fixtures. Add a separate validation and sanitization boundary before connecting user-supplied documents or Markdown. See [UPSTREAM-PARITY.md](UPSTREAM-PARITY.md) for the source revision and the browser adaptations.
