import { useEffect, useState } from 'react';

export const tabs = [
  { id: 'home', title: 'Home' },
  { id: 'resume', title: 'Resume' },
  { id: 'game', title: 'Game' },
] as const;

export type Tab = (typeof tabs)[number]['id'];

// The tab lives in the URL hash, so Back works and tabs can be shared.
const readTab = (): Tab => {
  const { hash, pathname } = window.location;
  const match = tabs.find(({ id }) => hash === `#${id}`);
  if (match) return match.id;
  // Old links from the previous multi-page site.
  return !hash && pathname.toLowerCase() === '/pages/cv' ? 'resume' : 'home';
};

export const useTab = () => {
  const [tab, setTab] = useState<Tab>(readTab);

  useEffect(() => {
    const update = () => {
      setTab(readTab());
      document.documentElement.scrollTop = 0;
    };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  return tab;
};
