import React from 'react';
import { experience, projects, skills } from '../data/resume';
import { matching } from './highlight';

// Only skills that appear on a role or project can be picked.
const tags = Array.from(new Set([...experience, ...projects].flatMap((item) => item.tags))).sort();

interface Props {
  selected: string[];
  onSelect: (tags: string[]) => void;
}

const SkillFilter: React.FC<Props> = ({ selected, onSelect }) => {
  const count = (list: { tags: string[] }[]) =>
    list.filter((item) => matching(item.tags, selected).length).length;
  const toggle = (tag: string) =>
    onSelect(selected.includes(tag) ? selected.filter((other) => other !== tag) : [...selected, tag]);

  const jump = (id: string) => document.getElementById(id)?.scrollIntoView();

  return (
    <>
      <p>Select one or more skills to highlight where I have used any of them.</p>
      <div className="chips">
        {tags.map((tag) => (
          <button
            key={tag}
            type="button"
            className="chip"
            aria-pressed={selected.includes(tag)}
            onClick={() => toggle(tag)}
          >
            {tag}
          </button>
        ))}
      </div>
      <p role="status" className="muted">
        {selected.length > 0 && (
          <>
            {selected.join(', ')}:{' '}
            <button type="button" className="match-count" onClick={() => jump('experience')}>
              {count(experience)} role(s)
            </button>{' '}
            and{' '}
            <button type="button" className="match-count" onClick={() => jump('projects')}>
              {count(projects)} project(s)
            </button>{' '}
            highlighted.{' '}
            <button type="button" className="match-count" onClick={() => onSelect([])}>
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
