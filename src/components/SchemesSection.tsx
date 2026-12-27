import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  AlertTriangle,
  Sparkles,
  FileText,
  ArrowRight,
  GraduationCap,
  Briefcase,
  Heart,
  Home,
  Sprout,
  Users,
} from 'lucide-react';
import { NavSection, Scheme, UserProfile } from '../types';
import { ragService } from '../backend/services/ragService';

interface SchemesSectionProps {
  user: UserProfile;
  onStartApplication: (schemeId: string) => void;
  onNavigate: (section: NavSection, schemeId?: string) => void;
}

export const SchemesSection: React.FC<SchemesSectionProps> = ({
  user,
  onStartApplication,
  onNavigate,
}) => {
  const lang = user.language;
  const t = (en: string, hi: string) => (lang === 'hi' ? hi : en);
  const [selectedEvent, setSelectedEvent] = useState<string>('all');

  const allSchemes = ragService.getAllSchemes();
  const filtered =
    selectedEvent === 'all'
      ? allSchemes
      : allSchemes.filter((s) => s.lifeEvents.includes(selectedEvent as Scheme['lifeEvents'][number]));

  const evaluated = filtered
    .map((scheme) => ({
      scheme,
      evalRes: ragService.evaluateEligibility(scheme, user),
    }))
    .sort((a, b) => b.evalRes.score - a.evalRes.score);

  const lifeEventChips = [
    { id: 'all', label: t('All Recommended', 'सभी सुझाव'), icon: Sparkles },
    { id: 'college', label: t('Started College', 'कॉलेज / छात्र'), icon: GraduationCap },
    { id: 'unemployed', label: t('Lost Employment', 'रोजगार सहायता'), icon: Briefcase },
    { id: 'married', label: t('Got Married', 'विवाहित / परिवार'), icon: Users },
    { id: 'senior', label: t('Senior Citizen', 'वरिष्ठ नागरिक'), icon: Heart },
    { id: 'farming', label: t('Farming', 'किसान'), icon: Sprout },
    { id: 'housing', label: t('Housing', 'आवास'), icon: Home },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {t('Recommended for You', 'आपके लिए अनुशंसित योजनाएं')}
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            {t(
              `Personalised for ${user.fullName} (${user.age} yrs, ${user.occupation}, ₹${user.annualIncome.toLocaleString('en-IN')}/yr, ${user.state})`,
              `${user.fullName} के लिए व्यक्तिगत (${user.age} वर्ष, ${user.occupation}, ₹${user.annualIncome.toLocaleString('en-IN')}/वर्ष, ${user.state})`
            )}
          </p>
        </div>
      </div>

      {/* Life Event Filters */}
      <div className="flex flex-wrap gap-2">
        {lifeEventChips.map((chip) => {
          const Icon = chip.icon;
          const active = selectedEvent === chip.id;
          return (
            <button
              key={chip.id}
              onClick={() => setSelectedEvent(chip.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition ${
                active
                  ? 'bg-saathi-600 text-white border-saathi-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {chip.label}
            </button>
          );
        })}
      </div>

      {/* Scheme Cards */}
      <div className="grid lg:grid-cols-2 gap-5">
        {evaluated.map(({ scheme, evalRes }) => (
          <div
            key={scheme.id}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between gap-4 hover:border-saathi-300 transition"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {scheme.ministry[lang]}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                    {scheme.name[lang]}
                  </h3>
                </div>
                <span
                  className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                    evalRes.status === 'verified'
                      ? 'bg-trust-100 text-trust-700 border border-trust-200'
                      : evalRes.status === 'potential'
                      ? 'bg-amber-100 text-amber-800 border border-amber-200'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {evalRes.status === 'verified' ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {t('Verified Eligibility', 'सत्यापित पात्रता')}
                    </>
                  ) : evalRes.status === 'potential' ? (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {t('Potential Eligibility', 'संभावित पात्रता')}
                    </>
                  ) : (
                    t('Criteria Mismatch', 'पात्रता जांचें')
                  )}
                </span>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                {scheme.description[lang]}
              </p>

              {/* Benefits */}
              <div>
                <div className="text-xs font-bold text-slate-800 mb-1">
                  {t('Key Benefits', 'प्रमुख लाभ')}
                </div>
                <ul className="space-y-1 text-xs text-slate-600 list-disc list-inside">
                  {scheme.benefits.map((b, i) => (
                    <li key={i}>{b[lang]}</li>
                  ))}
                </ul>
              </div>

              {/* Eligibility Check Details */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5 text-xs">
                {evalRes.matchedReasons.map((r, i) => (
                  <div key={`m-${i}`} className="flex items-start gap-1.5 text-trust-700">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{r[lang]}</span>
                  </div>
                ))}
                {evalRes.missingChecks.map((r, i) => (
                  <div key={`p-${i}`} className="flex items-start gap-1.5 text-amber-700">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{r[lang]}</span>
                  </div>
                ))}
                {evalRes.failedReasons.map((r, i) => (
                  <div key={`f-${i}`} className="flex items-start gap-1.5 text-slate-500">
                    <span className="font-bold">•</span>
                    <span>{r[lang]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => onStartApplication(scheme.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-saathi-600 hover:bg-saathi-700 text-white text-xs font-semibold transition"
                >
                  {t('Start / Guide Form', 'आवेदन फॉर्म भरें')}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onNavigate('documents', scheme.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                >
                  <FileText className="w-3.5 h-3.5" />
                  {t('Documents', 'दस्तावेज')}
                </button>
              </div>
              <a
                href={scheme.officialPortal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-saathi-700 hover:underline"
              >
                {t('Official Link', 'आधिकारिक लिंक')}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
