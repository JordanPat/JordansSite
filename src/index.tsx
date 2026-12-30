import React from 'react';
import ReactDOM from 'react-dom';
import './index.css';
import App from './App';
import { BrowserRouter as Router } from 'react-router-dom';
import { initAnalytics } from './lib/analytics';

initAnalytics();

ReactDOM.render(
  <React.StrictMode>
    <Router>
      <App />
    </Router>
  </React.StrictMode>,
  document.getElementById('root')
);

// Remove any service worker left over from the Create React App build.
navigator.serviceWorker
  ?.getRegistrations()
  .then((registrations) => registrations.forEach((r) => r.unregister()));
