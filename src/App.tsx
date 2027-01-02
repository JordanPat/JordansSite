import React, { Suspense, lazy, useState } from 'react';
import { Container } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import CaseStudies from './components/CaseStudies';
import FullResume from './components/FullResume';
import PrintResume from './components/PrintResume';
import Projects from './components/Projects';
import Section from './components/Section';
import SkillFilter from './components/SkillFilter';
import ThemeToggle from './components/ThemeToggle';
import Timeline from './components/Timeline';
import Toc from './components/Toc';
import { tabs, useTab } from './components/useTab';
import { careerYears } from './data/career';
import { education, highlights, profile, school, speaking } from './data/resume';

// Downloaded only if a visitor opens the Game tab.
const AirHockey = lazy(() => import('./game/AirHockey'));

const App: React.FC = () => {
  const tab = useTab();
  const [picked, setPicked] = useState<string[]>([]);

  return (
    <div className={`page-${tab}`}>
      <header className="hero">
        <Container className="site">
          <div className="hero-body">
            <img className="headshot" src="/imgs/headshot.png" alt={profile.name} width={320} height={400} />
            <div className="hero-text">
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
              <p className="cta">
                <a className="btn btn-light btn-sm" href="#resume">View resume</a>
                <a className="btn btn-outline-light btn-sm" href="#demo">Try the demo</a>
              </p>
            </div>
          </div>
        </Container>
      </header>

      <nav className="tab-bar">
        <Container className="site">
          {tabs.map(({ id, title }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={tab === id ? 'page' : undefined}
              // Clicking the current tab doesn't change the hash, so scroll up here.
              onClick={() => tab === id && window.scrollTo(0, 0)}
            >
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
                <li>
                  <strong>{careerYears()}+ years</strong>
                  <span>of software, data and ML engineering</span>
                </li>
                {highlights.map(({ value, label }) => (
                  <li key={value}>
                    <strong>{value}</strong>
                    <span>{label}</span>
                  </li>
                ))}
              </ul>
              <Section id="skills" title="Skills">
                <SkillFilter selected={picked} onSelect={setPicked} />
              </Section>
              <Section id="experience" title="Experience">
                <Timeline selected={picked} />
              </Section>
              <Section id="case-studies" title="Case studies">
                <CaseStudies />
              </Section>
              <Section id="projects" title="Projects">
                <Projects selected={picked} />
              </Section>
              <Section id="speaking" title="Speaking">
                {speaking.map(({ title, detail, points, link }) => (
                  <article key={title} className="panel">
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
        {tab === 'demo' && (
          <Section id="air-hockey" title="Air Hockey">
            <p>
              A browser game inspired by my air hockey project. Its opponent follows simple rules to
              predict the puck’s path and is not the trained agent; on adaptive, those rules are tuned
              to how you play. The first to 5 points wins, and a puck held in one half for 7 seconds is
              served again.
            </p>
            <Suspense fallback={<p>Loading…</p>}>
              <AirHockey />
            </Suspense>
          </Section>
        )}
      </Container>

      {tab === 'resume' && <PrintResume />}

      <footer className="footer">
        <Container className="site">
          <p>Interested in working together?</p>
          <ul className="contact">
            <li><a href={`mailto:${profile.email}`}>Email me</a></li>
            <li><a href={profile.linkedin}>LinkedIn</a></li>
            <li><a href={profile.github}>GitHub</a></li>
          </ul>
        </Container>
      </footer>
    </div>
  );
};

export default App;
