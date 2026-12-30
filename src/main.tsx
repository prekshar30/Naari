import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { NaariProvider } from './context/NaariContext.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NaariProvider>
      <App />
    </NaariProvider>
  </StrictMode>,
);
