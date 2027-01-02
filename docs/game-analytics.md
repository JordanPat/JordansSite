# Air hockey analytics: data spec

Visitors play, and the site shows what the data says about how they play.

## Questions

1. How often do players win at each difficulty?
2. Do players improve with more matches?
3. Where are they weak (goals conceded, where the paddle sits)?
4. Does input type (mouse, touch, keyboard) affect results?
5. Phase 3: does showing the computer's prediction help players win?

## Identity

A random player ID kept in `localStorage`, and a session ID kept in `sessionStorage`.
No IP address, name or other personal data is collected. This identifies a browser,
not a person: another device, cleared data or a private window looks like a new player.

## Match record (version 2)

| Field | Meaning |
|---|---|
| `playerId`, `sessionId` | Random IDs |
| `matchNumber` | 1, 2, 3… per player |
| `startedAt` | ISO time of the first hit |
| `durationS` | Seconds of play, excluding time in a background tab |
| `difficulty` | `gimme`, `easy`, `medium`, `hard`, `adaptive` |
| `input` | `mouse`, `touch`, `keyboard` (last one used) |
| `prediction` | Overlay was on at any point |
| `completed` | Someone reached 5 |
| `playerScore`, `cpuScore` | Final or abandoned score |
| `hits`, `reserves` | Player strikes; shot-clock re-serves |
| `shots` | Per strike: position, velocity, forward motion, seconds, outcome (`goal`, `returned`, `conceded`, `rehit`, `none`). Contacts within 0.25 s are one shot |
| `goals` | Scorer, position across the goal mouth (0 left to 1 right), seconds |
| `zones` | Seconds the paddle spent in each cell of a 3×3 grid of the player's half |

A match starts at the player's first hit. Restarting, changing difficulty or leaving
the tab ends it with `completed: false`.

## Metrics

- **Win rate:** wins / completed matches, per difficulty, with a 95% Wilson interval.
- **Learning curve:** score margin (player − computer) by match number, completed only.
- **Weak spots:** goals conceded by left, centre and right third of the goal.
- **Paddle position:** share of play time in each grid cell.

- **Aggression (0–100):** equal-weight average of front-third time (50% = 100),
  hits per minute (30 = 100), mean shot speed (850 px/s = 100) and share of hits
  moving forward. Needs 5 shots. The scales are first guesses to revisit with data.
  To validate: compare with results within one difficulty; the link is only a
  correlation, since the score can change how someone plays.
- **Win chance:** points are independent with probability p = (won + 2) / (played + 4);
  the chance of reaching 5 first follows. Ignores difficulty and play style.
- **Adaptive opponent:** your shot speed sets its paddle speed (170–430), attack
  rate how eagerly it chases (220–520), front-third time where it waits, left/right
  time its side, and lunging how far it drives through the puck. Medium until 5 shots.
- **Expected goals (planned):** probability a shot scores, fitted from `shots`
  once there is enough data. Own goals and shots hit backwards stay in the record.

Always show the number of matches behind a figure.

## Shared records

Players can turn sharing off. A shared match is one document in `matches`: the scalar
fields above, `detail` (goals, zones and up to 400 shots as JSON) and a server-set
`createdAt`. The panel reads the 200 most recent.

- Anyone can add or read records; nobody can change or delete them from a browser.
- Rules check shape and size only, so invented results are possible. Readers of the
  data validate each record. App Check would raise the bar if it becomes a problem.
- The aggression comparison uses one score per player and needs 5 other players.
- Live data is in `jordanportfoliosite`; staging and previews use `jordanportfoliosite-test`.

Deploy rules with `npx firebase-tools@13 deploy --only firestore:rules -P <project ID>`.

## Phases

1. Your stats, computed and stored only in the browser.
2. Everyone's stats: match records in Firestore. Needs a separate test project,
   security rules in the repo, and no writes from previews or staging.
3. A/B test with the prediction overlay randomly assigned; playstyle clustering.
   An assignment field will be added then, as a player's own toggle is not a fair test.
