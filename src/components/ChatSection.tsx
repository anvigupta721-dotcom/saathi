import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Plus,
  MessageSquare,
  Trash2,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  FileText,
  ChevronDown,
  ChevronUp,
  MapPin,
  History,
  ShieldCheck,
  Calendar,
  GraduationCap,
  Award,
  Sparkles,
  Brain,
  X,
} from 'lucide-react';
import {
  Conversation,
  NavSection,
  UserApplication,
  UserMemory,
  UserProfile,
} from '../types';
import { ragService } from '../backend/services/ragService';
import { InlineFormAssistant } from './InlineFormAssistant';

import { MicButton, ReadAloud } from './Voice';

interface ChatSectionProps {
  user: UserProfile;
  conversations: Conversation[];
  activeConversationId: string;
  memory: UserMemory;
  isTyping: boolean;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => void;
  onSendMessage: (text: string) => void;
  onClearMemoryFact: (factId: string) => void;
  applications: UserApplication[];
  onSaveFormProgress: (schemeId: string, values: Record<string, string>) => void;
  onNavigate: (section: NavSection, schemeId?: string) => void;
}

export const ChatSection: React.FC<ChatSectionProps> = ({
  user,
  conversations,
  activeConversationId,
  memory,
  isTyping,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  onSendMessage,
  onClearMemoryFact,
  applications,
  onSaveFormProgress,
  onNavigate,
}) => {
  const lang = user.language;
  const t = (en: string, hi: string) => (lang === 'hi' ? hi : en);
  const [input, setInput] = useState('');
  const [showHistoryMobile, setShowHistoryMobile] = useState(false);
  const [expandedTraceId, setExpandedTraceId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const activeConv = conversations.find((c) => c.id === activeConversationId) || conversations[0];
  const hasUserMessages = activeConv?.messages.some((m) => m.role === 'user');

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages.length, isTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const suggestedPrompts = [
    {
      icon: FileText,
      text: 'Which documents do I need for a government scheme?',
      labelHi: 'सरकारी योजना के लिए मुझे कौन से दस्तावेज़ चाहिए?',
      tone: 'bg-sage-100 text-forest-800',
    },
    {
      icon: History,
      text: 'Show me my previous chat history.',
      labelHi: 'मुझे मेरा पिछला चैट इतिहास दिखाएं।',
      tone: 'bg-ivory-200 text-charcoal-800',
    },
    {
      icon: Award,
      text: 'How can I apply for a caste certificate?',
      labelHi: 'मैं जाति प्रमाण पत्र के लिए आवेदन कैसे कर सकता हूँ?',
      tone: 'bg-mustard-100 text-mustard-600',
    },
    {
      icon: ShieldCheck,
      text: 'Check my eligibility for government schemes.',
      labelHi: 'सरकारी योजनाओं के लिए मेरी पात्रता जांचें।',
      tone: 'bg-forest-50 text-forest-700',
    },
    {
      icon: Calendar,
      text: 'What are the upcoming scheme deadlines?',
      labelHi: 'आगामी योजना समय-सीमाएं क्या हैं?',
      tone: 'bg-mustard-50 text-mustard-600',
    },
    {
      icon: GraduationCap,
      text: 'Which scholarships or benefits can I apply for?',
      labelHi: 'मैं किन छात्रवृत्तियों या लाभों के लिए आवेदन कर सकता हूँ?',
      tone: 'bg-sage-100 text-forest-700',
    },
  ];

  return (
    <div className="h-[calc(100vh-7.5rem)] min-h-[560px] flex gap-4">
      {/* Left Sidebar: Chat History & Cross-Chat Memory */}
      <aside className="hidden md:flex w-72 flex-col bg-white rounded-3xl border border-sage-200 shadow-soft overflow-hidden shrink-0">
        <div className="p-3.5 border-b border-sage-100 bg-ivory-50">
          <button
            onClick={onNewChat}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-forest-700 hover:bg-forest-800 text-ivory-50 text-sm font-semibold transition shadow-soft"
          >
            <Plus className="w-4 h-4" />
            {t('New Chat', 'नई चैट')}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
          <div className="px-2.5 py-1.5 text-[11px] font-bold text-sage-500 uppercase tracking-wider">
            {t('Chat History', 'चैट इतिहास')}
          </div>
          {conversations.map((conv) => {
            const active = conv.id === activeConv?.id;
            return (
              <div
                key={conv.id}
                onClick={() => onSelectConversation(conv.id)}
                className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl cursor-pointer text-sm transition ${
                  active
                    ? 'bg-sage-100 text-forest-900 font-semibold border border-sage-200'
                    : 'text-charcoal-700 hover:bg-ivory-100'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <MessageSquare className="w-4 h-4 shrink-0 text-forest-600" />
                  <span className="truncate">{conv.title}</span>
                </div>
                {conversations.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteConversation(conv.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-sage-400 hover:text-red-600 transition"
                    title={t('Delete chat', 'चैट हटाएं')}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Cross-chat Memory Panel */}
        <div className="p-3 border-t border-sage-100 bg-ivory-50 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-forest-800 uppercase tracking-wide">
            <Brain className="w-3.5 h-3.5 text-mustard-500" />
            {t('Remembered Context', 'याद रखी गई जानकारी')}
          </div>
          {memory.rememberedFacts.length === 0 ? (
            <p className="text-[11px] text-sage-500 leading-relaxed">
              {t(
                'SAATHI remembers key topics across your chats so you never have to repeat yourself.',
                'साथी आपकी पिछली चैट के मुख्य विषय याद रखता है।'
              )}
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {memory.rememberedFacts.slice(0, 4).map((fact) => (
                <span
                  key={fact.id}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-sage-200 text-[11px] font-medium text-forest-800"
                >
                  {fact.label}
                  <button
                    onClick={() => onClearMemoryFact(fact.id)}
                    className="text-sage-400 hover:text-red-600"
                    title={t('Forget this context', 'इसे हटाएं')}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* Main Conversational Panel */}
      <div className="flex-1 flex flex-col bg-white rounded-3xl border border-sage-200 shadow-card overflow-hidden min-w-0">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-sage-100 flex items-center justify-between gap-2 bg-ivory-50/70">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-forest-800 text-mustard-300 flex items-center justify-center font-editorial font-bold text-lg shadow-soft shrink-0">
              S
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-charcoal-900 text-sm sm:text-base truncate">
                {t('SAATHI Assistant', 'साथी (SAATHI) सहायक')}
              </h2>
              <p className="text-[11px] text-forest-700 font-medium flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-mustard-500" />
                {t('Personalised with your profile & cross-chat memory', 'आपकी प्रोफ़ाइल और चैट मेमोरी से जुड़ा')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={() => setShowHistoryMobile(!showHistoryMobile)}
              className="px-2.5 py-1.5 rounded-lg border border-sage-200 text-xs font-semibold text-charcoal-700 bg-white"
            >
              {t('History', 'इतिहास')}
            </button>
            <button
              onClick={onNewChat}
              className="p-1.5 rounded-lg bg-forest-700 text-ivory-50"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile History Drawer */}
        {showHistoryMobile && (
          <div className="md:hidden border-b border-sage-200 bg-ivory-50 p-2 max-h-40 overflow-y-auto space-y-1">
            {conversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => {
                  onSelectConversation(conv.id);
                  setShowHistoryMobile(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs ${
                  conv.id === activeConv?.id
                    ? 'bg-sage-200 text-forest-900 font-semibold'
                    : 'text-charcoal-700 hover:bg-white'
                }`}
              >
                {conv.title}
              </button>
            ))}
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-ivory-50/40">
          {/* Welcome + 6 Suggested Prompt Cards on fresh chat */}
          {!hasUserMessages && (
            <div className="max-w-3xl mx-auto py-2 sm:py-4 space-y-6 animate-fade-up">
              <div className="rounded-3xl bg-gradient-to-br from-forest-800 to-forest-700 text-ivory-50 p-6 sm:p-7 shadow-elevated flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-mustard-300">
                    {t(`Namaste, ${user.fullName}`, `नमस्ते, ${user.fullName}`)}
                  </div>
                  <h3 className="font-editorial text-2xl sm:text-3xl font-semibold leading-tight">
                    {t('How can I help you today?', 'आज मैं आपकी क्या सहायता कर सकता हूँ?')}
                  </h3>
                  <p className="text-xs sm:text-sm text-sage-100 max-w-md">
                    {memory.lastTopicLabel
                      ? t(
                          `I remember we recently discussed ${memory.lastTopicLabel}. Ask a follow-up or pick a quick question below.`,
                          `मुझे याद है कि हमने पहले ${memory.lastTopicLabel} पर चर्चा की थी। कोई भी अगला सवाल पूछें।`
                        )
                      : t(
                          'Ask about schemes, documents, eligibility, or pick one of the suggestions below to get started.',
                          'योजनाओं, दस्तावेज़ों या पात्रता के बारे में पूछें, या नीचे दिए सुझाव चुनें।'
                        )}
                  </p>
                </div>
                <img
                  src="/assets/saathi-hero.jpg"
                  alt="SAATHI citizens"
                  className="hidden sm:block w-32 h-24 rounded-2xl object-cover border border-forest-500/40 shrink-0"
                />
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {suggestedPrompts.map((p, i) => {
                  const Icon = p.icon;
                  return (
                    <button
                      key={i}
                      onClick={() => onSendMessage(lang === 'hi' ? p.labelHi : p.text)}
                      className="text-left p-4 rounded-2xl bg-white border border-sage-200 hover:border-forest-500 hover:shadow-card transition group flex flex-col gap-2.5"
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${p.tone}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-xs sm:text-sm font-semibold text-charcoal-800 group-hover:text-forest-800 leading-snug">
                        {lang === 'hi' ? p.labelHi : p.text}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Conversation Messages */}
          {activeConv?.messages.map((msg) => {
            if (!hasUserMessages && msg.role === 'assistant') return null;
            return (
              <div
                key={msg.id}
                className={`flex flex-col animate-fade-up ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[92%] sm:max-w-[82%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed shadow-soft ${
                    msg.role === 'user'
                      ? 'bg-forest-800 text-ivory-50 rounded-br-sm'
                      : 'bg-white border border-sage-200 text-charcoal-900 rounded-bl-sm'
                  }`}
                >
                  {msg.usedMemoryNote && (
                    <div className="mb-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-mustard-100 text-mustard-600 text-[11px] font-semibold">
                      <Brain className="w-3 h-3" />
                      {msg.usedMemoryNote}
                    </div>
                  )}

                  <div className="whitespace-pre-line">{msg.content.replace(/\*\*/g, '')}</div>
                  {msg.role !== 'user' && <ReadAloud text={msg.content} />}

                  {/* Rich: Previous Chat History */}
                  {msg.richContent?.type === 'history' && (
                    <div className="mt-3 space-y-2">
                      {conversations.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => onSelectConversation(c.id)}
                          className="w-full text-left flex items-center justify-between gap-2 p-3 rounded-xl bg-ivory-50 border border-sage-200 hover:border-forest-500 transition text-xs"
                        >
                          <span className="font-semibold text-forest-900 truncate flex items-center gap-2">
                            <MessageSquare className="w-3.5 h-3.5 text-forest-600" />
                            {c.title}
                          </span>
                          <span className="text-sage-500 shrink-0">
                            {new Date(c.updatedAt).toLocaleDateString()}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Rich: Caste Certificate Steps */}
                  {msg.richContent?.type === 'caste_certificate' && (
                    <div className="mt-3 rounded-xl border border-sage-200 bg-ivory-50 p-3.5 space-y-2 text-xs">
                      <div className="font-bold text-forest-900 flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-mustard-500" />
                        {t(`Caste Certificate Checklist — ${user.state}`, `जाति प्रमाण पत्र चेकलिस्ट — ${user.state}`)}
                      </div>
                      <ul className="space-y-1 text-charcoal-700 list-disc list-inside">
                        <li>{t('Aadhaar Card & Passport-size Photograph', 'आधार कार्ड और पासपोर्ट साइज फोटो')}</li>
                        <li>{t('Residence / Domicile Proof', 'निवास प्रमाण पत्र')}</li>
                        <li>{t("Parent's Caste Certificate or Self-Declaration Affidavit", 'पिता/परिवार का जाति प्रमाण पत्र या शपथ पत्र')}</li>
                      </ul>
                      <button
                        onClick={() => onNavigate('documents')}
                        className="mt-1 px-3 py-1.5 rounded-lg bg-forest-700 text-ivory-50 font-semibold"
                      >
                        {t('Prepare & Compress Documents', 'दस्तावेज़ तैयार और कंप्रेस करें')}
                      </button>
                    </div>
                  )}

                  {/* Rich: Upcoming Deadlines */}
                  {msg.richContent?.type === 'deadlines' && (
                    <div className="mt-3 space-y-2 text-xs">
                      {ragService.getAllSchemes().slice(0, 4).map((s) => (
                        <div
                          key={s.id}
                          className="rounded-xl border border-sage-200 bg-ivory-50 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div>
                            <div className="font-bold text-forest-900">{s.name[lang]}</div>
                            <div className="text-charcoal-700">
                              {s.deadlineNote?.[lang] ||
                                t('Open year-round — check official portal for state window.', 'पूरे वर्ष खुला — राज्य पोर्टल पर जांचें।')}
                            </div>
                          </div>
                          <a
                            href={s.officialPortal.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-forest-700 font-semibold hover:underline shrink-0"
                          >
                            {t('Check Portal', 'पोर्टल देखें')}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Rich: Schemes */}
                  {msg.richContent?.type === 'schemes' && msg.richContent.schemeIds && (
                    <div className="mt-3 space-y-2.5">
                      {msg.richContent.schemeIds.map((sid) => {
                        const scheme = ragService.getSchemeById(sid);
                        if (!scheme) return null;
                        const evalRes = ragService.evaluateEligibility(scheme, user);
                        return (
                          <div
                            key={sid}
                            className="rounded-2xl border border-sage-200 bg-ivory-50 p-3.5 space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="font-bold text-forest-900 text-sm">
                                {scheme.name[lang]}
                              </div>
                              <span
                                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                                  evalRes.status === 'verified'
                                    ? 'bg-forest-100 text-forest-800'
                                    : evalRes.status === 'potential'
                                    ? 'bg-mustard-100 text-mustard-600'
                                    : 'bg-sage-100 text-charcoal-700'
                                }`}
                              >
                                {evalRes.status === 'verified'
                                  ? t('Verified Match', 'सत्यापित पात्रता')
                                  : evalRes.status === 'potential'
                                  ? t('Potential Match', 'संभावित पात्रता')
                                  : t('Needs Review', 'जांच आवश्यक')}
                              </span>
                            </div>
                            <p className="text-xs text-charcoal-700">{scheme.description[lang]}</p>
                            <div className="flex flex-wrap gap-2 pt-1">
                              <button
                                onClick={() =>
                                  onSendMessage(
                                    lang === 'hi'
                                      ? `${scheme.shortName} फॉर्म भरने में मदद करें`
                                      : `Help me fill ${scheme.shortName} form`
                                  )
                                }
                                className="px-3 py-1.5 rounded-lg bg-forest-700 text-ivory-50 text-xs font-semibold hover:bg-forest-800"
                              >
                                {t('Fill Form Step by Step', 'चरण-दर-चरण फॉर्म भरें')}
                              </button>
                              <button
                                onClick={() =>
                                  onSendMessage(
                                    lang === 'hi'
                                      ? `${scheme.shortName} के लिए दस्तावेज दिखाएं`
                                      : `Show documents for ${scheme.shortName}`
                                  )
                                }
                                className="px-3 py-1.5 rounded-lg bg-white border border-sage-200 text-charcoal-800 text-xs font-semibold hover:bg-sage-50"
                              >
                                {t('Documents', 'दस्तावेज')}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Rich: Checklist */}
                  {msg.richContent?.type === 'checklist' && msg.richContent.activeSchemeId && (() => {
                    const scheme = ragService.getSchemeById(msg.richContent.activeSchemeId);
                    if (!scheme) return null;
                    return (
                      <div className="mt-3 rounded-xl border border-sage-200 bg-ivory-50 p-3.5 space-y-2">
                        <div className="text-xs font-bold text-forest-900 flex items-center gap-1.5">
                          <FileText className="w-4 h-4 text-forest-700" />
                          {scheme.name[lang]} — {t('Document Checklist', 'दस्तावेज़ चेकलिस्ट')}
                        </div>
                        {scheme.requiredDocuments.map((doc) => (
                          <div
                            key={doc.id}
                            className="flex items-start justify-between gap-2 bg-white border border-sage-200 rounded-lg p-2.5 text-xs"
                          >
                            <div>
                              <div className="font-semibold text-charcoal-900">{doc.name[lang]}</div>
                              <div className="text-charcoal-700/80">{doc.description[lang]}</div>
                            </div>
                            <span className="shrink-0 text-[10px] font-semibold bg-sage-100 text-forest-800 px-2 py-0.5 rounded-full">
                              ≤ {doc.maxSizeKB} KB
                            </span>
                          </div>
                        ))}
                        <button
                          onClick={() => onNavigate('documents', scheme.id)}
                          className="mt-1 px-3 py-1.5 rounded-lg bg-forest-700 text-ivory-50 text-xs font-semibold"
                        >
                          {t('Open Document Assistance & Compressor', 'दस्तावेज़ सहायता और कंप्रेसर खोलें')}
                        </button>
                      </div>
                    );
                  })()}

                  {/* Rich: Form Assistant */}
                  {msg.richContent?.type === 'form_assistant' && msg.richContent.activeSchemeId && (() => {
                    const scheme = ragService.getSchemeById(msg.richContent.activeSchemeId);
                    if (!scheme) return null;
                    const app = applications.find((a) => a.schemeId === scheme.id);
                    return (
                      <div className="mt-3">
                        <InlineFormAssistant
                          scheme={scheme}
                          user={user}
                          application={app}
                          onSaveProgress={onSaveFormProgress}
                        />
                      </div>
                    );
                  })()}

                  {/* Rich: Tracker */}
                  {msg.richContent?.type === 'tracker' && (
                    <div className="mt-3 space-y-2">
                      {applications.map((app) => {
                        const scheme = ragService.getSchemeById(app.schemeId);
                        if (!scheme) return null;
                        return (
                          <div key={app.id} className="rounded-xl border border-sage-200 bg-ivory-50 p-3">
                            <div className="flex items-center justify-between text-xs font-bold text-charcoal-900 mb-1">
                              <span>{scheme.shortName}</span>
                              <span className="text-forest-700">{app.status} ({app.progressPercent}%)</span>
                            </div>
                            <div className="w-full h-1.5 bg-sage-200 rounded-full overflow-hidden">
                              <div className="h-full bg-forest-700" style={{ width: `${app.progressPercent}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Rich: Office */}
                  {msg.richContent?.type === 'office' && msg.richContent.activeSchemeId && (() => {
                    const scheme = ragService.getSchemeById(msg.richContent.activeSchemeId);
                    if (!scheme) return null;
                    return (
                      <div className="mt-3 rounded-xl border border-sage-200 bg-ivory-50 p-3 space-y-2 text-xs">
                        <div className="font-bold text-forest-900 flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-forest-700" />
                          {scheme.departmentInfo.department[lang]}
                        </div>
                        <ul className="space-y-1 text-charcoal-700 list-disc list-inside">
                          {scheme.departmentInfo.whereToGo.map((step, i) => (
                            <li key={i}>{step[lang]}</li>
                          ))}
                        </ul>
                      </div>
                    );
                  })()}

                  {/* Citations */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-3 pt-2 border-t border-sage-100 flex flex-wrap gap-2">
                      {msg.citations.map((c, idx) => (
                        <a
                          key={idx}
                          href={c.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-charcoal-700 hover:text-forest-800 bg-ivory-50 border border-sage-200 px-2.5 py-0.5 rounded-full"
                        >
                          {c.status === 'verified' ? (
                            <CheckCircle2 className="w-3 h-3 text-forest-600" />
                          ) : (
                            <AlertTriangle className="w-3 h-3 text-mustard-500" />
                          )}
                          {c.title}
                        </a>
                      ))}
                    </div>
                  )}

                  {/* Agent Trace */}
                  {msg.agentTrace && msg.agentTrace.length > 0 && (
                    <div className="mt-2">
                      <button
                        onClick={() => setExpandedTraceId(expandedTraceId === msg.id ? null : msg.id)}
                        className="inline-flex items-center gap-1 text-[11px] text-sage-500 hover:text-forest-700"
                      >
                        <Cpu className="w-3 h-3" />
                        {t('Agent Trace', 'एजेंट विवरण')} ({msg.agentTrace.length})
                        {expandedTraceId === msg.id ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>
                      {expandedTraceId === msg.id && (
                        <div className="mt-1.5 rounded-xl bg-ivory-50 border border-sage-200 p-2.5 space-y-1 text-[11px] text-charcoal-700">
                          {msg.agentTrace.map((tr, i) => (
                            <div key={i}>
                              <span className="font-semibold text-forest-800">{tr.agent}:</span> {tr.action}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Quick Replies */}
                {msg.role === 'assistant' && msg.quickReplies && msg.quickReplies.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5 max-w-[92%]">
                    {msg.quickReplies.map((qr, i) => (
                      <button
                        key={i}
                        onClick={() => onSendMessage(qr)}
                        className="px-3 py-1.5 rounded-full bg-white border border-sage-200 text-forest-800 text-xs font-semibold hover:bg-sage-100 transition shadow-soft"
                      >
                        {qr}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex items-start animate-fade-up">
              <div className="bg-white border border-sage-200 rounded-2xl rounded-bl-sm px-4 py-3 shadow-soft flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-forest-600 typing-dot" />
                <span className="w-2 h-2 rounded-full bg-forest-600 typing-dot" />
                <span className="w-2 h-2 rounded-full bg-forest-600 typing-dot" />
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="p-3 sm:p-4 border-t border-sage-200 bg-white flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t(
              'Ask about schemes, eligibility, documents, or follow up on an earlier chat...',
              'योजनाओं, पात्रता, दस्तावेज़ों या पिछली बातचीत के बारे में पूछें...'
            )}
            className="flex-1 px-4 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm focus:border-forest-600"
          />
          <MicButton value={input} onChange={setInput} hindi={String(lang).startsWith('h')} />
          <button
            type="submit"
            disabled={isTyping}
            className="px-5 py-2.5 rounded-xl bg-forest-700 hover:bg-forest-800 text-ivory-50 font-semibold text-sm inline-flex items-center gap-1.5 transition shrink-0 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{t('Send', 'भेजें')}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
