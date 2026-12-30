import React, { useState } from 'react';
import { resumeDoc } from '../data/resume';

// The published Google Doc, so edits to the doc show up without a deploy.
const FullResume: React.FC = () => {
  const [show, setShow] = useState(false);

  return (
    <>
      <p>
        <button type="button" className="btn btn-primary me-3" aria-expanded={show} onClick={() => setShow(!show)}>
          {show ? 'Hide resume' : 'Show resume'}
        </button>
        <a href={resumeDoc} target="_blank" rel="noreferrer">Open in a new tab</a>
      </p>
      {show && <iframe title="Resume" src={`${resumeDoc}?embedded=true`} className="resume-frame" />}
    </>
  );
};

export default FullResume;
