import { EligibilityEvaluation, Scheme, UserProfile } from '../../types';
import { SCHEMES_DB } from '../data/schemes';

/**
 * Retrieval-Augmented Generation (RAG) & Verification Service
 * Simulates retrieving verified records from authorised government scheme sources,
 * checking freshness/verification dates, and flagging items needing manual review.
 */
export const ragService = {
  getAllSchemes(): Scheme[] {
    return SCHEMES_DB;
  },

  getSchemeById(id: string): Scheme | undefined {
    return SCHEMES_DB.find((s) => s.id === id);
  },

  retrieveSchemes(query: string, user?: UserProfile | null): Scheme[] {
    const q = query.toLowerCase();
    const lifeEventKeywords: Record<string, string[]> = {
      college: ['college', 'student', 'scholarship', 'study', 'education', 'degree', 'school', 'छात्र', 'छात्रवृत्ति', 'कॉलेज', 'पढ़ाई', 'शिक्षा'],
      unemployed: ['unemployed', 'job', 'lost job', 'employment', 'work', 'skill', 'eshram', 'बेरोजगार', 'नौकरी', 'काम', 'रोजगार', 'ई-श्रम'],
      married: ['married', 'marriage', 'wedding', 'family', 'wife', 'husband', 'शादी', 'विवाह', 'परिवार'],
      senior: ['senior', 'old', 'pension', '60', 'elderly', 'retired', 'वृद्ध', 'पेंशन', 'बुजुर्ग', 'वरिष्ठ'],
      farming: ['farm', 'farmer', 'kisan', 'land', 'crop', 'agriculture', 'किसान', 'खेती', 'जमीन', 'पीएम-किसान'],
      housing: ['house', 'home', 'awas', 'housing', 'pmay', 'मकान', 'घर', 'आवास'],
      health: ['health', 'hospital', 'medical', 'insurance', 'ayushman', 'doctor', 'बीमा', 'स्वास्थ्य', 'अस्पताल', 'इलाज', 'आयुष्मान'],
    };

    const matchedEvents = new Set<string>();
    Object.entries(lifeEventKeywords).forEach(([event, words]) => {
      if (words.some((w) => q.includes(w))) {
        matchedEvents.add(event);
      }
    });

    const scored = SCHEMES_DB.map((scheme) => {
      let score = 0;
      const haystack = [
        scheme.name.en,
        scheme.name.hi,
        scheme.shortName,
        scheme.description.en,
        scheme.description.hi,
        scheme.category,
      ]
        .join(' ')
        .toLowerCase();

      if (q.length > 2 && haystack.includes(q)) score += 6;
      q.split(/\s+/).forEach((tok) => {
        if (tok.length >= 3 && haystack.includes(tok)) score += 2;
      });

      scheme.lifeEvents.forEach((ev) => {
        if (matchedEvents.has(ev)) score += 5;
      });

      if (user) {
        const evalRes = this.evaluateEligibility(scheme, user);
        if (evalRes.status === 'verified') score += 3;
        else if (evalRes.status === 'potential') score += 1;
      }

      return { scheme, score };
    });

    const filtered = scored.filter((item) => item.score > 0).sort((a, b) => b.score - a.score);
    if (filtered.length > 0) return filtered.map((f) => f.scheme);
    return SCHEMES_DB.slice(0, 3);
  },

  evaluateEligibility(scheme: Scheme, user: UserProfile): EligibilityEvaluation {
    const matchedReasons: { en: string; hi: string }[] = [];
    const missingChecks: { en: string; hi: string }[] = [];
    const failedReasons: { en: string; hi: string }[] = [];
    const { rules } = scheme;

    if (rules.minAge !== undefined) {
      if (user.age >= rules.minAge) {
        matchedReasons.push({
          en: `Age (${user.age}) meets minimum requirement (${rules.minAge}+)`,
          hi: `आयु (${user.age}) न्यूनतम आवश्यकता (${rules.minAge}+) को पूरा करती है`,
        });
      } else {
        failedReasons.push({
          en: `Requires minimum age of ${rules.minAge} years (yours: ${user.age})`,
          hi: `न्यूनतम आयु ${rules.minAge} वर्ष आवश्यक है (आपकी: ${user.age})`,
        });
      }
    }

    if (rules.maxAge !== undefined) {
      if (user.age <= rules.maxAge) {
        matchedReasons.push({
          en: `Age (${user.age}) is within upper limit (${rules.maxAge})`,
          hi: `आयु (${user.age}) अधिकतम सीमा (${rules.maxAge}) के भीतर है`,
        });
      } else {
        failedReasons.push({
          en: `Maximum age limit is ${rules.maxAge} years (yours: ${user.age})`,
          hi: `अधिकतम आयु सीमा ${rules.maxAge} वर्ष है (आपकी: ${user.age})`,
        });
      }
    }

    if (rules.maxIncome !== undefined) {
      if (user.annualIncome <= rules.maxIncome) {
        matchedReasons.push({
          en: `Family income (₹${user.annualIncome.toLocaleString('en-IN')}) is within ₹${rules.maxIncome.toLocaleString('en-IN')} limit`,
          hi: `पारिवारिक आय (₹${user.annualIncome.toLocaleString('en-IN')}) ₹${rules.maxIncome.toLocaleString('en-IN')} सीमा के भीतर है`,
        });
      } else {
        failedReasons.push({
          en: `Family income exceeds typical ₹${rules.maxIncome.toLocaleString('en-IN')} threshold`,
          hi: `पारिवारिक आय सामान्य सीमा ₹${rules.maxIncome.toLocaleString('en-IN')} से अधिक है`,
        });
      }
    }

    if (rules.requiresStudent) {
      if (user.occupation === 'Student' || user.optionalDetails.isStudent) {
        matchedReasons.push({
          en: 'Student status confirmed from profile',
          hi: 'प्रोफ़ाइल से छात्र स्थिति की पुष्टि हुई',
        });
      } else {
        missingChecks.push({
          en: 'Requires active enrollment in a post-matric / college course',
          hi: 'पोस्ट-मैट्रिक या कॉलेज पाठ्यक्रम में सक्रिय नामांकन आवश्यक है',
        });
      }
    }

    if (rules.requiresLand) {
      if (user.occupation.includes('Farmer') || user.optionalDetails.ownsLand) {
        matchedReasons.push({
          en: 'Farmer / cultivable landholding indicated',
          hi: 'किसान / कृषि भूमि स्वामित्व दर्शाया गया है',
        });
      } else {
        missingChecks.push({
          en: 'Verify if your family owns cultivable agricultural land',
          hi: 'कृपया सत्यापित करें कि आपके परिवार के पास कृषि योग्य भूमि है',
        });
      }
    }

    if (rules.requiresUnemployed) {
      if (
        user.occupation === 'Unemployed / Job Seeker' ||
        user.occupation === 'Daily Wage Worker' ||
        user.optionalDetails.recentlyUnemployed
      ) {
        matchedReasons.push({
          en: 'Employment / unorganised sector status matches',
          hi: 'रोजगार / असंगठित क्षेत्र की स्थिति मेल खाती है',
        });
      } else {
        missingChecks.push({
          en: 'Confirm you are not an active EPFO/ESIC member',
          hi: 'पुष्टि करें कि आप सक्रिय EPFO/ESIC सदस्य नहीं हैं',
        });
      }
    }

    // Check source freshness
    if (scheme.sourceMeta.status === 'review_needed') {
      missingChecks.push({
        en: 'Scheme note: verify latest state-level top-up amount on official portal',
        hi: 'योजना नोट: आधिकारिक पोर्टल पर नवीनतम राज्य-स्तरीय राशि सत्यापित करें',
      });
    }

    let status: EligibilityEvaluation['status'] = 'potential';
    if (failedReasons.length > 0) {
      status = 'not_eligible';
    } else if (missingChecks.length === 0 && matchedReasons.length > 0) {
      status = 'verified';
    } else {
      status = 'potential';
    }

    const score = Math.max(0, matchedReasons.length * 30 - failedReasons.length * 40 - missingChecks.length * 10);

    return {
      schemeId: scheme.id,
      status,
      score,
      matchedReasons,
      missingChecks,
      failedReasons,
    };
  },
};
