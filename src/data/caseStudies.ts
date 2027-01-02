// Public site: no employer details here unless they have been cleared.
export interface CaseStudy {
  id: string;
  title: string;
  summary: string;
  problem: string;
  constraints: string[];
  role: string;
  architecture: string[];
  decisions: { choice: string; tradeoff: string }[];
  outcome: string;
  next: string;
  links: { label: string; url: string }[];
}

const repo = 'https://github.com/JordanPat/JordansSite/blob/dev';

export const caseStudies: CaseStudy[] = [
  {
    id: 'game-analytics',
    title: 'Analytics for the air hockey demo',
    summary: 'How matches in the browser game become stats a player can check.',
    problem:
      'I wanted to show my data science and analytics work with something a visitor can try. You play a match, look at your stats and read how each one is calculated.',
    constraints: [
      'The site is static, with no application server.',
      'I didn’t want to collect personal data or pay for infrastructure.',
      'Traffic is low, so small samples have to be obvious.',
    ],
    role: 'I set the direction, made the design decisions and reviewed the results. The code was written with Claude Code.',
    architecture: [
      'The physics simulation emits events and knows nothing about the interface.',
      'A recorder turns them into one versioned record per match, with a row per shot.',
      'Records stay in the browser and, unless you opt out, go to Firestore over its REST API.',
      'Database rules check each write, and the site checks each record again when reading it.',
      'The browser computes the metrics.',
    ],
    decisions: [
      {
        choice: 'Random IDs, no IP addresses',
        tradeoff: 'I collect no personal data. Someone on two devices counts as two players.',
      },
      {
        choice: 'No Firebase SDK',
        tradeoff: 'The download is much smaller, and I have to encode and test records myself.',
      },
      {
        choice: 'Simple statistics first',
        tradeoff: 'They work from the first match. Expected goals has to wait until there are enough shots.',
      },
      {
        choice: 'A separate test database',
        tradeoff: 'My test games stay out of visitors’ numbers, but there is a second project to maintain.',
      },
    ],
    outcome:
      'Recording, storage, validation and display work end to end in testing. There hasn’t been enough real play to say anything about players yet.',
    next: 'A nearest-neighbor opponent and an expected goals model, both tested on matches held out from training.',
    links: [
      { label: 'Play the demo', url: '#demo' },
      { label: 'Data spec', url: `${repo}/docs/game-analytics.md` },
      { label: 'Source', url: `${repo}/src/game` },
    ],
  },
];
