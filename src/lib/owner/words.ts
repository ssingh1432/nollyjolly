import 'server-only';
import { requestLang } from '../request-lang';

// Nepali wording is a draft and needs owner review. Hindi users see English here (Phase 9: English and Nepali).
const NE: Record<string, string> = {
  'New shipment': 'नयाँ सामान आगमन', 'Cost, price and publish': 'लागत, मूल्य र प्रकाशन', Item: 'सामान', 'New product…': 'नयाँ सामान…',
  'Good pieces counted': 'गनिएका राम्रा गोटा', 'Total paid for these (Rs)': 'यसको जम्मा खरिद रकम (रु)', 'Add item': 'सामान थप्नुहोस्',
  'Shipment costs': 'ढुवानी लागत', 'Customs (Rs)': 'भन्सार (रु)', 'Freight (Rs)': 'ढुवानी भाडा (रु)', 'Tax (Rs). Empty = 13%': 'कर (रु)। खाली = १३%',
  'Tax can be claimed back': 'कर फिर्ता दाबी गर्न मिल्छ', 'Extra per piece': 'प्रति गोटा थप खर्च', 'Delivery (Rs)': 'डेलिभरी (रु)',
  'Packaging (Rs)': 'प्याकिङ (रु)', 'Store upkeep (Rs)': 'पसल खर्च (रु)', 'Margin % of selling price': 'बिक्री मूल्यमा नाफा %',
  'Cost per piece': 'प्रति गोटा लागत', 'With extras': 'थप खर्चसहित', 'Selling price (Rs)': 'बिक्री मूल्य (रु)', 'Below cost': 'लागतभन्दा कम',
  'Put new products in the shop now': 'नयाँ सामान अहिले नै पसलमा राख्नुहोस्', 'Publish shipment': 'प्रकाशन गर्नुहोस्',
  'Recent shipments': 'हालका आगमन', 'Total cost': 'जम्मा लागत', 'Add photos on the product page.': 'तस्बिर सामानको पृष्ठमा थप्नुहोस्।',
  'Size / colour': 'साइज / रङ', Pieces: 'गोटा', 'Add size / colour': 'साइज / रङ थप्नुहोस्', 'Photos ready': 'तयार तस्बिर',
  'Too many photos for one shipment': 'एउटै आगमनमा धेरै तस्बिर भयो', same_size_twice: 'एउटै साइज दुई पटक छ।',
  same_item_twice: 'एउटै सामान दुई पटक छ।', already_saved: 'यो पहिले नै सुरक्षित भइसकेको छ।',
  Home: 'गृह', More: 'थप', Owner: 'मालिक', State: 'अवस्था', 'Needs your action': 'तपाईंले गर्नुपर्ने काम', 'All clear. Nothing needs you now.': 'सबै ठीक छ। अहिले केही गर्नु पर्दैन।',
  Critical: 'अति जरुरी', High: 'जरुरी', Medium: 'मध्यम', Low: 'सामान्य', 'Urgent support cases': 'अति जरुरी सहायता अनुरोध', 'Nothing found': 'केही भेटिएन',
  'Mark packed': 'प्याक भयो भनी राख्नुहोस्', 'Hand to courier': 'कुरियरलाई दिनुहोस्', 'Mark delivered': 'डेलिभर भयो भनी राख्नुहोस्', 'Delivery failed': 'डेलिभरी असफल',
  'Counts, damage and low stock': 'गन्ती, बिग्रेको र कम स्टक', 'Propose and approve prices': 'मूल्य प्रस्ताव र स्वीकृति', 'Suppliers and purchase orders': 'आपूर्तिकर्ता र खरिद आदेश',
  'Sales and stock figures': 'बिक्री र स्टक विवरण', 'Who changed what': 'कसले के परिवर्तन गर्‍यो',
  Today: 'आज', Reviews: 'समीक्षा', Support: 'सहायता', Reports: 'रिपोर्ट', 'Support cases': 'सहायता अनुरोध', 'Reviews and questions': 'समीक्षा र प्रश्न',
  Orders: 'अर्डर', 'New orders': 'नयाँ अर्डर', 'Customer requests': 'ग्राहकका अनुरोध',
  packed: 'प्याक भयो', handed_to_courier: 'कुरियरलाई दिइयो', delivered: 'डेलिभर भयो', Products: 'सामान', Prices: 'मूल्य', Stock: 'स्टक', Purchasing: 'खरिद', History: 'इतिहास', 'Sign out': 'बाहिर निस्कनुहोस्',
  Search: 'खोज्नुहोस्', Save: 'सुरक्षित गर्नुहोस्', Add: 'थप्नुहोस्', Approve: 'स्वीकृत', Reject: 'अस्वीकार', Open: 'खोल्नुहोस्',
  'New product': 'नयाँ सामान', 'Name (English)': 'नाम (अंग्रेजी)', 'Name (Nepali)': 'नाम (नेपाली)', 'Name (Hindi)': 'नाम (हिन्दी)',
  Category: 'वर्ग', Type: 'प्रकार', Colour: 'रङ', 'Short description (English)': 'छोटो विवरण (अंग्रेजी)', Featured: 'विशेष',
  Variants: 'भेरियन्ट', 'Variant name': 'भेरियन्टको नाम', 'Not yet priced': 'मूल्य तोकिएको छैन', All: 'सबै',
  draft: 'मस्यौदा', published: 'प्रकाशित', discontinued: 'बन्द गरिएको', withdrawn: 'फिर्ता लिइएको', archived: 'संग्रहित',
  approved: 'स्वीकृत', sent: 'पठाइएको', accepted: 'आपूर्तिकर्ताले स्वीकारेको', received: 'प्राप्त', cancelled: 'रद्द',
  'New price (NPR)': 'नयाँ मूल्य (रु)', Reason: 'कारण', 'Propose price': 'मूल्य प्रस्ताव', 'Waiting for approval': 'स्वीकृति बाँकी',
  'Estimated margin': 'अनुमानित नाफा', 'On hand': 'हातमा', Reserved: 'आरक्षित', Damaged: 'बिग्रेको', Available: 'उपलब्ध',
  'Low stock': 'कम स्टक', 'Low-stock level': 'कम स्टक सीमा', 'Request adjustment': 'स्टक मिलान अनुरोध', Quantity: 'संख्या',
  count: 'गन्ती (कुल संख्या)', damage: 'बिग्रेको', loss: 'हराएको', found: 'भेटिएको', 'Recent movements': 'हालका स्टक परिवर्तन',
  'Price approvals': 'मूल्य स्वीकृति', 'Stock approvals': 'स्टक स्वीकृति', 'Orders to approve': 'स्वीकृत गर्नुपर्ने खरिद आदेश',
  'Nothing waiting': 'केही बाँकी छैन', Suppliers: 'आपूर्तिकर्ता', 'Purchase orders': 'खरिद आदेश', 'New order': 'नयाँ आदेश',
  'Supplier name': 'आपूर्तिकर्ताको नाम', Country: 'देश', 'Verification evidence': 'प्रमाणीकरणको आधार', Verify: 'प्रमाणित गर्नुहोस्',
  verified: 'प्रमाणित', unverified: 'अप्रमाणित', 'Unit cost (NPR)': 'प्रति इकाई लागत (रु)', 'Add line': 'सामान थप्नुहोस्',
  Accepted: 'स्वीकार', Rejected: 'फिर्ता', 'Record delivery': 'सामान प्राप्ति दर्ता', Next: 'अर्को', Previous: 'अघिल्लो',
  Saved: 'सुरक्षित भयो', invalid: 'प्रविष्टि जाँच गर्नुहोस्।', changed: 'अरू कसैले पहिले नै परिवर्तन गरेको छ। नयाँ विवरण हेर्नुहोस्।',
  missing: 'भेटिएन।', not_allowed: 'यो अवस्थामा गर्न मिल्दैन।', needs_price: 'प्रकाशन गर्नु अघि मूल्य स्वीकृत गर्नुहोस्।',
  pending_exists: 'यसको एउटा मूल्य प्रस्ताव पहिले नै बाँकी छ।', stock_moved: 'गन्तीपछि स्टक बदलिएको छ। फेरि गन्नुहोस्।',
  not_enough_stock: 'पर्याप्त स्टक छैन।', supplier_unverified: 'पहिले आपूर्तिकर्ता प्रमाणित गर्नुहोस्।',
  import_blocked: 'आयात नियम पुष्टि नभएसम्म विदेशी आदेश स्वीकृत हुँदैन।', empty_order: 'आदेशमा सामान थप्नुहोस्।',
  Photos: 'तस्बिर', 'Make first': 'पहिलो बनाउनुहोस्', Remove: 'हटाउनुहोस्', 'Add photo': 'तस्बिर थप्नुहोस्', 'What the photo shows': 'तस्बिरमा के छ',
  photo_too_big: 'तस्बिर ८ MB भन्दा सानो हुनुपर्छ।', bad_photo: 'कम्तीमा २०० पिक्सेलको JPG, PNG वा WebP तस्बिर राख्नुहोस्।', too_many_photos: 'एउटा सामानमा ८ वटासम्म तस्बिर।',
  over_received: 'मगाएभन्दा बढी प्राप्ति दर्ता गर्न मिल्दैन।', failed: 'सुरक्षित गर्न सकिएन।',
};
const EN: Record<string, string> = {
  same_size_twice: 'The same size or colour is listed twice.',
  same_item_twice: 'The same item is listed twice.', already_saved: 'This shipment was already saved.',
  invalid: 'Check what you entered.', changed: 'Someone else changed this first. The new values are shown.',
  missing: 'Not found.', not_allowed: 'Not possible in this state.', needs_price: 'Approve a price before publishing.',
  pending_exists: 'A price is already waiting for approval for this item.',
  stock_moved: 'Stock changed after the count. Count again.', not_enough_stock: 'Not enough stock.',
  supplier_unverified: 'Verify the supplier first.', import_blocked: 'Import orders stay blocked until the import rules are verified.',
  photo_too_big: 'The photo must be under 8 MB.', bad_photo: 'Use a JPG, PNG or WebP photo at least 200 pixels wide and tall.',
  too_many_photos: 'At most 8 photos for one product.',
  empty_order: 'Add an item to the order.', over_received: 'You cannot record more than was ordered.',
  paid_test: 'paid (test)', unpacked: 'not packed', handed_to_courier: 'handed to courier',
  address_change: 'address change', return_faulty: 'faulty item', change_of_mind: 'change of mind',
  failed: 'That could not be saved.', count: 'count (total on shelf)',
};

export async function words() {
  const { lang } = await requestLang();
  return (key: string) => (lang === 'ne' ? NE[key] : undefined) ?? EN[key] ?? key;
}
