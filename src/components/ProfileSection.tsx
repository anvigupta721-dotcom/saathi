import React, { useState } from 'react';
import { Save, LogOut, RotateCcw, Globe, CheckCircle2 } from 'lucide-react';
import { Language, UserProfile } from '../types';
import {
  GENDER_OPTIONS,
  INDIAN_STATES,
  OCCUPATIONS,
  RELIGION_OPTIONS,
} from '../backend/data/schemes';
import { SearchableSelect } from './SearchableSelect';

interface ProfileSectionProps {
  user: UserProfile;
  onUpdateUser: (updated: UserProfile) => void;
  onLogout: () => void;
  onResetAll: () => void;
}

export const ProfileSection: React.FC<ProfileSectionProps> = ({
  user,
  onUpdateUser,
  onLogout,
  onResetAll,
}) => {
  const [form, setForm] = useState<UserProfile>(user);
  const [saved, setSaved] = useState(false);
  const lang = form.language;
  const t = (en: string, hi: string) => (lang === 'hi' ? hi : en);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl space-y-6 animate-fade-up">
      <div>
        <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-charcoal-900">
          {t('Profile & Settings', 'प्रोफ़ाइल और सेटिंग्स')}
        </h2>
        <p className="text-sm text-charcoal-700 mt-1">
          {t(
            'Your profile powers personalised scheme recommendations, eligibility checks, and assistant context.',
            'आपकी प्रोफ़ाइल व्यक्तिगत योजना सुझावों, पात्रता जांच और सहायक संदर्भ को बेहतर बनाती है।'
          )}
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-3xl border border-sage-200 shadow-card p-6 space-y-4"
      >
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
              {t('Full Name', 'पूरा नाम')}
            </label>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
              {t('Preferred Language', 'पसंदीदा भाषा')}
            </label>
            <div className="relative">
              <Globe className="w-4 h-4 text-sage-500 absolute left-3 top-3" />
              <select
                value={form.language}
                onChange={(e) =>
                  setForm({ ...form, language: e.target.value as Language })
                }
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी (Hindi)</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
              {t('Age', 'आयु')}
            </label>
            <input
              type="number"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
              {t('Occupation', 'व्यवसाय')}
            </label>
            <select
              value={form.occupation}
              onChange={(e) => setForm({ ...form, occupation: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm"
            >
              {OCCUPATIONS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
              {t('State / Union Territory (28 States & 8 UTs)', 'राज्य / केंद्र शासित प्रदेश')}
            </label>
            <SearchableSelect
              options={INDIAN_STATES}
              value={form.state}
              onChange={(val) => setForm({ ...form, state: val })}
              placeholder={t('Search state or UT...', 'राज्य या केंद्र शासित प्रदेश खोजें...')}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
              {t('District', 'जिला')}
            </label>
            <input
              type="text"
              value={form.district}
              onChange={(e) => setForm({ ...form, district: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
              {t('Annual Family Income (₹)', 'वार्षिक पारिवारिक आय (₹)')}
            </label>
            <input
              type="number"
              value={form.annualIncome}
              onChange={(e) =>
                setForm({ ...form, annualIncome: Number(e.target.value) })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
              {t('Gender (Optional)', 'लिंग (वैकल्पिक)')}
            </label>
            <select
              value={form.gender || ''}
              onChange={(e) => setForm({ ...form, gender: e.target.value || undefined })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm"
            >
              <option value="">{t('Select gender', 'लिंग चुनें')}</option>
              {GENDER_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
              {t('Religion (Optional)', 'धर्म (वैकल्पिक)')}
            </label>
            <select
              value={form.religion || ''}
              onChange={(e) => setForm({ ...form, religion: e.target.value || undefined })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm"
            >
              <option value="">{t('Select religion', 'धर्म चुनें')}</option>
              {RELIGION_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
              {t('Family Size', 'परिवार के सदस्य')}
            </label>
            <input
              type="number"
              value={form.familySize}
              onChange={(e) =>
                setForm({ ...form, familySize: Number(e.target.value) })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest-700 hover:bg-forest-800 text-ivory-50 text-sm font-semibold transition shadow-soft"
          >
            {saved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saved ? t('Profile Saved!', 'सहेजा गया!') : t('Save Changes', 'बदलाव सहेजें')}
          </button>
        </div>
      </form>

      <div className="bg-white rounded-3xl border border-sage-200 p-5 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onLogout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-sage-200 text-charcoal-800 text-sm font-semibold hover:bg-sage-50"
        >
          <LogOut className="w-4 h-4" />
          {t('Sign Out', 'लॉग आउट करें')}
        </button>
        <button
          onClick={onResetAll}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50"
        >
          <RotateCcw className="w-4 h-4" />
          {t('Reset Demo Data', 'डेमो डेटा रीसेट करें')}
        </button>
      </div>
    </div>
  );
};
