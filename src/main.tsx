import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Google Maps Platform Case A (Demo Key) Tier 1 Quota & Auth Error Trap
if (typeof window !== 'undefined') {
  const win = window as unknown as { gm_authFailure?: () => void };
  win.gm_authFailure = () => {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  };

  const origConsoleError = console.error;
  console.error = (...args: unknown[]) => {
    if (
      args.some(
        (a) =>
          typeof a === 'string' &&
          (a.includes('OverQuotaMapError') || a.includes('QuotaExceededError'))
      )
    ) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
    origConsoleError.apply(console, args);
  };
}

createRoot(document.getElementById('root')!).render(<App />);
