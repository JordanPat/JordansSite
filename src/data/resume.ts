// All resume text lives here, so updating the CV doesn't mean editing layout.
// This repo and site are public: no phone numbers, references or internal employer details.
import siteImages from '../siteImages.json';

export const profile = {
  name: 'Jordan P. Barrilleaux',
  headline: 'AI/ML Engineering Lead | Agentic Systems | Data & ML Infrastructure',
  email: 'Jordanpbarrilleaux@gmail.com',
  github: 'https://github.com/JordanPat',
  linkedin: 'https://www.linkedin.com/in/jordan-barrilleaux-engineer',
  summary:
    'I lead engineering work from architecture to production. I am the sole architect and primary author of an agentic AI system on Amazon Bedrock, built so that people review what agents produce. I manage three engineers, serve as my program’s point of contact for agentic AI, and bring deep data engineering experience to applied ML.',
};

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
      'Sole architect and primary author of a multi-agent LangGraph system on Amazon Bedrock that turns tickets into researched design pages, story breakdowns and merge requests for human review. The system is in production and used in PI planning, with mostly positive early results on time saved.',
      'Manage three direct reports in software and data science, and provide technical direction and code review across the wider team.',
      'Direct the modernization of Scala, Python, Spark and Databricks pipelines.',
      'Built MCP servers that connect agents to a range of development tools, and restricted each agent role to a defined set of tools.',
      'Designed a fail-closed dry-run mode that intercepts agent writes and logs each one as an auditable event.',
      'Deployed a LiteLLM model gateway on ECS Fargate with Terraform to track usage and spend.',
      'Published reusable GitLab CI/CD templates and added type-check, pre-commit and test gates.',
      'Authored architecture decision records and most of the platform’s automated tests, and codified guardrails for AI-assisted development.',
      'Secured acceptance of an indexing data model refactor that, in pre-production tests, shrank the index and accelerated ingestion with no query-latency regression.',
      'Owned a production named entity recognition (NER) pipeline, built with PySpark and SparkNLP, that processed several million records.',
    ],
  },
  {
    company: 'Astrion',
    title: 'Data Engineer / Data Scientist',
    dates: 'April 2024 – October 2025',
    tags: ['Python', 'Airflow', 'FastAPI', 'Machine Learning'],
    bullets: [
      'Led a team of three data engineers through architectural changes and the integration of ML into existing pipelines.',
      'Delivered a 50x ingest speedup on a high-volume data source, unblocking downstream analytics.',
      'Architected and deployed a microservices-based ETL platform on Apache Airflow to ingest data from multiple sources.',
      'Applied clustering and supervised learning to cross-source entity resolution and data correlation.',
      'Built low-latency retrieval services with FastAPI and optimized relational and graph database performance.',
      'Established test-driven development practices and a modular test suite for internal Python libraries and ETL components.',
    ],
  },
  {
    company: 'Lockheed Martin',
    title: 'Full Stack Engineer',
    dates: 'June 2021 – April 2024',
    tags: ['Docker', 'OpenShift', 'Helm', 'CI/CD', 'Kafka'],
    bullets: [
      'Deployed and configured cloud-based services with OpenShift, Helm and Docker in a regulated production environment.',
      'Built an API testing suite supporting CI/CD-driven deployment and configuration validation.',
      'Implemented Apache Kafka data streaming across distributed network nodes.',
    ],
  },
  {
    company: 'Lockheed Martin',
    title: 'Software Engineer',
    dates: 'June 2019 – April 2021',
    tags: ['Java'],
    bullets: [
      'Developed authentication and messaging components in Java supporting contract delivery.',
      'Served as Scrum Master for system-level integration, coordinating with architects and customers.',
    ],
  },
  {
    company: 'Dynetics',
    title: 'Reverse Engineer',
    dates: 'July 2018 – June 2019',
    tags: ['Unity', 'C++'],
    bullets: ['Built a cyber threat detection UI in Unity and aerospace models in C++.'],
  },
  {
    company: 'Vertiv',
    title: 'Firmware Engineer',
    dates: 'May 2016 – May 2017',
    tags: ['C++', 'IoT'],
    bullets: ['Led a team of interns in building a C++ business dashboard and integrated IoT sensors for data center monitoring.'],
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
      'Constraining what agents can do before relying on human judgment',
      'Putting determinism in the workflow structure rather than the prompt',
      'Making failures loud, attributable and reconstructable from run records',
      'Verifying that controls are wired in, not merely present, through negative testing',
      'A checklist for testing whether an agentic system’s controls are real',
    ],
  },
  {
    title: 'AI Code Assistant Best Practices',
    detail: 'Presenter, knowledge share contract program',
    points: [
      'Model usage cost and model selection',
      'Commit hooks and CI/CD gates that keep repositories clean',
      'Prompting techniques from several sources, including Felix Rieseberg’s post on ambitious prompting',
      'Claude Code context management with CLAUDE.md and session hooks',
      'Multi-agent work with tmux and Git worktrees',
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
    description: 'Agent trained in OpenAI Gym on a vision-based state representation (OpenCV, PyTorch/TensorFlow).',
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
    description: 'Computer vision pipeline for biological imagery, built with PyTorch and OpenCV.',
    tags: ['Machine Learning', 'Python', 'PyTorch', 'OpenCV'],
  },
  {
    title: 'DSP Instrument Tuner',
    description: 'FFT-based pitch detection and spectrum analysis, built with NumPy.',
    tags: ['Python'],
  },
  {
    title: 'Cross-Platform Timer App',
    description: 'Mobile timer app built with React Native and Firebase.',
    tags: ['React Native'],
    details: ['Starts a timer in as few as two taps'],
    links: [{ label: 'Source', url: 'https://github.com/JordanPat/twoTapTimer' }],
    images: siteImages.twoTapTimer,
  },
  {
    title: 'Pillow Fluffer 2000',
    description: 'Game built with C#, Unity and Maya.',
    tags: ['Unity'],
    links: [{ label: 'Source', url: 'https://github.com/JordanPat/pillow_fluffer_2000' }],
    images: siteImages.pillowFluffer,
  },
];

export const resumeDoc =
  'https://docs.google.com/document/d/e/2PACX-1vT_KO1q3L_Pd7GvuF7nQeYnNuwBa4GQAWeyLYhzHqUqgvOphz8zAahEZta7JMgtXP0I_tyJv1_96MFT/pub';

export const highlights = [
  { value: '50x', label: 'ingest speedup delivered on a high-volume data source' },
  { value: 'In production', label: 'agentic AI system, as sole architect' },
];
