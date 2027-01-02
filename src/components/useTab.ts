import { useEffect, useState } from 'react';

export const tabs = [
  { id: 'home', title: 'Home' },
  { id: 'resume', title: 'Resume' },
  { id: 'demo', title: 'Demo' },
] as const;

const homeSectionIds = ['case-studies', 'experience', 'projects'];

export type Tab = (typeof tabs)[number]['id'];

// The tab lives in the URL hash, so Back works and tabs can be shared.
const readTab = (): Tab => {
  const { hash, pathname } = window.location;
  const match = tabs.find(({ id }) => hash === `#${id}`);
  if (match) return match.id;
  if (hash === '#game') return 'demo';
  // Old links from the previous multi-page site.
  return !hash && pathname.toLowerCase() === '/pages/cv' ? 'resume' : 'home';
};

export const useTab = () => {
  const [tab, setTab] = useState<Tab>(readTab);

  useEffect(() => {
    const update = () => {
      setTab(readTab());
      // A link to a Home section scrolls there once the tab has rendered.
      const section = window.location.hash.slice(1);
      if (homeSectionIds.includes(section)) {
        setTimeout(() => document.getElementById(section)?.scrollIntoView(), 0);
      } else {
        document.documentElement.scrollTop = 0;
      }
    };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  return tab;
};
