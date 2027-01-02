import React from 'react';
import { experience, projects, skills } from '../data/resume';

// Only skills that appear on a role or project can be picked.
const tags = Array.from(new Set([...experience, ...projects].flatMap((item) => item.tags))).sort();

interface Props {
  selected: string | null;
  onSelect: (tag: string | null) => void;
}

const SkillFilter: React.FC<Props> = ({ selected, onSelect }) => {
  const count = (list: { tags: string[] }[]) =>
    list.filter((item) => selected && item.tags.includes(selected)).length;

  const jump = (id: string) => document.getElementById(id)?.scrollIntoView();

  return (
    <>
      <p>Select a skill to highlight where I have used it.</p>
      <div className="chips">
        {tags.map((tag) => (
          <button
            key={tag}
            type="button"
            className="chip"
            aria-pressed={selected === tag}
            onClick={() => onSelect(selected === tag ? null : tag)}
          >
            {tag}
          </button>
        ))}
      </div>
      <p role="status" className="muted">
        {selected && (
          <>
            {selected}:{' '}
            <button type="button" className="match-count" onClick={() => jump('experience')}>
              {count(experience)} role(s)
            </button>{' '}
            and{' '}
            <button type="button" className="match-count" onClick={() => jump('projects')}>
              {count(projects)} project(s)
            </button>{' '}
            highlighted.{' '}
            <button type="button" className="match-count" onClick={() => onSelect(null)}>
              Clear filter
            </button>
          </>
        )}
      </p>
      <details>
        <summary>All technical skills</summary>
        <dl>
          {skills.map(({ group, items }) => (
            <React.Fragment key={group}>
              <dt>{group}</dt>
              <dd>{items}</dd>
            </React.Fragment>
          ))}
        </dl>
      </details>
    </>
  );
};

export default SkillFilter;
