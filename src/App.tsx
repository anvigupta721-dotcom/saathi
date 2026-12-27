import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Sparkles,
  ClipboardList,
  FileText,
  MapPin,
  Bell,
  User,
  Menu,
  X,
  Globe,
} from 'lucide-react';
import {
  Conversation,
  NavSection,
  NotificationItem,
  UserApplication,
  UserMemory,
  UserProfile,
} from './types';
import { storageService } from './backend/services/storageService';
import { ragService } from './backend/services/ragService';
import { orchestrator } from './backend/agents/orchestrator';
import { Dashboard } from './components/Dashboard';
import { AuthFlow } from './components/AuthFlow';
import { ChatSection } from './components/ChatSection';
import { SchemesSection } from './components/SchemesSection';
import { ApplicationsSection } from './components/ApplicationsSection';
import { DocumentsSection } from './components/DocumentsSection';
import { NavigatorSection } from './components/NavigatorSection';
import { NotificationsSection } from './components/NotificationsSection';
import { ProfileSection } from './components/ProfileSection';

function createInitialConversation(user: UserProfile): Conversation {
  const isHi = user.language === 'hi';
  return {
    id: `conv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: isHi ? 'नई बातचीत' : 'New Conversation',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    messages: [
      {
        id: `welcome_${Date.now()}`,
        role: 'assistant',
        content: isHi
          ? `नमस्ते ${user.fullName}! आज मैं आपकी क्या सहायता कर सकता हूँ?`
          : `How can I help you today?`,
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

function createDefaultNotifications(): NotificationItem[] {
  return [
    {
      id: 'notif_1',
      type: 'deadline',
      title: {
        en: 'Scholarship Window Reminder',
        hi: 'छात्रवृत्ति समय-सीमा अनुस्मारक',
      },
      description: {
        en: 'Check the National Scholarship Portal (NSP) for your state’s current fresh/renewal cutoff date.',
        hi: 'अपने राज्य की नवीनतम अंतिम तिथि के लिए राष्ट्रीय छात्रवृत्ति पोर्टल (NSP) जांचें।',
      },
      date: '2026-12-26',
      read: false,
      actionLabel: { en: 'View Scheme', hi: 'योजना देखें' },
      actionSection: 'schemes',
      schemeId: 'nsp-post-matric',
    },
    {
      id: 'notif_2',
      type: 'document',
      title: {
        en: 'Prepare Key Documents',
        hi: 'प्रमुख दस्तावेज़ तैयार रखें',
      },
      description: {
        en: 'Keep Aadhaar Card, Income Certificate, and Bank Passbook under portal size limits (50–200 KB).',
        hi: 'पोर्टल अपलोड के लिए आधार कार्ड, आय प्रमाण पत्र और बैंक पासबुक 50–200 KB सीमा में रखें।',
      },
      date: '2026-12-26',
      read: false,
      actionLabel: { en: 'Open Checklist', hi: 'चेकलिस्ट खोलें' },
      actionSection: 'documents',
      schemeId: 'nsp-post-matric',
    },
  ];
}

export function App() {
  const [user, setUser] = useState<UserProfile | null>(() => storageService.getUser());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => Boolean(storageService.getUser()));
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [contextSchemeId, setContextSchemeId] = useState<string | undefined>(undefined);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string>('');
  const [memory, setMemory] = useState<UserMemory>({
    rememberedFacts: [],
    recentTopics: [],
    updatedAt: new Date().toISOString(),
  });
  const [applications, setApplications] = useState<UserApplication[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>(createDefaultNotifications());
  const [docStatusMap, setDocStatusMap] = useState<
    Record<
      string,
      { status: 'available' | 'missing' | 'uploaded'; file?: { name: string; sizeKB: number; uploadedAt: string } }
    >
  >({});

  // Load user-scoped data whenever user.id changes (prevents cross-account mixing!)
  useEffect(() => {
    if (!user) return;
    const savedConvs = storageService.getConversations(user.id);
    if (savedConvs.length > 0) {
      setConversations(savedConvs);
      setActiveConvId(savedConvs[0].id);
    } else {
      const init = createInitialConversation(user);
      setConversations([init]);
      setActiveConvId(init.id);
      storageService.saveConversations(user.id, [init]);
    }
    setMemory(storageService.getMemory(user.id));
    setApplications(storageService.getApplications(user.id));
    const savedNotifs = storageService.getNotifications(user.id);
    setNotifications(savedNotifs.length > 0 ? savedNotifs : createDefaultNotifications());
    setDocStatusMap(storageService.getDocStatusMap(user.id));
  }, [user?.id]);

  // Persist user-scoped updates
  useEffect(() => {
    if (user && conversations.length > 0) {
      storageService.saveConversations(user.id, conversations);
    }
  }, [user, conversations]);

  useEffect(() => {
    if (user) storageService.saveMemory(user.id, memory);
  }, [user, memory]);

  useEffect(() => {
    if (user) storageService.saveApplications(user.id, applications);
  }, [user, applications]);

  useEffect(() => {
    if (user) storageService.saveNotifications(user.id, notifications);
  }, [user, notifications]);

  useEffect(() => {
    if (user) storageService.saveDocStatusMap(user.id, docStatusMap);
  }, [user, docStatusMap]);

  if (!isAuthenticated || !user) {
    return (
      <AuthFlow
        existingUser={user}
        onComplete={(completedUser) => {
          setUser(completedUser);
          storageService.saveUser(completedUser);
          setIsAuthenticated(true);
        }}
      />
    );
  }

  const lang = user.language;
  const t = (en: string, hi: string) => (lang === 'hi' ? hi : en);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleToggleLanguage = () => {
    const updated: UserProfile = { ...user, language: lang === 'en' ? 'hi' : 'en' };
    setUser(updated);
    storageService.saveUser(updated);
  };

  const handleNewChat = () => {
    const newConv = createInitialConversation(user);
    setConversations((prev) => [newConv, ...prev]);
    setActiveConvId(newConv.id);
    setActiveSection('chat');
  };

  const handleDeleteConversation = (id: string) => {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (id === activeConvId && next.length > 0) {
        setActiveConvId(next[0].id);
      }
      return next;
    });
  };

  const handleSendMessage = (text: string) => {
    const userMsg = {
      id: `u_${Date.now()}`,
      role: 'user' as const,
      content: text,
      timestamp: new Date().toISOString(),
    };

    const currentConv = conversations.find((c) => c.id === activeConvId) || conversations[0];
    const targetConvId = currentConv?.id;

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== targetConvId) return c;
        const isFirstUserMsg = !c.messages.some((m) => m.role === 'user');
        return {
          ...c,
          title: isFirstUserMsg ? text.slice(0, 34) : c.title,
          updatedAt: new Date().toISOString(),
          messages: [...c.messages, userMsg],
        };
      })
    );

    setIsTyping(true);
    setTimeout(async () => {
      const response = orchestrator.processMessage(
        text,
        user,
        applications,
        conversations,
        memory,
        currentConv?.activeContextSchemeId,
        targetConvId
      );

      // Ask the real AI; keep the built-in reply if the server is unavailable.
      try {
        const history = [...(currentConv?.messages || []), userMsg]
          .slice(-10)
          .map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.content }));
        while (history[0]?.role === 'assistant') history.shift();
        const { age, state, district, occupation, annualIncome, areaType, familySize } = user!;
        const r = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            messages: history,
            profile: { age, state, district, occupation, annualIncome, areaType, familySize },
            reference: JSON.stringify(response.message),
          }),
        });
        const { reply } = await r.json();
        if (r.ok && reply) response.message = { ...response.message, content: reply };
      } catch {
        // offline: use the built-in reply
      }

      setMemory(response.updatedMemory);
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== targetConvId) return c;
          return {
            ...c,
            updatedAt: new Date().toISOString(),
            activeContextSchemeId: response.updatedActiveSchemeId || c.activeContextSchemeId,
            messages: [...c.messages, response.message],
          };
        })
      );
      setIsTyping(false);
    }, 450);
  };

  const handleClearMemoryFact = (factId: string) => {
    setMemory((prev) => ({
      ...prev,
      rememberedFacts: prev.rememberedFacts.filter((f) => f.id !== factId),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleSaveFormProgress = (schemeId: string, values: Record<string, string>) => {
    const scheme = ragService.getSchemeById(schemeId);
    if (!scheme) return;

    const completed = scheme.formFields
      .filter((f) => values[f.id]?.trim())
      .map((f) => f.label[lang]);
    const pending = scheme.formFields
      .filter((f) => !values[f.id]?.trim())
      .map((f) => f.label[lang]);
    const progressPercent = Math.round(
      (completed.length / scheme.formFields.length) * 100
    );

    const status =
      progressPercent === 100
        ? 'Ready for Submission'
        : progressPercent > 0
        ? 'In Progress'
        : 'Not Started';

    setApplications((prev) => {
      const existing = prev.find((a) => a.schemeId === schemeId);
      if (existing) {
        return prev.map((a) =>
          a.schemeId === schemeId
            ? {
                ...a,
                status,
                formValues: values,
                completedFieldIds: completed,
                pendingFieldIds: pending,
                progressPercent,
                updatedAt: new Date().toISOString(),
              }
            : a
        );
      }
      return [
        {
          id: `app_${Date.now()}`,
          schemeId,
          status,
          formValues: values,
          completedFieldIds: completed,
          pendingFieldIds: pending,
          documentStatus: {},
          uploadedFiles: {},
          progressPercent,
          startedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  };

  const handleStartApplication = (schemeId: string) => {
    const scheme = ragService.getSchemeById(schemeId);
    if (!scheme) return;
    setActiveSection('chat');
    setTimeout(() => {
      handleSendMessage(
        lang === 'hi'
          ? `${scheme.shortName} फॉर्म भरने में मदद करें`
          : `Help me fill ${scheme.shortName} form`
      );
    }, 60);
  };

  const handleNavigate = (section: NavSection, schemeId?: string) => {
    if (schemeId) setContextSchemeId(schemeId);
    setActiveSection(section);
    setMobileMenuOpen(false);
  };

  const handleUpdateDocStatus = (
    key: string,
    status: 'available' | 'missing' | 'uploaded',
    file?: { name: string; sizeKB: number; uploadedAt: string }
  ) => {
    setDocStatusMap((prev) => ({ ...prev, [key]: { status, file } }));
  };

  const navItems: { id: NavSection; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'dashboard', label: t('Home', 'होम'), icon: ClipboardList },
    { id: 'chat', label: t('AI Chat', 'एआई चैट'), icon: MessageSquare },
    { id: 'schemes', label: t('Recommended Schemes', 'अनुशंसित योजनाएं'), icon: Sparkles },
    { id: 'applications', label: t('My Applications', 'मेरे आवेदन'), icon: ClipboardList, badge: applications.length || undefined },
    { id: 'documents', label: t('Document Assistance', 'दस्तावेज़ सहायता'), icon: FileText },
    { id: 'navigator', label: t('Office Navigator', 'कार्यालय नेविगेटर'), icon: MapPin },
    { id: 'notifications', label: t('Notifications', 'सूचनाएं'), icon: Bell, badge: unreadCount || undefined },
    { id: 'profile', label: t('Profile & Settings', 'प्रोफ़ाइल और सेटिंग्स'), icon: User },
  ];

  return (
    <div className="min-h-screen bg-ivory-100 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 h-16 bg-ivory-50/90 backdrop-blur-md border-b border-sage-200 px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl hover:bg-sage-100 text-charcoal-800"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-forest-800 text-mustard-300 flex items-center justify-center font-editorial font-bold text-lg shadow-soft">
              S
            </div>
            <div className="hidden sm:block">
              <div className="font-bold text-forest-900 tracking-wide leading-tight">SAATHI</div>
              <div className="text-[11px] text-sage-500">
                {t('Citizen Service Companion', 'नागरिक सेवा साथी')}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleToggleLanguage}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-sage-200 bg-white hover:bg-sage-50 text-xs font-semibold text-charcoal-800 transition"
          >
            <Globe className="w-3.5 h-3.5 text-forest-700" />
            {lang === 'en' ? 'हिंदी' : 'English'}
          </button>
          <button
            onClick={() => handleNavigate('notifications')}
            className="relative p-2 rounded-full hover:bg-sage-100 text-charcoal-700"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-mustard-500 text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
          <button
            onClick={() => handleNavigate('profile')}
            className="hidden sm:flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-sage-100 border border-sage-200 text-xs font-semibold text-forest-900"
          >
            <span className="w-6 h-6 rounded-full bg-forest-700 text-ivory-50 flex items-center justify-center">
              {user.fullName.charAt(0).toUpperCase()}
            </span>
            <span className="max-w-[120px] truncate">{user.fullName}</span>
          </button>
        </div>
      </header>

      {/* Layout */}
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        <aside className="hidden lg:flex w-64 flex-col border-r border-sage-200 bg-ivory-50 p-3 gap-1 shrink-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                  active
                    ? 'bg-forest-800 text-ivory-50 shadow-soft'
                    : 'text-charcoal-700 hover:bg-sage-100'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-mustard-300' : 'text-forest-700'}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      active ? 'bg-forest-600 text-ivory-50' : 'bg-mustard-100 text-mustard-600'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden bg-charcoal-900/40" onClick={() => setMobileMenuOpen(false)}>
            <aside
              className="w-72 h-full bg-ivory-50 p-4 space-y-1 shadow-elevated"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 mb-2 border-b border-sage-200">
                <span className="font-bold text-forest-900">SAATHI</span>
                <button onClick={() => setMobileMenuOpen(false)}>
                  <X className="w-5 h-5 text-sage-500" />
                </button>
              </div>
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                      active ? 'bg-forest-800 text-ivory-50' : 'text-charcoal-700 hover:bg-sage-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </span>
                    {item.badge !== undefined && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-mustard-100 text-mustard-600">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </aside>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 min-w-0">
          {activeSection === 'dashboard' && <Dashboard user={user!} applications={applications} go={(s) => handleNavigate(s)} />}
          {activeSection === 'chat' && (
            <ChatSection
              user={user}
              conversations={conversations}
              activeConversationId={activeConvId}
              memory={memory}
              isTyping={isTyping}
              onSelectConversation={setActiveConvId}
              onNewChat={handleNewChat}
              onDeleteConversation={handleDeleteConversation}
              onSendMessage={handleSendMessage}
              onClearMemoryFact={handleClearMemoryFact}
              applications={applications}
              onSaveFormProgress={handleSaveFormProgress}
              onNavigate={handleNavigate}
            />
          )}
          {activeSection === 'schemes' && (
            <SchemesSection
              user={user}
              onStartApplication={handleStartApplication}
              onNavigate={handleNavigate}
            />
          )}
          {activeSection === 'applications' && (
            <ApplicationsSection
              user={user}
              applications={applications}
              onSaveFormProgress={handleSaveFormProgress}
            />
          )}
          {activeSection === 'documents' && (
            <DocumentsSection
              user={user}
              initialSchemeId={contextSchemeId}
              docStatusMap={docStatusMap}
              onUpdateDocStatus={handleUpdateDocStatus}
            />
          )}
          {activeSection === 'navigator' && (
            <NavigatorSection user={user} initialSchemeId={contextSchemeId} />
          )}
          {activeSection === 'notifications' && (
            <NotificationsSection
              user={user}
              notifications={notifications}
              onMarkRead={(id) =>
                setNotifications((prev) =>
                  prev.map((n) => (n.id === id ? { ...n, read: true } : n))
                )
              }
              onMarkAllRead={() =>
                setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
              }
              onNavigate={handleNavigate}
            />
          )}
          {activeSection === 'profile' && (
            <ProfileSection
              user={user}
              onUpdateUser={(updated) => {
                setUser(updated);
                storageService.saveUser(updated);
              }}
              onLogout={() => {
                storageService.clearUser();
                setIsAuthenticated(false);
              }}
              onResetAll={() => {
                storageService.resetAll();
                setUser(null);
                setIsAuthenticated(false);
                setConversations([]);
                setApplications([]);
                setDocStatusMap({});
                setNotifications(createDefaultNotifications());
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
