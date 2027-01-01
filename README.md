# jordanpb portfolio

React and TypeScript, built with Vite and hosted on Firebase Hosting. Requires Node 20.19 or later.

| Command | What it does |
|---|---|
| `yarn start` | Dev server on http://localhost:3000 |
| `yarn test` | Run the tests once |
| `yarn build` | Type-check and build into `build/` |
| `yarn preview` | Serve the production build locally |

Pushing to a `feat/` or `fix/` branch deploys a public preview that lasts 1 day. The link is on the run summary in the Actions tab; re-run the job to bring it back.

Pushing to `dev` deploys a staging preview. Pushing to `master` deploys the live site.

Analytics settings are described in `.env.example`.
