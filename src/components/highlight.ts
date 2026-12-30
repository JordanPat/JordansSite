// Class for a card or timeline entry given the selected skill.
export const highlightClass = (tags: string[], selected: string | null) => {
  if (!selected) return '';
  return tags.includes(selected) ? 'is-match' : 'is-dimmed';
};
