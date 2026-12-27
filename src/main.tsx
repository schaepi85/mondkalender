import '@fontsource-variable/texturina/opsz.css';
import '@fontsource-variable/schibsted-grotesk/index.css';
import './stil.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { speichere } from './lib/speicher.ts';

speichere();
createRoot(document.getElementById('wurzel')!).render(<StrictMode><App /></StrictMode>);
