import React, { useState } from 'react';
import type { Method } from './methods';

interface Props {
  title: string;
  method: Method;
  children: React.ReactNode;
}

/** The front shows a result; the back explains how it is worked out. */
const MetricCard: React.FC<Props> = ({ title, method, children }) => {
  const [flipped, setFlipped] = useState(false);

  return (
    <article className="metric-card">
      <header>
        <h4>{title}</h4>
        <button
          type="button"
          aria-pressed={flipped}
          aria-label={`How ${title} is calculated`}
          onClick={() => setFlipped(!flipped)}
        >
          {flipped ? 'Result' : 'Method'}
        </button>
      </header>
      {/* The key restarts the flip animation each time the side changes. */}
      <div key={String(flipped)} className={flipped ? 'face back' : 'face'}>
        {flipped ? (
          <>
            <p className="technique">{method.technique}</p>
            <dl>
              <dt>Implementation</dt>
              <dd>{method.how}</dd>
              <dt>Limits</dt>
              <dd>{method.limits}</dd>
            </dl>
            <code>{method.source}</code>
          </>
        ) : (
          children
        )}
      </div>
    </article>
  );
};

export default MetricCard;
