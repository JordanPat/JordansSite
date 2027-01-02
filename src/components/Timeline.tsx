import React, { useEffect, useState } from 'react';
import { experience, Role } from '../data/resume';
import { highlightClass, matching, matchLabel } from './highlight';

const Entry: React.FC<{ role: Role; selected: string[]; startOpen: boolean }> = ({
  role,
  selected,
  startOpen,
}) => {
  const [open, setOpen] = useState(startOpen);

  // Picking a skill opens the roles that used it.
  useEffect(() => {
    if (matching(role.tags, selected).length) setOpen(true);
  }, [selected, role.tags]);

  return (
    // The whole card toggles. The button inside keeps it reachable by keyboard and screen readers,
    // and its clicks bubble up to here. Selecting text doesn't toggle.
    <li
      className={`timeline-entry ${highlightClass(role.tags, selected)}`}
      onClick={() => {
        if (!window.getSelection()?.toString()) setOpen(!open);
      }}
    >
      <h3>
        <button type="button" aria-expanded={open}>
          {role.company} | {role.title}
        </button>
      </h3>
      <p className="muted">{role.dates}</p>
      {matchLabel(role.tags, selected) && <p className="match-label">{matchLabel(role.tags, selected)}</p>}
      {open && (
        <ul>
          {role.bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      )}
      <p className="tags">{role.tags.join(' · ')}</p>
    </li>
  );
};

const Timeline: React.FC<{ selected: string[] }> = ({ selected }) => (
  <ol className="timeline">
    {experience.map((role, index) => (
      <Entry
        key={role.company + role.title}
        role={role}
        selected={selected}
        startOpen={index === 0}
      />
    ))}
  </ol>
);

export default Timeline;
