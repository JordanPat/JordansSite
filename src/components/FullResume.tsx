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
      The embedded resume is hidden on small screens.{' '}
      <a href={resumeDoc} target="_blank" rel="noreferrer">Open it in a new tab</a> or visit on a
      computer.
    </p>
    <iframe title="Resume" src={`${resumeDoc}?embedded=true`} className="resume-frame d-none d-md-block" loading="lazy" />
  </>
);

export default FullResume;
