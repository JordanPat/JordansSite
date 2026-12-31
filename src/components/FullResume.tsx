import React from 'react';
import { resumeDoc } from '../data/resume';

// The published Google Doc, so edits to the doc show up without a deploy.
const FullResume: React.FC = () => (
  <>
    <p>
      <a className="btn btn-primary" href={resumeDoc} target="_blank" rel="noreferrer">
        Open in a new tab
      </a>
    </p>
    <iframe title="Resume" src={`${resumeDoc}?embedded=true`} className="resume-frame" />
  </>
);

export default FullResume;
