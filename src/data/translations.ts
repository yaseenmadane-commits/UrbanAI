import type { LanguageCode } from '../types/urbanroot';

export interface TranslationPack {
  tagline: string;
  nav: {
    dashboard: string;
    discover: string;
    recommender: string;
    spacePlanner: string;
    identify: string;
    plantDoctor: string;
    careCalendar: string;
    myGarden: string;
    community: string;
    learn: string;
    settings: string;
  };
  actions: {
    askAssistant: string;
    getRecommendations: string;
    addToGarden: string;
    analyzeSpace: string;
    identifyPlant: string;
    checkHealth: string;
    markDone: string;
    postpone: string;
    notNeeded: string;
    save: string;
    compare: string;
  };
  dashboard: {
    greetingPrefix: string;
    greetingSub: string;
    greenScoreTitle: string;
    greenScoreSubtitle: string;
    upcomingTasks: string;
    localWeather: string;
    savedSpaces: string;
    quickTools: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationPack> = {
  en: {
    tagline: 'Grow Smarter. Live Greener.',
    nav: {
      dashboard: 'Home Dashboard',
      discover: 'Discover Plants',
      recommender: 'AI Plant Finder',
      spacePlanner: 'Space Planner',
      identify: 'Plant Identifier',
      plantDoctor: 'Plant Doctor',
      careCalendar: 'Care Calendar',
      myGarden: 'My Virtual Garden',
      community: 'Community & Nurseries',
      learn: 'Learn & Benefits',
      settings: 'Profile & Settings',
    },
    actions: {
      askAssistant: 'Ask Garden Assistant',
      getRecommendations: 'Get Recommendations',
      addToGarden: 'Add to My Garden',
      analyzeSpace: 'Analyze My Space',
      identifyPlant: 'Identify Photo',
      checkHealth: 'Assess Symptoms',
      markDone: 'Done',
      postpone: 'Postpone',
      notNeeded: 'Not needed',
      save: 'Save',
      compare: 'Compare',
    },
    dashboard: {
      greetingPrefix: 'Hello',
      greetingSub: 'Let us plan and care for your urban green spaces with verified guidance.',
      greenScoreTitle: 'GreenScore',
      greenScoreSubtitle: 'Transparent garden progress indicator (not a scientific impact metric)',
      upcomingTasks: 'Condition-Based Care Tasks',
      localWeather: 'Local Growing Context',
      savedSpaces: 'Your Growing Spaces',
      quickTools: 'Core Gardening Tools',
    },
  },
  kn: {
    tagline: 'ಬುದ್ಧಿವಂತಿಕೆಯಿಂದ ಬೆಳೆಸಿ. ಹಸಿರಾಗಿ ಬದುಕಿ.',
    nav: {
      dashboard: 'ಮುಖಪುಟ',
      discover: 'ಸಸ್ಯಗಳ ಹುಡುಕಾಟ',
      recommender: 'AI ಸಸ್ಯ ಸಲಹೆಗಾರ',
      spacePlanner: 'ಸ್ಥಳ ಯೋಜನೆ',
      identify: 'ಸಸ್ಯ ಗುರುತಿಸುವಿಕೆ',
      plantDoctor: 'ಸಸ್ಯ ವೈದ್ಯರು',
      careCalendar: 'ಆರೈಕೆ ಕ್ಯಾಲೆಂಡರ್',
      myGarden: 'ನನ್ನ ತೋಟ',
      community: 'ಸಮುದಾಯ ಮತ್ತು ನರ್ಸರಿ',
      learn: 'ಕಲಿಕೆ ಮತ್ತು ಪ್ರಯೋಜನ',
      settings: 'ಪ್ರೊಫೈಲ್ ಮತ್ತು ಸೆಟ್ಟಿಂಗ್ಸ್',
    },
    actions: {
      askAssistant: 'ತೋಟದ ಸಹಾಯಕರನ್ನು ಕೇಳಿ',
      getRecommendations: 'ಸಲಹೆಗಳನ್ನು ಪಡೆಯಿರಿ',
      addToGarden: 'ನನ್ನ ತೋಟಕ್ಕೆ ಸೇರಿಸಿ',
      analyzeSpace: 'ಸ್ಥಳವನ್ನು ವಿಶ್ಲೇಷಿಸಿ',
      identifyPlant: 'ಚಿತ್ರದಿಂದ ಗುರುತಿಸಿ',
      checkHealth: 'ಲಕ್ಷಣಗಳನ್ನು ಪರಿಶೀಲಿಸಿ',
      markDone: 'ಮುಗಿದಿದೆ',
      postpone: 'ಮುಂದೂಡಿ',
      notNeeded: 'ಅಗತ್ಯವಿಲ್ಲ',
      save: 'ಉಳಿಸಿ',
      compare: 'ಹೋಲಿಸಿ',
    },
    dashboard: {
      greetingPrefix: 'ನಮಸ್ಕಾರ',
      greetingSub: 'ಪರಿಶೀಲಿಸಿದ ಮಾಹಿತಿಯೊಂದಿಗೆ ನಿಮ್ಮ ಮನೆಯ ಹಸಿರು ಜಾಗವನ್ನು ಬೆಳೆಸೋಣ.',
      greenScoreTitle: 'ಗ್ರೀನ್ ಸ್ಕೋರ್ (GreenScore)',
      greenScoreSubtitle: 'ತೋಟದ ಪ್ರಗತಿ ಸೂಚಕ (ವೈಜ್ಞಾನಿಕ ಅಳತೆಯಲ್ಲ)',
      upcomingTasks: 'ಸಸ್ಯಗಳ ಪರಿಸ್ಥಿತಿ ಆಧಾರಿತ ಆರೈಕೆ',
      localWeather: 'ಸ್ಥಳೀಯ ಹವಾಮಾನ ಮಾಹಿತಿ',
      savedSpaces: 'ನಿಮ್ಮ ಬೆಳೆಯುವ ಸ್ಥಳಗಳು',
      quickTools: 'ಪ್ರಮುಖ ಸಾಧನಗಳು',
    },
  },
  hi: {
    tagline: 'समझदारी से उगाएं. हरियाली बढ़ाएं.',
    nav: {
      dashboard: 'होम डैशबोर्ड',
      discover: 'पौधे खोजें',
      recommender: 'AI पौधा सलाहकार',
      spacePlanner: 'स्पेस प्लानर',
      identify: 'पौधा पहचान',
      plantDoctor: 'प्लांट डॉक्टर',
      careCalendar: 'देखभाल कैलेंडर',
      myGarden: 'मेरा वर्चुअल बगीचा',
      community: 'समुदाय और नर्सरी',
      learn: 'सीखें और लाभ',
      settings: 'प्रोफ़ाइल और सेटिंग्स',
    },
    actions: {
      askAssistant: 'गार्डन असिस्टेंट से पूछें',
      getRecommendations: 'सिफ़ारिशें पाएं',
      addToGarden: 'बगीचे में जोड़ें',
      analyzeSpace: 'जगह का विश्लेषण करें',
      identifyPlant: 'फ़ोटो से पहचानें',
      checkHealth: 'लक्षण जांचें',
      markDone: 'पूर्ण',
      postpone: 'टालें',
      notNeeded: 'ज़रूरत नहीं',
      save: 'सहेजें',
      compare: 'तुलना करें',
    },
    dashboard: {
      greetingPrefix: 'नमस्ते',
      greetingSub: 'सत्यापित जानकारी के साथ अपने शहरी बगीचे की योजना बनाएं और देखभाल करें।',
      greenScoreTitle: 'ग्रीन स्कोर (GreenScore)',
      greenScoreSubtitle: 'बगीचे की प्रगति सूचक (वैज्ञानिक माप नहीं)',
      upcomingTasks: 'स्थिति आधारित देखभाल कार्य',
      localWeather: 'स्थानीय मौसम संदर्भ',
      savedSpaces: 'आपके बगीचे की जगहें',
      quickTools: 'मुख्य उपकरण',
    },
  },
};
