import React from 'react';
import { resumeDoc } from '../data/resume';

// The published Google Doc, so edits to the doc show up without a deploy.
const FullResume: React.FC = () => (
  <>
    <p className="resume-actions">
      <button type="button" className="btn btn-primary" onClick={() => window.print()}>
        Download PDF
      </button>
      <a className="btn btn-outline-secondary" href={resumeDoc} target="_blank" rel="noreferrer">
        Open in a new tab
      </a>
    </p>
    <p className="muted">For the PDF, choose “Save as PDF” in the print window.</p>
    <p className="phone-note d-md-none">
      The document below is easier to read on a computer. On a phone,{' '}
      <a href={resumeDoc} target="_blank" rel="noreferrer">open it in a new tab</a>.
    </p>
    <iframe title="Resume" src={`${resumeDoc}?embedded=true`} className="resume-frame" />
  </>
);

export default FullResume;
