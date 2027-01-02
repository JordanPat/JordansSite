import React from 'react';
import { fireEvent, render, within } from '@testing-library/react';
import App from './App';
import { DEMO_PROMPT } from './components/InjectionDemo';
import indexHtml from '../index.html?raw';
import { careerYears } from './data/career';
import { education, projects } from './data/resume';

test('renders the hero with contact links', () => {
  const { getAllByRole, getByRole } = render(<App />);
  expect(getByRole('heading', { level: 1, name: /jordan p\. barrilleaux/i })).toBeInTheDocument();
  // Once in the header and once in the footer.
  expect(getAllByRole('link', { name: 'LinkedIn' })[0]).toHaveAttribute('href', expect.stringContaining('linkedin.com'));
});

test('expands a role', () => {
  const { getByRole, queryByText } = render(<App />);
  expect(queryByText(/Kafka data streaming/)).not.toBeInTheDocument();
  fireEvent.click(getByRole('button', { name: /Lockheed Martin, Full Stack/ }));
  expect(queryByText(/Kafka data streaming/)).toBeInTheDocument();
});

test('highlights the roles that used a skill', () => {
  const { getByRole } = render(<App />);
  fireEvent.click(getByRole('button', { name: 'Kafka' }));
  expect(getByRole('button', { name: /Full Stack/ }).closest('li')).toHaveClass('is-match');
  expect(getByRole('button', { name: /Astrion/ }).closest('li')).toHaveClass('is-dimmed');
});

const open = (hash: string) => {
  window.history.replaceState(null, '', `/${hash}`);
  return render(<App />);
};

afterEach(() => window.history.replaceState(null, '', '/'));

test('the Resume tab shows the published Google Doc', () => {
  const { getByTitle, getByRole, container } = open('#resume');
  expect(getByTitle('Resume')).toHaveAttribute('src', expect.stringContaining('docs.google.com'));
  expect(getByRole('link', { name: 'Resume' })).toHaveAttribute('aria-current', 'page');
  expect(container.querySelector('#experience')).toBeNull();
});

test('switches tabs when the hash changes', async () => {
  const { findByTitle } = open('');
  window.location.hash = '#resume';
  expect(await findByTitle('Resume')).toBeInTheDocument();
});

test('old resume links open the Resume tab', () => {
  expect(open('pages/CV').getByTitle('Resume')).toBeInTheDocument();
});

// jsdom has no screen size, so say which layout is wanted.
const screenIsWide = (matches: boolean) =>
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  }));

test('the Demo tab loads the table', async () => {
  // A narrow screen, where the analytics are in a drawer.
  screenIsWide(false);
  // jsdom has no canvas; the game skips drawing without a context.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  const { findByLabelText, findByRole, getByRole } = open('#game');
  expect(await findByLabelText(/air hockey table/i)).toBeInTheDocument();
  fireEvent.click(getByRole('button', { name: 'Analytics' }));
  const panel = within(await findByRole('dialog'));
  const flip = panel.getByRole('button', { name: 'How Aggression score is calculated' });
  expect(panel.queryByText(/composite index/i)).not.toBeInTheDocument();
  fireEvent.click(flip);
  expect(panel.getByText(/composite index/i)).toBeInTheDocument();
});

test('does not publish phone numbers or references', () => {
  const { container } = render(<App />);
  expect(container.textContent).not.toMatch(/\(\d{3}\)\s*\d{3}-\d{3,4}|references/i);
});

test('clicking anywhere on a role card toggles it', () => {
  const { getByText, getByRole } = render(<App />);
  const button = getByRole('button', { name: /astrion/i });
  fireEvent.click(getByText('April 2024 – October 2025'));
  expect(button).toHaveAttribute('aria-expanded', 'true');
  fireEvent.click(button);
  expect(button).toHaveAttribute('aria-expanded', 'false');
});

test('the side menu jumps to a section without leaving the Home tab', () => {
  const scroll = vi.fn();
  Element.prototype.scrollIntoView = scroll;
  const { getByRole } = render(<App />);
  fireEvent.click(getByRole('button', { name: 'Speaking' }));
  expect(scroll.mock.contexts[0]).toHaveProperty('id', 'speaking');
});

test('every project listed under a degree exists', () => {
  const titles = projects.map((project) => project.title);
  for (const { projects: listed } of education) {
    for (const title of listed) expect(titles).toContain(title);
  }
});

test('a wide screen shows the analytics beside the table, without opening anything', async () => {
  screenIsWide(true);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  const { findByRole, queryByRole } = open('#game');
  // The cards are there with no click, and not inside a dialog.
  expect(await findByRole('button', { name: 'How Win chance is calculated' })).toBeInTheDocument();
  expect(queryByRole('dialog')).not.toBeInTheDocument();
});

test('career length counts whole years from May 2016', () => {
  expect(careerYears(new Date(2027, 0, 2))).toBe(10);
  expect(careerYears(new Date(2027, 3, 30))).toBe(10);
  expect(careerYears(new Date(2027, 4, 1))).toBe(11);
});

test('picking a skill opens matching roles and can be cleared', () => {
  const { getByRole } = render(<App />);
  fireEvent.click(getByRole('button', { name: 'Kafka' }));
  const role = getByRole('button', { name: /Full Stack/ });
  expect(role).toHaveAttribute('aria-expanded', 'true');
  fireEvent.click(getByRole('button', { name: 'Clear filter' }));
  expect(role.closest('li')).not.toHaveClass('is-match');
});

test('the Resume tab offers a PDF made from the site data', () => {
  const print = vi.fn();
  vi.stubGlobal('print', print);
  const { getByRole, container } = open('#resume');
  fireEvent.click(getByRole('button', { name: 'Download PDF' }));
  expect(print).toHaveBeenCalled();
  expect(container.querySelector('.print-resume')?.textContent).toContain('AI/ML Engineering Lead');
});

test('publishes no uncleared figures or internal terms', () => {
  const { container } = open('#resume');
  expect(container.textContent).not.toMatch(/\$\d|\d+%|\bIC\b|150-person/);
});

test('several skills highlight anything using at least one of them', () => {
  const { getByRole, getByText } = render(<App />);
  fireEvent.click(getByRole('button', { name: 'Kafka' }));
  fireEvent.click(getByRole('button', { name: 'Airflow' }));
  expect(getByRole('button', { name: /Full Stack/ }).closest('li')).toHaveClass('is-match');
  expect(getByRole('button', { name: /Astrion/ }).closest('li')).toHaveClass('is-match');
  expect(getByRole('button', { name: /Dynetics/ }).closest('li')).toHaveClass('is-dimmed');
  expect(getByText(/Kafka, Airflow:/)).toBeInTheDocument();
  // Picking a skill again removes only that one.
  fireEvent.click(getByRole('button', { name: 'Kafka' }));
  expect(getByRole('button', { name: /Full Stack/ }).closest('li')).toHaveClass('is-dimmed');
  expect(getByRole('button', { name: /Astrion/ }).closest('li')).toHaveClass('is-match');
});

test('clicking the current tab scrolls to the top', () => {
  const scroll = vi.fn();
  vi.stubGlobal('scrollTo', scroll);
  const { getByRole } = open('#home');
  fireEvent.click(getByRole('link', { name: 'Home' }));
  expect(scroll).toHaveBeenCalledWith(0, 0);
});

test('a match can be paused and resumed', async () => {
  screenIsWide(false);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  const { findByRole, getByRole } = open('#demo');
  fireEvent.click(await findByRole('button', { name: 'Click to play' }));
  fireEvent.click(getByRole('button', { name: 'Pause' }));
  fireEvent.click(getByRole('button', { name: 'Resume' }));
  expect(getByRole('button', { name: 'Pause' })).toBeEnabled();
});

test('the Resume tab tells phone users how to read the document', () => {
  const { getByRole, getByTitle } = open('#resume');
  expect(getByRole('link', { name: 'Open it in a new tab' })).toBeInTheDocument();
  expect(getByTitle('Resume')).toHaveClass('d-none', 'd-md-block');
});

test('search and link-preview tags point at the live site', () => {
  const head = new DOMParser().parseFromString(indexHtml, 'text/html').head;
  expect(head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://jordanbarrilleaux.com/');
  expect(head.querySelector('meta[property="og:image"]')?.getAttribute('content')).toMatch(/preview\.png$/);
  const person = JSON.parse(head.querySelector('script[type="application/ld+json"]')!.textContent!);
  expect(person['@type']).toBe('Person');
});

test('the prompt injection example is visible, and the same with or without JavaScript', () => {
  const { getByText } = render(<App />);
  expect(getByText(DEMO_PROMPT)).toBeVisible();
  expect(indexHtml).toContain(DEMO_PROMPT);
});

test('the color mode button switches between light and dark, and remembers', () => {
  localStorage.setItem('theme', 'dark');
  const { getByRole } = render(<App />);
  fireEvent.click(getByRole('button', { name: 'Light mode' }));
  expect(document.documentElement.getAttribute('data-bs-theme')).toBe('light');
  expect(localStorage.getItem('theme')).toBe('light');
  expect(getByRole('button', { name: 'Dark mode' })).toBeInTheDocument();
});
