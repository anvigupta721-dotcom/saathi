import { Scheme } from '../../types';

export const INDIAN_STATES = [
  // 28 States
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  // 8 Union Territories
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi (NCT)',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

export const OCCUPATIONS = [
  'Student',
  'Farmer / Agricultural Worker',
  'Government Employee',
  'Private Employee',
  'Self-Employed / Small Business',
  'Daily Wage Worker',
  'Homemaker',
  'Unemployed / Job Seeker',
  'Senior Citizen / Retired',
];

export const GENDER_OPTIONS = [
  'Male',
  'Female',
  'Transgender / Non-Binary',
  'Prefer not to say',
];

export const RELIGION_OPTIONS = [
  'Hindu',
  'Muslim',
  'Christian',
  'Sikh',
  'Buddhist',
  'Jain',
  'Parsi (Zoroastrian)',
  'Other',
  'Prefer not to say',
];

export const SCHEMES_DB: Scheme[] = [
  {
    id: 'nsp-post-matric',
    name: {
      en: 'Post-Matric Scholarship Scheme',
      hi: 'पोस्ट-मैट्रिक छात्रवृत्ति योजना',
    },
    shortName: 'NSP Scholarship',
    ministry: {
      en: 'Ministry of Social Justice & Empowerment / National Scholarship Portal',
      hi: 'सामाजिक न्याय और अधिकारिता मंत्रालय / राष्ट्रीय छात्रवृत्ति पोर्टल',
    },
    category: 'education',
    description: {
      en: 'Financial assistance for students studying at the post-matriculation or post-secondary stage (Class 11, 12, College, Degree/Diploma) to cover tuition fees and maintenance allowance.',
      hi: 'मैट्रिक के बाद (कक्षा 11, 12, कॉलेज, डिग्री/डिप्लोमा) पढ़ने वाले छात्रों के लिए ट्यूशन फीस और रखरखाव भत्ते हेतु वित्तीय सहायता।',
    },
    benefits: [
      { en: 'Full or partial tuition fee reimbursement', hi: 'ट्यूशन फीस की पूर्ण या आंशिक प्रतिपूर्ति' },
      { en: 'Annual maintenance allowance directly to bank account (DBT)', hi: 'सीधे बैंक खाते (DBT) में वार्षिक रखरखाव भत्ता' },
      { en: 'Covers recognized colleges, universities, and ITIs', hi: 'मान्यता प्राप्त कॉलेजों, विश्वविद्यालयों और ITI के लिए लागू' },
    ],
    eligibilityCriteriaText: [
      { en: 'Indian citizen enrolled in post-matric / college course', hi: 'पोस्ट-मैट्रिक या कॉलेज पाठ्यक्रम में नामांकित भारतीय नागरिक' },
      { en: 'Age typically between 15 and 30 years', hi: 'आयु सामान्यतः 15 से 30 वर्ष के बीच' },
      { en: 'Annual family income up to ₹2,50,000 (varies by state/category)', hi: 'वार्षिक पारिवारिक आय ₹2,50,000 तक (राज्य/श्रेणी के अनुसार भिन्न)' },
    ],
    rules: {
      minAge: 15,
      maxAge: 32,
      maxIncome: 250000,
      requiresStudent: true,
    },
    requiredDocuments: [
      {
        id: 'aadhaar',
        name: { en: 'Aadhaar Card', hi: 'आधार कार्ड' },
        description: { en: 'Identity proof linked with mobile number', hi: 'मोबाइल नंबर से लिंक पहचान प्रमाण' },
        maxSizeKB: 200,
        acceptedFormats: ['application/pdf', 'image/jpeg', 'image/png'],
      },
      {
        id: 'income_cert',
        name: { en: 'Income Certificate', hi: 'आय प्रमाण पत्र' },
        description: { en: 'Issued by Tehsildar / competent authority', hi: 'तहसीलदार या सक्षम अधिकारी द्वारा जारी' },
        maxSizeKB: 250,
        acceptedFormats: ['application/pdf', 'image/jpeg', 'image/png'],
      },
      {
        id: 'bonafide',
        name: { en: 'College / Institute Bonafide Certificate', hi: 'कॉलेज / संस्थान बोनाफाइड प्रमाण पत्र' },
        description: { en: 'Proof of current admission', hi: 'वर्तमान प्रवेश का प्रमाण' },
        maxSizeKB: 300,
        acceptedFormats: ['application/pdf', 'image/jpeg', 'image/png'],
      },
      {
        id: 'bank_passbook',
        name: { en: 'Bank Passbook Front Page', hi: 'बैंक पासबुक का पहला पृष्ठ' },
        description: { en: 'Aadhaar-seeded bank account for DBT', hi: 'DBT के लिए आधार से लिंक बैंक खाता' },
        maxSizeKB: 200,
        acceptedFormats: ['application/pdf', 'image/jpeg', 'image/png'],
      },
    ],
    officialPortal: {
      name: 'National Scholarship Portal (NSP)',
      url: 'https://scholarships.gov.in',
    },
    lifeEvents: ['college'],
    sourceMeta: {
      sourceName: 'scholarships.gov.in',
      lastVerified: '2026-10-15',
      status: 'verified',
    },
    deadlineNote: {
      en: 'Typical annual renewal/fresh window closes around late October – December. Check NSP portal for your state’s exact cutoff.',
      hi: 'सामान्य वार्षिक आवेदन समय-सीमा अक्टूबर से दिसंबर के बीच रहती है। अपने राज्य की सटीक अंतिम तिथि NSP पोर्टल पर देखें।',
    },
    applicationSteps: [
      { en: 'Complete One-Time Registration (OTR) on the NSP portal.', hi: 'NSP पोर्टल पर वन-टाइम रजिस्ट्रेशन (OTR) पूरा करें।' },
      { en: 'Fill academic details, college name, and previous marks.', hi: 'शैक्षणिक विवरण, कॉलेज का नाम और पिछले अंक भरें।' },
      { en: 'Upload income certificate and bonafide proof within size limits.', hi: 'निर्धारित आकार सीमा में आय प्रमाण पत्र और बोनाफाइड अपलोड करें।' },
      { en: 'Submit online and track Institute Nodal Officer verification.', hi: 'ऑनलाइन जमा करें और संस्थान नोडल अधिकारी के सत्यापन को ट्रैक करें।' },
    ],
    formFields: [
      {
        id: 'fullName',
        label: { en: 'Student Full Name (as per Aadhaar)', hi: 'छात्र का पूरा नाम (आधार के अनुसार)' },
        helpText: { en: 'Enter your exact name matching your Aadhaar card and college records.', hi: 'अपने आधार कार्ड और कॉलेज रिकॉर्ड के अनुसार सटीक नाम लिखें।' },
        type: 'text',
        placeholder: { en: 'e.g., Priya Sharma', hi: 'जैसे: प्रिया शर्मा' },
        required: true,
        prefillKey: 'fullName',
      },
      {
        id: 'instituteName',
        label: { en: 'College / Institute Name', hi: 'कॉलेज / संस्थान का नाम' },
        helpText: { en: 'The full name of your currently enrolled school, college, or university.', hi: 'जहाँ आप वर्तमान में पढ़ रहे हैं उस कॉलेज या विश्वविद्यालय का पूरा नाम।' },
        type: 'text',
        placeholder: { en: 'e.g., Government Arts College', hi: 'जैसे: राजकीय कला महाविद्यालय' },
        required: true,
      },
      {
        id: 'courseName',
        label: { en: 'Current Course & Year', hi: 'वर्तमान पाठ्यक्रम और वर्ष' },
        helpText: { en: 'Specify your degree or class, e.g., B.A. 1st Year, B.Sc 2nd Year, or Diploma.', hi: 'अपनी डिग्री या कक्षा लिखें, जैसे B.A. प्रथम वर्ष या डिप्लोमा।' },
        type: 'text',
        placeholder: { en: 'e.g., B.Com 1st Year', hi: 'जैसे: बी.कॉम प्रथम वर्ष' },
        required: true,
      },
      {
        id: 'annualIncome',
        label: { en: 'Annual Family Income (₹)', hi: 'वार्षिक पारिवारिक आय (₹)' },
        helpText: { en: 'Total yearly income of your parents/guardians as shown on your Income Certificate.', hi: 'आपके आय प्रमाण पत्र के अनुसार माता-पिता/अभिभावक की कुल वार्षिक आय।' },
        type: 'number',
        placeholder: { en: 'e.g., 180000', hi: 'जैसे: 180000' },
        required: true,
        prefillKey: 'annualIncome',
      },
      {
        id: 'bankIfsc',
        label: { en: 'Bank IFSC Code', hi: 'बैंक IFSC कोड' },
        helpText: { en: 'An 11-character code printed on your bank passbook first page (e.g., SBIN0001234).', hi: 'आपकी बैंक पासबुक के पहले पृष्ठ पर छपा 11 अक्षरों का कोड (जैसे SBIN0001234)।' },
        type: 'text',
        placeholder: { en: 'e.g., SBIN0001234', hi: 'जैसे: SBIN0001234' },
        required: true,
      },
    ],
    departmentInfo: {
      department: {
        en: 'Department of Higher Education / District Social Welfare Office',
        hi: 'उच्च शिक्षा विभाग / जिला समाज कल्याण कार्यालय',
      },
      serviceToRequest: {
        en: 'Post-Matric Scholarship Verification & Income Certificate Issuance',
        hi: 'पोस्ट-मैट्रिक छात्रवृत्ति सत्यापन और आय प्रमाण पत्र',
      },
      whereToGo: [
        { en: 'Your College/University Scholarship Nodal Officer (first point of verification)', hi: 'आपके कॉलेज/विश्वविद्यालय के छात्रवृत्ति नोडल अधिकारी (प्रथम सत्यापन)' },
        { en: 'Nearest Common Service Centre (CSC) for assisted online form upload', hi: 'ऑनलाइन फॉर्म अपलोड में सहायता के लिए निकटतम जन सेवा केंद्र (CSC)' },
        { en: 'Tehsil Office / e-District portal if you need an Income Certificate', hi: 'आय प्रमाण पत्र के लिए तहसील कार्यालय / ई-डिस्ट्रिक्ट पोर्टल' },
      ],
    },
  },
  {
    id: 'pm-kisan',
    name: {
      en: 'PM-KISAN Samman Nidhi',
      hi: 'पीएम-किसान सम्मान निधि योजना',
    },
    shortName: 'PM-KISAN',
    ministry: {
      en: 'Ministry of Agriculture & Farmers Welfare',
      hi: 'कृषि एवं किसान कल्याण मंत्रालय',
    },
    category: 'agriculture',
    description: {
      en: 'Direct income support of ₹6,000 per year in three equal installments of ₹2,000 to landholding farmer families across India.',
      hi: 'देश भर के भूमिधारक किसान परिवारों को तीन समान किस्तों (₹2,000 प्रत्येक) में ₹6,000 प्रति वर्ष की सीधी आय सहायता।',
    },
    benefits: [
      { en: '₹6,000 per year transferred directly via DBT', hi: 'DBT के माध्यम से प्रति वर्ष ₹6,000 सीधे बैंक खाते में' },
      { en: 'No middlemen; three installments every 4 months', hi: 'बिना किसी बिचौलिए के हर 4 महीने में किस्त' },
    ],
    eligibilityCriteriaText: [
      { en: 'Must be a landholding farmer family with cultivable land', hi: 'खेती योग्य भूमि वाला किसान परिवार होना चाहिए' },
      { en: 'Active Aadhaar-seeded bank account required', hi: 'आधार से लिंक सक्रिय बैंक खाता आवश्यक है' },
      { en: 'Institutional landholders and income-tax payers are excluded', hi: 'आयकर दाता और संस्थागत भूमिधारक पात्र नहीं हैं' },
    ],
    rules: {
      minAge: 18,
      requiresLand: true,
      occupations: ['Farmer / Agricultural Worker'],
    },
    requiredDocuments: [
      {
        id: 'aadhaar',
        name: { en: 'Aadhaar Card', hi: 'आधार कार्ड' },
        description: { en: 'e-KYC mandatory for installment release', hi: 'किस्त प्राप्त करने के लिए ई-केवाईसी अनिवार्य' },
        maxSizeKB: 200,
        acceptedFormats: ['application/pdf', 'image/jpeg', 'image/png'],
      },
      {
        id: 'land_record',
        name: { en: 'Land Holding Document (Khatauni / RoR)', hi: 'भूमि रिकॉर्ड (खतौनी / खसरा)' },
        description: { en: 'Proof of cultivable land ownership', hi: 'खेती योग्य भूमि स्वामित्व का प्रमाण' },
        maxSizeKB: 300,
        acceptedFormats: ['application/pdf', 'image/jpeg', 'image/png'],
      },
      {
        id: 'bank_passbook',
        name: { en: 'Bank Account Details', hi: 'बैंक खाता विवरण' },
        description: { en: 'Aadhaar-linked savings account', hi: 'आधार से जुड़ा बचत खाता' },
        maxSizeKB: 200,
        acceptedFormats: ['application/pdf', 'image/jpeg', 'image/png'],
      },
    ],
    officialPortal: {
      name: 'PM-KISAN Official Portal',
      url: 'https://pmkisan.gov.in',
    },
    lifeEvents: ['farming'],
    sourceMeta: {
      sourceName: 'pmkisan.gov.in',
      lastVerified: '2026-11-01',
      status: 'verified',
    },
    applicationSteps: [
      { en: 'Open PM-KISAN portal and select "New Farmer Registration".', hi: 'PM-KISAN पोर्टल खोलें और "नया किसान पंजीकरण" चुनें।' },
      { en: 'Enter Aadhaar number, state, and verify OTP.', hi: 'आधार नंबर, राज्य दर्ज करें और OTP सत्यापित करें।' },
      { en: 'Add land record (Khata/Khasra) numbers and submit.', hi: 'भूमि रिकॉर्ड (खाता/खसरा) संख्या जोड़ें और जमा करें।' },
      { en: 'Complete e-KYC online or at the nearest CSC.', hi: 'ऑनलाइन या निकटतम CSC पर ई-केवाईसी पूरा करें।' },
    ],
    formFields: [
      {
        id: 'farmerName',
        label: { en: 'Farmer Full Name', hi: 'किसान का पूरा नाम' },
        helpText: { en: 'Enter your name exactly as printed on your Aadhaar and land record.', hi: 'आधार और खतौनी के अनुसार अपना पूरा नाम दर्ज करें।' },
        type: 'text',
        required: true,
        prefillKey: 'fullName',
      },
      {
        id: 'state',
        label: { en: 'State', hi: 'राज्य' },
        helpText: { en: 'Select the state where your agricultural land is located.', hi: 'वह राज्य चुनें जहाँ आपकी कृषि भूमि स्थित है।' },
        type: 'text',
        required: true,
        prefillKey: 'state',
      },
      {
        id: 'district',
        label: { en: 'District', hi: 'जिला' },
        helpText: { en: 'District of the land record.', hi: 'भूमि रिकॉर्ड का जिला।' },
        type: 'text',
        required: true,
        prefillKey: 'district',
      },
      {
        id: 'khataNumber',
        label: { en: 'Land Khata / Khasra Number', hi: 'भूमि खाता / खसरा संख्या' },
        helpText: { en: 'Found on your Khatauni or land ownership paper issued by the Patwari/Tehsil.', hi: 'पटवारी/तहसील द्वारा जारी खतौनी पर यह संख्या होती है।' },
        type: 'text',
        placeholder: { en: 'e.g., 142/3', hi: 'जैसे: 142/3' },
        required: true,
      },
      {
        id: 'areaType',
        label: { en: 'Rural or Urban', hi: 'ग्रामीण या शहरी' },
        helpText: { en: 'Indicates whether your land falls under a village panchayat or urban municipality.', hi: 'क्या आपकी भूमि ग्राम पंचायत में है या शहरी क्षेत्र में।' },
        type: 'select',
        options: [
          { value: 'rural', label: { en: 'Rural', hi: 'ग्रामीण' } },
          { value: 'urban', label: { en: 'Urban', hi: 'शहरी' } },
        ],
        required: true,
        prefillKey: 'areaType',
      },
    ],
    departmentInfo: {
      department: {
        en: 'State Agriculture Department / Local Revenue (Tehsil) Office',
        hi: 'राज्य कृषि विभाग / स्थानीय राजस्व (तहसील) कार्यालय',
      },
      serviceToRequest: {
        en: 'PM-KISAN Registration, Land Seeding & e-KYC',
        hi: 'पीएम-किसान पंजीकरण, लैंड सीडिंग और ई-केवाईसी',
      },
      whereToGo: [
        { en: 'Nearest Common Service Centre (CSC) for biometric e-KYC', hi: 'बायोमेट्रिक ई-केवाईसी के लिए निकटतम CSC केंद्र' },
        { en: 'Block Agriculture Officer / Patwari for land record verification', hi: 'भूमि रिकॉर्ड सत्यापन के लिए प्रखंड कृषि अधिकारी / पटवारी' },
      ],
    },
  },
  {
    id: 'ayushman-bharat',
    name: {
      en: 'Ayushman Bharat — PM-JAY',
      hi: 'आयुष्मान भारत — पीएम-जय (PM-JAY)',
    },
    shortName: 'PM-JAY',
    ministry: {
      en: 'Ministry of Health & Family Welfare (NHA)',
      hi: 'स्वास्थ्य एवं परिवार कल्याण मंत्रालय (NHA)',
    },
    category: 'health',
    description: {
      en: 'Health insurance coverage of up to ₹5 lakh per family per year for secondary and tertiary hospitalization at empanelled public and private hospitals.',
      hi: 'सूचीबद्ध सरकारी और निजी अस्पतालों में इलाज के लिए प्रति परिवार प्रति वर्ष ₹5 लाख तक का स्वास्थ्य बीमा कवरेज।',
    },
    benefits: [
      { en: 'Cashless treatment up to ₹5,00,000 per family per year', hi: 'प्रति परिवार प्रति वर्ष ₹5,00,000 तक कैशलेस इलाज' },
      { en: 'Covers pre-existing diseases from day one', hi: 'पहले दिन से पुरानी बीमारियों का कवर' },
      { en: 'Accepted across empanelled hospitals nationwide', hi: 'देश भर के सूचीबद्ध अस्पतालों में मान्य' },
    ],
    eligibilityCriteriaText: [
      { en: 'Eligible low-income / vulnerable families under SECC-2011 or state lists', hi: 'SECC-2011 या राज्य सूची के अंतर्गत पात्र कम आय वाले परिवार' },
      { en: 'Expanded coverage for senior citizens aged 70+ (subject to portal rules)', hi: '70+ वर्ष के वरिष्ठ नागरिकों के लिए विस्तारित कवरेज (पोर्टल नियमों के अनुसार)' },
    ],
    rules: {
      maxIncome: 300000,
    },
    requiredDocuments: [
      {
        id: 'aadhaar',
        name: { en: 'Aadhaar Card', hi: 'आधार कार्ड' },
        description: { en: 'Required for identity and e-KYC', hi: 'पहचान और ई-केवाईसी के लिए आवश्यक' },
        maxSizeKB: 200,
        acceptedFormats: ['application/pdf', 'image/jpeg', 'image/png'],
      },
      {
        id: 'ration_card',
        name: { en: 'Ration Card / Family ID', hi: 'राशन कार्ड / परिवार आईडी' },
        description: { en: 'To verify family members', hi: 'परिवार के सदस्यों के सत्यापन हेतु' },
        maxSizeKB: 250,
        acceptedFormats: ['application/pdf', 'image/jpeg', 'image/png'],
      },
    ],
    officialPortal: {
      name: 'NHA Beneficiary Portal',
      url: 'https://beneficiary.nha.gov.in',
    },
    lifeEvents: ['health', 'senior', 'married'],
    sourceMeta: {
      sourceName: 'beneficiary.nha.gov.in',
      lastVerified: '2026-10-20',
      status: 'verified',
    },
    applicationSteps: [
      { en: 'Visit beneficiary.nha.gov.in and log in with your mobile number.', hi: 'beneficiary.nha.gov.in पर जाएं और मोबाइल नंबर से लॉगिन करें।' },
      { en: 'Search your family by State, District, and Ration Card / Aadhaar.', hi: 'राज्य, जिला और राशन कार्ड / आधार से अपना परिवार खोजें।' },
      { en: 'Complete e-KYC for each eligible family member.', hi: 'प्रत्येक पात्र सदस्य का ई-केवाईसी पूरा करें।' },
      { en: 'Download your Ayushman Card for hospital use.', hi: 'अस्पताल में उपयोग के लिए अपना आयुष्मान कार्ड डाउनलोड करें।' },
    ],
    formFields: [
      {
        id: 'fullName',
        label: { en: 'Head of Family / Applicant Name', hi: 'परिवार के मुखिया / आवेदक का नाम' },
        helpText: { en: 'Name as written on your Ration Card or Aadhaar.', hi: 'राशन कार्ड या आधार पर लिखा नाम।' },
        type: 'text',
        required: true,
        prefillKey: 'fullName',
      },
      {
        id: 'familySize',
        label: { en: 'Number of Family Members', hi: 'परिवार में सदस्यों की संख्या' },
        helpText: { en: 'Total members listed on your Ration Card.', hi: 'आपके राशन कार्ड में दर्ज कुल सदस्य।' },
        type: 'number',
        required: true,
        prefillKey: 'familySize',
      },
      {
        id: 'rationCardNo',
        label: { en: 'Ration Card / Family ID Number', hi: 'राशन कार्ड / परिवार आईडी नंबर' },
        helpText: { en: 'Printed on the front of your state ration card.', hi: 'आपके राज्य राशन कार्ड के पहले पृष्ठ पर छपा नंबर।' },
        type: 'text',
        placeholder: { en: 'e.g., 1029384756', hi: 'जैसे: 1029384756' },
        required: true,
      },
    ],
    departmentInfo: {
      department: {
        en: 'National Health Authority / District Health Office',
        hi: 'राष्ट्रीय स्वास्थ्य प्राधिकरण / जिला स्वास्थ्य कार्यालय',
      },
      serviceToRequest: {
        en: 'Ayushman Card Eligibility Check & e-KYC',
        hi: 'आयुष्मान कार्ड पात्रता जांच और ई-केवाईसी',
      },
      whereToGo: [
        { en: 'Ayushman Mitra Desk at any empanelled Government Hospital', hi: 'किसी भी सूचीबद्ध सरकारी अस्पताल में आयुष्मान मित्र डेस्क' },
        { en: 'Nearest Common Service Centre (CSC)', hi: 'निकटतम जन सेवा केंद्र (CSC)' },
      ],
    },
  },
  {
    id: 'ignoaps-pension',
    name: {
      en: 'Indira Gandhi National Old Age Pension (IGNOAPS)',
      hi: 'इंदिरा गांधी राष्ट्रीय वृद्धावस्था पेंशन योजना (IGNOAPS)',
    },
    shortName: 'Old Age Pension',
    ministry: {
      en: 'Ministry of Rural Development (NSAP)',
      hi: 'ग्रामीण विकास मंत्रालय (NSAP)',
    },
    category: 'pension',
    description: {
      en: 'Monthly pension support for senior citizens aged 60 years and above belonging to Below Poverty Line (BPL) / low-income households.',
      hi: 'गरीबी रेखा से नीचे (BPL) / कम आय वाले परिवारों के 60 वर्ष और उससे अधिक आयु के वरिष्ठ नागरिकों के लिए मासिक पेंशन सहायता।',
    },
    benefits: [
      { en: 'Regular monthly pension transferred directly to bank account', hi: 'सीधे बैंक खाते में नियमित मासिक पेंशन' },
      { en: 'Higher monthly amount for citizens aged 80 years and above', hi: '80 वर्ष और उससे अधिक आयु वालों के लिए अधिक मासिक राशि' },
    ],
    eligibilityCriteriaText: [
      { en: 'Age 60 years or above', hi: 'आयु 60 वर्ष या उससे अधिक' },
      { en: 'Household should fall under BPL / state income limit', hi: 'परिवार BPL / राज्य आय सीमा के अंतर्गत होना चाहिए' },
    ],
    rules: {
      minAge: 60,
      maxIncome: 150000,
    },
    requiredDocuments: [
      {
        id: 'aadhaar',
        name: { en: 'Aadhaar Card (Age Proof)', hi: 'आधार कार्ड (आयु प्रमाण)' },
        description: { en: 'Must clearly show date of birth', hi: 'जन्मतिथि स्पष्ट रूप से दिखनी चाहिए' },
        maxSizeKB: 200,
        acceptedFormats: ['application/pdf', 'image/jpeg', 'image/png'],
      },
      {
        id: 'bpl_cert',
        name: { en: 'BPL / Income Certificate', hi: 'BPL / आय प्रमाण पत्र' },
        description: { en: 'Issued by local authority', hi: 'स्थानीय अधिकारी द्वारा जारी' },
        maxSizeKB: 250,
        acceptedFormats: ['application/pdf', 'image/jpeg', 'image/png'],
      },
      {
        id: 'bank_passbook',
        name: { en: 'Bank Passbook Copy', hi: 'बैंक पासबुक की प्रति' },
        description: { en: 'For monthly pension credit', hi: 'मासिक पेंशन जमा करने के लिए' },
        maxSizeKB: 200,
        acceptedFormats: ['application/pdf', 'image/jpeg', 'image/png'],
      },
    ],
    officialPortal: {
      name: 'National Social Assistance Programme (NSAP)',
      url: 'https://nsap.nic.in',
    },
    lifeEvents: ['senior'],
    sourceMeta: {
      sourceName: 'nsap.nic.in',
      lastVerified: '2026-08-12',
      status: 'review_needed',
      note: 'Pension top-up amounts vary by state; verify current state rate on your state social welfare portal.',
    },
    applicationSteps: [
      { en: 'Confirm your age and BPL/income eligibility.', hi: 'अपनी आयु और BPL/आय पात्रता की पुष्टि करें।' },
      { en: 'Submit application via your state pension portal or Block/Tehsil office.', hi: 'राज्य पेंशन पोर्टल या ब्लॉक/तहसील कार्यालय के माध्यम से आवेदन जमा करें।' },
      { en: 'Track approval by the District Social Welfare Officer.', hi: 'जिला समाज कल्याण अधिकारी द्वारा स्वीकृति ट्रैक करें।' },
    ],
    formFields: [
      {
        id: 'fullName',
        label: { en: 'Applicant Full Name', hi: 'आवेदक का पूरा नाम' },
        helpText: { en: 'Full name as printed on Aadhaar card.', hi: 'आधार कार्ड पर लिखा पूरा नाम।' },
        type: 'text',
        required: true,
        prefillKey: 'fullName',
      },
      {
        id: 'age',
        label: { en: 'Current Age (Years)', hi: 'वर्तमान आयु (वर्ष)' },
        helpText: { en: 'Must be 60 or above for IGNOAPS.', hi: 'IGNOAPS के लिए 60 या उससे अधिक होनी चाहिए।' },
        type: 'number',
        required: true,
        prefillKey: 'age',
      },
      {
        id: 'bankAccountNo',
        label: { en: 'Bank Account Number', hi: 'बैंक खाता संख्या' },
        helpText: { en: 'Savings account where monthly pension will be deposited.', hi: 'बचत खाता जहाँ मासिक पेंशन जमा होगी।' },
        type: 'text',
        required: true,
      },
    ],
    departmentInfo: {
      department: {
        en: 'District Social Welfare Department',
        hi: 'जिला समाज कल्याण विभाग',
      },
      serviceToRequest: {
        en: 'Old Age Pension Registration',
        hi: 'वृद्धावस्था पेंशन पंजीकरण',
      },
      whereToGo: [
        { en: 'Block Development Office (Rural) or Municipal Office (Urban)', hi: 'प्रखंड विकास कार्यालय (ग्रामीण) या नगर निगम कार्यालय (शहरी)' },
        { en: 'Nearest Common Service Centre (CSC)', hi: 'निकटतम जन सेवा केंद्र (CSC)' },
      ],
    },
  },
  {
    id: 'e-shram-unemployment',
    name: {
      en: 'e-Shram & Unemployment Assistance Registration',
      hi: 'ई-श्रम एवं बेरोजगारी सहायता पंजीकरण',
    },
    shortName: 'e-Shram Portal',
    ministry: {
      en: 'Ministry of Labour & Employment',
      hi: 'श्रम एवं रोजगार मंत्रालय',
    },
    category: 'employment',
    description: {
      en: 'National database and social security support card for unorganised workers, gig workers, and citizens experiencing job loss to access state welfare and skill-training schemes.',
      hi: 'असंगठित श्रमिकों, गिग वर्कर्स और रोजगार खो चुके नागरिकों के लिए सामाजिक सुरक्षा कार्ड और राज्य कल्याण/कौशल प्रशिक्षण योजनाओं तक पहुँच।',
    },
    benefits: [
      { en: 'Universal Account Number (UAN) e-Shram card', hi: 'यूनिवर्सल अकाउंट नंबर (UAN) ई-श्रम कार्ड' },
      { en: 'Access to job-matching, skill programs & state relief schemes', hi: 'रोजगार सहायता, कौशल कार्यक्रम और राज्य राहत योजनाओं तक पहुँच' },
      { en: 'Accidental insurance coverage under PMSBY rules', hi: 'PMSBY नियमों के तहत दुर्घटना बीमा कवर' },
    ],
    eligibilityCriteriaText: [
      { en: 'Age between 16 and 59 years', hi: 'आयु 16 से 59 वर्ष के बीच' },
      { en: 'Working in unorganised sector or seeking employment (not EPFO/ESIC active member)', hi: 'असंगठित क्षेत्र में कार्यरत या रोजगार की तलाश में (सक्रिय EPFO/ESIC सदस्य नहीं)' },
    ],
    rules: {
      minAge: 16,
      maxAge: 59,
      requiresUnemployed: true,
    },
    requiredDocuments: [
      {
        id: 'aadhaar',
        name: { en: 'Aadhaar Card (linked to mobile)', hi: 'आधार कार्ड (मोबाइल से लिंक)' },
        description: { en: 'Required for OTP verification', hi: 'OTP सत्यापन के लिए आवश्यक' },
        maxSizeKB: 200,
        acceptedFormats: ['application/pdf', 'image/jpeg', 'image/png'],
      },
      {
        id: 'bank_passbook',
        name: { en: 'Bank Account Passbook', hi: 'बैंक खाता पासबुक' },
        description: { en: 'For direct benefit transfers', hi: 'सीधे लाभ अंतरण के लिए' },
        maxSizeKB: 200,
        acceptedFormats: ['application/pdf', 'image/jpeg', 'image/png'],
      },
    ],
    officialPortal: {
      name: 'e-Shram Official Portal',
      url: 'https://eshram.gov.in',
    },
    lifeEvents: ['unemployed'],
    sourceMeta: {
      sourceName: 'eshram.gov.in',
      lastVerified: '2026-10-05',
      status: 'verified',
    },
    applicationSteps: [
      { en: 'Visit eshram.gov.in and choose Self-Registration.', hi: 'eshram.gov.in पर जाएं और स्व-पंजीकरण चुनें।' },
      { en: 'Enter Aadhaar-linked mobile number and verify OTP.', hi: 'आधार से लिंक मोबाइल नंबर दर्ज करें और OTP सत्यापित करें।' },
      { en: 'Fill occupation, skill details, and bank information.', hi: 'व्यवसाय, कौशल विवरण और बैंक जानकारी भरें।' },
      { en: 'Download your digital e-Shram UAN card.', hi: 'अपना डिजिटल ई-श्रम UAN कार्ड डाउनलोड करें।' },
    ],
    formFields: [
      {
        id: 'fullName',
        label: { en: 'Full Name', hi: 'पूरा नाम' },
        helpText: { en: 'Name as per Aadhaar card.', hi: 'आधार कार्ड के अनुसार नाम।' },
        type: 'text',
        required: true,
        prefillKey: 'fullName',
      },
      {
        id: 'occupation',
        label: { en: 'Primary Occupation / Skill', hi: 'मुख्य व्यवसाय / कौशल' },
        helpText: { en: 'e.g., Construction worker, Electrician, Delivery partner, Job seeker.', hi: 'जैसे: निर्माण श्रमिक, इलेक्ट्रीशियन, डिलीवरी पार्टनर, रोजगार खोजकर्ता।' },
        type: 'text',
        required: true,
        prefillKey: 'occupation',
      },
      {
        id: 'educationLevel',
        label: { en: 'Highest Education', hi: 'उच्चतम शिक्षा' },
        helpText: { en: 'Helps match you with suitable skill-training programs.', hi: 'उपयुक्त कौशल-प्रशिक्षण कार्यक्रमों से जोड़ने में मदद करता है।' },
        type: 'select',
        options: [
          { value: 'primary', label: { en: 'Below 10th', hi: '10वीं से कम' } },
          { value: 'secondary', label: { en: '10th / 12th Pass', hi: '10वीं / 12वीं पास' } },
          { value: 'graduate', label: { en: 'Graduate or above', hi: 'स्नातक या उससे अधिक' } },
        ],
        required: true,
      },
    ],
    departmentInfo: {
      department: {
        en: 'District Employment Exchange / Labour Welfare Office',
        hi: 'जिला रोजगार कार्यालय / श्रम कल्याण कार्यालय',
      },
      serviceToRequest: {
        en: 'e-Shram Registration & Unemployment/Skill Assistance',
        hi: 'ई-श्रम पंजीकरण और बेरोजगारी/कौशल सहायता',
      },
      whereToGo: [
        { en: 'Nearest Common Service Centre (CSC) for assisted registration', hi: 'सहायता प्राप्त पंजीकरण के लिए निकटतम CSC केंद्र' },
        { en: 'District Employment Exchange for state unemployment allowances', hi: 'राज्य बेरोजगारी भत्ते के लिए जिला रोजगार कार्यालय' },
      ],
    },
  },
  {
    id: 'pm-awas-yojana',
    name: {
      en: 'Pradhan Mantri Awas Yojana (PMAY)',
      hi: 'प्रधानमंत्री आवास योजना (PMAY)',
    },
    shortName: 'PMAY Housing',
    ministry: {
      en: 'Ministry of Housing & Urban Affairs / Rural Development',
      hi: 'आवासन एवं शहरी कार्य / ग्रामीण विकास मंत्रालय',
    },
    category: 'housing',
    description: {
      en: 'Affordable housing subsidy and financial assistance for eligible families who do not own a pucca house anywhere in India.',
      hi: 'ऐसे पात्र परिवारों के लिए किफायती आवास सब्सिडी और वित्तीय सहायता जिनके पास देश में कहीं भी पक्का मकान नहीं है।',
    },
    benefits: [
      { en: 'Financial assistance for building or upgrading a pucca house', hi: 'पक्का मकान बनाने या सुधारने के लिए वित्तीय सहायता' },
      { en: 'Interest subsidy options for eligible urban applicants', hi: 'पात्र शहरी आवेदकों के लिए ब्याज सब्सिडी विकल्प' },
    ],
    eligibilityCriteriaText: [
      { en: 'Family must not own a pucca house anywhere in India', hi: 'परिवार के पास भारत में कहीं भी पक्का मकान नहीं होना चाहिए' },
      { en: 'Low/Economically Weaker annual family income bracket', hi: 'निम्न/आर्थिक रूप से कमजोर वार्षिक पारिवारिक आय वर्ग' },
    ],
    rules: {
      minAge: 18,
      maxIncome: 600000,
    },
    requiredDocuments: [
      {
        id: 'aadhaar',
        name: { en: 'Aadhaar Card', hi: 'आधार कार्ड' },
        description: { en: 'Identity proof of applicant & spouse', hi: 'आवेदक और जीवनसाथी का पहचान प्रमाण' },
        maxSizeKB: 200,
        acceptedFormats: ['application/pdf', 'image/jpeg', 'image/png'],
      },
      {
        id: 'income_cert',
        name: { en: 'Income Proof / Affidavit', hi: 'आय प्रमाण पत्र / शपथ पत्र' },
        description: { en: 'Annual household income proof', hi: 'वार्षिक पारिवारिक आय का प्रमाण' },
        maxSizeKB: 250,
        acceptedFormats: ['application/pdf', 'image/jpeg', 'image/png'],
      },
    ],
    officialPortal: {
      name: 'PMAY Official Portal',
      url: 'https://pmaymis.gov.in',
    },
    lifeEvents: ['married', 'housing'],
    sourceMeta: {
      sourceName: 'pmaymis.gov.in',
      lastVerified: '2026-09-28',
      status: 'verified',
    },
    applicationSteps: [
      { en: 'Select Rural (PMAY-G) or Urban (PMAY-U) based on your residence.', hi: 'अपने निवास के अनुसार ग्रामीण (PMAY-G) या शहरी (PMAY-U) चुनें।' },
      { en: 'Submit family details and income proof on the official portal.', hi: 'आधिकारिक पोर्टल पर परिवार का विवरण और आय प्रमाण जमा करें।' },
      { en: 'Local authority conducts site verification.', hi: 'स्थानीय प्राधिकरण स्थल सत्यापन करता है।' },
    ],
    formFields: [
      {
        id: 'fullName',
        label: { en: 'Applicant Full Name', hi: 'आवेदक का पूरा नाम' },
        helpText: { en: 'Name as per Aadhaar.', hi: 'आधार के अनुसार नाम।' },
        type: 'text',
        required: true,
        prefillKey: 'fullName',
      },
      {
        id: 'areaType',
        label: { en: 'Area Type', hi: 'क्षेत्र का प्रकार' },
        helpText: { en: 'Determines whether PMAY-Gramin or PMAY-Urban applies.', hi: 'यह तय करता है कि PMAY-ग्रामीण लागू होगा या PMAY-शहरी।' },
        type: 'select',
        options: [
          { value: 'rural', label: { en: 'Rural (PMAY-G)', hi: 'ग्रामीण (PMAY-G)' } },
          { value: 'urban', label: { en: 'Urban (PMAY-U)', hi: 'शहरी (PMAY-U)' } },
        ],
        required: true,
        prefillKey: 'areaType',
      },
      {
        id: 'annualIncome',
        label: { en: 'Annual Household Income (₹)', hi: 'वार्षिक पारिवारिक आय (₹)' },
        helpText: { en: 'Combined income of all earning members.', hi: 'सभी कमाने वाले सदस्यों की कुल आय।' },
        type: 'number',
        required: true,
        prefillKey: 'annualIncome',
      },
    ],
    departmentInfo: {
      department: {
        en: 'Urban Local Body (ULB) / Gram Panchayat Office',
        hi: 'शहरी स्थानीय निकाय (ULB) / ग्राम पंचायत कार्यालय',
      },
      serviceToRequest: {
        en: 'PMAY Citizen Assessment & Beneficiary Verification',
        hi: 'PMAY नागरिक मूल्यांकन और लाभार्थी सत्यापन',
      },
      whereToGo: [
        { en: 'Gram Panchayat / Block Office for PMAY-G', hi: 'PMAY-G के लिए ग्राम पंचायत / ब्लॉक कार्यालय' },
        { en: 'Municipal Corporation / CSC for PMAY-U', hi: 'PMAY-U के लिए नगर निगम / CSC केंद्र' },
      ],
    },
  },
];
