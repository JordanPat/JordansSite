import React from 'react';

export const homeSections = [
  { id: 'skills', title: 'Skills' },
  { id: 'experience', title: 'Experience' },
  { id: 'case-studies', title: 'Case studies' },
  { id: 'projects', title: 'Projects' },
  { id: 'speaking', title: 'Speaking' },
  { id: 'education', title: 'Education' },
];

// Buttons, not hash links: the URL hash selects the tab.
const Toc: React.FC = () => (
  <nav className="toc" aria-label="On this page">
    {homeSections.map(({ id, title }) => (
      <button key={id} type="button" onClick={() => document.getElementById(id)?.scrollIntoView()}>
        {title}
      </button>
    ))}
  </nav>
);

export default Toc;
