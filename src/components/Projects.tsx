import React from 'react';
import { Card, Carousel, Col, Row } from 'react-bootstrap';
import { projects } from '../data/resume';
import { highlightClass } from './highlight';

const Projects: React.FC<{ selected: string | null }> = ({ selected }) => (
  <Row xs={1} md={2} className="g-3">
    {projects.map((project) => (
      <Col key={project.title}>
        <Card className={`h-100 project ${highlightClass(project.tags, selected)}`}>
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
            {project.link && <a href={project.link}>View on GitHub</a>}
          </Card.Body>
        </Card>
      </Col>
    ))}
  </Row>
);

export default Projects;
