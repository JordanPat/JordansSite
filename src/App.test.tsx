import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import App from './App';

test('renders the hero with contact links', () => {
  const { getByRole } = render(<App />);
  expect(getByRole('heading', { level: 1, name: /jordan p\. barrilleaux/i })).toBeInTheDocument();
  expect(getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', expect.stringContaining('linkedin.com'));
});

test('expands a role', () => {
  const { getByRole, queryByText } = render(<App />);
  expect(queryByText(/Kafka data streaming/)).not.toBeInTheDocument();
  fireEvent.click(getByRole('button', { name: /Lockheed Martin \| Full Stack/ }));
  expect(queryByText(/Kafka data streaming/)).toBeInTheDocument();
});

test('highlights the roles that used a skill', () => {
  const { getByRole } = render(<App />);
  fireEvent.click(getByRole('button', { name: 'Kafka' }));
  expect(getByRole('button', { name: /Full Stack/ }).closest('li')).toHaveClass('is-match');
  expect(getByRole('button', { name: /Astrion/ }).closest('li')).toHaveClass('is-dimmed');
});

test('shows the published Google Doc on request', () => {
  const { getByRole, queryByTitle } = render(<App />);
  expect(queryByTitle('Resume')).not.toBeInTheDocument();
  fireEvent.click(getByRole('button', { name: 'Show resume' }));
  expect(queryByTitle('Resume')).toHaveAttribute('src', expect.stringContaining('docs.google.com'));
});

test('loads the game on request', async () => {
  // jsdom has no canvas; the game skips drawing without a context.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  const { getByRole, findByLabelText } = render(<App />);
  fireEvent.click(getByRole('button', { name: 'Play' }));
  expect(await findByLabelText(/air hockey table/i)).toBeInTheDocument();
});

test('does not publish phone numbers or references', () => {
  const { container } = render(<App />);
  expect(container.textContent).not.toMatch(/\(\d{3}\)\s*\d{3}-\d{3,4}|references/i);
});
