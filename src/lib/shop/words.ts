import 'server-only';
import { requestLang } from '../request-lang';

// [English, Nepali, Hindi]. Nepali and Hindi are drafts for owner review.
const W: Record<string, [string, string, string]> = {
  cart: ['Cart', 'कार्ट', 'कार्ट'], wishlist: ['Wishlist', 'मनपर्ने सूची', 'विशलिस्ट'], compare: ['Compare', 'तुलना', 'तुलना'],
  orders: ['My orders', 'मेरा अर्डर', 'मेरे ऑर्डर'], add: ['Add to cart', 'कार्टमा राख्नुहोस्', 'कार्ट में डालें'],
  save: ['Save', 'सुरक्षित गर्नुहोस्', 'सहेजें'], saved: ['Saved. Tap to remove', 'सुरक्षित। हटाउन थिच्नुहोस्', 'सहेजा गया। हटाने के लिए दबाएँ'],
  quantity: ['Quantity', 'संख्या', 'मात्रा'], remove: ['Remove', 'हटाउनुहोस्', 'हटाएँ'], update: ['Update', 'अद्यावधिक', 'अपडेट'],
  total: ['Total', 'जम्मा', 'कुल'], freeDelivery: ['Free delivery in Kathmandu Valley, 1 to 3 working days (estimate).', 'काठमाडौं उपत्यकामा निःशुल्क डेलिभरी, १ देखि ३ कार्य दिन (अनुमान)।', 'काठमांडू घाटी में मुफ़्त डिलीवरी, 1 से 3 कार्य दिवस (अनुमान)।'],
  conditions: ['Cancel free until packed. Return within 7 days if unused, with tags and packaging. Opened earphones, innerwear, swimwear and personal care cannot be returned unless faulty.', 'प्याक नहुन्जेल निःशुल्क रद्द। प्रयोग नगरिएको, ट्याग र प्याकेजिङसहित ७ दिनभित्र फिर्ता। खोलिएको इयरफोन, भित्री वस्त्र, पौडी पोशाक र व्यक्तिगत हेरचाह सामान खराब नभए फिर्ता हुँदैन।', 'पैक होने तक मुफ़्त रद्द करें। बिना इस्तेमाल, टैग और पैकेजिंग के साथ 7 दिन में वापसी। खुले ईयरफ़ोन, अंतर्वस्त्र, स्विमवियर और पर्सनल केयर सामान ख़राब न हो तो वापस नहीं होंगे।'],
  checkout: ['Checkout', 'चेकआउट', 'चेकआउट'], empty: ['Nothing here yet.', 'अहिले केही छैन।', 'अभी कुछ नहीं है।'],
  contact: ['Mobile number or email', 'मोबाइल नम्बर वा इमेल', 'मोबाइल नंबर या ईमेल'], sendCode: ['Send code', 'कोड पठाउनुहोस्', 'कोड भेजें'],
  code: ['6-digit code', '६ अंकको कोड', '6 अंकों का कोड'], verify: ['Verify', 'प्रमाणित गर्नुहोस्', 'पुष्टि करें'],
  testCode: ['Test mode: your code is', 'परीक्षण: तपाईंको कोड', 'परीक्षण: आपका कोड'], name: ['Full name', 'पूरा नाम', 'पूरा नाम'],
  district: ['District', 'जिल्ला', 'ज़िला'], address: ['Street, area and landmark', 'टोल, क्षेत्र र चिनारी', 'गली, इलाका और पहचान चिह्न'],
  place: ['Place order', 'अर्डर गर्नुहोस्', 'ऑर्डर करें'], noPayment: ['Ordering is not available yet.', 'अर्डर अझै उपलब्ध छैन।', 'ऑर्डर अभी उपलब्ध नहीं है।'],
  order: ['Order', 'अर्डर', 'ऑर्डर'], paySuccess: ['Test payment: succeed', 'परीक्षण भुक्तानी: सफल', 'परीक्षण भुगतान: सफल'],
  payFail: ['Test payment: fail', 'परीक्षण भुक्तानी: असफल', 'परीक्षण भुगतान: असफल'], heldUntil: ['Items are held until', 'सामान यतिन्जेल राखिन्छ', 'सामान इस समय तक रोका गया है'],
  cancelOrder: ['Cancel order', 'अर्डर रद्द गर्नुहोस्', 'ऑर्डर रद्द करें'], request: ['Send request', 'अनुरोध पठाउनुहोस्', 'अनुरोध भेजें'],
  reason: ['Reason or new address', 'कारण वा नयाँ ठेगाना', 'कारण या नया पता'], findOrder: ['Find an order from another device', 'अर्को उपकरणको अर्डर खोज्नुहोस्', 'दूसरे डिवाइस का ऑर्डर खोजें'],
  orderNumber: ['Order number', 'अर्डर नम्बर', 'ऑर्डर नंबर'], open: ['Open order', 'अर्डर खोल्नुहोस्', 'ऑर्डर खोलें'],
  share: ['Create share link', 'सेयर लिंक बनाउनुहोस्', 'शेयर लिंक बनाएँ'], stopShare: ['Stop sharing', 'सेयर बन्द गर्नुहोस्', 'शेयर बंद करें'],
  shareLink: ['Anyone with this link can see your list:', 'यो लिंक भएको जोसुकैले सूची देख्न सक्छ:', 'इस लिंक वाला कोई भी आपकी सूची देख सकता है:'],
  notShared: ['This list is no longer shared.', 'यो सूची अब सेयर गरिएको छैन।', 'यह सूची अब साझा नहीं है।'],
  notProvided: ['Not provided', 'उपलब्ध गराइएको छैन', 'नहीं दिया गया'], price: ['Price', 'मूल्य', 'कीमत'], availability: ['Availability', 'उपलब्धता', 'उपलब्धता'],
  returnable: ['Can be returned within 7 days', '७ दिनभित्र फिर्ता गर्न सकिन्छ', '7 दिन में वापसी हो सकती है'],
  notReturnable: ['Returns only if faulty or not as described', 'खराब वा विवरणअनुसार नभए मात्र फिर्ता', 'केवल ख़राब या विवरण से अलग होने पर वापसी'],
  done: ['Done', 'भयो', 'हो गया'],
  pending_confirmation: ['Waiting for payment', 'भुक्तानी बाँकी', 'भुगतान बाकी'], confirmed: ['Confirmed', 'पक्का भयो', 'पुष्टि हो गई'],
  processing: ['Processing', 'तयारीमा', 'प्रक्रिया में'], completed: ['Completed', 'सम्पन्न', 'पूरा'], cancelled: ['Cancelled', 'रद्द', 'रद्द'],
  awaiting: ['Not paid', 'भुक्तानी बाँकी', 'भुगतान बाकी'], paid_test: ['Paid (test)', 'भुक्तानी भयो (परीक्षण)', 'भुगतान हुआ (परीक्षण)'],
  refund_due: ['Refund due', 'फिर्ता दिनुपर्ने', 'रिफ़ंड बाकी'], not_paid: ['No payment taken', 'भुक्तानी लिइएन', 'कोई भुगतान नहीं लिया'],
  unpacked: ['Not packed', 'प्याक भएको छैन', 'पैक नहीं हुआ'], packed: ['Packed', 'प्याक भयो', 'पैक हो गया'],
  handed_to_courier: ['With courier', 'कुरियरमा', 'कूरियर के पास'], delivered: ['Delivered', 'डेलिभर भयो', 'डिलीवर हो गया'], failed: ['Delivery failed', 'डेलिभरी असफल', 'डिलीवरी विफल'],
  cancel: ['Cancellation', 'रद्द', 'रद्दीकरण'], address_change: ['Change address', 'ठेगाना बदल्ने', 'पता बदलें'],
  return_faulty: ['Faulty or not as described', 'खराब वा विवरणअनुसार छैन', 'ख़राब या विवरण से अलग'], exchange: ['Size or colour exchange', 'साइज वा रङ साट्ने', 'साइज़ या रंग बदलें'],
  change_of_mind: ['Return: changed my mind', 'फिर्ता: मन बदलियो', 'वापसी: मन बदल गया'],
  pending: ['Waiting', 'बाँकी', 'लंबित'], accepted: ['Accepted', 'स्वीकृत', 'स्वीकृत'], rejected: ['Rejected', 'अस्वीकृत', 'अस्वीकृत'],
  e_invalid: ['Check what you entered.', 'प्रविष्टि जाँच गर्नुहोस्।', 'अपनी प्रविष्टि जाँचें।'],
  e_bad_contact: ['Enter a Nepal mobile number or an email.', 'नेपाली मोबाइल नम्बर वा इमेल लेख्नुहोस्।', 'नेपाल का मोबाइल नंबर या ईमेल लिखें।'],
  e_limit: ['That is more than the limit for this product.', 'यो सामानको सीमाभन्दा बढी भयो।', 'यह इस सामान की सीमा से अधिक है।'],
  e_unavailable: ['An item is no longer available.', 'एउटा सामान अब उपलब्ध छैन।', 'एक सामान अब उपलब्ध नहीं है।'],
  e_out_of_stock: ['There is not enough stock.', 'पर्याप्त स्टक छैन।', 'पर्याप्त स्टॉक नहीं है।'],
  e_price_changed: ['A price changed. Check the new total.', 'मूल्य बदलियो। नयाँ जम्मा हेर्नुहोस्।', 'कीमत बदल गई। नया कुल देखें।'],
  e_not_verified: ['Verify your number or email first.', 'पहिले नम्बर वा इमेल प्रमाणित गर्नुहोस्।', 'पहले नंबर या ईमेल की पुष्टि करें।'],
  e_wrong_code: ['Wrong or expired code.', 'कोड गलत वा म्याद सकियो।', 'कोड गलत या समाप्त।'],
  e_too_many: ['Too many codes. Try again later.', 'धेरै पटक भयो। पछि प्रयास गर्नुहोस्।', 'बहुत बार हो गया। बाद में कोशिश करें।'],
  e_not_allowed: ['That is not possible for this order now.', 'यो अर्डरमा अहिले मिल्दैन।', 'इस ऑर्डर पर अभी संभव नहीं।'],
  e_not_returnable: ['This order is outside the return rules. Use “faulty” if something is wrong.', 'फिर्ता नियमभित्र पर्दैन। खराब भए “खराब” रोज्नुहोस्।', 'वापसी नियम में नहीं आता। ख़राबी हो तो “ख़राब” चुनें।'],
  e_missing: ['Not found.', 'भेटिएन।', 'नहीं मिला।'], e_empty: ['Your cart is empty.', 'कार्ट खाली छ।', 'कार्ट खाली है।'],
  e_compare_full: ['You can compare three products.', 'तीनवटा सामान मात्र तुलना गर्न सकिन्छ।', 'तीन सामान तक तुलना कर सकते हैं।'],
  e_failed: ['That did not work. Try again.', 'भएन। फेरि प्रयास गर्नुहोस्।', 'नहीं हुआ। फिर कोशिश करें।'],
};

export async function shopWords() {
  const { lang } = await requestLang();
  const i = { en: 0, ne: 1, hi: 2 }[lang];
  return (key: string) => W[key]?.[i] ?? key;
}
