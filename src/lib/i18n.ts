export const LANGUAGES = ['en', 'ne', 'hi'] as const;
export type Lang = (typeof LANGUAGES)[number];
export const isLang = (v: unknown): v is Lang => LANGUAGES.includes(v as Lang);

/** Saved choice wins; the browser language only suggests a default. */
export function pickLang(saved: string | undefined, accept: string | null): Lang {
  if (isLang(saved)) return saved;
  const first = accept?.split(',')[0]?.trim().slice(0, 2).toLowerCase();
  return isLang(first) ? first : 'en';
}

const en = {
  search: 'Search products', go: 'Search', categories: 'Categories', newArrivals: 'New arrivals', featured: 'Featured',
  results: 'Results', noResults: 'No matching products are published right now.', clear: 'Clear filters',
  sort: 'Sort', relevance: 'Relevance', priceAsc: 'Price: low to high', priceDesc: 'Price: high to low', newest: 'Newest',
  colour: 'Colour', apply: 'Apply', inStock: 'In stock', outOfStock: 'Out of stock',
  discontinued: 'This product is no longer available', unavailable: 'Unavailable', similar: 'Similar products',
  shop: 'Go to the main shop page', share: 'Share', copy: 'Copy link', copied: 'Link copied', close: 'Close',
  previous: 'Previous', next: 'Next', sample: 'Test site with sample data. No real orders or payments.',
  badSearch: 'That search could not be run.', notFound: 'Page not found', fallback: 'Some details are shown in English.',
};
export type Strings = typeof en;

export const STRINGS: Record<Lang, Strings> = {
  en,
  ne: {
    search: 'सामान खोज्नुहोस्', go: 'खोज्नुहोस्', categories: 'वर्गहरू', newArrivals: 'नयाँ सामान', featured: 'विशेष',
    results: 'नतिजा', noResults: 'अहिले मिल्ने सामान प्रकाशित छैन।', clear: 'फिल्टर हटाउनुहोस्',
    sort: 'क्रम', relevance: 'सान्दर्भिकता', priceAsc: 'मूल्य: कम देखि बढी', priceDesc: 'मूल्य: बढी देखि कम', newest: 'नयाँ',
    colour: 'रङ', apply: 'लागू गर्नुहोस्', inStock: 'स्टकमा छ', outOfStock: 'स्टक सकियो',
    discontinued: 'यो सामान अब उपलब्ध छैन', unavailable: 'उपलब्ध छैन', similar: 'यस्तै सामान',
    shop: 'मुख्य पसल पृष्ठमा जानुहोस्', share: 'सेयर', copy: 'लिंक कपी गर्नुहोस्', copied: 'लिंक कपी भयो', close: 'बन्द गर्नुहोस्',
    previous: 'अघिल्लो', next: 'अर्को', sample: 'नमुना डेटा भएको परीक्षण साइट। वास्तविक अर्डर वा भुक्तानी हुँदैन।',
    badSearch: 'यो खोज चलाउन सकिएन।', notFound: 'पृष्ठ भेटिएन', fallback: 'केही विवरण अंग्रेजीमा देखाइएको छ।',
  },
  hi: {
    search: 'सामान खोजें', go: 'खोजें', categories: 'श्रेणियाँ', newArrivals: 'नया सामान', featured: 'विशेष',
    results: 'परिणाम', noResults: 'अभी कोई मिलता-जुलता सामान प्रकाशित नहीं है।', clear: 'फ़िल्टर हटाएँ',
    sort: 'क्रम', relevance: 'प्रासंगिकता', priceAsc: 'कीमत: कम से अधिक', priceDesc: 'कीमत: अधिक से कम', newest: 'नया',
    colour: 'रंग', apply: 'लागू करें', inStock: 'स्टॉक में है', outOfStock: 'स्टॉक खत्म',
    discontinued: 'यह सामान अब उपलब्ध नहीं है', unavailable: 'उपलब्ध नहीं', similar: 'मिलता-जुलता सामान',
    shop: 'मुख्य दुकान पृष्ठ पर जाएँ', share: 'शेयर', copy: 'लिंक कॉपी करें', copied: 'लिंक कॉपी हुआ', close: 'बंद करें',
    previous: 'पिछला', next: 'अगला', sample: 'नमूना डेटा वाली परीक्षण साइट। कोई असली ऑर्डर या भुगतान नहीं।',
    badSearch: 'यह खोज नहीं चल सकी।', notFound: 'पृष्ठ नहीं मिला', fallback: 'कुछ विवरण अंग्रेज़ी में दिखाए गए हैं।',
  },
};

export const formatPrice = (value: string | number, lang: Lang) =>
  `${lang === 'en' ? 'NPR' : 'रु'} ${Number(value).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
