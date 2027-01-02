// Shares match records through Firestore's REST API, so the Firebase SDK isn't needed.
// The project ID and web API key are public; firestore.rules is what protects the data.
import { LEVELS } from './physics';
import type { Match, Shot } from './stats';

export interface Config {
  projectId: string;
  apiKey: string;
}

const { VITE_FIREBASE_PROJECT_ID: projectId, VITE_FIREBASE_API_KEY: apiKey } = import.meta.env;
/** Null when the build has no database, as in local development. */
export const config: Config | null = projectId && apiKey ? { projectId, apiKey } : null;

const OPT_OUT = 'hockey.share';
const MAX_SHOTS = 400;

export function isSharing(): boolean {
  try {
    return localStorage.getItem(OPT_OUT) !== 'off';
  } catch {
    // If the choice can't be remembered, don't share.
    return false;
  }
}

export function setSharing(on: boolean) {
  try {
    localStorage.setItem(OPT_OUT, on ? 'on' : 'off');
  } catch {
    /* sharing stays off */
  }
}

const root = ({ projectId }: Config) => `projects/${projectId}/databases/(default)/documents`;
const url = (c: Config, method: string) =>
  `https://firestore.googleapis.com/v1/${root(c)}:${method}?key=${c.apiKey}`;

type Value = { stringValue?: string; integerValue?: string; booleanValue?: boolean };

const STRINGS = ['playerId', 'sessionId', 'startedAt', 'difficulty', 'input'] as const;
const INTEGERS = ['v', 'matchNumber', 'durationS', 'playerScore', 'cpuScore', 'hits', 'reserves'] as const;
const BOOLEANS = ['prediction', 'completed'] as const;

export function toFields(match: Match): Record<string, Value> {
  const fields: Record<string, Value> = {};
  for (const key of STRINGS) fields[key] = { stringValue: match[key] };
  for (const key of INTEGERS) fields[key] = { integerValue: String(match[key]) };
  for (const key of BOOLEANS) fields[key] = { booleanValue: match[key] };
  const { goals, zones, shots = [] } = match;
  fields.detail = { stringValue: JSON.stringify({ goals, zones, shots: shots.slice(0, MAX_SHOTS) }) };
  return fields;
}

const finite = (...values: unknown[]) => values.every((v) => Number.isFinite(v));

/** Anyone can write to the database, so every record read back is checked. */
export function fromFields(fields: Record<string, Value>): Match | null {
  try {
    const record: Record<string, unknown> = {};
    for (const key of STRINGS) record[key] = fields[key].stringValue;
    for (const key of INTEGERS) record[key] = Number(fields[key].integerValue);
    for (const key of BOOLEANS) record[key] = fields[key].booleanValue === true;
    const match = record as unknown as Match;
    if (match.v !== 2 || !LEVELS.includes(match.difficulty)) return null;
    if (!finite(...INTEGERS.map((key) => match[key]))) return null;

    const { goals, zones, shots } = JSON.parse(fields.detail.stringValue ?? '');
    if (zones.length !== 9 || !finite(...zones)) return null;
    return {
      ...match,
      zones,
      goals: (goals as Match['goals']).filter(
        (g) => (g?.scorer === 'player' || g?.scorer === 'cpu') && finite(g.x) && g.x >= 0 && g.x <= 1,
      ),
      shots: (shots as Shot[]).filter((s) => finite(s?.x, s?.y, s?.vx, s?.vy) && typeof s.lunge === 'boolean'),
    };
  } catch {
    return null;
  }
}

/** Best effort: a failed upload never interrupts the game. True if the match was stored. */
export async function shareMatch(match: Match, c: Config | null = config): Promise<boolean> {
  if (!c || !isSharing()) return false;
  const id = `${match.sessionId}-${match.matchNumber}`;
  try {
    const response = await fetch(url(c, 'commit'), {
      method: 'POST',
      keepalive: true, // lets the request finish if the page is closing
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        writes: [
          {
            update: { name: `${root(c)}/matches/${id}`, fields: toFields(match) },
            updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }],
            currentDocument: { exists: false },
          },
        ],
      }),
    });
    return response.ok;
  } catch {
    return false; // offline or blocked
  }
}

/**
 * How many matches have been shared. The rules cap a listing at 200, so this pages through
 * them, one database read per match. Keep a running total instead if traffic grows.
 */
export async function countMatches(c: Config): Promise<number> {
  let total = 0;
  let pageToken = '';
  do {
    const page = pageToken && `&pageToken=${encodeURIComponent(pageToken)}`;
    const response = await fetch(
      `https://firestore.googleapis.com/v1/${root(c)}/matches?pageSize=200&mask.fieldPaths=v${page}&key=${c.apiKey}`,
    );
    if (!response.ok) throw new Error(`Firestore returned ${response.status}`);
    const body: { documents?: unknown[]; nextPageToken?: string } = await response.json();
    total += body.documents?.length ?? 0;
    pageToken = body.nextPageToken ?? '';
  } while (pageToken);
  return total;
}

/** The 200 most recent matches from all players. */
export async function loadEveryone(c: Config): Promise<Match[]> {
  const response = await fetch(url(c, 'runQuery'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: 'matches' }],
        orderBy: [{ field: { fieldPath: 'createdAt' }, direction: 'DESCENDING' }],
        limit: 200,
      },
    }),
  });
  if (!response.ok) throw new Error(`Firestore returned ${response.status}`);
  const rows: { document?: { fields: Record<string, Value> } }[] = await response.json();
  return rows.flatMap((row) => {
    const match = row.document && fromFields(row.document.fields);
    return match ? [match] : [];
  });
}
