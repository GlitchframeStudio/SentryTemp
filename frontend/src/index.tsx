import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/globals.css';

const container = document.getElementById('root');
console.log("Mounting React App to root:", container);
if (!container) {
  throw new Error('Root container not found');
}

import { HashRouter } from 'react-router-dom';

import { ThemeProvider } from 'next-themes';

const root = createRoot(container);

root.render(
  <React.StrictMode>
    <HashRouter>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
        <App />
      </ThemeProvider>
    </HashRouter>
  </React.StrictMode>
);
