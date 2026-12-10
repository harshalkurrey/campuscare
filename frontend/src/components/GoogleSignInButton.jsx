import { useLayoutEffect, useRef, useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { useLanguage } from '../context/LanguageContext';

export default function GoogleSignInButton({ onSuccess, onError }) {
  const { lang } = useLanguage();
  const containerRef = useRef(null);
  const [buttonWidth, setButtonWidth] = useState(320);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const measureWidth = () => {
      const width = Math.floor(container.getBoundingClientRect().width);
      if (width > 0) setButtonWidth(width);
    };

    measureWidth();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measureWidth);
      return () => window.removeEventListener('resize', measureWidth);
    }

    const observer = new ResizeObserver(measureWidth);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="flex w-full justify-center overflow-hidden">
      <GoogleLogin
        onSuccess={onSuccess}
        onError={onError}
        text="continue_with"
        locale={lang === 'hi' ? 'hi' : 'en'}
        theme="outline"
        size="large"
        shape="rectangular"
        width={String(buttonWidth)}
      />
    </div>
  );
}
