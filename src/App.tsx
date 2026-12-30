import React, { Suspense, lazy, useState } from 'react';
import { Container } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import FullResume from './components/FullResume';
import Projects from './components/Projects';
import Section from './components/Section';
import SkillFilter from './components/SkillFilter';
import ThemeToggle from './components/ThemeToggle';
import Timeline from './components/Timeline';
import { education, highlights, profile, speaking } from './data/resume';

// Downloaded only if a visitor chooses to play.
const AirHockey = lazy(() => import('./game/AirHockey'));

const links = [
  ['skills', 'Skills'],
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['play', 'Play'],
  ['resume', 'Resume'],
  ['speaking', 'Speaking'],
  ['education', 'Education'],
];

// A single page: every path renders it, so old /pages/... links keep working.
const App: React.FC = () => {
  const [skill, setSkill] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);

  return (
    <Container className="site">
      <header className="hero">
        <div className="hero-top">
          <h1>{profile.name}</h1>
          <ThemeToggle />
        </div>
        <p className="lead">{profile.headline}</p>
        <ul className="contact">
          <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
          <li><a href={profile.linkedin}>LinkedIn</a></li>
          <li><a href={profile.github}>GitHub</a></li>
        </ul>
        <p>{profile.summary}</p>
        <ul className="highlights">
          {highlights.map(({ value, label }) => (
            <li key={value}>
              <strong>{value}</strong>
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </header>

      <nav className="site-nav">
        {links.map(([id, title]) => (
          <a key={id} href={`#${id}`}>{title}</a>
        ))}
      </nav>

      <main>
        <Section id="skills" title="Skills">
          <SkillFilter selected={skill} onSelect={setSkill} />
        </Section>
        <Section id="experience" title="Experience">
          <Timeline selected={skill} />
        </Section>
        <Section id="projects" title="Projects">
          <Projects selected={skill} />
        </Section>
        <Section id="play" title="Play: Air Hockey">
          <p>
            A browser game inspired by my air hockey project. The opponent here follows simple rules
            that predict the puck’s path; it is not the trained agent. First to 7 wins, and a puck held in one half for 7 seconds is served again.
          </p>
          {playing ? (
            <Suspense fallback={<p>Loading…</p>}>
              <AirHockey />
            </Suspense>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => setPlaying(true)}>
              Play
            </button>
          )}
        </Section>
        <Section id="resume" title="Full Resume">
          <FullResume />
        </Section>
        <Section id="speaking" title="Speaking">
          <h3>{speaking.title}</h3>
          <p>{speaking.detail}</p>
        </Section>
        <Section id="education" title="Education">
          <ul>{education.map((entry) => <li key={entry}>{entry}</li>)}</ul>
        </Section>
      </main>
    </Container>
  );
};

export default App;
