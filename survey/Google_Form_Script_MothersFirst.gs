/**
 * Mothers First: creates the bilingual (English + Hindi) survey as a Google Form in YOUR Google account.
 * Questions follow section 6.6 of our research plan. Nothing is sent anywhere else.
 *
 * How to run (5 minutes):
 *  1. Open https://script.google.com while signed in to the team's Google account (the account holder must be 18+).
 *  2. New project -> delete the sample code -> paste this whole file -> Save.
 *  3. In the toolbar, choose the function createMothersFirstSurvey and press Run.
 *  4. Google asks you to authorise. This is your own script, so choose your account -> Advanced -> Go to the project -> Allow.
 *     (You type your own password if asked. Never share it.)
 *  5. Open "Execution log": it shows the link to share, the edit link and the responses sheet.
 *  6. Open the share link on your phone and check every page once.
 *  It also makes a second, small form for the app's anonymous mood data, with a "Weekly summary" tab.
 *  The log line "MOOD DATA FOR THE APP" holds the address and field numbers the app needs.
 *  The script also makes a "Dashboard" tab in the responses sheet: live headline numbers and charts for the judges.
 */
var SPEC = {
 "title": "Mothers First · Survey on mothers' health after childbirth (anonymous) / Mothers First · प्रसव के बाद माँ की सेहत पर सर्वे (गुमनाम)",
 "intro": "Mothers First is a student research and innovation project that supports mothers in the year after giving birth. This survey asks about your own health and care after delivery, so that our app answers real needs. Who can take part: women aged 18 or older who gave birth in the last 5 years. Time: about 8 minutes. It is ANONYMOUS: we do not ask your name, phone number or email, and you do not need to sign in. Taking part is voluntary, you can stop at any time, and most questions are optional. We report only totals and percentages, and we delete the raw answers when the project ends. This is not a medical test, and we cannot give medical advice.\n\nMothers First छात्रों का एक रिसर्च और इनोवेशन प्रोजेक्ट है, जो प्रसव के बाद के साल में माँओं की मदद करता है। यह सर्वे प्रसव के बाद आपकी अपनी सेहत और देखभाल के बारे में है, ताकि हमारा ऐप असली ज़रूरतें पूरी करे। कौन भाग ले सकता है: 18 साल या उससे ज़्यादा उम्र की महिलाएँ, जिनका प्रसव पिछले 5 सालों में हुआ हो। समय: लगभग 8 मिनट। यह गुमनाम है: हम आपका नाम, फ़ोन नंबर या ईमेल नहीं पूछते, और साइन-इन की ज़रूरत नहीं है। भाग लेना आपकी मर्ज़ी है, आप कभी भी रुक सकती हैं, और ज़्यादातर सवाल ज़रूरी नहीं हैं। हम सिर्फ़ कुल संख्या और प्रतिशत बताएँगे, और प्रोजेक्ट ख़त्म होने पर जवाब मिटा देंगे। यह कोई मेडिकल जाँच नहीं है, और हम मेडिकल सलाह नहीं दे सकते।",
 "thanks": "Thank you for helping mothers! Your thank-you code is MFTHANKS40. Enter it in the Mothers First app (Me → Survey) for 40% off your first 3 months of Premium. If you or someone you know is struggling, call Tele-MANAS on 14416 (free, 24x7). In an emergency, call 112.\n\nमाँओं की मदद के लिए धन्यवाद! आपका धन्यवाद कोड MFTHANKS40 है। Mothers First ऐप में (Me → सर्वे) डालें और प्रीमियम के पहले 3 महीनों पर 40% छूट पाएँ। अगर आप या आपकी कोई जान-पहचान वाली परेशान है, तो टेली-मानस 14416 पर कॉल करें (मुफ़्त, 24x7)। इमरजेंसी में 112 पर कॉल करें।",
 "sections": [
  {
   "key": "A",
   "title": "A. Consent and eligibility / सहमति और पात्रता",
   "questions": [
    {
     "id": "A1",
     "kind": "mc",
     "req": true,
     "title": "A1. I am 18 or older and agree to take part. / मेरी उम्र 18 साल या उससे ज़्यादा है और मैं भाग लेने के लिए सहमत हूँ।",
     "opts": [
      {
       "en": "Yes",
       "v": "Yes / हाँ"
      },
      {
       "en": "No",
       "v": "No / नहीं"
      }
     ],
     "ends": [
      "No"
     ]
    },
    {
     "id": "A2",
     "kind": "mc",
     "req": true,
     "title": "A2. When did you last give birth? / आपका पिछला प्रसव कब हुआ?",
     "opts": [
      {
       "en": "Within the last 12 months",
       "v": "Within the last 12 months / पिछले 12 महीनों में"
      },
      {
       "en": "1–2 years ago",
       "v": "1–2 years ago / 1–2 साल पहले"
      },
      {
       "en": "2–5 years ago",
       "v": "2–5 years ago / 2–5 साल पहले"
      },
      {
       "en": "More than 5 years ago, or never",
       "v": "More than 5 years ago, or never / 5 साल से ज़्यादा पहले, या कभी नहीं"
      }
     ],
     "ends": [
      "More than 5 years ago, or never"
     ]
    }
   ]
  },
  {
   "key": "B",
   "title": "B. About you / आपके बारे में",
   "questions": [
    {
     "id": "B1",
     "kind": "mc",
     "req": false,
     "title": "B1. Your age group / आपकी उम्र",
     "opts": [
      {
       "en": "18–24",
       "v": "18–24"
      },
      {
       "en": "25–29",
       "v": "25–29"
      },
      {
       "en": "30–34",
       "v": "30–34"
      },
      {
       "en": "35–39",
       "v": "35–39"
      },
      {
       "en": "40+",
       "v": "40+"
      }
     ]
    },
    {
     "id": "B2",
     "kind": "mc",
     "req": false,
     "title": "B2. Where do you live? / आप कहाँ रहती हैं?",
     "opts": [
      {
       "en": "Metro city",
       "v": "Metro city / महानगर"
      },
      {
       "en": "Smaller city or town",
       "v": "Smaller city or town / छोटा शहर या कस्बा"
      },
      {
       "en": "Village",
       "v": "Village / गाँव"
      }
     ]
    },
    {
     "id": "B2b",
     "kind": "list",
     "req": false,
     "title": "B2b. Your state or union territory / आपका राज्य या केंद्र शासित प्रदेश",
     "opts": [
      {
       "en": "Andhra Pradesh",
       "v": "Andhra Pradesh"
      },
      {
       "en": "Arunachal Pradesh",
       "v": "Arunachal Pradesh"
      },
      {
       "en": "Assam",
       "v": "Assam"
      },
      {
       "en": "Bihar",
       "v": "Bihar"
      },
      {
       "en": "Chhattisgarh",
       "v": "Chhattisgarh"
      },
      {
       "en": "Goa",
       "v": "Goa"
      },
      {
       "en": "Gujarat",
       "v": "Gujarat"
      },
      {
       "en": "Haryana",
       "v": "Haryana"
      },
      {
       "en": "Himachal Pradesh",
       "v": "Himachal Pradesh"
      },
      {
       "en": "Jharkhand",
       "v": "Jharkhand"
      },
      {
       "en": "Karnataka",
       "v": "Karnataka"
      },
      {
       "en": "Kerala",
       "v": "Kerala"
      },
      {
       "en": "Madhya Pradesh",
       "v": "Madhya Pradesh"
      },
      {
       "en": "Maharashtra",
       "v": "Maharashtra"
      },
      {
       "en": "Manipur",
       "v": "Manipur"
      },
      {
       "en": "Meghalaya",
       "v": "Meghalaya"
      },
      {
       "en": "Mizoram",
       "v": "Mizoram"
      },
      {
       "en": "Nagaland",
       "v": "Nagaland"
      },
      {
       "en": "Odisha",
       "v": "Odisha"
      },
      {
       "en": "Punjab",
       "v": "Punjab"
      },
      {
       "en": "Rajasthan",
       "v": "Rajasthan"
      },
      {
       "en": "Sikkim",
       "v": "Sikkim"
      },
      {
       "en": "Tamil Nadu",
       "v": "Tamil Nadu"
      },
      {
       "en": "Telangana",
       "v": "Telangana"
      },
      {
       "en": "Tripura",
       "v": "Tripura"
      },
      {
       "en": "Uttar Pradesh",
       "v": "Uttar Pradesh"
      },
      {
       "en": "Uttarakhand",
       "v": "Uttarakhand"
      },
      {
       "en": "West Bengal",
       "v": "West Bengal"
      },
      {
       "en": "Andaman and Nicobar Islands",
       "v": "Andaman and Nicobar Islands"
      },
      {
       "en": "Chandigarh",
       "v": "Chandigarh"
      },
      {
       "en": "Dadra and Nagar Haveli and Daman and Diu",
       "v": "Dadra and Nagar Haveli and Daman and Diu"
      },
      {
       "en": "Delhi",
       "v": "Delhi"
      },
      {
       "en": "Jammu and Kashmir",
       "v": "Jammu and Kashmir"
      },
      {
       "en": "Ladakh",
       "v": "Ladakh"
      },
      {
       "en": "Lakshadweep",
       "v": "Lakshadweep"
      },
      {
       "en": "Puducherry",
       "v": "Puducherry"
      },
      {
       "en": "Outside India",
       "v": "Outside India"
      },
      {
       "en": "Prefer not to say",
       "v": "Prefer not to say"
      }
     ]
    },
    {
     "id": "B3",
     "kind": "mc",
     "req": false,
     "title": "B3. Your work during pregnancy / गर्भावस्था के दौरान आपका काम",
     "opts": [
      {
       "en": "Full-time job",
       "v": "Full-time job / पूरे समय की नौकरी"
      },
      {
       "en": "Part-time",
       "v": "Part-time / पार्ट-टाइम"
      },
      {
       "en": "Self-employed",
       "v": "Self-employed / अपना काम"
      },
      {
       "en": "Homemaker",
       "v": "Homemaker / गृहिणी"
      },
      {
       "en": "Student",
       "v": "Student / छात्रा"
      }
     ]
    },
    {
     "id": "B4",
     "kind": "mc",
     "req": false,
     "title": "B4. Number of children / बच्चों की संख्या",
     "opts": [
      {
       "en": "1",
       "v": "1"
      },
      {
       "en": "2",
       "v": "2"
      },
      {
       "en": "3 or more",
       "v": "3 or more / 3 या ज़्यादा"
      }
     ]
    },
    {
     "id": "B5",
     "kind": "mc",
     "req": true,
     "title": "B5. Type of your most recent delivery / आपका पिछला प्रसव किस तरह हुआ?",
     "opts": [
      {
       "en": "Normal",
       "v": "Normal / सामान्य"
      },
      {
       "en": "C-section",
       "v": "C-section / सी-सेक्शन (ऑपरेशन)"
      },
      {
       "en": "Assisted (forceps or vacuum)",
       "v": "Assisted (forceps or vacuum) / सहायता से (फ़ोरसेप्स या वैक्यूम)"
      },
      {
       "en": "Prefer not to say",
       "v": "Prefer not to say / नहीं बताना चाहती"
      }
     ]
    },
    {
     "id": "B6",
     "kind": "mc",
     "req": false,
     "title": "B6. Place of delivery / प्रसव कहाँ हुआ?",
     "opts": [
      {
       "en": "Government hospital",
       "v": "Government hospital / सरकारी अस्पताल"
      },
      {
       "en": "Private hospital",
       "v": "Private hospital / प्राइवेट अस्पताल"
      },
      {
       "en": "Home",
       "v": "Home / घर पर"
      },
      {
       "en": "Other",
       "v": "Other / अन्य"
      }
     ]
    }
   ]
  },
  {
   "key": "C",
   "title": "C. Care after delivery / प्रसव के बाद देखभाल",
   "questions": [
    {
     "id": "C1",
     "kind": "mc",
     "req": true,
     "title": "C1. In the first 6 weeks after leaving hospital, how many check-ups did you have for your own health (not the baby's)? / अस्पताल से घर आने के बाद पहले 6 हफ़्तों में आपकी अपनी सेहत की (बच्चे की नहीं) कितनी जाँच हुई?",
     "opts": [
      {
       "en": "0",
       "v": "0"
      },
      {
       "en": "1",
       "v": "1"
      },
      {
       "en": "2–3",
       "v": "2–3"
      },
      {
       "en": "4 or more",
       "v": "4 or more / 4 या ज़्यादा"
      }
     ]
    },
    {
     "id": "C2",
     "kind": "mc",
     "req": false,
     "title": "C2. Did a health worker (ASHA, ANM or nurse) visit your home after delivery? / क्या प्रसव के बाद कोई स्वास्थ्य कार्यकर्ता (आशा, ANM या नर्स) आपके घर आईं?",
     "opts": [
      {
       "en": "Several times",
       "v": "Several times / कई बार"
      },
      {
       "en": "Once or twice",
       "v": "Once or twice / एक-दो बार"
      },
      {
       "en": "No",
       "v": "No / नहीं"
      },
      {
       "en": "Don't know",
       "v": "Don't know / पता नहीं"
      }
     ]
    },
    {
     "id": "C3",
     "kind": "mc",
     "req": true,
     "title": "C3. In the first year, did any doctor or health worker ask about your mood or emotional health? / पहले साल में क्या किसी डॉक्टर या स्वास्थ्य कार्यकर्ता ने आपके मूड या मन की सेहत के बारे में पूछा?",
     "opts": [
      {
       "en": "Yes",
       "v": "Yes / हाँ"
      },
      {
       "en": "No",
       "v": "No / नहीं"
      },
      {
       "en": "Don't remember",
       "v": "Don't remember / याद नहीं"
      }
     ]
    },
    {
     "id": "C4",
     "kind": "mc",
     "req": false,
     "title": "C4. After delivery, what got more attention? / प्रसव के बाद किस पर ज़्यादा ध्यान दिया गया?",
     "opts": [
      {
       "en": "Baby's health",
       "v": "Baby's health / बच्चे की सेहत"
      },
      {
       "en": "My health",
       "v": "My health / मेरी सेहत"
      },
      {
       "en": "Both equally",
       "v": "Both equally / दोनों पर बराबर"
      }
     ]
    }
   ]
  },
  {
   "key": "D",
   "title": "D. Emotional well-being (your experience, not a diagnosis) / मन की सेहत (आपका अनुभव, कोई जाँच नहीं)",
   "questions": [
    {
     "id": "D1",
     "kind": "mc",
     "req": true,
     "title": "D1. In the first year after delivery, how often did you feel sad, low or hopeless? / प्रसव के बाद पहले साल में आपको कितनी बार उदासी, मन भारी या निराशा महसूस हुई?",
     "opts": [
      {
       "en": "Never",
       "v": "Never / कभी नहीं"
      },
      {
       "en": "Sometimes",
       "v": "Sometimes / कभी-कभी"
      },
      {
       "en": "Often",
       "v": "Often / अक्सर"
      },
      {
       "en": "Most of the time",
       "v": "Most of the time / ज़्यादातर समय"
      }
     ]
    },
    {
     "id": "D2",
     "kind": "mc",
     "req": false,
     "title": "D2. How often did you feel very anxious or worried? / आपको कितनी बार बहुत घबराहट या चिंता हुई?",
     "opts": [
      {
       "en": "Never",
       "v": "Never / कभी नहीं"
      },
      {
       "en": "Sometimes",
       "v": "Sometimes / कभी-कभी"
      },
      {
       "en": "Often",
       "v": "Often / अक्सर"
      },
      {
       "en": "Most of the time",
       "v": "Most of the time / ज़्यादातर समय"
      }
     ]
    },
    {
     "id": "D3",
     "kind": "mc",
     "req": false,
     "title": "D3. How often did you have little interest or pleasure in doing things? / कितनी बार किसी काम में मन नहीं लगा या ख़ुशी नहीं मिली?",
     "opts": [
      {
       "en": "Never",
       "v": "Never / कभी नहीं"
      },
      {
       "en": "Sometimes",
       "v": "Sometimes / कभी-कभी"
      },
      {
       "en": "Often",
       "v": "Often / अक्सर"
      },
      {
       "en": "Most of the time",
       "v": "Most of the time / ज़्यादातर समय"
      }
     ]
    },
    {
     "id": "D4",
     "kind": "mc",
     "req": false,
     "title": "D4. If you felt low, whom did you talk to? / मन उदास होने पर आपने किससे बात की?",
     "opts": [
      {
       "en": "Doctor or counsellor",
       "v": "Doctor or counsellor / डॉक्टर या काउंसलर"
      },
      {
       "en": "Family or friends",
       "v": "Family or friends / परिवार या दोस्त"
      },
      {
       "en": "No one",
       "v": "No one / किसी से नहीं"
      },
      {
       "en": "I didn't feel low",
       "v": "I didn't feel low / मेरा मन उदास नहीं हुआ"
      }
     ]
    },
    {
     "id": "D5",
     "kind": "cb",
     "req": false,
     "title": "D5. What stopped you from seeking help? (tick all that apply) / मदद लेने से आपको किस बात ने रोका? (जितने लागू हों, चुनें)",
     "opts": [
      {
       "en": "Thought it was normal",
       "v": "Thought it was normal / सोचा यह सामान्य है"
      },
      {
       "en": "Didn't know where to go",
       "v": "Didn't know where to go / पता नहीं था कहाँ जाएँ"
      },
      {
       "en": "Felt embarrassed",
       "v": "Felt embarrassed / शर्म महसूस हुई"
      },
      {
       "en": "Family didn't think it was needed",
       "v": "Family didn't think it was needed / परिवार को ज़रूरी नहीं लगा"
      },
      {
       "en": "Cost",
       "v": "Cost / ख़र्च"
      },
      {
       "en": "No time",
       "v": "No time / समय नहीं था"
      },
      {
       "en": "Not applicable",
       "v": "Not applicable / लागू नहीं"
      }
     ]
    },
    {
     "id": "D6",
     "kind": "mc",
     "req": false,
     "title": "D6. Had you heard the term \"postpartum depression\" before this survey? / क्या आपने इस सर्वे से पहले \"पोस्टपार्टम डिप्रेशन\" (प्रसव के बाद का डिप्रेशन) शब्द सुना था?",
     "opts": [
      {
       "en": "Yes",
       "v": "Yes / हाँ"
      },
      {
       "en": "No",
       "v": "No / नहीं"
      }
     ]
    }
   ]
  },
  {
   "key": "E",
   "title": "E. Physical recovery / शरीर की रिकवरी",
   "questions": [
    {
     "id": "E1",
     "kind": "cb",
     "req": true,
     "title": "E1. Which of these did you experience in the first year? (tick all that apply) / पहले साल में आपको इनमें से क्या हुआ? (जितने लागू हों, चुनें)",
     "opts": [
      {
       "en": "Back pain",
       "v": "Back pain / कमर दर्द"
      },
      {
       "en": "Bulge near belly button or scar",
       "v": "Bulge near belly button or scar / नाभि या टाँकों के पास उभार"
      },
      {
       "en": "Separated tummy muscles",
       "v": "Separated tummy muscles / पेट की मांसपेशियों में गैप"
      },
      {
       "en": "Leaking urine",
       "v": "Leaking urine / पेशाब का रिसना"
      },
      {
       "en": "Pain at scar or stitches",
       "v": "Pain at scar or stitches / टाँकों या निशान में दर्द"
      },
      {
       "en": "Wound infection",
       "v": "Wound infection / घाव में इन्फ़ेक्शन"
      },
      {
       "en": "Extreme tiredness or dizziness",
       "v": "Extreme tiredness or dizziness / बहुत थकान या चक्कर"
      },
      {
       "en": "Heavy bleeding after the first weeks",
       "v": "Heavy bleeding after the first weeks / पहले हफ़्तों के बाद भी ज़्यादा ख़ून आना"
      },
      {
       "en": "High blood pressure",
       "v": "High blood pressure / हाई ब्लड प्रेशर"
      },
      {
       "en": "Breast pain or infection",
       "v": "Breast pain or infection / स्तन में दर्द या इन्फ़ेक्शन"
      },
      {
       "en": "None",
       "v": "None / इनमें से कोई नहीं"
      }
     ]
    },
    {
     "id": "E2",
     "kind": "mc",
     "req": false,
     "title": "E2. For the problems you ticked, did you see a doctor? / जो परेशानियाँ आपने चुनीं, क्या उनके लिए डॉक्टर को दिखाया?",
     "opts": [
      {
       "en": "For all",
       "v": "For all / सब के लिए"
      },
      {
       "en": "For some",
       "v": "For some / कुछ के लिए"
      },
      {
       "en": "For none",
       "v": "For none / किसी के लिए नहीं"
      },
      {
       "en": "Not applicable",
       "v": "Not applicable / लागू नहीं"
      }
     ]
    },
    {
     "id": "E3",
     "kind": "cb",
     "req": false,
     "title": "E3. Main reasons for not seeing a doctor (tick all that apply) / डॉक्टर को न दिखाने की मुख्य वजहें (जितनी लागू हों, चुनें)",
     "opts": [
      {
       "en": "Thought it was normal after delivery",
       "v": "Thought it was normal after delivery / सोचा प्रसव के बाद यह सामान्य है"
      },
      {
       "en": "No time with the baby",
       "v": "No time with the baby / बच्चे के साथ समय नहीं मिला"
      },
      {
       "en": "Cost",
       "v": "Cost / ख़र्च"
      },
      {
       "en": "Hospital too far",
       "v": "Hospital too far / अस्पताल बहुत दूर"
      },
      {
       "en": "Family advised against",
       "v": "Family advised against / परिवार ने मना किया"
      },
      {
       "en": "Felt shy",
       "v": "Felt shy / झिझक हुई"
      },
      {
       "en": "Other reason",
       "v": "Other reason / कोई और वजह"
      }
     ]
    },
    {
     "id": "E4",
     "kind": "mc",
     "req": false,
     "title": "E4. Did anyone guide you on safe exercises after delivery? / क्या प्रसव के बाद किसी ने सुरक्षित व्यायाम के बारे में बताया?",
     "opts": [
      {
       "en": "Doctor or physiotherapist",
       "v": "Doctor or physiotherapist / डॉक्टर या फ़िज़ियोथेरेपिस्ट"
      },
      {
       "en": "Online videos",
       "v": "Online videos / ऑनलाइन वीडियो"
      },
      {
       "en": "Family",
       "v": "Family / परिवार"
      },
      {
       "en": "No one",
       "v": "No one / किसी ने नहीं"
      }
     ]
    }
   ]
  },
  {
   "key": "F",
   "title": "F. Nutrition and breastfeeding / पोषण और स्तनपान",
   "questions": [
    {
     "id": "F1",
     "kind": "mc",
     "req": false,
     "title": "F1. Did you breastfeed? / क्या आपने स्तनपान कराया?",
     "opts": [
      {
       "en": "Yes, only breast milk for about 6 months",
       "v": "Yes, only breast milk for about 6 months / हाँ, लगभग 6 महीने सिर्फ़ माँ का दूध"
      },
      {
       "en": "Yes, with formula",
       "v": "Yes, with formula / हाँ, फ़ॉर्मूला दूध के साथ"
      },
      {
       "en": "Only briefly",
       "v": "Only briefly / थोड़े समय के लिए"
      },
      {
       "en": "No",
       "v": "No / नहीं"
      }
     ]
    },
    {
     "id": "F2",
     "kind": "cb",
     "req": false,
     "title": "F2. Where did your diet advice after delivery come from? (tick all that apply) / प्रसव के बाद खाने-पीने की सलाह कहाँ से मिली? (जितने लागू हों, चुनें)",
     "opts": [
      {
       "en": "Doctor or dietitian",
       "v": "Doctor or dietitian / डॉक्टर या डाइटीशियन"
      },
      {
       "en": "Mother or mother-in-law",
       "v": "Mother or mother-in-law / माँ या सास"
      },
      {
       "en": "Internet or apps",
       "v": "Internet or apps / इंटरनेट या ऐप"
      },
      {
       "en": "Anganwadi worker",
       "v": "Anganwadi worker / आंगनवाड़ी कार्यकर्ता"
      },
      {
       "en": "No one",
       "v": "No one / किसी से नहीं"
      }
     ]
    },
    {
     "id": "F3",
     "kind": "scale",
     "req": false,
     "title": "F3. How confident were you that your diet met your and your baby's needs? / आपको कितना भरोसा था कि आपका खाना आपकी और बच्चे की ज़रूरत पूरी कर रहा है?",
     "low": "Not at all / बिल्कुल नहीं",
     "high": "Very / बहुत"
    }
   ]
  },
  {
   "key": "G",
   "title": "G. Support at home / घर पर मदद",
   "questions": [
    {
     "id": "G1",
     "kind": "mc",
     "req": false,
     "title": "G1. Who helped most with baby care in the first 3 months? / पहले 3 महीनों में बच्चे की देखभाल में सबसे ज़्यादा किसने मदद की?",
     "opts": [
      {
       "en": "Husband",
       "v": "Husband / पति"
      },
      {
       "en": "Mother",
       "v": "Mother / माँ"
      },
      {
       "en": "Mother-in-law",
       "v": "Mother-in-law / सास"
      },
      {
       "en": "Other family",
       "v": "Other family / परिवार के दूसरे लोग"
      },
      {
       "en": "Paid help",
       "v": "Paid help / रखी हुई मदद"
      },
      {
       "en": "No one",
       "v": "No one / कोई नहीं"
      }
     ]
    },
    {
     "id": "G2",
     "kind": "mc",
     "req": false,
     "title": "G2. How much did your husband or partner help with night care? / रात में देखभाल में पति या साथी ने कितनी मदद की?",
     "opts": [
      {
       "en": "A lot",
       "v": "A lot / बहुत"
      },
      {
       "en": "Some",
       "v": "Some / कुछ"
      },
      {
       "en": "Very little",
       "v": "Very little / बहुत कम"
      },
      {
       "en": "Not applicable",
       "v": "Not applicable / लागू नहीं"
      }
     ]
    },
    {
     "id": "G3",
     "kind": "mc",
     "req": true,
     "title": "G3. Your average total sleep in 24 hours during the first 3 months / पहले 3 महीनों में 24 घंटों में आपकी औसत कुल नींद",
     "opts": [
      {
       "en": "Under 3 hours",
       "v": "Under 3 hours / 3 घंटे से कम"
      },
      {
       "en": "3–4 hours",
       "v": "3–4 hours / 3–4 घंटे"
      },
      {
       "en": "5–6 hours",
       "v": "5–6 hours / 5–6 घंटे"
      },
      {
       "en": "7 hours or more",
       "v": "7 hours or more / 7 घंटे या ज़्यादा"
      }
     ]
    }
   ]
  },
  {
   "key": "H",
   "title": "H. Work (only if you were employed) / काम (सिर्फ़ अगर आप नौकरी करती थीं)",
   "questions": [
    {
     "id": "H1",
     "kind": "mc",
     "req": false,
     "title": "H1. After maternity leave, did you: / मातृत्व अवकाश के बाद आपने:",
     "opts": [
      {
       "en": "Return to the same job",
       "v": "Return to the same job / उसी नौकरी पर लौटीं"
      },
      {
       "en": "Return, then leave",
       "v": "Return, then leave / लौटीं, फिर छोड़ दी"
      },
      {
       "en": "Change job",
       "v": "Change job / नौकरी बदली"
      },
      {
       "en": "Not return",
       "v": "Not return / वापस नहीं गईं"
      },
      {
       "en": "Still on leave",
       "v": "Still on leave / अभी छुट्टी पर हूँ"
      },
      {
       "en": "I was not working",
       "v": "I was not working / मैं नौकरी नहीं करती थी"
      }
     ]
    },
    {
     "id": "H2",
     "kind": "mc",
     "req": false,
     "title": "H2. Would a postpartum support benefit from your employer have helped? / क्या कंपनी की ओर से प्रसव के बाद की मदद (बेनिफ़िट) से फ़ायदा होता?",
     "opts": [
      {
       "en": "Yes, a lot",
       "v": "Yes, a lot / हाँ, बहुत"
      },
      {
       "en": "Somewhat",
       "v": "Somewhat / थोड़ा"
      },
      {
       "en": "No",
       "v": "No / नहीं"
      },
      {
       "en": "Not applicable",
       "v": "Not applicable / लागू नहीं"
      }
     ]
    }
   ]
  },
  {
   "key": "I",
   "title": "I. Apps and features / ऐप और फ़ीचर",
   "questions": [
    {
     "id": "I1",
     "kind": "mc",
     "req": false,
     "title": "I1. Did you use a pregnancy or parenting app? / क्या आपने गर्भावस्था या पेरेंटिंग का कोई ऐप इस्तेमाल किया?",
     "opts": [
      {
       "en": "Yes",
       "v": "Yes / हाँ"
      },
      {
       "en": "No",
       "v": "No / नहीं"
      }
     ]
    },
    {
     "id": "I1b",
     "kind": "short",
     "req": false,
     "title": "I1b. If yes, which app? / अगर हाँ, तो कौन-सा ऐप?"
    },
    {
     "id": "I1c",
     "kind": "mc",
     "req": false,
     "title": "I1c. If yes, did it help with your own health after delivery? / अगर हाँ, तो क्या उसने प्रसव के बाद आपकी अपनी सेहत में मदद की?",
     "opts": [
      {
       "en": "Yes",
       "v": "Yes / हाँ"
      },
      {
       "en": "A little",
       "v": "A little / थोड़ा"
      },
      {
       "en": "No",
       "v": "No / नहीं"
      }
     ]
    },
    {
     "id": "I2",
     "kind": "grid",
     "req": true,
     "title": "I2. How useful would these be? (1 = not useful, 5 = very useful) / ये कितने काम के होंगे? (1 = काम का नहीं, 5 = बहुत काम का)",
     "rows": [
      "MoodPulse: a 10-second daily mood check and a 2-minute check every 2 weeks / मूडपल्स: रोज़ 10 सेकंड की मूड जाँच और हर 2 हफ़्ते 2 मिनट की जाँच",
      "RedFlag Radar: a 2-minute weekly body check with warning signs / रेडफ़्लैग रडार: हफ़्ते में 2 मिनट की शरीर जाँच, ख़तरे के संकेतों के साथ",
      "One-tap message to my hospital when the check shows a problem / जाँच में परेशानी दिखे तो एक टैप में अस्पताल को संदेश",
      "Recovery Score: one number (0–100) for my recovery / रिकवरी स्कोर: मेरी रिकवरी के लिए एक नंबर (0–100)",
      "Daily food and protein guide for breastfeeding (ICMR) / स्तनपान के लिए रोज़ के खाने और प्रोटीन की गाइड (ICMR)",
      "Exercise plan that fits my day and work hours / मेरे दिन और काम के घंटों में फ़िट होने वाला व्यायाम प्लान",
      "Alerts to my husband or family when I need help / मदद चाहिए तो पति या परिवार को अलर्ट",
      "A care record and summary to show my doctor / डॉक्टर को दिखाने के लिए केयर रिकॉर्ड और सारांश"
     ]
    },
    {
     "id": "I3",
     "kind": "mc",
     "req": true,
     "title": "I3. Would you use a 2-minute weekly check-in? / क्या आप हफ़्ते में 2 मिनट का चेक-इन करेंगी?",
     "opts": [
      {
       "en": "Yes",
       "v": "Yes / हाँ"
      },
      {
       "en": "Maybe",
       "v": "Maybe / शायद"
      },
      {
       "en": "No",
       "v": "No / नहीं"
      }
     ]
    },
    {
     "id": "I4",
     "kind": "mc",
     "req": false,
     "title": "I4. Preferred language / पसंद की भाषा",
     "opts": [
      {
       "en": "English",
       "v": "English"
      },
      {
       "en": "Hindi",
       "v": "Hindi / हिन्दी"
      },
      {
       "en": "Other language",
       "v": "Other language / कोई और भाषा"
      }
     ]
    },
    {
     "id": "I5",
     "kind": "mc",
     "req": false,
     "title": "I5. Monthly amount you would pay for premium help (counsellor, physiotherapist) / प्रीमियम मदद (काउंसलर, फ़िज़ियोथेरेपिस्ट) के लिए आप हर महीने कितना देंगी?",
     "opts": [
      {
       "en": "₹0",
       "v": "₹0"
      },
      {
       "en": "Up to ₹99",
       "v": "Up to ₹99 / ₹99 तक"
      },
      {
       "en": "₹100–199",
       "v": "₹100–199"
      },
      {
       "en": "₹200–499",
       "v": "₹200–499"
      },
      {
       "en": "₹500 or more",
       "v": "₹500 or more / ₹500 या ज़्यादा"
      }
     ]
    },
    {
     "id": "I6",
     "kind": "mc",
     "req": false,
     "title": "I6. Would you share your check-in summary with your doctor, if you chose to? / अगर आप चाहें, तो क्या अपना चेक-इन सारांश डॉक्टर के साथ साझा करेंगी?",
     "opts": [
      {
       "en": "Yes",
       "v": "Yes / हाँ"
      },
      {
       "en": "Maybe",
       "v": "Maybe / शायद"
      },
      {
       "en": "No",
       "v": "No / नहीं"
      }
     ]
    }
   ]
  },
  {
   "key": "J",
   "title": "J. Open questions / खुले सवाल",
   "questions": [
    {
     "id": "J1",
     "kind": "para",
     "req": false,
     "title": "J1. What one thing would have made your recovery after birth easier? / कौन-सी एक चीज़ से प्रसव के बाद आपकी रिकवरी आसान हो जाती?"
    },
    {
     "id": "J2",
     "kind": "para",
     "req": false,
     "title": "J2. Anything else you'd like to tell us? / क्या आप हमें कुछ और बताना चाहेंगी?"
    }
   ]
  }
 ],
 "dashboard": {
  "kpis": [
   {
    "label": "Births by C-section",
    "mode": "eq",
    "vals": [
     "C-section / सी-सेक्शन (ऑपरेशन)"
    ],
    "excl": [],
    "head": "B5. Type of your most recent delivery / आपका पिछला प्रसव किस तरह हुआ?",
    "letter": "I"
   },
   {
    "label": "Had NO check-up for their own health in the first 6 weeks",
    "mode": "eq",
    "vals": [
     "0"
    ],
    "excl": [],
    "head": "C1. In the first 6 weeks after leaving hospital, how many check-ups did you have for your own health (not the baby's)? / अस्पताल से घर आने के बाद पहले 6 हफ़्तों में आपकी अपनी सेहत की (बच्चे की नहीं) कितनी जाँच हुई?",
    "letter": "K"
   },
   {
    "label": "Were never asked about their mood in the first year",
    "mode": "eq",
    "vals": [
     "No / नहीं"
    ],
    "excl": [],
    "head": "C3. In the first year, did any doctor or health worker ask about your mood or emotional health? / पहले साल में क्या किसी डॉक्टर या स्वास्थ्य कार्यकर्ता ने आपके मूड या मन की सेहत के बारे में पूछा?",
    "letter": "M"
   },
   {
    "label": "Felt sad or low often or most of the time",
    "mode": "eq",
    "vals": [
     "Often / अक्सर",
     "Most of the time / ज़्यादातर समय"
    ],
    "excl": [],
    "head": "D1. In the first year after delivery, how often did you feel sad, low or hopeless? / प्रसव के बाद पहले साल में आपको कितनी बार उदासी, मन भारी या निराशा महसूस हुई?",
    "letter": "O"
   },
   {
    "label": "Talked to no one when they felt low",
    "mode": "eq",
    "vals": [
     "No one / किसी से नहीं"
    ],
    "excl": [],
    "head": "D4. If you felt low, whom did you talk to? / मन उदास होने पर आपने किससे बात की?",
    "letter": "R"
   },
   {
    "label": "Had never heard the term \"postpartum depression\"",
    "mode": "eq",
    "vals": [
     "No / नहीं"
    ],
    "excl": [],
    "head": "D6. Had you heard the term \"postpartum depression\" before this survey? / क्या आपने इस सर्वे से पहले \"पोस्टपार्टम डिप्रेशन\" (प्रसव के बाद का डिप्रेशन) शब्द सुना था?",
    "letter": "T"
   },
   {
    "label": "Had a physical problem but saw a doctor for none of them",
    "mode": "eq",
    "vals": [
     "For none / किसी के लिए नहीं"
    ],
    "excl": [],
    "head": "E2. For the problems you ticked, did you see a doctor? / जो परेशानियाँ आपने चुनीं, क्या उनके लिए डॉक्टर को दिखाया?",
    "letter": "V"
   },
   {
    "label": "Slept less than 5 hours a day in the first 3 months",
    "mode": "eq",
    "vals": [
     "Under 3 hours / 3 घंटे से कम",
     "3–4 hours / 3–4 घंटे"
    ],
    "excl": [],
    "head": "G3. Your average total sleep in 24 hours during the first 3 months / पहले 3 महीनों में 24 घंटों में आपकी औसत कुल नींद",
    "letter": "AD"
   },
   {
    "label": "Working mothers who left their job or did not go back",
    "mode": "eq",
    "vals": [
     "Return, then leave / लौटीं, फिर छोड़ दी",
     "Not return / वापस नहीं गईं"
    ],
    "excl": [
     "I was not working / मैं नौकरी नहीं करती थी"
    ],
    "head": "H1. After maternity leave, did you: / मातृत्व अवकाश के बाद आपने:",
    "letter": "AE"
   },
   {
    "label": "Would use a 2-minute weekly check-in",
    "mode": "eq",
    "vals": [
     "Yes / हाँ"
    ],
    "excl": [],
    "head": "I3. Would you use a 2-minute weekly check-in? / क्या आप हफ़्ते में 2 मिनट का चेक-इन करेंगी?",
    "letter": "AR"
   },
   {
    "label": "Would pay something for premium help",
    "mode": "not",
    "vals": [
     "₹0"
    ],
    "head": "I5. Monthly amount you would pay for premium help (counsellor, physiotherapist) / प्रीमियम मदद (काउंसलर, फ़िज़ियोथेरेपिस्ट) के लिए आप हर महीने कितना देंगी?",
    "letter": "AT"
   }
  ],
  "charts": [
   {
    "title": "How mothers gave birth",
    "kind": "PIE",
    "mode": "eq",
    "labels": [
     "Normal",
     "C-section",
     "Assisted (forceps or vacuum)",
     "Prefer not to say"
    ],
    "vals": [
     "Normal / सामान्य",
     "C-section / सी-सेक्शन (ऑपरेशन)",
     "Assisted (forceps or vacuum) / सहायता से (फ़ोरसेप्स या वैक्यूम)",
     "Prefer not to say / नहीं बताना चाहती"
    ],
    "head": "B5. Type of your most recent delivery / आपका पिछला प्रसव किस तरह हुआ?",
    "letter": "I"
   },
   {
    "title": "Check-ups for her OWN health in the first 6 weeks",
    "kind": "COLUMN",
    "mode": "eq",
    "labels": [
     "0",
     "1",
     "2–3",
     "4 or more"
    ],
    "vals": [
     "0",
     "1",
     "2–3",
     "4 or more / 4 या ज़्यादा"
    ],
    "head": "C1. In the first 6 weeks after leaving hospital, how many check-ups did you have for your own health (not the baby's)? / अस्पताल से घर आने के बाद पहले 6 हफ़्तों में आपकी अपनी सेहत की (बच्चे की नहीं) कितनी जाँच हुई?",
    "letter": "K"
   },
   {
    "title": "How often she felt sad or low in the first year",
    "kind": "COLUMN",
    "mode": "eq",
    "labels": [
     "Never",
     "Sometimes",
     "Often",
     "Most of the time"
    ],
    "vals": [
     "Never / कभी नहीं",
     "Sometimes / कभी-कभी",
     "Often / अक्सर",
     "Most of the time / ज़्यादातर समय"
    ],
    "head": "D1. In the first year after delivery, how often did you feel sad, low or hopeless? / प्रसव के बाद पहले साल में आपको कितनी बार उदासी, मन भारी या निराशा महसूस हुई?",
    "letter": "O"
   },
   {
    "title": "Problems in the first year (number of mothers)",
    "kind": "BAR",
    "mode": "contains",
    "labels": [
     "Back pain",
     "Bulge near belly button or scar",
     "Separated tummy muscles",
     "Leaking urine",
     "Pain at scar or stitches",
     "Wound infection",
     "Extreme tiredness or dizziness",
     "Heavy bleeding after the first weeks",
     "High blood pressure",
     "Breast pain or infection",
     "None"
    ],
    "vals": [
     "Back pain / कमर दर्द",
     "Bulge near belly button or scar / नाभि या टाँकों के पास उभार",
     "Separated tummy muscles / पेट की मांसपेशियों में गैप",
     "Leaking urine / पेशाब का रिसना",
     "Pain at scar or stitches / टाँकों या निशान में दर्द",
     "Wound infection / घाव में इन्फ़ेक्शन",
     "Extreme tiredness or dizziness / बहुत थकान या चक्कर",
     "Heavy bleeding after the first weeks / पहले हफ़्तों के बाद भी ज़्यादा ख़ून आना",
     "High blood pressure / हाई ब्लड प्रेशर",
     "Breast pain or infection / स्तन में दर्द या इन्फ़ेक्शन",
     "None / इनमें से कोई नहीं"
    ],
    "head": "E1. Which of these did you experience in the first year? (tick all that apply) / पहले साल में आपको इनमें से क्या हुआ? (जितने लागू हों, चुनें)",
    "letter": "U"
   },
   {
    "title": "What stopped her from seeking help (number of mothers)",
    "kind": "BAR",
    "mode": "contains",
    "labels": [
     "Thought it was normal",
     "Didn't know where to go",
     "Felt embarrassed",
     "Family didn't think it was needed",
     "Cost",
     "No time",
     "Not applicable"
    ],
    "vals": [
     "Thought it was normal / सोचा यह सामान्य है",
     "Didn't know where to go / पता नहीं था कहाँ जाएँ",
     "Felt embarrassed / शर्म महसूस हुई",
     "Family didn't think it was needed / परिवार को ज़रूरी नहीं लगा",
     "Cost / ख़र्च",
     "No time / समय नहीं था",
     "Not applicable / लागू नहीं"
    ],
    "head": "D5. What stopped you from seeking help? (tick all that apply) / मदद लेने से आपको किस बात ने रोका? (जितने लागू हों, चुनें)",
    "letter": "S"
   },
   {
    "title": "Would she use a 2-minute weekly check-in?",
    "kind": "PIE",
    "mode": "eq",
    "labels": [
     "Yes",
     "Maybe",
     "No"
    ],
    "vals": [
     "Yes / हाँ",
     "Maybe / शायद",
     "No / नहीं"
    ],
    "head": "I3. Would you use a 2-minute weekly check-in? / क्या आप हफ़्ते में 2 मिनट का चेक-इन करेंगी?",
    "letter": "AR"
   }
  ],
  "features": {
   "title": "How useful each Mothers First feature would be (average, 1–5)",
   "rows": [
    {
     "label": "MoodPulse: a 10-second daily mood check and a 2-minute check every 2 weeks",
     "head": "I2. How useful would these be? (1 = not useful, 5 = very useful) / ये कितने काम के होंगे? (1 = काम का नहीं, 5 = बहुत काम का) [MoodPulse: a 10-second daily mood check and a 2-minute check every 2 weeks / मूडपल्स: रोज़ 10 सेकंड की मूड जाँच और हर 2 हफ़्ते 2 मिनट की जाँच]",
     "letter": "AJ"
    },
    {
     "label": "RedFlag Radar: a 2-minute weekly body check with warning signs",
     "head": "I2. How useful would these be? (1 = not useful, 5 = very useful) / ये कितने काम के होंगे? (1 = काम का नहीं, 5 = बहुत काम का) [RedFlag Radar: a 2-minute weekly body check with warning signs / रेडफ़्लैग रडार: हफ़्ते में 2 मिनट की शरीर जाँच, ख़तरे के संकेतों के साथ]",
     "letter": "AK"
    },
    {
     "label": "One-tap message to my hospital when the check shows a problem",
     "head": "I2. How useful would these be? (1 = not useful, 5 = very useful) / ये कितने काम के होंगे? (1 = काम का नहीं, 5 = बहुत काम का) [One-tap message to my hospital when the check shows a problem / जाँच में परेशानी दिखे तो एक टैप में अस्पताल को संदेश]",
     "letter": "AL"
    },
    {
     "label": "Recovery Score: one number (0–100) for my recovery",
     "head": "I2. How useful would these be? (1 = not useful, 5 = very useful) / ये कितने काम के होंगे? (1 = काम का नहीं, 5 = बहुत काम का) [Recovery Score: one number (0–100) for my recovery / रिकवरी स्कोर: मेरी रिकवरी के लिए एक नंबर (0–100)]",
     "letter": "AM"
    },
    {
     "label": "Daily food and protein guide for breastfeeding (ICMR)",
     "head": "I2. How useful would these be? (1 = not useful, 5 = very useful) / ये कितने काम के होंगे? (1 = काम का नहीं, 5 = बहुत काम का) [Daily food and protein guide for breastfeeding (ICMR) / स्तनपान के लिए रोज़ के खाने और प्रोटीन की गाइड (ICMR)]",
     "letter": "AN"
    },
    {
     "label": "Exercise plan that fits my day and work hours",
     "head": "I2. How useful would these be? (1 = not useful, 5 = very useful) / ये कितने काम के होंगे? (1 = काम का नहीं, 5 = बहुत काम का) [Exercise plan that fits my day and work hours / मेरे दिन और काम के घंटों में फ़िट होने वाला व्यायाम प्लान]",
     "letter": "AO"
    },
    {
     "label": "Alerts to my husband or family when I need help",
     "head": "I2. How useful would these be? (1 = not useful, 5 = very useful) / ये कितने काम के होंगे? (1 = काम का नहीं, 5 = बहुत काम का) [Alerts to my husband or family when I need help / मदद चाहिए तो पति या परिवार को अलर्ट]",
     "letter": "AP"
    },
    {
     "label": "A care record and summary to show my doctor",
     "head": "I2. How useful would these be? (1 = not useful, 5 = very useful) / ये कितने काम के होंगे? (1 = काम का नहीं, 5 = बहुत काम का) [A care record and summary to show my doctor / डॉक्टर को दिखाने के लिए केयर रिकॉर्ड और सारांश]",
     "letter": "AQ"
    }
   ]
  }
 }
};

function createMothersFirstSurvey() {
  var form = FormApp.create(SPEC.title);
  form.setDescription(SPEC.intro)
      .setConfirmationMessage(SPEC.thanks)
      .setCollectEmail(false)
      .setProgressBar(true)
      .setShowLinkToRespondAgain(false)
      .setAllowResponseEdits(false)
      .setLimitOneResponsePerUser(false);   // so nobody has to sign in
  // Anonymous: no email, no Google sign-in (each call is skipped if this account doesn't offer it)
  try { form.setEmailCollectionType(FormApp.EmailCollectionType.DO_NOT_COLLECT); } catch (e) {}
  try { form.setRequireLogin(false); } catch (e) {}
  try { form.setPublishingSummary(false); } catch (e) {}

  var pages = {};      // section key -> page break item
  var navigation = []; // questions whose answer decides the next page

  SPEC.sections.forEach(function (sec, si) {
    if (si === 0) form.addSectionHeaderItem().setTitle(sec.title);
    else pages[sec.key] = form.addPageBreakItem().setTitle(sec.title);

    sec.questions.forEach(function (q) {
      // A2 gets its own page, so that both eligibility questions can end the survey
      if (q.id === 'A2') form.addPageBreakItem().setTitle(sec.title);
      var item = addQuestion(form, q);
      if (q.ends || q.skipTo) navigation.push({ item: item, q: q });
    });
  });

  // Navigation is set last, once every page exists
  navigation.forEach(function (n) {
    var mc = n.item;
    mc.setChoices(n.q.opts.map(function (o) {
      if (n.q.ends && n.q.ends.indexOf(o.en) >= 0) return mc.createChoice(o.v, FormApp.PageNavigationType.SUBMIT);
      if (n.q.skipTo && n.q.skipFor.indexOf(o.en) >= 0) return mc.createChoice(o.v, pages[n.q.skipTo]);
      return mc.createChoice(o.v, FormApp.PageNavigationType.CONTINUE);
    }));
  });

  // Make sure the form is open for answers (newer Google accounts create forms unpublished)
  try { if (form.setPublished) form.setPublished(true); } catch (e) { Logger.log('Publish it from the Publish button: ' + e); }
  try { form.setAcceptingResponses(true); } catch (e) { /* older behaviour: already accepting */ }

  // A Google Sheet that collects every response (export it later for the analysis workbook)
  var sheetUrl = '(link a sheet from the Responses tab)';
  try {
    var ss = SpreadsheetApp.create('Mothers First survey responses');
    form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
    sheetUrl = ss.getUrl();
    try { buildDashboard(SpreadsheetApp.openById(ss.getId()), form); } catch (e) { Logger.log('Dashboard not made: ' + e); }
  } catch (e) { Logger.log('Could not create the responses sheet: ' + e); }

  var link = form.getPublishedUrl();
  try { link = form.shortenFormUrl(link); } catch (e) { /* the long link works too */ }
  Logger.log('SHARE THIS LINK (and make a QR code from it): ' + link);
  Logger.log('EDIT THE FORM: ' + form.getEditUrl());
  Logger.log('RESPONSES SHEET: ' + sheetUrl);
  Logger.log('Questions created: ' + form.getItems().length + ' items');

  // The second, small form: where the app sends anonymous mood data (only from mothers who switch it on)
  try { createMothersFirstMoodData(); } catch (e) { Logger.log('Mood data form not made: ' + e); }
}

/* ---------------- Anonymous mood data from the app ----------------
 * The app posts one row per day (and per 2-week mood check) for mothers who turn on
 * "Share my mood anonymously". No name, phone, notes or answers: only the fields below. */
var MOOD_FIELDS = [
  ['id', 'Random code (not a name)'], ['date', 'Date'], ['week', 'Week after birth'], ['type', 'Record type'],
  ['mood', 'Mood (great / okay / low / verylow / over)'], ['sleep', 'Sleep (hours)'], ['band', 'Mood check result (green / amber / high)'],
  ['del', 'Delivery (Normal / C-section)'], ['lang', 'App language'], ['v', 'App version']
];
function createMothersFirstMoodData() {
  var form = FormApp.create('Mothers First · Anonymous mood data from the app');
  form.setDescription('Filled in by the Mothers First app, not by people. Only mothers who turn on "Share my mood anonymously" send data. '
    + 'Each row is one day or one 2-week mood check: a random code, the date, the week after birth, the mood and sleep. No name, phone, notes or answers.')
      .setConfirmationMessage('Thank you.').setProgressBar(false).setShowLinkToRespondAgain(false);
  try { form.setCollectEmail(false); } catch (e) { /* not needed */ }
  try { form.setEmailCollectionType(FormApp.EmailCollectionType.DO_NOT_COLLECT); } catch (e) { /* older accounts */ }
  try { form.setRequireLogin(false); } catch (e) { /* personal accounts never require it */ }
  try { form.setLimitOneResponsePerUser(false); } catch (e) { /* default */ }
  var items = MOOD_FIELDS.map(function (f) { return form.addTextItem().setTitle(f[1]); });
  try { if (form.setPublished) form.setPublished(true); } catch (e) { Logger.log('Publish the mood data form from its Publish button: ' + e); }
  try { form.setAcceptingResponses(true); } catch (e) { /* already open */ }

  // The app needs each question's entry number: read them from a pre-filled link
  var r = form.createResponse();
  items.forEach(function (it, i) { r.withItemResponse(it.createResponse('F' + i)); });
  var pre = r.toPrefilledUrl(), ids = {};
  MOOD_FIELDS.forEach(function (f, i) { var m = pre.match(new RegExp('(entry\\.\\d+)=F' + i + '(&|$)')); if (m) ids[f[0]] = m[1]; });

  var sheetUrl = '(link a sheet from the Responses tab)';
  try {
    var ss = SpreadsheetApp.create('Mothers First mood data (anonymous)');
    form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
    sheetUrl = ss.getUrl();
    try { buildMoodSummary(SpreadsheetApp.openById(ss.getId())); } catch (e) { Logger.log('Weekly summary not made: ' + e); }
  } catch (e) { Logger.log('Could not create the mood data sheet: ' + e); }

  var post = form.getPublishedUrl().replace(/\/viewform.*$/, '/formResponse');
  Logger.log('MOOD DATA SHEET: ' + sheetUrl);
  Logger.log('MOOD DATA FOR THE APP: ' + JSON.stringify({ url: post, f: ids }));
}

function buildMoodSummary(ss) {
  SpreadsheetApp.flush();
  var resp = ss.getSheets().filter(function (sh) { try { return !!sh.getFormUrl(); } catch (e) { return false; } })[0] || ss.getSheets()[0];
  var R = "'" + resp.getName().replace(/'/g, "''") + "'!";
  var col = function (c) { return R + c + '2:' + c + '5000'; };
  var sh = ss.getSheetByName('Weekly summary') || ss.insertSheet('Weekly summary');
  sh.clear(); sh.setHiddenGridlines(true);
  sh.getRange('A1').setValue('Mothers First · Mood by week after birth (live, anonymous)').setFontSize(16).setFontWeight('bold').setFontColor('#6C2323');
  sh.getRange('A2').setValue('Mothers sharing:'); sh.getRange('B2').setFormula('=COUNTUNIQUE(' + col('B') + ')');
  sh.getRange('C2').setValue('Records:'); sh.getRange('D2').setFormula('=COUNTA(' + col('B') + ')');
  sh.getRange(4, 1, 1, 7).setValues([['Week after birth', 'Daily moods', 'Low or worse', '% low or worse', 'Average sleep (h)', 'Mood checks', 'Amber or high']])
    .setFontWeight('bold').setBackground('#F3D9D6').setFontColor('#6C2323');
  for (var w = 1; w <= 52; w++) {
    var row = 4 + w, wk = '(TO_TEXT(' + col('D') + ')="' + w + '")', day = '(' + col('E') + '="Daily mood")', chk = '(' + col('E') + '="2-week mood check")';
    var F = col('F'), G = col('G');
    sh.getRange(row, 1).setValue(w);
    sh.getRange(row, 2).setFormula('=SUMPRODUCT(' + wk + '*' + day + ')');
    sh.getRange(row, 3).setFormula('=SUMPRODUCT(' + wk + '*' + day + '*((' + F + '="low")+(' + F + '="verylow")+(' + F + '="over")))');
    sh.getRange(row, 4).setFormula('=IF(B' + row + '=0,"–",C' + row + '/B' + row + ')').setNumberFormat('0%');
    sh.getRange(row, 5).setFormula('=IFERROR(SUMPRODUCT(' + wk + '*' + day + '*(' + G + '<>"")*IFERROR(VALUE(TO_TEXT(' + G + ')),0))/SUMPRODUCT(' + wk + '*' + day + '*(' + G + '<>"")),"–")').setNumberFormat('0.0');
    sh.getRange(row, 6).setFormula('=SUMPRODUCT(' + wk + '*' + chk + ')');
    sh.getRange(row, 7).setFormula('=SUMPRODUCT(' + wk + '*' + chk + '*(' + col('H') + '<>"green"))');
  }
  sh.setColumnWidth(1, 150);
  try {
    var ch = sh.newChart().asColumnChart().addRange(sh.getRange('A4:A20')).addRange(sh.getRange('D4:D20'))
      .setOption('title', '% of days logged as Low or worse, by week after birth').setOption('colors', ['#A0304A']).setOption('legend', { position: 'none' })
      .setPosition(4, 9, 0, 0).build();
    sh.insertChart(ch);
  } catch (e) { Logger.log('Chart not made: ' + e); }
  ss.setActiveSheet(sh);
}

function addQuestion(form, q) {
  var item;
  switch (q.kind) {
    case 'mc':
      item = form.addMultipleChoiceItem().setTitle(q.title).setChoiceValues(values(q));
      break;
    case 'cb':
      item = form.addCheckboxItem().setTitle(q.title).setChoiceValues(values(q));
      break;
    case 'list':
      item = form.addListItem().setTitle(q.title).setChoiceValues(values(q));
      break;
    case 'scale':
      item = form.addScaleItem().setTitle(q.title).setBounds(1, 5).setLabels(q.low, q.high);
      break;
    case 'grid':
      item = form.addGridItem().setTitle(q.title).setRows(q.rows).setColumns(['1', '2', '3', '4', '5']);
      break;
    case 'short':
      item = form.addTextItem().setTitle(q.title);
      break;
    default:
      item = form.addParagraphTextItem().setTitle(q.title);
  }
  if (q.req) item.setRequired(true);
  return item;
}

function values(q) { return q.opts.map(function (o) { return o.v; }); }

// ---------------------------------------------------------------- live dashboard for the judges
function buildDashboard(ss, form) {
  SpreadsheetApp.flush();
  var resp = null;
  ss.getSheets().forEach(function (sh) { try { if (sh.getFormUrl()) resp = sh; } catch (e) {} });
  if (!resp) resp = ss.getSheets()[0];
  var head = resp.getRange(1, 1, 1, Math.max(1, resp.getLastColumn())).getValues()[0];
  var R = "'" + resp.getName().replace(/'/g, "''") + "'!";
  function col(d) {                       // find the column by its question title; fall back to the planned letter
    var i = head.indexOf(d.head);
    if (i < 0) for (var j = 0; j < head.length; j++) if (String(head[j]).indexOf(d.head.split(' / ')[0]) === 0 && (d.head.indexOf('[') < 0 || String(head[j]).indexOf(d.head.slice(d.head.lastIndexOf('['))) > 0)) { i = j; break; }
    var letter = i >= 0 ? colLetter(i) : d.letter;
    return R + letter + '2:' + letter;
  }
  function q(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }
  function count(rng, v, mode) {
    if (mode === 'contains') return 'SUMPRODUCT(--ISNUMBER(SEARCH(' + q(v) + ',' + rng + ')))';
    return 'SUMPRODUCT(--(TO_TEXT(' + rng + ')=' + q(v) + '))';
  }
  var sh = ss.getSheetByName('Dashboard') || ss.insertSheet('Dashboard', 0);
  sh.clear(); sh.setHiddenGridlines(true);
  sh.setColumnWidth(1, 520); sh.setColumnWidth(2, 110); sh.setColumnWidth(3, 120);
  var D = SPEC.dashboard;
  sh.getRange('A1').setValue('Mothers First · Survey results (live)').setFontSize(20).setFontWeight('bold').setFontColor('#6C2323');
  sh.getRange('A2').setValue('Anonymous survey of mothers who gave birth in the last 5 years. This page updates by itself with every new response.').setFontColor('#6E4B4B');
  sh.getRange('A4').setValue('Responses so far').setFontWeight('bold');
  sh.getRange('B4').setFormula('=COUNTA(' + R + 'A2:A)').setFontSize(18).setFontWeight('bold').setFontColor('#A0304A');
  sh.getRange('A6:C6').setValues([['What mothers told us', '% of answers', 'Answers']]).setFontWeight('bold').setBackground('#F3D9D6');
  D.kpis.forEach(function (k, i) {
    var r = 7 + i, rng = col(k), ans = '(COUNTA(' + rng + ')' + (k.excl || []).map(function (v) { return '-' + count(rng, v, 'eq'); }).join('') + ')';
    var n = k.mode === 'not' ? '(' + ans + '-' + count(rng, k.vals[0], 'eq') + ')' : k.vals.map(function (v) { return count(rng, v, k.mode); }).join('+');
    sh.getRange(r, 1).setValue(k.label);
    sh.getRange(r, 2).setFormula('=IF(' + ans + '=0,"–",(' + n + ')/' + ans + ')').setNumberFormat('0%').setFontWeight('bold').setFontColor('#A0304A');
    sh.getRange(r, 3).setFormula('=' + ans);
  });
  // chart data lives in columns F onwards; each chart sits below the table
  var dataCol = 6, chartRow = 9 + D.kpis.length, colors = ['#A0304A', '#009489', '#BF6F00', '#5B5BD6', '#8A6A6A', '#B58A8A', '#CDB6B6'];
  D.charts.forEach(function (c, ci) {
    var rng = col(c), top = 1;
    sh.getRange(top, dataCol, 1, 2).setValues([[c.title, 'Mothers']]).setFontWeight('bold');
    c.vals.forEach(function (v, i) {
      sh.getRange(top + 1 + i, dataCol).setValue(c.labels[i]);
      sh.getRange(top + 1 + i, dataCol + 1).setFormula('=' + count(rng, v, c.mode));
    });
    var data = sh.getRange(top, dataCol, c.vals.length + 1, 2);
    var b = sh.newChart().addRange(data).setPosition(chartRow + Math.floor(ci / 2) * 20, 1 + (ci % 2) * 2, ci % 2 ? 10 : 0, 0)
      .setOption('title', c.title).setOption('legend', { position: c.kind === 'PIE' ? 'right' : 'none' }).setOption('width', 560).setOption('height', 360)
      .setNumHeaders(1);
    if (c.kind === 'PIE') b = b.asPieChart().setOption('pieHole', 0.45).setOption('colors', colors);
    else if (c.kind === 'COLUMN') b = b.asColumnChart().setOption('colors', ['#A0304A']);
    else b = b.asBarChart().setOption('colors', ['#A0304A']);
    sh.insertChart(b.build());
    dataCol += 3;
  });
  // feature usefulness averages
  var F = D.features, top2 = 1;
  sh.getRange(top2, dataCol, 1, 2).setValues([[F.title, 'Average']]).setFontWeight('bold');
  F.rows.forEach(function (r, i) {
    var rng = col(r);
    sh.getRange(top2 + 1 + i, dataCol).setValue(r.label);
    sh.getRange(top2 + 1 + i, dataCol + 1).setFormula('=IFERROR(AVERAGE(' + rng + '),0)').setNumberFormat('0.0');
  });
  var fchart = sh.newChart().addRange(sh.getRange(top2, dataCol, F.rows.length + 1, 2)).asBarChart()
    .setPosition(chartRow + Math.ceil(D.charts.length / 2) * 20, 1, 0, 0).setOption('title', F.title).setOption('legend', { position: 'none' })
    .setOption('colors', ['#009489']).setOption('width', 1140).setOption('height', 420).setOption('hAxis', { minValue: 0, maxValue: 5 }).setNumHeaders(1);
  sh.insertChart(fchart.build());
  ss.setActiveSheet(sh);
}

function colLetter(i) { var s = ''; i += 1; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
