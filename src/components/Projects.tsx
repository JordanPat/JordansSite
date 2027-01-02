import React from 'react';
import { Carousel } from 'react-bootstrap';
import { projects } from '../data/resume';
import { highlightClass, matchLabel } from './highlight';

// Projects with photos get them beside the text; the rest are text only.
const Projects: React.FC<{ selected: string[] }> = ({ selected }) => (
  <div>
    {projects.map((project) => (
      <article
        key={project.title}
        className={`project ${project.images ? 'with-image' : ''} ${highlightClass(project.tags, selected)}`}
      >
        <div>
          <h3>{project.title}</h3>
          {matchLabel(project.tags, selected) && (
            <p className="match-label">{matchLabel(project.tags, selected)}</p>
          )}
          <p>{project.description}</p>
          <p className="tags">{project.tags.join(', ')}</p>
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
        </div>
        {project.images && (
          <Carousel interval={null}>
            {project.images.map((image) => (
              <Carousel.Item key={image}>
                <img src={image} alt={project.title} className="project-image" loading="lazy" />
              </Carousel.Item>
            ))}
          </Carousel>
        )}
      </article>
    ))}
  </div>
);

export default Projects;
