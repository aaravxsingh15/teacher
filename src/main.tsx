import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import './styles.css';
import { Capacitor } from '@capacitor/core';
import { App as Phone } from '@capacitor/app';
import App from './App';
// Android's back button goes back a screen, and leaves the app from the first one.
if (Capacitor.isNativePlatform()) void Phone.addListener('backButton', () => { if (window.history.state?.idx > 0) window.history.back(); else void Phone.exitApp(); });
void navigator.storage?.persist?.().catch(() => undefined);
createRoot(document.getElementById('root')!).render(<StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>);
