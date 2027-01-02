// All resume text lives here, so updating the CV doesn't mean editing layout.
// This repo and site are public: no phone numbers, references or internal employer details.
import siteImages from '../siteImages.json';

export const profile = {
  name: 'Jordan P. Barrilleaux',
  headline: 'AI/ML Engineering Lead, agentic systems and data infrastructure',
  email: 'Jordanpbarrilleaux@gmail.com',
  github: 'https://github.com/JordanPat',
  linkedin: 'https://www.linkedin.com/in/jordan-barrilleaux-engineer',
};

// Takes the career length, which is worked out in the visitor's browser.
export const summary = (years: number) =>
  `I’ve worked in software, data and ML engineering for ${years}+ years. At Booz Allen Hamilton I’m the sole architect and primary author of an agentic AI system on Amazon Bedrock, where people review what the agents produce. I also manage three engineers and I’m my program’s point of contact for agentic AI. Before that, at Astrion, I made ingest of a high-volume data source 50x faster.`;

export const skills = [
  { group: 'Agentic AI', items: 'LangGraph, Amazon Bedrock (Claude, Nova), Model Context Protocol (MCP), LiteLLM, CrewAI, agent evaluation, human-in-the-loop design, Claude Code' },
  { group: 'ML', items: 'NLP (NER, entity resolution), SparkNLP, clustering, supervised learning, scikit-learn; working knowledge of PyTorch, TensorFlow and reinforcement learning' },
  { group: 'Data', items: 'Databricks, Apache Spark, Airflow, Kafka, FastAPI, dbt' },
  { group: 'Cloud and DevOps', items: 'AWS (ECS Fargate, Lambda, RDS, IAM, Secrets Manager, CloudWatch), Terraform, Docker, OpenShift, Helm, GitLab CI/CD, GitHub Actions' },
  { group: 'Languages', items: 'Python, SQL, Scala, TypeScript, JavaScript, C++' },
];

export interface Role {
  company: string;
  title: string;
  dates: string;
  tags: string[];
  bullets: string[];
}

export const experience: Role[] = [
  {
    company: 'Booz Allen Hamilton',
    title: 'AI/ML Engineering Lead',
    dates: 'October 2025 – Present',
    tags: ['LangGraph', 'Amazon Bedrock', 'MCP', 'Python', 'AWS', 'Terraform', 'CI/CD', 'Apache Spark', 'Databricks', 'Scala', 'NLP', 'Machine Learning'],
    bullets: [
      'Sole architect and primary author of a multi-agent LangGraph system on Amazon Bedrock. It turns tickets into design pages, story breakdowns and merge requests for people to review. It runs in production and is used in PI planning, with mostly positive early results on time saved.',
      'Manage three software and data science engineers, and give technical direction and code review beyond my own reports.',
      'Direct the modernization of Scala, Python, Spark and Databricks pipelines.',
      'Built MCP servers that connect the agents to our development tools. Each agent role gets its own restricted set.',
      'Designed a fail-closed dry-run mode. It intercepts agent writes and logs each one as an auditable event.',
      'Put a LiteLLM model gateway on ECS Fargate with Terraform to track usage and spend.',
      'Wrote reusable GitLab CI/CD templates and added type-check, pre-commit and test gates.',
      'Wrote architecture decision records, most of the platform’s tests and its guardrails for AI-assisted development.',
      'Got an indexing data model refactor approved. In pre-production tests it shrank the index and sped up ingestion with no query-latency regression.',
      'Owned a production named entity recognition (NER) pipeline in PySpark and SparkNLP that processed several million records.',
    ],
  },
  {
    company: 'Astrion',
    title: 'Data Engineer / Data Scientist',
    dates: 'April 2024 – October 2025',
    tags: ['Python', 'Airflow', 'FastAPI', 'Machine Learning'],
    bullets: [
      'Led three data engineers through architecture changes and added ML to existing pipelines.',
      'Made ingest of a high-volume data source 50x faster, which unblocked downstream analytics.',
      'Designed and deployed a microservices ETL platform on Apache Airflow that pulls from multiple sources.',
      'Used clustering and supervised learning to match and correlate entities across sources.',
      'Built FastAPI retrieval services and tuned relational and graph databases.',
      'Set up test-driven development and a modular test suite for internal Python libraries and ETL components.',
    ],
  },
  {
    company: 'Lockheed Martin',
    title: 'Full Stack Engineer',
    dates: 'June 2021 – April 2024',
    tags: ['Docker', 'OpenShift', 'Helm', 'CI/CD', 'Kafka'],
    bullets: [
      'Deployed cloud services with OpenShift, Helm and Docker in a regulated production environment.',
      'Built an API test suite for CI/CD deployment and configuration checks.',
      'Implemented Apache Kafka data streaming across distributed network nodes.',
    ],
  },
  {
    company: 'Lockheed Martin',
    title: 'Software Engineer',
    dates: 'June 2019 – April 2021',
    tags: ['Java'],
    bullets: [
      'Wrote authentication and messaging components in Java.',
      'Was Scrum Master for system-level integration, working with architects and customers.',
    ],
  },
  {
    company: 'Dynetics',
    title: 'Reverse Engineer',
    dates: 'July 2018 – June 2019',
    tags: ['Unity', 'C++'],
    bullets: [
      'Built a cyber threat detection UI in Unity and aerospace models in C++.',
    ],
  },
  {
    company: 'Vertiv',
    title: 'Firmware Engineer',
    dates: 'May 2016 – May 2017',
    tags: ['C++', 'IoT'],
    bullets: [
      'Led an intern team building a C++ business dashboard, and added IoT sensors for data center monitoring.',
    ],
  },
];

export interface Talk {
  title: string;
  detail: string;
  points?: string[];
  link?: { label: string; url: string };
}

export const speaking: Talk[] = [
  {
    title: 'Trust Lives in the Harness: Enabling Agentic AI in Regulated Environments',
    detail: 'Co-presenter, AI Huntsville 2027 AI Symposium (upcoming, January 2027)',
    points: [
      'Limiting what agents are able to do',
      'Keeping control flow in code instead of prompts',
      'Recording runs so failures can be traced',
      'Testing that safeguards actually work',
      'A checklist for checking an agentic system’s controls',
    ],
  },
  {
    title: 'AI Code Assistant Best Practices',
    detail: 'Presenter, knowledge share contract program',
    points: [
      'What different models cost and how to choose one',
      'Using commit hooks and CI/CD gates to keep repositories clean',
      'Prompting techniques, including ideas from Felix Rieseberg’s post on being more ambitious',
      'Managing context in Claude Code with CLAUDE.md and session hooks',
      'Running several agents with tmux and Git worktrees',
    ],
    link: {
      label: 'Rieseberg: How to be more ambitious',
      url: 'https://felixrieseberg.com/how-to-be-more-ambitious-a-tutorial-for-humans-with-models/',
    },
  },
];

export const school = 'University of Alabama in Huntsville';

// `projects` holds titles from the list below; a test checks that they match.
export const education = [
  {
    degree: 'M.S., Computer Science, Data Science Concentration',
    short: 'M.S. Computer Science (Data Science)',
    projects: ['Cell Culture Image Classification'],
  },
  {
    degree: 'B.S., Computer Engineering',
    short: 'B.S. Computer Engineering',
    projects: ['Reinforcement Learning Air Hockey Player', 'DSP Instrument Tuner', 'Pillow Fluffer 2000'],
  },
];

export interface Project {
  title: string;
  description: string;
  tags: string[];
  details?: string[];
  links?: { label: string; url: string }[];
  images?: string[];
}

export const projects: Project[] = [
  {
    title: 'Reinforcement Learning Air Hockey Player',
    description: 'A physical air hockey player. The learning agent was trained in OpenAI Gym and sees the table through a camera.',
    tags: ['Machine Learning', 'Python', 'OpenCV', 'PyTorch', 'TensorFlow'],
    details: ['Machine learning paddle arm built with TensorFlow and Python', 'PID-controlled opponent paddle', 'Computer vision puck tracking with OpenCV', 'Arduino-controlled servo system'],
    links: [
      { label: 'Play the browser demo', url: '#demo' },
      { label: 'Analytics case study', url: '#case-studies' },
      { label: 'Source', url: 'https://github.com/ChargerAirHockey?tab=repositories' },
    ],
    images: siteImages.mlAirHockey,
  },
  {
    title: 'Cell Culture Image Classification',
    description: 'Classifying cell culture images with PyTorch and OpenCV.',
    tags: ['Machine Learning', 'Python', 'PyTorch', 'OpenCV'],
  },
  {
    title: 'DSP Instrument Tuner',
    description: 'An instrument tuner in Python that finds pitch with an FFT, using NumPy.',
    tags: ['Python'],
  },
  {
    title: 'Cross-Platform Timer App',
    description: 'A timer app in React Native and Firebase. Starting a timer takes as few as two taps.',
    tags: ['React Native'],
    links: [{ label: 'Source', url: 'https://github.com/JordanPat/twoTapTimer' }],
    images: siteImages.twoTapTimer,
  },
  {
    title: 'Pillow Fluffer 2000',
    description: 'A game built with C#, Unity and Maya.',
    tags: ['Unity'],
    links: [{ label: 'Source', url: 'https://github.com/JordanPat/pillow_fluffer_2000' }],
    images: siteImages.pillowFluffer,
  },
];

export const resumeDoc =
  'https://docs.google.com/document/d/e/2PACX-1vT_KO1q3L_Pd7GvuF7nQeYnNuwBa4GQAWeyLYhzHqUqgvOphz8zAahEZta7JMgtXP0I_tyJv1_96MFT/pub';
