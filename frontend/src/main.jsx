import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleOAuthProvider } from '@react-oauth/google';
import './index.css';
import App from './App.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';

const googleClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LanguageProvider>
      <GoogleOAuthProvider clientId={googleClientId}>
        <App />
      </GoogleOAuthProvider>
    </LanguageProvider>
  </StrictMode>
);
