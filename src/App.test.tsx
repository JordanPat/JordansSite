import React from 'react';
import { render } from '@testing-library/react';
import App from './App';

test('renders the resume with contact links', () => {
  const { getByRole } = render(<App />);
  expect(getByRole('heading', { level: 1, name: /jordan p\. barrilleaux/i })).toBeInTheDocument();
  expect(getByRole('heading', { level: 2, name: 'Experience' })).toBeInTheDocument();
  expect(getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', expect.stringContaining('linkedin.com'));
});

test('does not publish phone numbers or references', () => {
  const { container } = render(<App />);
  expect(container.textContent).not.toMatch(/\(\d{3}\)\s*\d{3}-\d{3,4}|references/i);
});
