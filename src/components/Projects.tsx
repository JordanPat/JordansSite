import React from 'react';
import { Card, Carousel, Col, Row } from 'react-bootstrap';
import { projects } from '../data/resume';
import { highlightClass, matchLabel } from './highlight';

const Projects: React.FC<{ selected: string[] }> = ({ selected }) => (
  <Row xs={1} md={2} className="g-3">
    {projects.map((project) => (
      <Col key={project.title}>
        <Card className={`h-100 project ${highlightClass(project.tags, selected)}`}>
          {!project.images && (
            <div className="project-placeholder" aria-hidden="true">
              {project.tags.slice(0, 3).join(' · ')}
            </div>
          )}
          {project.images && (
            <Carousel interval={null}>
              {project.images.map((image) => (
                <Carousel.Item key={image}>
                  <img src={image} alt={project.title} className="project-image" loading="lazy" />
                </Carousel.Item>
              ))}
            </Carousel>
          )}
          <Card.Body>
            <h3>{project.title}</h3>
            {matchLabel(project.tags, selected) && (
              <p className="match-label">{matchLabel(project.tags, selected)}</p>
            )}
            <p>{project.description}</p>
            <p className="tags">{project.tags.join(' · ')}</p>
            {project.details && (
              <details>
                <summary>How it works</summary>
                <ul>
                  {project.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              </details>
            )}
            {project.links && (
              <ul className="links">
                {project.links.map(({ label, url }) => (
                  <li key={label}><a href={url}>{label}</a></li>
                ))}
              </ul>
            )}
          </Card.Body>
        </Card>
      </Col>
    ))}
  </Row>
);

export default Projects;
