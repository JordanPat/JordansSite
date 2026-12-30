import React from 'react';
import { Card, Carousel, Container, Row, Col } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import { education, experience, profile, projects, skills, speaking } from './data/resume';

const sections = ['Experience', 'Projects', 'Skills', 'Speaking', 'Education'];

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section id={title.toLowerCase()} className="resume-section">
    <h2>{title}</h2>
    {children}
  </section>
);

// A single page: every path renders it, so old /pages/... links keep working.
const App: React.FC = () => (
  <Container className="resume">
    <header>
      <h1>{profile.name}</h1>
      <p className="lead">{profile.headline}</p>
      <ul className="contact">
        <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
        <li><a href={profile.linkedin}>LinkedIn</a></li>
        <li><a href={profile.github}>GitHub</a></li>
      </ul>
      <button type="button" className="btn btn-primary no-print" onClick={() => window.print()}>
        Save as PDF
      </button>
      <p>{profile.summary}</p>
    </header>

    <nav className="no-print">
      {sections.map((title) => (
        <a key={title} href={`#${title.toLowerCase()}`}>{title}</a>
      ))}
    </nav>

    <main>
      <Section title="Experience">
        {experience.map((role) => (
          <article key={role.company + role.title}>
            <h3>{role.company} | {role.title}</h3>
            <p className="dates">{role.dates}</p>
            <ul>{role.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
          </article>
        ))}
      </Section>

      <Section title="Projects">
        <Row xs={1} md={2} className="g-3">
          {projects.map((project) => (
            <Col key={project.title}>
              <Card className="h-100">
                {project.images && (
                  <Carousel className="no-print" interval={null}>
                    {project.images.map((image) => (
                      <Carousel.Item key={image}>
                        <img src={image} alt={project.title} className="project-image" />
                      </Carousel.Item>
                    ))}
                  </Carousel>
                )}
                <Card.Body>
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  {project.link && <a href={project.link}>View on GitHub</a>}
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Section>

      <Section title="Skills">
        <dl>
          {skills.map(({ group, items }) => (
            <React.Fragment key={group}>
              <dt>{group}</dt>
              <dd>{items}</dd>
            </React.Fragment>
          ))}
        </dl>
      </Section>

      <Section title="Speaking">
        <h3>{speaking.title}</h3>
        <p>{speaking.detail}</p>
      </Section>

      <Section title="Education">
        <ul>{education.map((entry) => <li key={entry}>{entry}</li>)}</ul>
      </Section>
    </main>
  </Container>
);

export default App;
