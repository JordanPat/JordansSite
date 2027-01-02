import React from 'react';
import { caseStudies } from '../data/caseStudies';

const CaseStudies: React.FC = () => (
  <>
    {caseStudies.map((study) => (
      <article key={study.id} className="panel case-study">
        <h3>{study.title}</h3>
        <p>{study.summary}</p>
        <details>
          <summary>Read the case study</summary>
          <h4>Problem</h4>
          <p>{study.problem}</p>
          <h4>Constraints</h4>
          <ul>{study.constraints.map((item) => <li key={item}>{item}</li>)}</ul>
          <h4>My role</h4>
          <p>{study.role}</p>
          <h4>Architecture</h4>
          <ol className="flow">{study.architecture.map((step) => <li key={step}>{step}</li>)}</ol>
          <h4>Decisions and tradeoffs</h4>
          <dl>
            {study.decisions.map(({ choice, tradeoff }) => (
              <React.Fragment key={choice}>
                <dt>{choice}</dt>
                <dd>{tradeoff}</dd>
              </React.Fragment>
            ))}
          </dl>
          <h4>Outcome</h4>
          <p>{study.outcome}</p>
          <h4>Next</h4>
          <p>{study.next}</p>
        </details>
        <ul className="links">
          {study.links.map(({ label, url }) => (
            <li key={label}><a href={url}>{label}</a></li>
          ))}
        </ul>
      </article>
    ))}
  </>
);

export default CaseStudies;
