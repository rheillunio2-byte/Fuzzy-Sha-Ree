import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/pacifico/latin-400.css';
import '@fontsource/fraunces/latin-500.css';
import '@fontsource/fraunces/latin-600.css';
import '@fontsource/nunito/latin-400.css';
import '@fontsource/nunito/latin-700.css';
import './styles.css';
import App from './App';
import { setConsoleFunction } from 'three';

// @react-three/fiber still uses THREE.Clock; hide only that deprecation notice.
setConsoleFunction((type: 'log' | 'warn' | 'error', message: string, ...rest: unknown[]) => {
  if (!message.includes('THREE.Clock')) console[type](message, ...rest);
});

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
