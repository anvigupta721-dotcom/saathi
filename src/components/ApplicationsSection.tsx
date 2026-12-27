import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  PlayCircle,
  AlertCircle,
} from 'lucide-react';
import { ApplicationStatus, UserApplication, UserProfile } from '../types';
import { ragService } from '../backend/services/ragService';
import { InlineFormAssistant } from './InlineFormAssistant';

interface ApplicationsSectionProps {
  user: UserProfile;
  applications: UserApplication[];
  onSaveFormProgress: (schemeId: string, values: Record<string, string>) => void;
}

const STAGES: ApplicationStatus[] = [
  'Not Started',
  'In Progress',
  'Documents Pending',
  'Ready for Submission',
  'Submitted',
  'Under Review',
];

export const ApplicationsSection: React.FC<ApplicationsSectionProps> = ({
  user,
  applications,
  onSaveFormProgress,
}) => {
  const lang = user.language;
  const t = (en: string, hi: string) => (lang === 'hi' ? hi : en);
  const [activeResumeId, setActiveResumeId] = useState<string | null>(null);

  const activeScheme = activeResumeId ? ragService.getSchemeById(activeResumeId) : undefined;
  const activeApp = activeResumeId
    ? applications.find((a) => a.schemeId === activeResumeId)
    : undefined;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">
          {t('My Applications', 'मेरे आवेदन')}
        </h2>
        <p className="text-sm text-slate-600 mt-0.5">
          {t(
            'Track your form-filling progress, resume incomplete applications, and see missing details. SAATHI never falsely marks an application as submitted.',
            'अपने फॉर्म की प्रगति ट्रैक करें, अधूरे आवेदन जारी रखें और छूटी जानकारी देखें। साथी किसी आवेदन को झूठा "जमा" नहीं दिखाता।'
          )}
        </p>
      </div>

      {activeScheme && (
        <InlineFormAssistant
          scheme={activeScheme}
          user={user}
          application={activeApp}
          onSaveProgress={onSaveFormProgress}
          onClose={() => setActiveResumeId(null)}
        />
      )}

      {applications.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
          <Clock className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-800">
            {t('No applications started yet', 'अभी तक कोई आवेदन शुरू नहीं हुआ है')}
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            {t(
              'Go to "Recommended Schemes" or ask the AI Chatbot to start a guided application form.',
              'गाइडेड आवेदन फॉर्म शुरू करने के लिए "अनुशंसित योजनाएं" पर जाएं या AI चैटबॉट से पूछें।'
            )}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const scheme = ragService.getSchemeById(app.schemeId);
            if (!scheme) return null;
            const stageIdx = STAGES.indexOf(app.status);
            return (
              <div
                key={app.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {scheme.name[lang]}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {t('Last updated:', 'अंतिम अपडेट:')}{' '}
                      {new Date(app.updatedAt).toLocaleString()}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-saathi-50 text-saathi-800 border border-saathi-200 self-start">
                    {app.status} • {app.progressPercent}%
                  </span>
                </div>

                {/* Stage Tracker */}
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                  {STAGES.map((st, idx) => {
                    const reached = idx <= stageIdx;
                    return (
                      <div
                        key={st}
                        className={`text-center px-2 py-1.5 rounded-lg text-[10px] font-semibold border ${
                          reached
                            ? 'bg-trust-50 border-trust-200 text-trust-700'
                            : 'bg-slate-50 border-slate-200 text-slate-400'
                        }`}
                      >
                        {st}
                      </div>
                    );
                  })}
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-saathi-600 transition-all"
                    style={{ width: `${app.progressPercent}%` }}
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-trust-50/60 border border-trust-100 p-3">
                    <div className="font-semibold text-trust-800 flex items-center gap-1.5 mb-1">
                      <CheckCircle2 className="w-4 h-4" />
                      {t('Completed Fields', 'पूर्ण फ़ील्ड')} ({app.completedFieldIds.length})
                    </div>
                    <div className="text-slate-600">
                      {app.completedFieldIds.length > 0
                        ? app.completedFieldIds.join(', ')
                        : t('None yet', 'अभी कोई नहीं')}
                    </div>
                  </div>
                  <div className="rounded-xl bg-amber-50/60 border border-amber-100 p-3">
                    <div className="font-semibold text-amber-800 flex items-center gap-1.5 mb-1">
                      <AlertCircle className="w-4 h-4" />
                      {t('Pending Fields', 'शेष फ़ील्ड')} ({app.pendingFieldIds.length})
                    </div>
                    <div className="text-slate-600">
                      {app.pendingFieldIds.length > 0
                        ? app.pendingFieldIds.join(', ')
                        : t('All sample fields completed!', 'सभी नमूना फ़ील्ड पूर्ण!')}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => setActiveResumeId(scheme.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-saathi-600 hover:bg-saathi-700 text-white text-xs font-semibold transition"
                  >
                    <PlayCircle className="w-4 h-4" />
                    {t('Resume Application', 'आवेदन जारी रखें')}
                  </button>
                  <a
                    href={scheme.officialPortal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-saathi-700 hover:underline"
                  >
                    {t('Submit on Official Portal', 'आधिकारिक पोर्टल पर जमा करें')}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
