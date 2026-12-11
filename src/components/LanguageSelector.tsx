import React from 'react';
import { Globe } from 'lucide-react';
import type { LanguageCode } from '../types/wedding';

interface LanguageSelectorProps {
  language: LanguageCode;
  onChange: (lang: LanguageCode) => void;
}

const LANGUAGES: Array<{ code: LanguageCode; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'mr', label: 'मराठी' },
  { code: 'te', label: 'తెలుగు' },
];

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ language, onChange }) => {
  return (
    <div
      className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/45 bg-[#2A0508]/85 px-1.5 py-1 backdrop-blur-md shadow-lg"
      role="group"
      aria-label="Select invitation language"
    >
      <Globe className="w-3.5 h-3.5 text-[#D4AF37] ml-1.5 mr-0.5 hidden sm:block" />
      {LANGUAGES.map((item) => {
        const active = language === item.code;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => onChange(item.code)}
            className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
              active
                ? 'bg-gradient-to-r from-[#E8C872] to-[#C69528] text-[#2B0609] font-semibold shadow-sm'
                : 'text-[#F6ECD9]/85 hover:text-[#F3DC8A] hover:bg-white/5'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
};
