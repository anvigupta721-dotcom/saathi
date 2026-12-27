import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Globe,
  Smartphone,
  User,
  Users,
  Sparkles,
  Leaf,
} from 'lucide-react';
import { Language, UserProfile } from '../types';
import {
  GENDER_OPTIONS,
  INDIAN_STATES,
  OCCUPATIONS,
  RELIGION_OPTIONS,
} from '../backend/data/schemes';
import { storageService } from '../backend/services/storageService';
import { SearchableSelect } from './SearchableSelect';

interface AuthFlowProps {
  onComplete: (user: UserProfile) => void;
  existingUser?: UserProfile | null;
}

export const AuthFlow: React.FC<AuthFlowProps> = ({ onComplete, existingUser }) => {
  const [mode, setMode] = useState<'register' | 'login'>(existingUser ? 'login' : 'register');
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [lang, setLang] = useState<Language>(existingUser?.language || 'en');

  // Step 1
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [simulatedOtp] = useState('123456');

  // Step 2
  const [age, setAge] = useState('24');
  const [stateName, setStateName] = useState('Uttar Pradesh');
  const [district, setDistrict] = useState('Lucknow');
  const [occupation, setOccupation] = useState('Student');

  // Step 3
  const [annualIncome, setAnnualIncome] = useState('180000');
  const [areaType, setAreaType] = useState<'rural' | 'urban'>('urban');
  const [familySize, setFamilySize] = useState('4');
  const [gender, setGender] = useState('');
  const [religion, setReligion] = useState('');
  const [isStudent, setIsStudent] = useState(false);
  const [ownsLand, setOwnsLand] = useState(false);
  const [isMarried, setIsMarried] = useState(false);
  const [recentlyUnemployed, setRecentlyUnemployed] = useState(false);
  const [category, setCategory] = useState<'General' | 'OBC' | 'SC' | 'ST' | 'EWS'>('General');

  const [error, setError] = useState('');

  // Login state
  const [loginMobile, setLoginMobile] = useState(existingUser?.mobile || '');
  const [loginOtpSent, setLoginOtpSent] = useState(false);
  const [loginOtp, setLoginOtp] = useState('');

  const t = (en: string, hi: string) => (lang === 'hi' ? hi : en);

  const handleSendOtp = () => {
    setError('');
    if (!/^\d{10}$/.test(mobile)) {
      setError(t('Please enter a valid 10-digit mobile number.', 'कृपया 10 अंकों का मान्य मोबाइल नंबर दर्ज करें।'));
      return;
    }
    setOtpSent(true);
  };

  const handleVerifyOtp = () => {
    setError('');
    if (otpInput.trim() === simulatedOtp) {
      setOtpVerified(true);
    } else {
      setError(t(`Invalid OTP. Use demo OTP: ${simulatedOtp}`, `गलत OTP। डेमो OTP: ${simulatedOtp}`));
    }
  };

  const handleNextStep1 = () => {
    setError('');
    if (!fullName.trim()) {
      setError(t('Please enter your full name.', 'कृपया अपना पूरा नाम दर्ज करें।'));
      return;
    }
    if (!otpVerified) {
      setError(t('Please verify your mobile number first.', 'कृपया पहले मोबाइल सत्यापित करें।'));
      return;
    }
    setStep(2);
  };

  const handleNextStep2 = () => {
    setError('');
    const numAge = Number(age);
    if (!numAge || numAge < 1 || numAge > 120) {
      setError(t('Please enter a valid age between 1 and 120.', 'कृपया 1 से 120 के बीच मान्य आयु दर्ज करें।'));
      return;
    }
    if (!stateName) {
      setError(t('Please select your State or Union Territory.', 'कृपया अपना राज्य या केंद्र शासित प्रदेश चुनें।'));
      return;
    }
    if (!district.trim()) {
      setError(t('Please enter your district.', 'कृपया अपना जिला दर्ज करें।'));
      return;
    }
    setStep(3);
  };

  const handleFinishRegistration = () => {
    setError('');
    const incomeNum = Number(annualIncome);
    const sizeNum = Number(familySize);
    if (isNaN(incomeNum) || incomeNum < 0) {
      setError(t('Please enter a valid annual family income.', 'कृपया मान्य वार्षिक पारिवारिक आय दर्ज करें।'));
      return;
    }
    if (!sizeNum || sizeNum < 1) {
      setError(t('Family size must be at least 1.', 'परिवार का आकार कम से कम 1 होना चाहिए।'));
      return;
    }

    const newUser: UserProfile = {
      id: `user_${mobile.trim()}_${Date.now()}`,
      fullName: fullName.trim(),
      mobile: mobile.trim(),
      otpVerified: true,
      age: Number(age),
      state: stateName,
      district: district.trim(),
      occupation,
      language: lang,
      annualIncome: incomeNum,
      areaType,
      familySize: sizeNum,
      gender: gender || undefined,
      religion: religion || undefined,
      optionalDetails: {
        isStudent: isStudent || occupation === 'Student',
        ownsLand,
        isMarried,
        recentlyUnemployed: recentlyUnemployed || occupation === 'Unemployed / Job Seeker',
        category,
      },
      createdAt: new Date().toISOString(),
    };
    onComplete(newUser);
  };

  const handleDemoLogin = () => {
    const demoUser: UserProfile = {
      id: 'demo_citizen_1',
      fullName: lang === 'hi' ? 'आरव वर्मा' : 'Aarav Verma',
      mobile: '9876543210',
      otpVerified: true,
      age: 21,
      state: 'Uttar Pradesh',
      district: 'Lucknow',
      occupation: 'Student',
      language: lang,
      annualIncome: 180000,
      areaType: 'urban',
      familySize: 4,
      gender: 'Male',
      religion: 'Hindu',
      optionalDetails: {
        isStudent: true,
        ownsLand: false,
        isMarried: false,
        recentlyUnemployed: false,
        category: 'OBC',
      },
      createdAt: new Date().toISOString(),
      isDemoAccount: true,
    };
    onComplete(demoUser);
  };

  const handleExistingLogin = () => {
    setError('');
    const matched = storageService.findUserByMobile(loginMobile.trim()) || (existingUser?.mobile === loginMobile.trim() ? existingUser : null);
    if (!matched) {
      setError(t('No saved account found for this mobile number. Please register or use the Demo Account.', 'इस मोबाइल नंबर के लिए कोई खाता नहीं मिला। कृपया नया खाता बनाएं।'));
      return;
    }
    if (!loginOtpSent) {
      setLoginOtpSent(true);
      return;
    }
    if (loginOtp !== simulatedOtp) {
      setError(t(`Invalid OTP. Use demo OTP: ${simulatedOtp}`, `गलत OTP। डेमो OTP: ${simulatedOtp}`));
      return;
    }
    onComplete({ ...matched, language: lang });
  };

  const steps = [
    { num: 1, title: t('Account', 'खाता'), icon: Smartphone },
    { num: 2, title: t('About You', 'व्यक्तिगत विवरण'), icon: User },
    { num: 3, title: t('Household', 'परिवार विवरण'), icon: Users },
  ];

  return (
    <div className="min-h-screen bg-ivory-100 flex flex-col lg:grid lg:grid-cols-12">
      {/* Left Visual Storytelling Panel */}
      <div className="lg:col-span-6 bg-forest-800 text-ivory-50 relative overflow-hidden flex flex-col justify-between p-6 sm:p-10 lg:p-12">
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-mustard-400 text-forest-900 flex items-center justify-center font-editorial font-bold text-xl shadow-soft">
              S
            </div>
            <div>
              <div className="font-bold tracking-wide text-lg leading-none">SAATHI</div>
              <div className="text-[11px] text-sage-200 mt-0.5">
                {t('Citizen Service Companion', 'नागरिक सेवा साथी')}
              </div>
            </div>
          </div>
          <button
            onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-forest-700/80 border border-forest-500/40 text-xs font-semibold text-ivory-50 hover:bg-forest-600 transition"
          >
            <Globe className="w-3.5 h-3.5 text-mustard-300" />
            {lang === 'en' ? 'हिंदी' : 'English'}
          </button>
        </div>

        <div className="my-8 lg:my-6 space-y-6 relative z-10">
          <h1 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold leading-[1.12] tracking-tight text-ivory-50">
            {t(
              'Government services, made simpler for everyone.',
              'सरकारी सेवाएं, अब हर नागरिक के लिए सरल।'
            )}
          </h1>
          <p className="text-sage-100/90 text-sm sm:text-base max-w-lg leading-relaxed">
            {t(
              'A warm, trustworthy guide helping Indian families, students, workers, and senior citizens discover eligible schemes, prepare documents, and navigate public services in English or Hindi.',
              'छात्रों, कामकाजी परिवारों, श्रमिकों और वरिष्ठ नागरिकों को सरकारी योजनाएं खोजने, दस्तावेज़ तैयार करने और आवेदन प्रक्रिया समझने में मदद करने वाला आपका विश्वसनीय साथी।'
            )}
          </p>

          {/* Editorial Illustration */}
          <div className="rounded-3xl overflow-hidden border border-forest-600/50 shadow-elevated bg-ivory-100">
            <img
              src="/assets/saathi-hero.jpg"
              alt="Diverse Indian citizens accessing government services together"
              className="w-full h-52 sm:h-64 lg:h-72 object-cover"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-sage-100 pt-1">
            {[
              t('28 States & 8 UTs', '28 राज्य एवं 8 केंद्र शासित प्रदेश'),
              t('Cross-chat AI memory', 'चैट मेमोरी सहायता'),
              t('Hindi & English', 'हिंदी और अंग्रेजी'),
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <Leaf className="w-3.5 h-3.5 text-mustard-300 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10">
          <button
            onClick={handleDemoLogin}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-mustard-400 hover:bg-mustard-300 text-forest-900 text-sm font-bold shadow-soft transition"
          >
            <Sparkles className="w-4 h-4" />
            {t('Explore with Demo Account', 'डेमो खाते से आगे बढ़ें')}
          </button>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-6 flex items-center justify-center p-5 sm:p-10 lg:p-12 bg-ivory-100">
        <div className="w-full max-w-lg bg-white rounded-3xl shadow-card border border-sage-200/80 p-6 sm:p-8 animate-fade-up">
          {/* Mode Tabs */}
          <div className="flex bg-sage-100 p-1 rounded-2xl mb-6">
            <button
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition ${
                mode === 'register'
                  ? 'bg-white text-forest-800 shadow-soft'
                  : 'text-charcoal-700 hover:text-charcoal-900'
              }`}
            >
              {t('Create Account', 'नया खाता बनाएं')}
            </button>
            <button
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition ${
                mode === 'login'
                  ? 'bg-white text-forest-800 shadow-soft'
                  : 'text-charcoal-700 hover:text-charcoal-900'
              }`}
            >
              {t('Sign In', 'लॉग इन करें')}
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <div className="space-y-4">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-charcoal-900">
                  {t('Welcome back', 'पुनः स्वागत है')}
                </h2>
                <p className="text-sm text-charcoal-700 mt-1">
                  {t(
                    'Sign in with your registered mobile number. (Demo OTP: 123456)',
                    'अपने पंजीकृत मोबाइल नंबर से लॉग इन करें। (डेमो OTP: 123456)'
                  )}
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
                  {t('Mobile Number', 'मोबाइल नंबर')}
                </label>
                <input
                  type="tel"
                  maxLength={10}
                  value={loginMobile}
                  onChange={(e) => setLoginMobile(e.target.value.replace(/\D/g, ''))}
                  placeholder="9876543210"
                  className="w-full px-4 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm"
                />
              </div>
              {loginOtpSent && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
                    {t('Enter OTP (123456)', 'OTP दर्ज करें (123456)')}
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={loginOtp}
                    onChange={(e) => setLoginOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="w-full px-4 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm tracking-widest"
                  />
                </div>
              )}
              <button
                onClick={handleExistingLogin}
                className="w-full py-3 rounded-xl bg-forest-700 hover:bg-forest-800 text-ivory-50 font-semibold text-sm transition shadow-soft"
              >
                {loginOtpSent ? t('Verify & Sign In', 'सत्यापित करें और लॉगिन करें') : t('Send OTP', 'OTP भेजें')}
              </button>
            </div>
          ) : (
            <div>
              {/* Step Indicator */}
              <div className="flex items-center justify-between mb-7">
                {steps.map((s, idx) => {
                  const Icon = s.icon;
                  const active = step === s.num;
                  const done = step > s.num;
                  return (
                    <React.Fragment key={s.num}>
                      <div className="flex flex-col items-center gap-1.5">
                        <div
                          className={`w-10 h-10 rounded-2xl flex items-center justify-center transition ${
                            done
                              ? 'bg-forest-700 text-ivory-50'
                              : active
                              ? 'bg-forest-800 text-mustard-300 ring-4 ring-sage-100'
                              : 'bg-sage-100 text-sage-500'
                          }`}
                        >
                          {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-4 h-4" />}
                        </div>
                        <span
                          className={`text-xs font-semibold ${
                            active ? 'text-forest-800' : 'text-sage-500'
                          }`}
                        >
                          {s.title}
                        </span>
                      </div>
                      {idx < steps.length - 1 && (
                        <div
                          className={`flex-1 h-1 mx-2 rounded-full transition-colors ${
                            step > s.num ? 'bg-forest-600' : 'bg-sage-200'
                          }`}
                        />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>

              {/* Step 1 */}
              {step === 1 && (
                <div className="space-y-4">
                  <h2 className="font-editorial text-2xl font-semibold text-charcoal-900">
                    {t('Create your account', 'अपना खाता बनाएं')}
                  </h2>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
                      {t('Full Name', 'पूरा नाम')}
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t('e.g., Priya Sharma', 'जैसे: प्रिया शर्मा')}
                      className="w-full px-4 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
                      {t('Mobile Number (10 digits)', 'मोबाइल नंबर (10 अंक)')}
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="tel"
                        maxLength={10}
                        value={mobile}
                        disabled={otpVerified}
                        onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                        placeholder="9876543210"
                        className="flex-1 px-4 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm disabled:opacity-60"
                      />
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={otpVerified}
                        className="px-4 py-2.5 rounded-xl bg-sage-100 text-forest-800 border border-sage-200 text-sm font-semibold hover:bg-sage-200 transition disabled:opacity-50"
                      >
                        {otpSent ? t('Resend', 'पुनः') : t('Send OTP', 'OTP भेजें')}
                      </button>
                    </div>
                    <p className="text-[11px] text-mustard-600 mt-1.5">
                      {t('Demo verification code: 123456', 'डेमो सत्यापन कोड: 123456')}
                    </p>
                  </div>

                  {otpSent && !otpVerified && (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
                        {t('Enter 6-digit OTP', '6 अंकों का OTP दर्ज करें')}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={6}
                          value={otpInput}
                          onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                          placeholder="123456"
                          className="flex-1 px-4 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm tracking-widest"
                        />
                        <button
                          type="button"
                          onClick={handleVerifyOtp}
                          className="px-5 py-2.5 rounded-xl bg-forest-700 text-ivory-50 text-sm font-semibold hover:bg-forest-800 transition"
                        >
                          {t('Verify', 'सत्यापित करें')}
                        </button>
                      </div>
                    </div>
                  )}

                  {otpVerified && (
                    <div className="flex items-center gap-2 text-sm text-forest-800 bg-forest-50 border border-forest-200 rounded-xl px-4 py-2.5 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-forest-700" />
                      {t('Mobile number verified', 'मोबाइल नंबर सत्यापित')}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleNextStep1}
                    className="w-full py-3 rounded-xl bg-forest-700 hover:bg-forest-800 text-ivory-50 font-semibold text-sm flex items-center justify-center gap-2 transition shadow-soft"
                  >
                    {t('Continue to Step 2', 'चरण 2 पर आगे बढ़ें')}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Step 2 */}
              {step === 2 && (
                <div className="space-y-4">
                  <h2 className="font-editorial text-2xl font-semibold text-charcoal-900">
                    {t('Tell us about yourself', 'अपने बारे में बताएं')}
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
                        {t('Age', 'आयु')}
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={120}
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
                        {t('Preferred Language', 'पसंदीदा भाषा')}
                      </label>
                      <select
                        value={lang}
                        onChange={(e) => setLang(e.target.value as Language)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm"
                      >
                        <option value="en">English</option>
                        <option value="hi">हिंदी (Hindi)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
                      {t('State / Union Territory (28 States & 8 UTs)', 'राज्य / केंद्र शासित प्रदेश')}
                    </label>
                    <SearchableSelect
                      options={INDIAN_STATES}
                      value={stateName}
                      onChange={setStateName}
                      placeholder={t('Search state or UT...', 'राज्य या केंद्र शासित प्रदेश खोजें...')}
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
                        {t('District', 'जिला')}
                      </label>
                      <input
                        type="text"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
                        {t('Occupation', 'व्यवसाय')}
                      </label>
                      <select
                        value={occupation}
                        onChange={(e) => setOccupation(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm"
                      >
                        {OCCUPATIONS.map((occ) => (
                          <option key={occ} value={occ}>
                            {occ}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="px-4 py-2.5 rounded-xl border border-sage-200 text-charcoal-800 text-sm font-semibold hover:bg-sage-50 flex items-center gap-1"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      {t('Back', 'पीछे')}
                    </button>
                    <button
                      type="button"
                      onClick={handleNextStep2}
                      className="flex-1 py-3 rounded-xl bg-forest-700 hover:bg-forest-800 text-ivory-50 font-semibold text-sm flex items-center justify-center gap-2 transition"
                    >
                      {t('Continue to Step 3', 'चरण 3 पर आगे बढ़ें')}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3 */}
              {step === 3 && (
                <div className="space-y-4">
                  <h2 className="font-editorial text-2xl font-semibold text-charcoal-900">
                    {t('Household profile', 'परिवार का विवरण')}
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
                        {t('Annual Family Income (₹)', 'वार्षिक पारिवारिक आय (₹)')}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={annualIncome}
                        onChange={(e) => setAnnualIncome(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
                        {t('Family Size', 'परिवार के सदस्य')}
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={familySize}
                        onChange={(e) => setFamilySize(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
                        {t('Gender (Optional)', 'लिंग (वैकल्पिक)')}
                      </label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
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
                        value={religion}
                        onChange={(e) => setReligion(e.target.value)}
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
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
                        {t('Area Type', 'क्षेत्र का प्रकार')}
                      </label>
                      <div className="flex gap-2">
                        {(['rural', 'urban'] as const).map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setAreaType(type)}
                            className={`flex-1 py-2.5 rounded-xl border text-sm font-semibold transition ${
                              areaType === type
                                ? 'bg-forest-700 border-forest-700 text-ivory-50'
                                : 'border-sage-200 bg-ivory-50 text-charcoal-700'
                            }`}
                          >
                            {type === 'rural' ? t('Rural', 'ग्रामीण') : t('Urban', 'शहरी')}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
                        {t('Category (Optional)', 'श्रेणी (वैकल्पिक)')}
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as typeof category)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm"
                      >
                        <option value="General">General</option>
                        <option value="OBC">OBC</option>
                        <option value="SC">SC</option>
                        <option value="ST">ST</option>
                        <option value="EWS">EWS</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2 text-xs">
                    {[
                      { val: isStudent, set: setIsStudent, label: t('Currently a student', 'वर्तमान में छात्र') },
                      { val: ownsLand, set: setOwnsLand, label: t('Owns agricultural land', 'कृषि भूमि उपलब्ध') },
                      { val: isMarried, set: setIsMarried, label: t('Married', 'विवाहित') },
                      { val: recentlyUnemployed, set: setRecentlyUnemployed, label: t('Seeking employment', 'रोजगार की तलाश') },
                    ].map((opt, idx) => (
                      <label
                        key={idx}
                        className="flex items-center gap-2 p-2.5 rounded-xl border border-sage-200 bg-ivory-50 hover:bg-sage-50 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={opt.val}
                          onChange={(e) => opt.set(e.target.checked)}
                          className="rounded accent-forest-700"
                        />
                        <span className="font-medium text-charcoal-800">{opt.label}</span>
                      </label>
                    ))}
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="px-4 py-2.5 rounded-xl border border-sage-200 text-charcoal-800 text-sm font-semibold hover:bg-sage-50 flex items-center gap-1"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      {t('Back', 'पीछे')}
                    </button>
                    <button
                      type="button"
                      onClick={handleFinishRegistration}
                      className="flex-1 py-3 rounded-xl bg-forest-700 hover:bg-forest-800 text-ivory-50 font-semibold text-sm flex items-center justify-center gap-2 transition shadow-soft"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {t('Complete Setup', 'सेटअप पूरा करें')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
