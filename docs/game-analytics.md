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

## Match record (version 1)

| Field | Meaning |
|---|---|
| `playerId`, `sessionId` | Random IDs |
| `matchNumber` | 1, 2, 3… per player |
| `startedAt` | ISO time of the first hit |
| `durationS` | Seconds of play, excluding time in a background tab |
| `difficulty` | `easy`, `medium`, `hard` |
| `input` | `mouse`, `touch`, `keyboard` (last one used) |
| `prediction` | Overlay was on at any point |
| `completed` | Someone reached 7 |
| `playerScore`, `cpuScore` | Final or abandoned score |
| `hits`, `reserves` | Player strikes; shot-clock re-serves |
| `goals` | Scorer, position across the goal mouth (0 left to 1 right), seconds |
| `zones` | Seconds the paddle spent in each cell of a 3×3 grid of the player's half |

A match starts at the player's first hit. Restarting, changing difficulty or leaving
the tab ends it with `completed: false`.

## Metrics

- **Win rate:** wins / completed matches, per difficulty, with a 95% Wilson interval.
- **Learning curve:** score margin (player − computer) by match number, completed only.
- **Weak spots:** goals conceded by left, centre and right third of the goal.
- **Paddle position:** share of play time in each grid cell.

Always show the number of matches behind a figure.

## Phases

1. Your stats, computed and stored only in the browser.
2. Everyone's stats: match records in Firestore. Needs a separate test project,
   security rules in the repo, and no writes from previews or staging.
3. A/B test with the prediction overlay randomly assigned; playstyle clustering.
   An assignment field will be added then, as a player's own toggle is not a fair test.
