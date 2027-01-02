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

const repo = 'https://github.com/JordanPat/JordansSite/blob/master';

export const caseStudies: CaseStudy[] = [
  {
    id: 'game-analytics',
    title: 'Behavioral analytics for a browser game',
    summary: 'Instrumenting an air hockey demo to show the path from raw events to explained metrics.',
    problem:
      'Show data and ML engineering in a form a visitor can try: play a game, then see what the data says about how they played and how each number is worked out.',
    constraints: [
      'A static site with no application server.',
      'No personal data, and no cost beyond free tiers.',
      'Little traffic, so every figure has to be honest about small samples.',
    ],
    role: 'Product direction, design decisions and review. Implemented with Claude Code as a coding assistant.',
    architecture: [
      'A physics simulation, separate from the interface, emits events',
      'A recorder builds one versioned record per match, with a row per shot',
      'Records are kept in the browser and shared through Firestore’s REST API',
      'Security rules check writes, and every record is checked again on read',
      'Metrics are computed in the browser and explained on flip cards',
    ],
    decisions: [
      {
        choice: 'A random ID in the browser instead of IP addresses',
        tradeoff: 'Avoids collecting personal data, but counts one person on two devices as two players.',
      },
      {
        choice: 'Firestore’s REST API instead of the Firebase SDK',
        tradeoff: 'A much smaller download, with record encoding written and tested by hand.',
      },
      {
        choice: 'Explainable statistics before trained models',
        tradeoff: 'Useful from the first match. Expected goals and similar models wait for enough shots.',
      },
      {
        choice: 'Separate test and live databases',
        tradeoff: 'Test plays stay out of visitors’ numbers, at the cost of a second project to maintain.',
      },
    ],
    outcome:
      'A working pipeline covering instrumentation, storage, validation and presentation. There is not yet enough real play to draw conclusions about players.',
    next: 'A nearest-neighbor opponent and an expected goals model, tested on whole matches held out from training.',
    links: [
      { label: 'Play the demo', url: '#demo' },
      { label: 'Data spec', url: `${repo}/docs/game-analytics.md` },
      { label: 'Source', url: `${repo}/src/game` },
    ],
  },
];
