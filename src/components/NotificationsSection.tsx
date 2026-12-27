import React from 'react';
import { Bell, Calendar, CheckCheck, FileWarning, ArrowRight } from 'lucide-react';
import { NavSection, NotificationItem, UserProfile } from '../types';

interface NotificationsSectionProps {
  user: UserProfile;
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onNavigate: (section: NavSection, schemeId?: string) => void;
}

export const NotificationsSection: React.FC<NotificationsSectionProps> = ({
  user,
  notifications,
  onMarkRead,
  onMarkAllRead,
  onNavigate,
}) => {
  const lang = user.language;
  const t = (en: string, hi: string) => (lang === 'hi' ? hi : en);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {t('Notifications & Reminders', 'सूचनाएं और अनुस्मारक')}
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            {t(
              'Stay updated on application deadlines, missing documents, and pending tasks.',
              'आवेदन की अंतिम तिथि, छूटे दस्तावेज़ों और लंबित कार्यों से अपडेट रहें।'
            )}
          </p>
        </div>
        <button
          onClick={onMarkAllRead}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <CheckCheck className="w-4 h-4" />
          {t('Mark all read', 'सभी पढ़ा हुआ चिह्नित करें')}
        </button>
      </div>

      <div className="space-y-3">
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => onMarkRead(n.id)}
            className={`p-4 rounded-2xl border transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              n.read
                ? 'bg-white border-slate-200'
                : 'bg-saathi-50/60 border-saathi-200 shadow-sm'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  n.type === 'deadline'
                    ? 'bg-amber-100 text-amber-700'
                    : n.type === 'document'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-saathi-100 text-saathi-700'
                }`}
              >
                {n.type === 'deadline' ? (
                  <Calendar className="w-4 h-4" />
                ) : n.type === 'document' ? (
                  <FileWarning className="w-4 h-4" />
                ) : (
                  <Bell className="w-4 h-4" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-slate-900">{n.title[lang]}</h3>
                  {!n.read && (
                    <span className="w-2 h-2 rounded-full bg-saathi-600" />
                  )}
                </div>
                <p className="text-xs text-slate-600 mt-0.5">{n.description[lang]}</p>
                <div className="text-[11px] text-slate-400 mt-1">{n.date}</div>
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onMarkRead(n.id);
                onNavigate(n.actionSection, n.schemeId);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-saathi-600 hover:bg-saathi-700 text-white text-xs font-semibold shrink-0 self-start sm:self-center"
            >
              {n.actionLabel[lang]}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
