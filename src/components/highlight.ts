// A card or timeline entry matches if it uses any of the picked skills.
export const matching = (tags: string[], selected: string[]) => selected.filter((tag) => tags.includes(tag));

export const highlightClass = (tags: string[], selected: string[]) => {
  if (selected.length === 0) return '';
  return matching(tags, selected).length ? 'is-match' : 'is-dimmed';
};

/** Shown on a match once there is more than one skill to compare against. */
export const matchLabel = (tags: string[], selected: string[]) => {
  const found = matching(tags, selected).length;
  return selected.length > 1 && found ? `${found} of ${selected.length} skills` : null;
};
