import React from 'react';
import ReactDOM from 'react-dom';
import './index.css';
import App from './App';
import { initAnalytics } from './lib/analytics';

initAnalytics();

ReactDOM.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
  document.getElementById('root')
);

// Remove any service worker left over from the Create React App build.
navigator.serviceWorker
  ?.getRegistrations()
  .then((registrations) => registrations.forEach((r) => r.unregister()));
