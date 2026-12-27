import {
  AgentTraceEntry,
  ChatMessage,
  Conversation,
  UserApplication,
  UserMemory,
  UserProfile,
} from '../../types';
import { ragService } from '../services/ragService';

export interface OrchestratorResponse {
  message: ChatMessage;
  updatedActiveSchemeId?: string;
  updatedMemory: UserMemory;
}

function nowIso() {
  return new Date().toISOString();
}

function uid() {
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function rememberTopic(
  memory: UserMemory,
  topic: string,
  label: string,
  schemeId?: string,
  convId?: string
): UserMemory {
  const factId = `fact_${topic}`;
  const existingIdx = memory.rememberedFacts.findIndex((f) => f.id === factId);
  const newFact = {
    id: factId,
    label,
    value: schemeId
      ? `Interested in ${ragService.getSchemeById(schemeId)?.shortName || schemeId}`
      : `Asked about ${label}`,
    sourceConversationId: convId,
    updatedAt: nowIso(),
  };

  const facts = [...memory.rememberedFacts];
  if (existingIdx >= 0) facts[existingIdx] = newFact;
  else facts.unshift(newFact);

  const recentTopics = [label, ...memory.recentTopics.filter((t) => t !== label)].slice(0, 6);

  return {
    ...memory,
    lastMentionedSchemeId: schemeId ?? memory.lastMentionedSchemeId,
    lastMentionedTopic: topic,
    lastTopicLabel: label,
    rememberedFacts: facts.slice(0, 8),
    recentTopics,
    updatedAt: nowIso(),
  };
}

export const orchestrator = {
  processMessage(
    text: string,
    user: UserProfile,
    applications: UserApplication[],
    conversations: Conversation[],
    memory: UserMemory,
    activeSchemeId?: string,
    activeConvId?: string
  ): OrchestratorResponse {
    const lang = user.language;
    const lower = text.toLowerCase();
    const trace: AgentTraceEntry[] = [];
    let nextMemory: UserMemory = { ...memory };

    trace.push({
      agent: 'Central Orchestrator',
      action: 'Loaded user profile & cross-chat memory',
      timestamp: nowIso(),
      detail: `Language: ${lang.toUpperCase()}, State: ${user.state}, Occupation: ${user.occupation}${
        memory.lastTopicLabel ? `, Remembered: ${memory.lastTopicLabel}` : ''
      }`,
    });

    // Detect Hinglish / Hindi code-switching
    const isHinglish =
      /\b(mera|meri|mere|mujhe|nahi|naukri|chhoot|gayi|paisa|paise|madad|batao|kaise|kya|chahiye|papa|pitaji|ghar|yojana|dastavez|bharein|hoga)\b/i.test(
        lower
      );
    const useHi = lang === 'hi';

    // Handle active multi-turn follow-up conversation BEFORE jumping to scheme lists!
    if (memory.pendingFollowUp?.topic === 'job_loss') {
      const mentionsPrivate = /private|priv|prvt|company|shop|factory|daily|wage|gig|unorgani|प्राइवेट|निजी|दुकान|मजदूरी/.test(lower);
      const mentionsGovt = /govt|government|sarkari|सरकारी/.test(lower);

      if (mentionsPrivate || mentionsGovt) {
        const sector = mentionsGovt ? 'government' : 'private';
        nextMemory = {
          ...rememberTopic(
            nextMemory,
            'unemployment',
            useHi || isHinglish ? 'बेरोजगारी / वित्तीय सहायता' : 'Job Loss Assistance',
            'e-shram-unemployment',
            activeConvId
          ),
          pendingFollowUp: undefined,
        };

        trace.push({
          agent: 'Citizen Intake Agent',
          action: `Captured follow-up answer: previous sector = ${sector}`,
          timestamp: nowIso(),
        });

        const content = useHi
          ? `जानकारी साझा करने के लिए धन्यवाद। चूंकि वह **${
              sector === 'government' ? 'सरकारी' : 'निजी / असंगठित'
            }** क्षेत्र में कार्यरत थे, आपके परिवार की वर्तमान आय और राज्य (**${user.state}**) के आधार पर ये योजनाएं मददगार हो सकती हैं। मैं पहले पात्रता और दस्तावेज़ों में मदद कर सकता हूँ:`
          : isHinglish
          ? `Thank you batane ke liye. Kyunki woh **${sector}** sector mein kaam kar rahe the, aapke state (**${user.state}**) aur family situation ke hisaab se yeh schemes helpful ho sakti hain. Aap kisi bhi scheme ke button par click karke eligibility ya documents dekh sakte hain:`
          : `Thank you for sharing that. Because he worked in the **${sector}** sector, here are the most relevant government support options to explore for your family in **${user.state}**:`;

        return {
          updatedActiveSchemeId: 'e-shram-unemployment',
          updatedMemory: nextMemory,
          message: {
            id: uid(),
            role: 'assistant',
            content,
            timestamp: nowIso(),
            actionSchemeId: 'e-shram-unemployment',
            usedMemoryNote:
              useHi ? 'पिछले उत्तर से संदर्भ लिया गया' : 'Continued from your previous answer',
            richContent: {
              type: 'schemes',
              schemeIds: ['e-shram-unemployment', 'ayushman-bharat', 'pm-awas-yojana'],
            },
            agentTrace: trace,
            quickReplies: useHi
              ? ['इसके लिए कौन से दस्तावेज चाहिए?', 'फॉर्म भरने में मदद करें']
              : ['View required documents', 'Start application guidance'],
          },
        };
      }
    }

    // Detect empathetic problem statement (job loss / financial distress) -> ask ONE dynamic follow-up question
    const isJobLossProblem =
      /(lost.*job|job.*loss|unemployed|fired|laid off|financial problem|money problem|naukri chhoot|naukri chali|berozgar|paise ki dikat|बेरोजगार|नौकरी छूट|आर्थिक समस्या|वित्तीय संकट)/i.test(
        lower
      );

    if (isJobLossProblem && !lower.includes('scheme list') && !lower.includes('e-shram')) {
      nextMemory = {
        ...rememberTopic(
          nextMemory,
          'job_loss',
          useHi || isHinglish ? 'वित्तीय / रोजगार समस्या' : 'Financial / Job Loss Support',
          undefined,
          activeConvId
        ),
        pendingFollowUp: {
          topic: 'job_loss',
          step: 1,
        },
      };

      trace.push({
        agent: 'Citizen Intake Agent',
        action: 'Detected personal hardship / job-loss intent; asking clarifying question before listing schemes',
        timestamp: nowIso(),
      });

      const content = useHi
        ? 'यह सुनकर मुझे बहुत दुख हुआ। मैं आपके परिवार के लिए उपलब्ध सरकारी सहायता खोजने में आपकी मदद करूँगा। कृपया एक बात बताएं — क्या वे **निजी (Private)** क्षेत्र में काम कर रहे थे या **सरकारी (Government)** क्षेत्र में?'
        : isHinglish
        ? 'Yeh sun kar bahut dukh hua. Main aapke liye sahi sarkari madad dhundhne mein poori help karunga. Ek chhota sa sawaal: kya woh **private sector** mein kaam kar rahe the ya **government sector** mein?'
        : "I'm sorry to hear that. I can help you explore possible government assistance for your family. May I ask whether the person was working in the **private** or **government** sector?";

      return {
        updatedMemory: nextMemory,
        message: {
          id: uid(),
          role: 'assistant',
          content,
          timestamp: nowIso(),
          clarificationNeeded: true,
          agentTrace: trace,
          quickReplies: useHi
            ? ['निजी (Private) क्षेत्र', 'सरकारी (Government) क्षेत्र']
            : ['Private sector', 'Government sector'],
        },
      };
    }

    // Pronoun follow-up detection for cross-chat memory
    const isPronounFollowUp =
      /\b(it|that|this scheme|previous|earlier|last one|next step|what next)\b/i.test(lower) ||
      /(इसके लिए|अगला कदम|पिछली बातचीत|उसके लिए)/.test(lower);

    const hasExplicitSchemeKeyword =
      /scholarship|post-matric|nsp|kisan|ayushman|pm-jay|pension|old age|ignoaps|e-shram|eshram|awas|pmay|छात्रवृत्ति|किसान|आयुष्मान|पेंशन|आवास|ई-श्रम/.test(
        lower
      );

    let intent:
      | 'history'
      | 'caste_certificate'
      | 'deadlines'
      | 'next_step'
      | 'form_help'
      | 'documents'
      | 'track'
      | 'office'
      | 'eligibility'
      | 'discover'
      | 'greeting' = 'discover';

    if (
      /^(hi|hello|hey|namaste|नमस्ते|हेलो|हाय)\b/i.test(lower.trim()) &&
      lower.trim().split(/\s+/).length <= 3
    ) {
      intent = 'greeting';
    } else if (
      lower.includes('previous chat') ||
      lower.includes('chat history') ||
      lower.includes('past conversation') ||
      lower.includes('पिछली चैट') ||
      lower.includes('चैट इतिहास')
    ) {
      intent = 'history';
    } else if (lower.includes('caste certificate') || lower.includes('जाति प्रमाण')) {
      intent = 'caste_certificate';
    } else if (
      lower.includes('deadline') ||
      lower.includes('last date') ||
      lower.includes('अंतिम तिथि') ||
      lower.includes('समय-सीमा')
    ) {
      intent = 'deadlines';
    } else if (
      lower.includes('next step') ||
      lower.includes('what next') ||
      lower.includes('अगला कदम')
    ) {
      intent = 'next_step';
    } else if (
      lower.includes('document') ||
      lower.includes('checklist') ||
      lower.includes('dastavez') ||
      lower.includes('दस्तावेज') ||
      lower.includes('कागज़')
    ) {
      intent = 'documents';
    } else if (
      lower.includes('form') ||
      lower.includes('fill') ||
      lower.includes('apply for') ||
      lower.includes('guidance') ||
      lower.includes('फॉर्म') ||
      lower.includes('आवेदन भर')
    ) {
      intent = 'form_help';
    } else if (
      lower.includes('track') ||
      lower.includes('status') ||
      lower.includes('progress') ||
      lower.includes('my application') ||
      lower.includes('स्थिति') ||
      lower.includes('ट्रैक')
    ) {
      intent = 'track';
    } else if (
      lower.includes('office') ||
      lower.includes('where to go') ||
      lower.includes('department') ||
      lower.includes('csc') ||
      lower.includes('कार्यालय') ||
      lower.includes('कहाँ जाएं')
    ) {
      intent = 'office';
    } else if (
      lower.includes('eligib') ||
      lower.includes('qualify') ||
      lower.includes('पात्रता')
    ) {
      intent = 'eligibility';
    }

    trace.push({
      agent: 'Citizen Intake Agent',
      action: `Classified intent as "${intent}"${isPronounFollowUp ? ' (cross-chat follow-up)' : ''}`,
      timestamp: nowIso(),
    });

    if (intent === 'greeting') {
      const remembered = memory.lastTopicLabel
        ? useHi
          ? ` मुझे याद है कि हम पहले **${memory.lastTopicLabel}** के बारे में बात कर रहे थे।`
          : ` I remember we were recently discussing **${memory.lastTopicLabel}**.`
        : '';

      return {
        updatedMemory: nextMemory,
        message: {
          id: uid(),
          role: 'assistant',
          content: useHi
            ? `नमस्ते ${user.fullName}!${remembered} आज मैं आपकी क्या सहायता कर सकता हूँ?`
            : `Namaste ${user.fullName}!${remembered} How can I help you today?`,
          timestamp: nowIso(),
          agentTrace: trace,
          usedMemoryNote: memory.lastTopicLabel
            ? useHi
              ? `पिछली चैट से याद: ${memory.lastTopicLabel}`
              : `Remembered from earlier chat: ${memory.lastTopicLabel}`
            : undefined,
        },
      };
    }

    if (intent === 'history') {
      return {
        updatedMemory: nextMemory,
        message: {
          id: uid(),
          role: 'assistant',
          content: useHi
            ? `आपके खाते में कुल **${conversations.length}** बातचीत सहेजी गई हैं।`
            : `You have **${conversations.length}** saved conversation(s) in your account. Click any conversation below to reopen it:`,
          timestamp: nowIso(),
          richContent: { type: 'history' },
          agentTrace: trace,
        },
      };
    }

    if (intent === 'caste_certificate') {
      nextMemory = rememberTopic(
        nextMemory,
        'caste_certificate',
        useHi ? 'जाति प्रमाण पत्र' : 'Caste Certificate',
        undefined,
        activeConvId
      );
      return {
        updatedMemory: nextMemory,
        message: {
          id: uid(),
          role: 'assistant',
          content: useHi
            ? `**${user.state}** में जाति प्रमाण पत्र (Caste Certificate) के लिए आवेदन करने की प्रक्रिया नीचे दी गई है:`
            : `Here is how you can apply for a **Caste Certificate** in **${user.state}**:\n\n1. Visit your state's **e-District / Seva Portal** or nearest **Common Service Centre (CSC)**.\n2. Fill the Caste Certificate form with your family and address details.\n3. Upload Aadhaar, residence proof, and parent's caste certificate or self-declaration affidavit.\n4. Save your Application Reference Number to track verification.`,
          timestamp: nowIso(),
          richContent: { type: 'caste_certificate' },
          agentTrace: trace,
          quickReplies: useHi
            ? ['अगला कदम क्या है?', 'दस्तावेज चेकलिस्ट दिखाएं']
            : ['What is the next step?', 'Which documents do I need?'],
        },
      };
    }

    if (intent === 'deadlines') {
      nextMemory = rememberTopic(
        nextMemory,
        'deadlines',
        useHi ? 'योजना समय-सीमा' : 'Scheme Deadlines',
        undefined,
        activeConvId
      );
      return {
        updatedMemory: nextMemory,
        message: {
          id: uid(),
          role: 'assistant',
          content: useHi
            ? `आपकी प्रोफ़ाइल (**${user.state}**) से जुड़ी प्रमुख योजनाओं की सामान्य समय-सीमा नीचे है। सटीक तिथि आधिकारिक पोर्टल पर जांचें:`
            : `Here are the verified portal reminders for key schemes relevant to **${user.state}**. Ongoing schemes are clearly marked when no fixed cutoff date applies:`,
          timestamp: nowIso(),
          richContent: { type: 'deadlines' },
          agentTrace: trace,
        },
      };
    }

    if (intent === 'next_step') {
      if (memory.lastMentionedTopic === 'caste_certificate') {
        return {
          updatedMemory: nextMemory,
          message: {
            id: uid(),
            role: 'assistant',
            usedMemoryNote: useHi
              ? 'पिछली चैट से याद: जाति प्रमाण पत्र'
              : 'Context from earlier chat: Caste Certificate',
            content: useHi
              ? `पिछली बातचीत (**जाति प्रमाण पत्र**) के अनुसार अगला कदम: दस्तावेज़ 200 KB से कम में तैयार करें और ई-डिस्ट्रिक्ट पोर्टल या CSC पर जमा करें।`
              : `Continuing from our earlier discussion on your **Caste Certificate**, your next step is to scan your Aadhaar, residence proof, and parent's caste certificate (under 200 KB each) and submit on your state's e-District portal or CSC.`,
            timestamp: nowIso(),
            richContent: { type: 'caste_certificate' },
            agentTrace: trace,
          },
        };
      }
      if (memory.lastMentionedSchemeId) {
        const s = ragService.getSchemeById(memory.lastMentionedSchemeId);
        if (s) {
          return {
            updatedActiveSchemeId: s.id,
            updatedMemory: nextMemory,
            message: {
              id: uid(),
              role: 'assistant',
              actionSchemeId: s.id,
              usedMemoryNote: useHi
                ? `पिछली चैट से याद: ${s.shortName}`
                : `Context from earlier chat: ${s.shortName}`,
              content: useHi
                ? `**${s.name.hi}** के लिए आपका अगला कदम गाइडेड फॉर्म भरना और दस्तावेज़ तैयार करना है:`
                : `Continuing from our earlier discussion on **${s.name.en}**, your next step is to complete the guided form below and verify your documents:`,
              timestamp: nowIso(),
              richContent: { type: 'form_assistant', activeSchemeId: s.id, currentFieldIndex: 0 },
              agentTrace: trace,
            },
          };
        }
      }
    }

    if (intent === 'track') {
      return {
        updatedMemory: nextMemory,
        message: {
          id: uid(),
          role: 'assistant',
          content:
            applications.length === 0
              ? useHi
                ? 'अभी आपका कोई सहेजा गया आवेदन नहीं है।'
                : 'You do not have any saved applications yet. Start a scheme from Discover Schemes or add one directly from this chat.'
              : useHi
              ? `आपके पास ${applications.length} सहेजे गए आवेदन हैं:`
              : `You have ${applications.length} saved application(s). Here is your current progress:`,
          timestamp: nowIso(),
          richContent: applications.length > 0 ? { type: 'tracker' } : undefined,
          agentTrace: trace,
        },
      };
    }

    // Resolve target scheme using cross-chat memory for follow-ups
    const matchedSchemes = ragService.retrieveSchemes(text, user);
    let primaryScheme = matchedSchemes[0];
    let usedMemoryNote: string | undefined;

    if (
      !hasExplicitSchemeKeyword &&
      isPronounFollowUp &&
      (activeSchemeId || memory.lastMentionedSchemeId)
    ) {
      const remembered = ragService.getSchemeById(
        activeSchemeId || memory.lastMentionedSchemeId!
      );
      if (remembered) {
        primaryScheme = remembered;
        usedMemoryNote = useHi
          ? `पिछली चैट से याद: ${remembered.shortName}`
          : `Remembered from earlier chat: ${remembered.shortName}`;
      }
    }

    if (intent === 'documents') {
      nextMemory = rememberTopic(nextMemory, 'documents', primaryScheme.shortName, primaryScheme.id, activeConvId);
      return {
        updatedActiveSchemeId: primaryScheme.id,
        updatedMemory: nextMemory,
        message: {
          id: uid(),
          role: 'assistant',
          actionSchemeId: primaryScheme.id,
          usedMemoryNote,
          content: useHi
            ? `**${primaryScheme.name.hi}** के लिए आवश्यक दस्तावेज़ों की चेकलिस्ट नीचे दी गई है:`
            : `Here is your personalized document checklist for **${primaryScheme.name.en}**. You can upload them privately to **My Documents** or compress files down to 50 KB:`,
          timestamp: nowIso(),
          richContent: { type: 'checklist', activeSchemeId: primaryScheme.id },
          agentTrace: trace,
          citations: [
            {
              title: primaryScheme.officialPortal.name,
              url: primaryScheme.officialPortal.url,
              lastVerified: primaryScheme.sourceMeta.lastVerified,
              status: primaryScheme.sourceMeta.status,
            },
          ],
        },
      };
    }

    if (intent === 'form_help') {
      nextMemory = rememberTopic(nextMemory, 'form', primaryScheme.shortName, primaryScheme.id, activeConvId);
      return {
        updatedActiveSchemeId: primaryScheme.id,
        updatedMemory: nextMemory,
        message: {
          id: uid(),
          role: 'assistant',
          actionSchemeId: primaryScheme.id,
          usedMemoryNote,
          content: useHi
            ? `आइए मिलकर **${primaryScheme.name.hi}** का फॉर्म चरण-दर-चरण भरते हैं:`
            : `Let's fill out the guided application form for **${primaryScheme.name.en}** step by step. Your entries save automatically to **My Applications**:`,
          timestamp: nowIso(),
          richContent: { type: 'form_assistant', activeSchemeId: primaryScheme.id, currentFieldIndex: 0 },
          agentTrace: trace,
        },
      };
    }

    if (intent === 'office') {
      nextMemory = rememberTopic(nextMemory, 'office', primaryScheme.shortName, primaryScheme.id, activeConvId);
      return {
        updatedActiveSchemeId: primaryScheme.id,
        updatedMemory: nextMemory,
        message: {
          id: uid(),
          role: 'assistant',
          actionSchemeId: primaryScheme.id,
          usedMemoryNote,
          content: useHi
            ? `**${primaryScheme.name.hi}** के लिए संपर्क करने योग्य विभाग और मार्ग:`
            : `Here is the verified office route for **${primaryScheme.name.en}**:`,
          timestamp: nowIso(),
          richContent: { type: 'office', activeSchemeId: primaryScheme.id },
          agentTrace: trace,
        },
      };
    }

    nextMemory = rememberTopic(
      nextMemory,
      intent === 'eligibility' ? 'eligibility' : 'scheme',
      primaryScheme.shortName,
      primaryScheme.id,
      activeConvId
    );

    const profileSummary = [
      user.state,
      user.occupation,
      `₹${user.annualIncome.toLocaleString('en-IN')}/yr`,
    ].join(' • ');

    return {
      updatedActiveSchemeId: primaryScheme.id,
      updatedMemory: nextMemory,
      message: {
        id: uid(),
        role: 'assistant',
        actionSchemeId: primaryScheme.id,
        content: useHi
          ? `आपकी प्रोफ़ाइल (${profileSummary}) के आधार पर मुझे **${matchedSchemes.slice(0, 3).length} प्रासंगिक योजनाएं** मिली हैं:`
          : `Based on your profile (${profileSummary}), here are **${matchedSchemes.slice(0, 3).length} relevant government scheme(s)**. Potential eligibility is clearly distinguished from verified matches:`,
        timestamp: nowIso(),
        richContent: {
          type: 'schemes',
          schemeIds: matchedSchemes.slice(0, 3).map((s) => s.id),
        },
        agentTrace: trace,
        citations: matchedSchemes.slice(0, 3).map((s) => ({
          title: s.officialPortal.name,
          url: s.officialPortal.url,
          lastVerified: s.sourceMeta.lastVerified,
          status: s.sourceMeta.status,
        })),
      },
    };
  },
};
