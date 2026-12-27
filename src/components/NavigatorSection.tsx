import React, { useState } from 'react';
import {
  Building2,
  ExternalLink,
  FileCheck2,
  MapPin,
  ArrowRight,
  Info,
} from 'lucide-react';
import { UserProfile } from '../types';
import { ragService } from '../backend/services/ragService';

interface NavigatorSectionProps {
  user: UserProfile;
  initialSchemeId?: string;
}

export const NavigatorSection: React.FC<NavigatorSectionProps> = ({
  user,
  initialSchemeId,
}) => {
  const lang = user.language;
  const t = (en: string, hi: string) => (lang === 'hi' ? hi : en);
  const schemes = ragService.getAllSchemes();
  const [selectedId, setSelectedId] = useState(initialSchemeId || schemes[0].id);
  const scheme = ragService.getSchemeById(selectedId) || schemes[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {t('Government Office Navigator', 'सरकारी कार्यालय नेविगेटर')}
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            {t(
              `Step-by-step guidance for ${user.district}, ${user.state}. Only verified general department routes and official portals are shown.`,
              `${user.district}, ${user.state} के लिए चरण-दर-चरण मार्गदर्शन। केवल सत्यापित विभाग और आधिकारिक पोर्टल दिखाए जाते हैं।`
            )}
          </p>
        </div>
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
        >
          {schemes.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name[lang]}
            </option>
          ))}
        </select>
      </div>

      {/* Overview Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-saathi-50 border border-saathi-100 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-saathi-700 uppercase">
              <Building2 className="w-4 h-4" />
              {t('Department to Approach', 'संपर्क करने वाला विभाग')}
            </div>
            <div className="font-bold text-slate-900 text-sm">
              {scheme.departmentInfo.department[lang]}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-trust-50 border border-trust-100 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-trust-700 uppercase">
              <FileCheck2 className="w-4 h-4" />
              {t('Service to Request', 'अनुरोध की जाने वाली सेवा')}
            </div>
            <div className="font-bold text-slate-900 text-sm">
              {scheme.departmentInfo.serviceToRequest[lang]}
            </div>
          </div>
        </div>

        {/* Step-by-step action route */}
        <div>
          <h3 className="font-bold text-slate-900 text-base mb-3 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-saathi-600" />
            {t('Your Step-by-Step Action Route', 'आपका चरण-दर-चरण मार्ग')}
          </h3>
          <div className="space-y-3">
            {scheme.departmentInfo.whereToGo.map((step, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50"
              >
                <div className="w-7 h-7 rounded-full bg-saathi-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </div>
                <div className="text-sm text-slate-800 pt-0.5">{step[lang]}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Documents to carry */}
        <div>
          <h3 className="font-bold text-slate-900 text-sm mb-2">
            {t('Documents to Carry (Original + 1 Photocopy)', 'साथ ले जाने वाले दस्तावेज़')}
          </h3>
          <div className="flex flex-wrap gap-2">
            {scheme.requiredDocuments.map((doc) => (
              <span
                key={doc.id}
                className="px-3 py-1.5 rounded-full bg-white border border-slate-300 text-xs font-medium text-slate-700"
              >
                {doc.name[lang]}
              </span>
            ))}
          </div>
        </div>

        {/* Official portal */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Info className="w-4 h-4 shrink-0" />
            {t(
              'Note: Local office street addresses and phone numbers are intentionally not fabricated. Check your district NIC portal or local CSC.',
              'नोट: स्थानीय कार्यालयों के पते और फ़ोन नंबर अनुमान से नहीं लिखे गए हैं। कृपया अपने जिले के NIC पोर्टल पर जांचें।'
            )}
          </div>
          <a
            href={scheme.officialPortal.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-saathi-600 hover:bg-saathi-700 text-white text-xs font-semibold shrink-0"
          >
            {scheme.officialPortal.name}
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
