import React from 'react';

interface Props {
  id: string;
  title: string;
  children: React.ReactNode;
}

const Section: React.FC<Props> = ({ id, title, children }) => (
  <section id={id} className="resume-section">
    <h2>{title}</h2>
    {children}
  </section>
);

export default Section;
