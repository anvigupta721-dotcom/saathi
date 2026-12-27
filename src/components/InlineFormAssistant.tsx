import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Save,
  AlertCircle,
} from 'lucide-react';
import { Scheme, UserApplication, UserProfile } from '../types';

interface InlineFormAssistantProps {
  scheme: Scheme;
  user: UserProfile;
  application?: UserApplication;
  onSaveProgress: (schemeId: string, values: Record<string, string>) => void;
  onClose?: () => void;
}

export const InlineFormAssistant: React.FC<InlineFormAssistantProps> = ({
  scheme,
  user,
  application,
  onSaveProgress,
  onClose,
}) => {
  const lang = user.language;
  const t = (en: string, hi: string) => (lang === 'hi' ? hi : en);

  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = { ...(application?.formValues || {}) };
    scheme.formFields.forEach((f) => {
      if (!init[f.id] && f.prefillKey) {
        const val = user[f.prefillKey as keyof UserProfile];
        if (val !== undefined && val !== null) {
          init[f.id] = String(val);
        }
      }
    });
    return init;
  });

  const [idx, setIdx] = useState(() => {
    const firstEmpty = scheme.formFields.findIndex((f) => !values[f.id]?.trim());
    return firstEmpty >= 0 ? firstEmpty : 0;
  });
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    onSaveProgress(scheme.id, values);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentField = scheme.formFields[idx];
  const completedCount = scheme.formFields.filter((f) => values[f.id]?.trim()).length;
  const totalCount = scheme.formFields.length;
  const progress = Math.round((completedCount / totalCount) * 100);
  const missingFields = scheme.formFields.filter((f) => f.required && !values[f.id]?.trim());

  const handleSave = () => {
    onSaveProgress(scheme.id, values);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleChange = (val: string) => {
    const next = { ...values, [currentField.id]: val };
    setValues(next);
    onSaveProgress(scheme.id, next);
  };

  return (
    <div className="bg-white border border-saathi-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="inline-block text-[11px] font-semibold uppercase tracking-wide text-saathi-700 bg-saathi-50 px-2 py-0.5 rounded-full mb-1">
            {t('Guided Sample Form Assistant', 'गाइडेड नमूना फॉर्म सहायक')}
          </span>
          <h4 className="font-bold text-slate-900 text-sm sm:text-base">
            {scheme.name[lang]}
          </h4>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-xs text-slate-500 hover:text-slate-800 px-2 py-1"
          >
            {t('Close', 'बंद करें')}
          </button>
        )}
      </div>

      {/* Progress */}
      <div>
        <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
          <span>
            {t(`Field ${idx + 1} of ${totalCount}`, `फ़ील्ड ${idx + 1} / ${totalCount}`)}
          </span>
          <span className="font-semibold text-saathi-700">{progress}% {t('complete', 'पूर्ण')}</span>
        </div>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-saathi-600 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Current Field */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <label className="font-semibold text-slate-900 text-sm">
            {currentField.label[lang]}
            {currentField.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          {values[currentField.id]?.trim() && (
            <span className="inline-flex items-center gap-1 text-xs text-trust-700 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {t('Saved', 'सहेजा गया')}
            </span>
          )}
        </div>

        <div className="flex items-start gap-2 text-xs text-saathi-800 bg-saathi-50 border border-saathi-100 rounded-lg p-2.5">
          <HelpCircle className="w-4 h-4 shrink-0 mt-0.5 text-saathi-600" />
          <span>{currentField.helpText[lang]}</span>
        </div>

        {currentField.type === 'select' ? (
          <select
            value={values[currentField.id] || ''}
            onChange={(e) => handleChange(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
          >
            <option value="">{t('Select an option', 'एक विकल्प चुनें')}</option>
            {currentField.options?.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label[lang]}
              </option>
            ))}
          </select>
        ) : (
          <input
            type={currentField.type}
            value={values[currentField.id] || ''}
            onChange={(e) => handleChange(e.target.value)}
            placeholder={currentField.placeholder?.[lang] || ''}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
          />
        )}
      </div>

      {/* Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            disabled={idx === 0}
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t('Previous', 'पिछला')}
          </button>
          <button
            type="button"
            disabled={idx === totalCount - 1}
            onClick={() => setIdx((i) => Math.min(totalCount - 1, i + 1))}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-saathi-600 text-white text-xs font-semibold hover:bg-saathi-700 disabled:opacity-40"
          >
            {t('Next Field', 'अगला फ़ील्ड')}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
        >
          <Save className="w-3.5 h-3.5" />
          {savedNotice ? t('Progress Saved!', 'सहेजा गया!') : t('Save & Resume Later', 'सहेजें')}
        </button>
      </div>

      {/* Status & Official Portal */}
      <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        {missingFields.length > 0 ? (
          <div className="flex items-center gap-1.5 text-xs text-amber-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              {t(
                `${missingFields.length} required field(s) remaining before ready for submission.`,
                `जमा करने से पहले ${missingFields.length} अनिवार्य फ़ील्ड शेष हैं।`
              )}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-trust-700 font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {t(
              'All sample fields complete! Submit on the official portal below.',
              'सभी नमूना फ़ील्ड पूर्ण! नीचे दिए आधिकारिक पोर्टल पर जमा करें।'
            )}
          </div>
        )}
        <a
          href={scheme.officialPortal.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-trust-50 text-trust-700 border border-trust-200 text-xs font-semibold hover:bg-trust-100 shrink-0"
        >
          {t('Official Portal', 'आधिकारिक पोर्टल')}
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
      <p className="text-[11px] text-slate-500">
        {t(
          'Note: This is a representative guided form prototype. SAATHI does not submit applications directly to government portals.',
          'नोट: यह एक प्रतिनिधि गाइडेड फॉर्म प्रोटोटाइप है। साथी (SAATHI) सीधे सरकारी पोर्टल पर आवेदन जमा नहीं करता है।'
        )}
      </p>
    </div>
  );
};
