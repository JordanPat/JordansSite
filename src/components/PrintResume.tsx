import React from 'react';
import { education, experience, profile, projects, school, skills, speaking } from '../data/resume';
import { careerYears } from '../data/career';

// Only visible when printing, which is how the PDF is made. Built from the same data as the site.
const PrintResume: React.FC = () => (
  <div className="print-resume">
    <h1>{profile.name}</h1>
    <p>{profile.headline}</p>
    <p>{[profile.email, profile.linkedin, profile.github].join(' · ')}</p>
    <h2>Summary</h2>
    <p>{careerYears()}+ years in software, data and ML engineering. {profile.summary}</p>
    <h2>Technical skills</h2>
    {skills.map(({ group, items }) => (
      <p key={group}><strong>{group}:</strong> {items}</p>
    ))}
    <h2>Experience</h2>
    {experience.map((role) => (
      <div key={role.company + role.title}>
        <h3>{role.company} | {role.title}</h3>
        <p>{role.dates}</p>
        <ul>{role.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
      </div>
    ))}
    <h2>Speaking</h2>
    <ul>{speaking.map(({ title, detail }) => <li key={title}><strong>{title}.</strong> {detail}</li>)}</ul>
    <h2>Education</h2>
    <ul>{education.map(({ degree }) => <li key={degree}>{degree}, {school}</li>)}</ul>
    <h2>Selected projects</h2>
    <ul>{projects.map(({ title, description }) => <li key={title}><strong>{title}.</strong> {description}</li>)}</ul>
  </div>
);

export default PrintResume;
