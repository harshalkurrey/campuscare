import { useLanguage } from '../context/LanguageContext';

export default function LanguageSwitcher({ className = '' }) {
  const { lang, setLang, t } = useLanguage();

  return (
    <div role="group" aria-label={t('Language')} className={`inline-flex shrink-0 items-center rounded-lg border border-[#E2E8F0] bg-white p-0.5 ${className}`}>
      <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')} className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2563EB] ${lang === 'en' ? 'bg-[#EFF6FF] text-[#2563EB]' : 'text-[#64748B] hover:text-[#0A192F]'}`}>EN</button>
      <button type="button" aria-pressed={lang === 'hi'} onClick={() => setLang('hi')} className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2563EB] ${lang === 'hi' ? 'bg-[#EFF6FF] text-[#2563EB]' : 'text-[#64748B] hover:text-[#0A192F]'}`}>हिंदी</button>
    </div>
  );
}
