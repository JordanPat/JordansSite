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
import Toc from './components/Toc';
import { tabs, useTab } from './components/useTab';
import { education, highlights, profile, school, speaking } from './data/resume';

// Downloaded only if a visitor opens the Game tab.
const AirHockey = lazy(() => import('./game/AirHockey'));

const App: React.FC = () => {
  const tab = useTab();
  const [skill, setSkill] = useState<string | null>(null);

  return (
    <>
      <header className="hero">
        <Container className="site">
          <div className="hero-top">
            <h1>{profile.name}</h1>
            <ThemeToggle />
          </div>
          <p className="lead">{profile.headline}</p>
          <p className="degrees">{[...education.map(({ short }) => short), school].join(' · ')}</p>
          <ul className="contact">
            <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
            <li><a href={profile.linkedin}>LinkedIn</a></li>
            <li><a href={profile.github}>GitHub</a></li>
          </ul>
        </Container>
      </header>

      <nav className="tab-bar">
        <Container className="site">
          {tabs.map(({ id, title }) => (
            <a key={id} href={`#${id}`} aria-current={tab === id ? 'page' : undefined}>
              {title}
            </a>
          ))}
        </Container>
      </nav>

      <Container as="main" className="site">
        {tab === 'home' && (
          <div className="with-toc">
            <Toc />
            <div>
              <p className="summary">{profile.summary}</p>
              <ul className="highlights">
                {highlights.map(({ value, label }) => (
                  <li key={value}>
                    <strong>{value}</strong>
                    <span>{label}</span>
                  </li>
                ))}
              </ul>
              <Section id="skills" title="Skills">
                <SkillFilter selected={skill} onSelect={setSkill} />
              </Section>
              <Section id="experience" title="Experience">
                <Timeline selected={skill} />
              </Section>
              <Section id="projects" title="Projects">
                <Projects selected={skill} />
              </Section>
              <Section id="speaking" title="Speaking">
                {speaking.map(({ title, detail, points, link }) => (
                  <article key={title}>
                    <h3>{title}</h3>
                    <p>{detail}</p>
                    {points && (
                      <ul>
                        {points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    )}
                    {link && (
                      <p>
                        <a href={link.url}>{link.label}</a>
                      </p>
                    )}
                  </article>
                ))}
              </Section>
              <Section id="education" title="Education">
                {education.map(({ degree, projects }) => (
                  <article key={degree}>
                    <h3>{degree}</h3>
                    <p className="muted">{school}</p>
                    <ul>
                      {projects.map((project) => (
                        <li key={project}>{project}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </Section>
            </div>
          </div>
        )}
        {tab === 'resume' && (
          <Section id="full-resume" title="Full Resume">
            <FullResume />
          </Section>
        )}
        {tab === 'game' && (
          <Section id="air-hockey" title="Air Hockey">
            <p className="game-note">
              Your matches are analyzed as you play: win rate, score margins, weak spots and paddle
              position.{' '}
              {/* A button, not a hash link: the hash selects the tab. */}
              <button
                type="button"
                className="btn btn-link"
                onClick={() => document.getElementById('insights-title')?.scrollIntoView()}
              >
                See your stats
              </button>
            </p>
            <p>
              A browser game inspired by my air hockey project. Its opponent follows simple rules to
              predict the puck’s path and is not the trained agent. The first to 7 points wins, and a
              puck held in one half for 7 seconds is served again.
            </p>
            <Suspense fallback={<p>Loading…</p>}>
              <AirHockey />
            </Suspense>
          </Section>
        )}
      </Container>
    </>
  );
};

export default App;
