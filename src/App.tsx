import React, { useState, useEffect, useRef, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  signInWithCustomToken, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  onSnapshot 
} from 'firebase/firestore';
import {
  Flame, Trophy, Sparkles, BookOpen, MessageCircle, Tv, 
  Volume2, CheckCircle2, XCircle, RotateCcw, ArrowRight, 
  Coffee, GraduationCap, Heart, ShoppingBag, Film, 
  Utensils, Compass, Users, Send, Brain, Play, 
  ExternalLink, RefreshCw, ChevronRight, Zap, Check, 
  Mountain, Mic, Square, Bell, Mail, Key, UserCheck, 
  LogOut, History, Sliders, Ear, AudioLines, Clock, Wand2
} from 'lucide-react';

// --- FIREBASE BAŞLATMA ---
const firebaseConfig = typeof __firebase_config !== 'undefined' 
  ? JSON.parse(__firebase_config) 
  : null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'ciao-nehir-bolzano';

let app = null;
let auth = null;
let db = null;

if (firebaseConfig) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (e) {
    console.error("Firebase init error:", e);
  }
}

// --- DİZİ KARIŞTIRMA YARDIMCISI (FISHER-YATES SHUFFLE) ---
const shuffleArray = (array) => {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

// --- GEMINI API YARDIMCILARI (SOHBET, TELAFFUZ & DİNAMİK SORU ÜRETİMİ) ---
const callGeminiAI = async (userMessage, level, scenarioContext, chatHistory, customApiKey = "", partnerName = "Marco") => {
  const apiKey = customApiKey || "";
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  const partnerDesc = partnerName === "Giulia"
    ? "Giulia (21 yaşında, Bolzano'da unibz'de Sanat ve Tasarım okuyan çok enerjik, modayı ve sinemayı seven İtalyan kız arkadaş)"
    : "Marco (22 yaşında, Bolzano'da unibz'de okuyan, dağ yürüyüşlerini, aperitivo yapmayı ve kahveyi seven samimi İtalyan arkadaş)";

  const systemInstruction = `Sen ${partnerDesc}.
Konuştuğun kişi Nehir: Türkiye'den Bolzano'ya Erasmus için gelmiş, şu anki İtalyanca seviyesi ${level}.
Senaryo/Konu: ${scenarioContext}.

GÖREVİN:
1. Nehir'in yazdığı veya mikrofondan söylediği İtalyanca mesaja doğal, samimi, genç işi İtalyanca bir cevap ver (seviyesi ${level}'ye uygun olsun).
2. Nehir'in mesajında gramer, kelime veya telaffuz kaynaklı yazım hatası varsa çok nazik ve teşvik edici bir dille Türkçe olarak kısa bir düzeltme yap ("correction" alanında). Hata yoksa "Harika! Çok doğal söyledin!" gibi kısa bir övgü yaz.
3. Nehir'in sohbeti devam ettirebilmesi için ona İtalyanca kısa bir ipucu/örnek cevap önerisi sun ("suggestion" alanında).
4. Mesajda geçen önemli 1 İtalyanca kelime/kalıbı ve Türkçe anlamını ("keyPhrase" alanında) çıkar.

SADECE aşağıdaki JSON formatında yanıt ver:
{
  "replyIt": "İtalyanca samimi cevabın",
  "replyTr": "Cevabının Türkçe çevirisi",
  "correction": "Türkçe gramer/doğallık geri bildirimi",
  "suggestion": "Nehir'in söyleyebileceği örnek bir sonraki İtalyanca cümle",
  "keyPhrase": "Önemli İtalyanca kalıp = Türkçe anlamı"
}`;

  const contents = [
    ...chatHistory.slice(-6).map(m => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: m.sender === 'user' ? m.text : m.replyIt }]
    })),
    { role: 'user', parts: [{ text: userMessage }] }
  ];

  const payload = {
    contents,
    systemInstruction: { parts: [{ text: systemInstruction }] },
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          replyIt: { type: "STRING" },
          replyTr: { type: "STRING" },
          correction: { type: "STRING" },
          suggestion: { type: "STRING" },
          keyPhrase: { type: "STRING" }
        },
        required: ["replyIt", "replyTr", "correction", "suggestion", "keyPhrase"]
      }
    }
  };

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('API Error');
      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (rawText) return JSON.parse(rawText);
    } catch (err) {
      if (attempt === 2) {
        return {
          replyIt: "Che bello sentirti Nehir! Raccontami di più, come ti trovi qui a Bolzano?",
          replyTr: "Seni duymak ne güzel Nehir! Bana daha fazlasını anlat, Bolzano'da nasıl gidiyor?",
          correction: "Harika gidiyorsun! Pratik yapmaya devam et.",
          suggestion: "Mi piace tantissimo Bolzano, le montagne sono stupende!",
          keyPhrase: "Mi piace tantissimo = Çok hoşuma gidiyor"
        };
      }
      await new Promise(r => setTimeout(r, 1000 * Math.pow(2, attempt)));
    }
  }
};

// --- GEMINI DİNAMİK YENİ SORU ÜRETİCİ (SINIRSIZ ÇEŞİTLİLİK) ---
const generateFreshExerciseWithGemini = async (level, categoryId, existingTitles, customApiKey = "") => {
  const apiKey = customApiKey || "";
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  const categoryMap = {
    all: 'Bolzano Erasmus günlük hayatı (kafe, üniversite, arkadaşlık, yemek, alışveriş, tren seyahati, sinema, ev hayatı)',
    kafe: 'Bolzano kafeleri, aperitivo, pastane ve bar kültürü',
    okul: 'Bolzano Üniversitesi (unibz), dersler, sınavlar, kütüphane ve hocalarla iletişim',
    arkadaslik: 'İtalyan ve Erasmus arkadaşlarla tanışma, plan yapma, parti ve sohbet',
    yemek: 'İtalyan ve Güney Tirol mutfağı, restoran siparişi, market ve dondurma',
    alisveris: 'Bolzano Portici sokaklarında mağaza, pazar, eczane ve kıyafet alışverişi',
    seyahat: 'İtalya trenleri (Trenitalia), Dolomitler teleferik, Verona/Venedik/Milano gezileri',
    sinema: 'İtalyan sineması, konserler, müzeler ve hafta sonu etkinlikleri',
    aile: 'Ev arkadaşları (coinquilini), kira/fatura ve aileyle görüntülü konuşma'
  };

  const types = ['dialogue', 'reading', 'fill'];
  const chosenType = types[Math.floor(Math.random() * types.length)];
  const randomSeed = Math.floor(Math.random() * 100000);

  const prompt = `Sen yaratıcı bir İtalyanca öğretmenisin. Bolzano'da Erasmus yapan Türk öğrenci Nehir için ${level} seviyesinde, "${categoryMap[categoryId] || categoryMap.all}" konusunda YEPYENİ, özgün ve eğlenceli 1 adet İtalyanca alıştırma üret (Rastgelelik kodu: ${randomSeed}).

Daha önce sorulan şu başlıklardan TAMAMEN FARKLI bir konu seç:
${existingTitles.slice(-15).join(' | ')}

Alıştırma türü "${chosenType}" olsun:
- Eğer "dialogue" ise: "speaker", "speakerLine" (İtalyanca), "speakerTr" (Türkçe) alanlarını doldur.
- Eğer "reading" ise: "messageBox" içinde "sender", "time", "text" (3-4 cümlelik gerçekçi İtalyanca WhatsApp/Instagram mesajı veya ilan) doldur.
- Eğer "fill" ise: "sentenceBefore" ve "sentenceAfter" alanlarını doldur (aradaki boşluğa seçeneklerden biri gelecek).

Seçenekler ("options") 3 adet olsun: 1 tanesi doğru ("isCorrect": true), 2 tanesi mantıklı ama yanlış veya komik çeldirici ("isCorrect": false). Her şık için Türkçe açıklayıcı "feedback" yaz.

SADECE geçerli JSON döndür.`;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 1.0,
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          category: { type: "STRING" },
          level: { type: "STRING" },
          type: { type: "STRING" },
          title: { type: "STRING" },
          context: { type: "STRING" },
          speaker: { type: "STRING" },
          speakerLine: { type: "STRING" },
          speakerTr: { type: "STRING" },
          messageSender: { type: "STRING" },
          messageTime: { type: "STRING" },
          messageText: { type: "STRING" },
          sentenceBefore: { type: "STRING" },
          sentenceAfter: { type: "STRING" },
          question: { type: "STRING" },
          options: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                text: { type: "STRING" },
                isCorrect: { type: "BOOLEAN" },
                feedback: { type: "STRING" }
              },
              required: ["text", "isCorrect", "feedback"]
            }
          }
        },
        required: ["title", "context", "question", "options"]
      }
    }
  };

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!response.ok) return null;
    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;
    const parsed = JSON.parse(rawText);

    if (!Array.isArray(parsed.options) || parsed.options.length < 2) return null;

    return {
      id: `ai-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      category: categoryId === 'all' ? 'arkadaslik' : categoryId,
      level,
      type: chosenType,
      title: parsed.title,
      context: parsed.context,
      speaker: parsed.speaker || 'Sofia (Bolzano)',
      speakerLine: parsed.speakerLine || 'Ciao Nehir! Come va oggi?',
      speakerTr: parsed.speakerTr || 'Selam Nehir! Bugün nasıl gidiyor?',
      messageBox: chosenType === 'reading' ? {
        sender: parsed.messageSender || 'Luca (unibz)',
        time: parsed.messageTime || '16:20',
        text: parsed.messageText || parsed.speakerLine || ''
      } : undefined,
      sentenceBefore: parsed.sentenceBefore || 'Oggi a Bolzano voglio ',
      sentenceAfter: parsed.sentenceAfter || ' con i miei amici.',
      question: parsed.question,
      options: parsed.options,
      isAiGenerated: true
    };
  } catch (e) {
    return null;
  }
};

// --- GEMINI TELAFFUZ VE FONETİK ANALİZİ ---
const analyzePronunciationWithGemini = async (targetText, spokenText, wrongWords, customApiKey = "") => {
  const apiKey = customApiKey || "";
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  const prompt = `Sen İtalyanca diksiyon ve fonetik koçusun. Öğrencin Nehir (Türk) şu İtalyanca cümleyi sesli okumaya çalıştı:
Hedef Cümle: "${targetText}"
Mikrofonun Algıladığı: "${spokenText || '(Ses net algılanamadı)'}"
Hatalı/Eksik Kelimeler: ${wrongWords.length > 0 ? wrongWords.join(', ') : 'Yok'}

Nehir'e çok kısa, samimi ve pratik Türkçe fonetik ipucu ver:
- Özellikle İtalyanca ses kurallarına değin (örneğin: "gn" -> "ny" gibi okunur, "gli" -> "lyi", "ce/ci" -> "çe/çi", "che/chi" -> "ke/ki", "scia/scio" -> "şa/şo", çift ünsüzlerin vurgusu veya kelimedeki vurgu hecesi).
- Hata yoksa Nehir'i öv ve doğal ritmi hakkında kısa bir tüyo ver.
Maksimum 2-3 kısa cümle yaz, doğrudan Türkçe açıklama döndür.`;

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "Kelimeleri hece hece, İtalyanca sesli harfleri net vurgulayarak tekrar dene!";
  } catch (e) {
    return "İpucu: İtalyancada 'c' harfi e/i önünde 'ç', 'ch' ise 'k' okunur. Hoparlörden dinleyip ritmi yakalayarak tekrar dene!";
  }
};

// --- ZENGİN İÇERİK VERİTABANI ---
const CATEGORIES = [
  { id: 'kafe', title: 'Kafe & Aperitivo', subtitle: 'Piazza Walther’de bir Spritz!', icon: Coffee, color: 'from-amber-500 to-orange-600', textCol: 'text-orange-700', borderCol: 'border-orange-200' },
  { id: 'okul', title: 'Üniversite (unibz)', subtitle: 'Kampüs, dersler ve kütüphane', icon: GraduationCap, color: 'from-emerald-500 to-teal-600', textCol: 'text-emerald-700', borderCol: 'border-emerald-200' },
  { id: 'arkadaslik', title: 'Arkadaşlık & Sosyalleşme', subtitle: 'Erasmus ekibiyle tanışma', icon: Users, color: 'from-blue-500 to-indigo-600', textCol: 'text-blue-700', borderCol: 'border-blue-200' },
  { id: 'yemek', title: 'İtalyan & Tirol Mutfağı', subtitle: 'Gelato, pizza ve canederli', icon: Utensils, color: 'from-rose-500 to-red-600', textCol: 'text-rose-700', borderCol: 'border-rose-200' },
  { id: 'alisveris', title: 'Alışveriş & Pazar', subtitle: 'Portici sokaklarında gezinti', icon: ShoppingBag, color: 'from-purple-500 to-violet-600', textCol: 'text-purple-700', borderCol: 'border-purple-200' },
  { id: 'seyahat', title: 'Seyahat & Dolomitler', subtitle: 'Trenle Verona, Venedik ve dağlar', icon: Compass, color: 'from-cyan-500 to-sky-600', textCol: 'text-cyan-700', borderCol: 'border-cyan-200' },
  { id: 'sinema', title: 'Sinema & Eğlence', subtitle: 'Film gecesi ve konserler', icon: Film, color: 'from-fuchsia-500 to-pink-600', textCol: 'text-fuchsia-700', borderCol: 'border-fuchsia-200' },
  { id: 'aile', title: 'Aile & Ev Hayatı', subtitle: 'Ev arkadaşları ve aile sohbetleri', icon: Heart, color: 'from-lime-600 to-green-700', textCol: 'text-lime-700', borderCol: 'border-lime-200' }
];

const VOCABULARY_DECK = [
  { id: 'v1', category: 'kafe', level: 'A2', it: 'Facciamo aperitivo?', phonetic: 'Faç-ÇA-mo a-pe-ri-Tİ-vo', tr: 'Aperitivo yapalım mı? (Akşamüstü içki & atıştırmalık)', example: 'Stasera facciamo aperitivo in Piazza Walther?', emoji: '🍹' },
  { id: 'v2', category: 'kafe', level: 'A2', it: 'Un caffè macchiato, per favore', phonetic: 'Un kaf-FE mak-KİA-to per fa-VO-re', tr: 'Bir espresso macchiato lütfen', example: 'Buongiorno! Vorrei un caffè macchiato, per favore.', emoji: '☕' },
  { id: 'v3', category: 'kafe', level: 'B1', it: 'Offro io stavolta!', phonetic: 'OF-fro İ-o sta-VOL-ta', tr: 'Bu sefer benden / Ben ısmarlıyorum!', example: 'Metti via il portafoglio, offro io stavolta!', emoji: '💸' },
  { id: 'v4', category: 'kafe', level: 'B2', it: 'Fare quattro chiacchiere', phonetic: 'FA-re KVAT-tro KİAK-kie-re', tr: 'İki lafın belini kırmak / Sohbet etmek', example: 'Ci vediamo al bar per fare quattro chiacchiere.', emoji: '🗣️' },
  { id: 'v5', category: 'okul', level: 'A2', it: 'Quando inizia la lezione?', phonetic: 'KVAN-do i-NİT-sya la let-SYO-ne', tr: 'Ders ne zaman başlıyor?', example: 'Scusa, sai quando inizia la lezione di design?', emoji: '📚' },
  { id: 'v6', category: 'okul', level: 'A2', it: 'Prendere appunti', phonetic: 'PREN-de-re ap-PUN-ti', tr: 'Not almak', example: 'In classe prendo sempre appunti sul tablet.', emoji: '📝' },
  { id: 'v7', category: 'okul', level: 'B1', it: 'Superare un esame', phonetic: 'Su-pe-RA-re un e-ZA-me', tr: 'Bir sınavı geçmek', example: 'Ho studiato tanto e ho superato l’esame!', emoji: '🎓' },
  { id: 'v8', category: 'okul', level: 'C1', it: 'Dare una mano con la tesi', phonetic: 'DA-re U-na MA-no kon la TE-zi', tr: 'Tez konusunda yardım etmek', example: 'Il professore mi ha dato una mano con la ricerca.', emoji: '🤝' },
  { id: 'v9', category: 'arkadaslik', level: 'A2', it: 'Che bello conoscerti!', phonetic: 'Ke BEL-lo ko-NO-şer-ti', tr: 'Seninle tanışmak ne güzel!', example: 'Ciao Nehir, sono Giulia! Che bello conoscerti!', emoji: '✨' },
  { id: 'v10', category: 'arkadaslik', level: 'A2', it: 'Usciamo stasera?', phonetic: 'U-ŞA-mo sta-SE-ra', tr: 'Bu akşam dışarı çıkalım mı?', example: 'Hai impegni o usciamo stasera con gli altri?', emoji: '🌙' },
  { id: 'v11', category: 'arkadaslik', level: 'B1', it: 'Andare d’accordo', phonetic: 'An-DA-re dak-KOR-do', tr: 'İyi anlaşmak', example: 'Io e la mia coinquilina andiamo molto d’accordo.', emoji: '🫶' },
  { id: 'v12', category: 'arkadaslik', level: 'B2', it: 'Sulla stessa lunghezza d’onda', phonetic: 'SUL-la STES-sa lun-GET-sa DON-da', tr: 'Aynı frekansta olmak', example: 'Appena ci siamo conosciuti, eravamo sulla stessa lunghezza d’onda.', emoji: '📡' },
  { id: 'v13', category: 'yemek', level: 'A2', it: 'Il conto, per favore', phonetic: 'İl KON-to per fa-VO-re', tr: 'Hesap lütfen', example: 'Scusi, possiamo avere il conto, per favore?', emoji: '🧾' },
  { id: 'v14', category: 'yemek', level: 'A2', it: 'È davvero squisito!', phonetic: 'E dav-VE-ro skvi-Zİ-to', tr: 'Gerçekten enfes / çok lezzetli!', example: 'Questo gelato al pistacchio è davvero squisito!', emoji: '🍨' },
  { id: 'v15', category: 'yemek', level: 'B1', it: 'Avere l’acquolina in bocca', phonetic: 'A-VE-re lak-kvo-Lİ-na in BOK-ka', tr: 'Ağzı sulanmak', example: 'Solo a guardare questa pizza ho l’acquolina in bocca.', emoji: '🍕' },
  { id: 'v16', category: 'alisveris', level: 'A2', it: 'Posso provarlo?', phonetic: 'POS-so pro-VAR-lo', tr: 'Bunu deneyebilir miyim?', example: 'Mi piace questo maglione, posso provarlo?', emoji: '🧥' },
  { id: 'v17', category: 'alisveris', level: 'B1', it: 'Fare un affare', phonetic: 'FA-re un af-FA-re', tr: 'Çok uyguna almak / Karlı alışveriş yapmak', example: 'Con i saldi sotto i Portici ho fatto un vero affare!', emoji: '🛍️' },
  { id: 'v18', category: 'seyahat', level: 'A2', it: 'Il treno è in ritardo', phonetic: 'İl TRE-no e in ri-TAR-do', tr: 'Tren gecikti / rötar yaptı', example: 'Purtroppo il treno per Verona è in ritardo di dieci minuti.', emoji: '🚆' },
  { id: 'v19', category: 'seyahat', level: 'B1', it: 'Mozzafiato', phonetic: 'Mot-sa-FYA-to', tr: 'Nefes kesici', example: 'La vista sulle Dolomiti è semplicemente mozzafiato!', emoji: '🏔️' },
  { id: 'v20', category: 'sinema', level: 'A2', it: 'Andiamo al cinema?', phonetic: 'An-DYA-mo al Çİ-ne-ma', tr: 'Sinemaya gidelim mi?', example: 'C’è un nuovo film italiano, andiamo al cinema?', emoji: '🎬' },
  { id: 'v21', category: 'sinema', level: 'B1', it: 'In lingua originale', phonetic: 'İn LİN-gva o-ri-ci-NA-le', tr: 'Orijinal dilinde', example: 'Preferisco guardare i film in lingua originale con i sottotitoli.', emoji: '🍿' },
  { id: 'v22', category: 'aile', level: 'A2', it: 'Mi manca la mia famiglia', phonetic: 'Mi MAN-ka la Mİ-a fa-MİL-ya', tr: 'Ailemi özlüyorum', example: 'Ogni tanto mi manca la mia famiglia, ma li chiamo spesso.', emoji: '🏡' },
  { id: 'v23', category: 'aile', level: 'B1', it: 'Sentirsi a casa', phonetic: 'Sen-TİR-si a KA-za', tr: 'Evinde hissetmek', example: 'Grazie a voi mi sento già a casa qui a Bolzano.', emoji: '💛' }
];

// --- 32 ÇEŞİTLİ SENARYO HAVUZU (TÜM KATEGORİLER & SEVİYELER) ---
const INITIAL_EXERCISES_DB = [
  // KAFE & APERITIVO (4)
  {
    id: 'ex1', category: 'kafe', level: 'A2', type: 'dialogue',
    title: 'Piazza Walther’de Sabah Kahvesi',
    context: 'Sabah ders öncesi Bolzano merkezdeki bir kafeye girdin. Barista gülümseyerek soruyor:',
    speaker: 'Barista Luca',
    speakerLine: 'Buongiorno ragazza! Cosa ti preparo stamattina?',
    speakerTr: 'Günaydın genç bayan! Bu sabah sana ne hazırlayayım?',
    question: 'Sütlü bir espresso (macchiato) ve kruvasan (cornetto) istemek için en doğal cevap hangisi?',
    options: [
      { text: 'Vorrei un caffè macchiato e un cornetto alla crema, per favore.', isCorrect: true, feedback: 'Mükemmel! İtalya’da kruvasana "cornetto" denir ve "Vorrei..." çok kibar bir kalıptır.' },
      { text: 'Io mangiare caffè e pane dolce adesso.', isCorrect: false, feedback: 'Anlaşılır ama çok robotik! İstek belirtirken "Vorrei..." (İsterdim) kalıbını kullanmalıyız.' },
      { text: 'Dammi subito una pizza grande!', isCorrect: false, feedback: 'Sabah 8’de kafede büyük boy pizza istemek baristayı biraz şaşırtabilir 😄' }
    ]
  },
  {
    id: 'ex2', category: 'kafe', level: 'B1', type: 'reading',
    title: 'WhatsApp Mesajı: Aperitivo Planı',
    context: 'İtalyan arkadaşın Giulia’dan gelen mesajı oku:',
    messageBox: {
      sender: 'Giulia (unibz)', time: '17:45',
      text: 'Ciao Nehir! Abbiamo appena finito lezione. Io e Marco andiamo al bar vicino al ponte Talvera per un Hugo Spritz. Ti unisci a noi verso le sei? Offriamo noi il primo giro perché sei nuova qui!'
    },
    question: 'Giulia neden ilk tur içkileri kendilerinin ısmarlayacağını söylüyor?',
    options: [
      { text: 'Nehir Bolzano’da yeni olduğu için hoş geldin jesti olarak', isCorrect: true, feedback: 'Harika okudun! "perché sei nuova qui" = çünkü burada yenisin.' },
      { text: 'Nehir’in doğum günü olduğu için', isCorrect: false, feedback: 'Metinde doğum gününden bahsedilmiyor, burada yeni olduğu için ısmarlıyorlar.' },
      { text: 'Kafede tüm içecekler bedava olduğu için', isCorrect: false, feedback: 'Hayır, "Offriamo noi il primo giro" (İlk turu biz ısmarlıyoruz) diyor.' }
    ]
  },
  {
    id: 'ex11', category: 'kafe', level: 'A2', type: 'dialogue',
    title: 'Öğleden Sonra Gelato Molası',
    context: 'Bolzano’da ünlü bir dondurmacıya girdin. Görevli hangi külahı ve kaç top istediğini soruyor:',
    speaker: 'Gelataio',
    speakerLine: 'Ciao! Cono o coppetta? Quali gusti preferisci oggi?',
    speakerTr: 'Selam! Külah mı kap mı? Bugün hangi aromaları tercih edersin?',
    question: 'Kapta Antep fıstıklı ve çilekli dondurma istediğini nasıl söylersin?',
    options: [
      { text: 'Prendo una coppetta media con pistacchio e fragola, grazie!', isCorrect: true, feedback: 'Harika! "Coppetta" (kap) ve "cono" (külah) İtalya’nın en temel iki kelimesidir.' },
      { text: 'Voglio due scarpe di cioccolato caldo.', isCorrect: false, feedback: 'Ayakkabı değil dondurma istiyoruz Nehir 😄 ("scarpe" = ayakkabı).' },
      { text: 'Non mi piace il freddo, dammi una zuppa.', isCorrect: false, feedback: 'Dondurmacıda çorba ("zuppa") bulmak biraz zor!' }
    ]
  },
  {
    id: 'ex13', category: 'kafe', level: 'B2', type: 'fill',
    title: 'Hesabı Bölüşme Teklifi (Alla romana)',
    context: 'Kafede arkadaşlarınla hesabı herkesin kendi yediğini ödeyeceği şekilde bölüşmeyi teklif ediyorsun:',
    sentenceBefore: 'Ragazzi, per me va benissimo fare ',
    sentenceAfter: ', così ognuno paga quello che ha preso!',
    question: 'İtalyancada "hesabı bölüşmek / Alman usulü ödemek" deyimi hangisidir?',
    options: [
      { text: 'alla romana', isCorrect: true, feedback: 'Harika kültürel bilgi! İtalya’da hesabı bölüşmeye "fare alla romana" denir.' },
      { text: 'alla finestra', isCorrect: false, feedback: '"alla finestra" pencerede anlamına gelir.' },
      { text: 'alla stazione', isCorrect: false, feedback: '"alla stazione" istasyonda anlamına gelir.' }
    ]
  },

  // ÜNİVERSİTE UNIBZ (4)
  {
    id: 'ex3', category: 'okul', level: 'A2', type: 'dialogue',
    title: 'unibz Kütüphanesinde Yer Bulma',
    context: 'Sınav haftası! Kütüphanede boş masa arıyorsun ve yanındaki öğrenciye soruyorsun:',
    speaker: 'Matteo',
    speakerLine: 'Ciao! Scusa, stavi cercando un posto? Qui accanto a me è libero!',
    speakerTr: 'Selam! Pardon, yer mi arıyordun? Yanımdaki yer boş!',
    question: 'Teşekkür edip oturmak istediğini nasıl söylersin?',
    options: [
      { text: 'Grazie mille! È libero anche per tutto il pomeriggio?', isCorrect: true, feedback: 'Süper! "Çok teşekkürler! Tüm öğleden sonra boyunca da boş mu?" çok doğal bir soru.' },
      { text: 'No, io non sono un libro.', isCorrect: false, feedback: 'Küçük bir kelime karışıklığı oldu ("libero" = boş/özgür, "libro" = kitap).' },
      { text: 'Arrivederci, non mi piace studiare.', isCorrect: false, feedback: 'Matteo sana yer teklif etmişti, hemen kaçmayalım 😅' }
    ]
  },
  {
    id: 'ex4', category: 'okul', level: 'B2', type: 'fill',
    title: 'Grup Projesi Sunumu',
    context: 'Hocaya sunumun hazır olduğunu kibar ve akıcı bir İtalyanca ile söylüyorsun:',
    sentenceBefore: 'Professore, abbiamo lavorato sodo e siamo pronti a ',
    sentenceAfter: ' il nostro progetto alla classe.',
    question: 'Boşluğa hangi fiil en uygun şekilde gelir?',
    options: [
      { text: 'presentare', isCorrect: true, feedback: 'Kesinlikle! "presentare il progetto" = projeyi sunmak.' },
      { text: 'mangiare', isCorrect: false, feedback: 'Projeyi yemek istemeyiz değil mi? 😄' },
      { text: 'dormire', isCorrect: false, feedback: 'Sunum sırasında uyumak pek iyi bir not getirmez!' }
    ]
  },
  {
    id: 'ex14', category: 'okul', level: 'A2', type: 'reading',
    title: 'Ders Saati Değişikliği Duyurusu',
    context: 'Üniversite öğrenci grubundan gelen mesajı oku:',
    messageBox: {
      sender: 'Rappresentante Studenti', time: '08:30',
      text: 'Attenzione! La lezione di oggi delle 10:00 è stata spostata all’aula D1.02 perché c’è un convegno nell’aula magna. Ci vediamo lì tra mezz’ora!'
    },
    question: 'Ders neden D1.02 sınıfına taşınmış?',
    options: [
      { text: 'Büyük salonda (aula magna) bir konferans olduğu için', isCorrect: true, feedback: 'Doğru! "convegno" = konferans/sempozyum.' },
      { text: 'Profesör hasta olduğu için', isCorrect: false, feedback: 'Metinde profesörün hastalığından bahsedilmiyor.' },
      { text: 'Kütüphane kapalı olduğu için', isCorrect: false, feedback: 'Hayır, büyük salondaki konferans nedeniyle sınıf değişmiş.' }
    ]
  },
  {
    id: 'ex15', category: 'okul', level: 'B1', type: 'dialogue',
    title: 'Öğrenci İşlerinde Erasmus Belgesi',
    context: 'Erasmus Learning Agreement belgeni onaylatmak için sekreterliğe gittin:',
    speaker: 'Segreteria Studenti',
    speakerLine: 'Buongiorno! Hai già caricato il modulo firmato sul portale online?',
    speakerTr: 'Günaydın! İmzalı formu online portala yükledin mi?',
    question: 'Dün akşam yüklediğini ama bir damga gerektiğini nasıl söylersin?',
    options: [
      { text: 'Sì, l’ho caricato ieri sera, ma mi serve anche il timbro dell’ufficio.', isCorrect: true, feedback: 'Harika! "timbro" = damga/mühür, bürokraside çok işine yarayacak.' },
      { text: 'No, ho mangiato il computer stamattina.', isCorrect: false, feedback: 'Bilgisayarı yemek pek iyi bir fikir değil 😄' },
      { text: 'Il treno parte dal binario tre.', isCorrect: false, feedback: 'Burası tren istasyonu değil öğrenci işleri!' }
    ]
  },

  // ARKADAŞLIK & SOSYALLEŞME (4)
  {
    id: 'ex5', category: 'arkadaslik', level: 'A2', type: 'dialogue',
    title: 'Erasmus Welcome Party',
    context: 'Yeni tanıştığın İtalyan bir öğrenci nereli olduğunu soruyor:',
    speaker: 'Chiara',
    speakerLine: 'Che bello il tuo accento! Di dove sei esattamente?',
    speakerTr: 'Aksanın ne güzel! Tam olarak nerelisin?',
    question: 'Nehir kendini nasıl tanıtmalı?',
    options: [
      { text: 'Sono turca, vengo dalla Turchia! Sono qui a Bolzano per l’Erasmus.', isCorrect: true, feedback: 'Harika! Hem milliyetini hem de geliş amacını akıcı bir şekilde söyledin.' },
      { text: 'Sono Turchia e abito in pasta.', isCorrect: false, feedback: 'Milliyet söylerken "Sono turca" (kadınlar için) veya "Vengo dalla Turchia" deriz.' },
      { text: 'Non lo so, forse domani.', isCorrect: false, feedback: 'Nereli olduğunu bilmiyor olamazsın Nehir! 😄' }
    ]
  },
  {
    id: 'ex12', category: 'arkadaslik', level: 'B1', type: 'fill',
    title: 'Hafta Sonu Buluşma Saati',
    context: 'Arkadaşlarınla Piazza Erbe’de buluşmak için saat belirliyorsunuz:',
    sentenceBefore: 'Perfetto, allora ci ',
    sentenceAfter: ' davanti alla fontana alle sette e mezza!',
    question: 'Boşluğa "görüşürüz / buluşuruz" anlamına gelen fiil hangisi?',
    options: [
      { text: 'vediamo', isCorrect: true, feedback: 'Süper! "Ci vediamo" = Görüşürüz / Buluşuruz.' },
      { text: 'perdiamo', isCorrect: false, feedback: '"Ci perdiamo" kayboluruz anlamına gelir, aman kaybolmayalım!' },
      { text: 'laviamo', isCorrect: false, feedback: '"Ci laviamo" yıkanırız anlamına gelir 😄' }
    ]
  },
  {
    id: 'ex16', category: 'arkadaslik', level: 'A2', type: 'reading',
    title: 'Instagram Hikayesine Yanıt',
    context: 'Sınıf arkadaşın Lorenzo Talvera nehri kenarında yürüyüş fotoğrafı paylaşmış:',
    messageBox: {
      sender: 'Lorenzo', time: '15:10',
      text: 'Che giornata splendida oggi lungo il fiume Talvera! Qualcuno vuole venire a fare una passeggiata o prendere un caffè al parco verso le cinque?'
    },
    question: 'Lorenzo saat beşe doğru ne yapmak istiyor?',
    options: [
      { text: 'Yürüyüş yapmak veya parkta kahve içmek', isCorrect: true, feedback: 'Tam isabet! "fare una passeggiata" = yürüyüş yapmak.' },
      { text: 'Kütüphanede sabaha kadar ders çalışmak', isCorrect: false, feedback: 'Hava çok güzel olduğu için dışarı çıkmak istiyor.' },
      { text: 'Venedik’e gece treniyle gitmek', isCorrect: false, feedback: 'Hayır, nehir kenarında kahve içmek istiyor.' }
    ]
  },
  {
    id: 'ex17', category: 'arkadaslik', level: 'B2', type: 'dialogue',
    title: 'Plan İptali ve Nazik Erteleme',
    context: 'Yarın akşam için sözleşmiştiniz ama ödevin yetişmedi. Arkadaşına başka güne ertelemeyi teklif et:',
    speaker: 'Federica',
    speakerLine: 'Ehi Nehir! Allora confermato per domani sera alle otto al ristorante?',
    speakerTr: 'Selam Nehir! Yarın akşam sekizde restoranda kesinleşti mi?',
    question: 'Özür dileyip cuma gününe ertelemek için en doğal cümle hangisi?',
    options: [
      { text: 'Scusami tanto Fede, ho una consegna urgente. Possiamo rimandare a venerdì?', isCorrect: true, feedback: 'Çok doğal! "rimandare a venerdì" = cumaya ertelemek.' },
      { text: 'Non ti conosco, chi sei tu?', isCorrect: false, feedback: 'Arkadaşını tanımazlıktan gelmek biraz sert olur 😅' },
      { text: 'Il ristorante è dentro il mio zaino.', isCorrect: false, feedback: 'Restoran sırt çantanda olamaz!' }
    ]
  },

  // İTALYAN & TİROL MUTFAĞI (4)
  {
    id: 'ex6', category: 'yemek', level: 'A2', type: 'reading',
    title: 'Güney Tirol Mutfağı & Gelato',
    context: 'Ev arkadaşın Elena akşam yemeği için mesaj atmış:',
    messageBox: {
      sender: 'Elena', time: '19:15',
      text: 'Stasera cucino i canederli allo speck, un piatto tipico dell’Alto Adige! Tu non mangi carne di maiale, giusto? Allora per te li preparo con spinaci e formaggio! Poi prendiamo un gelato?'
    },
    question: 'Elena Nehir için yemeği nasıl hazırlayacak?',
    options: [
      { text: 'Domuz eti yemediği için ıspanaklı ve peynirli hazırlayacak', isCorrect: true, feedback: 'Mükemmel! Elena çok düşünceli: "con spinaci e formaggio" (ıspanaklı ve peynirli).' },
      { text: 'Sadece dondurma yiyecekler', isCorrect: false, feedback: 'Dondurmayı yemekten sonra ("Poi prendiamo un gelato?") yiyecekler.' },
      { text: 'Dışarıda pizza yiyecekler', isCorrect: false, feedback: 'Elena evde Güney Tirol yemeği pişireceğini söylüyor.' }
    ]
  },
  {
    id: 'ex18', category: 'yemek', level: 'A2', type: 'dialogue',
    title: 'Pizzacıda Malzeme Seçimi',
    context: 'Garson hangi pizzayı istediğini soruyor ve malzemeleri açıklıyor:',
    speaker: 'Cameriere',
    speakerLine: 'La nostra pizza speciale ha mozzarella, funghi, olive e peperoni. Ti va?',
    speakerTr: 'Özel pizzamızda mozzarella, mantar, zeytin ve biber var. İster misin?',
    question: 'Mantar olmadan (senza funghi) sipariş vermek için hangisini dersin?',
    options: [
      { text: 'Sembra buonissima! La prendo volentieri, però senza funghi per favore.', isCorrect: true, feedback: 'Harika! "senza..." (olmadan) restoranlarda en sık kullanılan kelimedir.' },
      { text: 'Portami dieci tavoli e una sedia.', isCorrect: false, feedback: 'Masa ve sandalye siparişi vermiyoruz 😄' },
      { text: 'Dove si trova la fermata dell’autobus?', isCorrect: false, feedback: 'Garsona otobüs durağını sormak siparişini geciktirir!' }
    ]
  },
  {
    id: 'ex19', category: 'yemek', level: 'B1', type: 'fill',
    title: 'Evde Makarna Pişirme',
    context: 'İtalyan arkadaşın makarnayı tam kıvamında (dişe gelir) pişirmeni söylüyor:',
    sentenceBefore: 'In Italia la pasta non deve essere troppo morbida, deve essere cotta ',
    sentenceAfter: '!',
    question: 'İtalyan mutfağında makarnanın ideal pişme kıvamı nedir?',
    options: [
      { text: 'al dente', isCorrect: true, feedback: 'Kesinlikle! "al dente" (dişe gelir kıvamda) İtalyan mutfağının altın kuralıdır.' },
      { text: 'al freddo', isCorrect: false, feedback: '"al freddo" soğukta anlamına gelir.' },
      { text: 'al mare', isCorrect: false, feedback: '"al mare" denizde anlamına gelir.' }
    ]
  },
  {
    id: 'ex20', category: 'yemek', level: 'B2', type: 'dialogue',
    title: 'Piazza delle Erbe Meyve Pazarı',
    context: 'Bolzano’nun ünlü açık pazarında taze Güney Tirol elmaları ve peynir bakıyorsun:',
    speaker: 'Venditore',
    speakerLine: 'Queste mele Golden dell’Alto Adige sono croccanti e dolcissime! Ne vuoi assaggiare una fetta?',
    speakerTr: 'Bu Güney Tirol Golden elmaları kıtır ve çok tatlı! Bir dilim tatmak ister misin?',
    question: 'Teşekkür edip yarım kilo almak istediğini nasıl söylersin?',
    options: [
      { text: 'Grazie mille, è davvero dolce! Me ne dà mezzo chilo, per favore?', isCorrect: true, feedback: 'Müthiş! "Me ne dà mezzo chilo?" = Bana ondan yarım kilo verir misiniz?' },
      { text: 'Non ho mai visto una scarpa così grande.', isCorrect: false, feedback: 'Elmaya ayakkabı demek satıcıyı şaşırtır 😅' },
      { text: 'Quanto costa questo treno?', isCorrect: false, feedback: 'Pazarda tren satılmıyor!' }
    ]
  },

  // ALIŞVERİŞ & PAZAR (4)
  {
    id: 'ex7', category: 'alisveris', level: 'A2', type: 'dialogue',
    title: 'Via dei Portici’de Butik Gezisi',
    context: 'Bolzano’nun ünlü kemerli caddesinde çok güzel bir ceket gördün:',
    speaker: 'Commessa (Satış Danışmanı)',
    speakerLine: 'Ciao! Se vuoi provarla, i camerini sono laggiù a destra. Che taglia porti?',
    speakerTr: 'Selam! Denemek istersen kabinler ileride sağda. Kaç beden giyiyorsun?',
    question: 'Bedenini ve denemek istediğini nasıl söylersin?',
    options: [
      { text: 'Porto la S. Grazie, vado subito a provarla!', isCorrect: true, feedback: 'Harika! "Porto la S" (S beden giyiyorum) kalıbı alışverişte hayat kurtarır.' },
      { text: 'Costa troppo, dammi tre chili di mele.', isCorrect: false, feedback: 'Elma manavda satılıyor Nehir, burası giyim mağazası 😄' },
      { text: 'Non ho piedi oggi.', isCorrect: false, feedback: 'Ceket denerken ayaklara ihtiyacımız yok zaten!' }
    ]
  },
  {
    id: 'ex21', category: 'alisveris', level: 'A2', type: 'dialogue',
    title: 'Eczanede (Farmacia) Boğaz Pastili',
    context: 'Dağ havası biraz serin geldi ve boğazın hafif ağrıyor, eczaneye girdin:',
    speaker: 'Farmacista',
    speakerLine: 'Buongiorno! Come posso aiutarla oggi?',
    speakerTr: 'Günaydın! Bugün size nasıl yardımcı olabilirim?',
    question: 'Boğaz ağrısı için pastil veya sprey istediğini nasıl söylersin?',
    options: [
      { text: 'Buongiorno, ho un po’ di mal di gola. Avete delle pastiglie o uno spray?', isCorrect: true, feedback: 'Süper! "mal di gola" = boğaz ağrısı, "pastiglie" = pastil.' },
      { text: 'Vorrei comprare un biglietto per il cinema.', isCorrect: false, feedback: 'Sinema bileti gişeden alınır, burası eczane!' },
      { text: 'La mia valigia è molto pesante.', isCorrect: false, feedback: 'Bavulunun ağır olmasının eczaneyle ilgisi yok 😄' }
    ]
  },
  {
    id: 'ex22', category: 'alisveris', level: 'B1', type: 'reading',
    title: 'Kış İndirimleri (Saldi Invernali)',
    context: 'Mağaza vitrinindeki duyuruyu oku:',
    messageBox: {
      sender: 'Boutique Bolzano Centro', time: 'Vitrin İlanı',
      text: 'INIZIANO I SALDI! Sconti fino al 50% su tutta la collezione autunno-inverno. I capi acquistati in saldo possono essere cambiati entro 14 giorni presentando lo scontrino.'
    },
    question: 'İndirimden alınan ürünler kaç gün içinde değiştirilebilir?',
    options: [
      { text: 'Fiş (scontrino) gösterilerek 14 gün içinde', isCorrect: true, feedback: 'Harika! "scontrino" = alışveriş fişi.' },
      { text: 'Hiçbir şekilde değiştirilemez', isCorrect: false, feedback: 'Metinde 14 gün içinde değiştirilebileceği yazıyor.' },
      { text: 'Sadece 1 yıl sonra değiştirilebilir', isCorrect: false, feedback: 'Hayır, "entro 14 giorni" (14 gün içinde) diyor.' }
    ]
  },
  {
    id: 'ex23', category: 'alisveris', level: 'B2', type: 'fill',
    title: 'Kasada Ödeme Yöntemi',
    context: 'Kasada temassız kartla ödeme yapmak istediğini söylüyorsun:',
    sentenceBefore: 'Posso pagare con la carta ',
    sentenceAfter: ' o preferite i contanti?',
    question: 'Boşluğa "temassız" anlamına gelen kelime hangisi?',
    options: [
      { text: 'contactless', isCorrect: true, feedback: 'İtalya’da da günlük konuşmada aynen "pagare contactless" kullanılır!' },
      { text: 'cucchiaio', isCorrect: false, feedback: '"cucchiaio" kaşık anlamına gelir 😄' },
      { text: 'ombrello', isCorrect: false, feedback: '"ombrello" şemsiye anlamına gelir.' }
    ]
  },

  // SEYAHAT & DOLOMİTLER (4)
  {
    id: 'ex8', category: 'seyahat', level: 'B1', type: 'dialogue',
    title: 'Hafta Sonu Trenle Verona’ya Kaçamak',
    context: 'Bolzano tren istasyonunda bilet kontrolörüne trenin doğru olup olmadığını soruyorsun:',
    speaker: 'Controllore',
    speakerLine: 'Sì, questo regionale veloce ferma a Trento, Rovereto e poi Verona Porta Nuova.',
    speakerTr: 'Evet, bu hızlı bölgesel tren Trento, Rovereto ve sonra Verona Porta Nuova’da duruyor.',
    question: 'Yolculuğun ne kadar sürdüğünü sormak için hangisini kullanırsın?',
    options: [
      { text: 'Quanto tempo ci vuole per arrivare a Verona?', isCorrect: true, feedback: 'Çok doğal! "Quanto tempo ci vuole..." (Ne kadar sürer...) İtalyanların en sevdiği kalıptır.' },
      { text: 'Dove posso comprare una bicicletta rossa?', isCorrect: false, feedback: 'Tren kalkmak üzere, bisiklet almanın sırası değil!' },
      { text: 'Il treno sa parlare inglese?', isCorrect: false, feedback: 'Trenler henüz İngilizce konuşamıyor 😄' }
    ]
  },
  {
    id: 'ex24', category: 'seyahat', level: 'A2', type: 'dialogue',
    title: 'Renon Teleferiği (Funivia del Renon)',
    context: 'Bolzano merkezden Soprabolzano yaylasına çıkmak için teleferik gişesindesin:',
    speaker: 'Biglietteria',
    speakerLine: 'Buongiorno! Solo andata o andata e ritorno per Soprabolzano?',
    speakerTr: 'Günaydın! Soprabolzano için tek yön mü gidiş-dönüş mü?',
    question: 'Gidiş-dönüş bilet istediğini ve öğrenci kartın olduğunu nasıl söylersin?',
    options: [
      { text: 'Andata e ritorno, per favore. C’è uno sconto per gli studenti universitari?', isCorrect: true, feedback: 'Harika! "andata e ritorno" = gidiş-dönüş, İtalya’da öğrenci indirimi sormak çok yaygındır.' },
      { text: 'Voglio due pizze margherita e una coca.', isCorrect: false, feedback: 'Teleferik gişesinde pizza satılmıyor Nehir 😄' },
      { text: 'Il mio gatto parla molto bene.', isCorrect: false, feedback: 'Kedinin İtalyancası şu an konumuz değil!' }
    ]
  },
  {
    id: 'ex25', category: 'seyahat', level: 'B1', type: 'reading',
    title: 'Trenitalia Bilet Onaylama Uyarısı',
    context: 'İstasyondaki bilgilendirme panosunu oku:',
    messageBox: {
      sender: 'Trenitalia Info', time: 'İstasyon Duyurusu',
      text: 'Ricorda di convalidare il biglietto regionale cartaceo nelle macchinette verdi prima di salire sul treno. I biglietti acquistati online sull’app invece non hanno bisogno di convalida.'
    },
    question: 'Kağıt bölgesel tren bileti alan yolcular trene binmeden önce ne yapmalı?',
    options: [
      { text: 'Yeşil makinelerde biletlerini okutmalı/onaylatmalı (convalidare)', isCorrect: true, feedback: 'Çok önemli bilgi! İtalya’da kağıt bileti yeşil makinede damgalatmazsan ceza kesilir.' },
      { text: 'Bileti kondüktöre hediye etmeli', isCorrect: false, feedback: 'Hayır, yeşil makinede onaylatmak gerekiyor.' },
      { text: 'Uygulamadan ikinci bir bilet daha almalı', isCorrect: false, feedback: 'Hayır, sadece makinede onaylatmak yeterli.' }
    ]
  },
  {
    id: 'ex26', category: 'seyahat', level: 'C1', type: 'fill',
    title: 'Dolomitler’de Gün Batımı (Enrosadira)',
    context: 'Dolomit dağlarının gün batımında pembeye bürünmesini arkadaşlarına anlatıyorsun:',
    sentenceBefore: 'Al tramonto le Dolomiti si tingono di rosa: è uno spettacolo davvero ',
    sentenceAfter: '!',
    question: 'C1 seviyesinde "nefes kesici / olağanüstü" anlamına gelen sıfat hangisidir?',
    options: [
      { text: 'mozzafiato', isCorrect: true, feedback: 'Muhteşem! "uno spettacolo mozzafiato" = nefes kesici bir manzara.' },
      { text: 'annoiato', isCorrect: false, feedback: '"annoiato" sıkılmış anlamına gelir.' },
      { text: 'rumoroso', isCorrect: false, feedback: '"rumoroso" gürültülü anlamına gelir.' }
    ]
  },

  // SİNEMA & EĞLENCE (3)
  {
    id: 'ex9', category: 'sinema', level: 'B1', type: 'fill',
    title: 'Sinema Çıkışı Yorumlar',
    context: 'Arkadaşlarınla İtalyan komedi filminden çıktınız:',
    sentenceBefore: 'Quel film era davvero divertente, non riuscivo a smettere di ',
    sentenceAfter: '!',
    question: 'Boşluğa hangi kelime gelmeli?',
    options: [
      { text: 'ridere', isCorrect: true, feedback: 'Bravo! "smettere di ridere" = gülmeyi durdurmak (gülmekten kendimi alamadım).' },
      { text: 'piangere', isCorrect: false, feedback: 'Komedi filminde ağlamak pek mantıklı olmazdı ("piangere" = ağlamak).' },
      { text: 'nuotare', isCorrect: false, feedback: 'Sinema salonunda yüzmek biraz zor olurdu ("nuotare" = yüzmek).' }
    ]
  },
  {
    id: 'ex27', category: 'sinema', level: 'A2', type: 'dialogue',
    title: 'Film Club Bolzano Bilet Gişesi',
    context: 'Orijinal dilinde İngilizce/İtalyanca altyazılı bir film izlemek için gişedesin:',
    speaker: 'Cassiera',
    speakerLine: 'Ciao! Lo spettacolo delle nove è in lingua originale con sottotitoli in italiano. Quanti biglietti?',
    speakerTr: 'Selam! Saat dokuz seansı İtalyanca altyazılı orijinal dilinde. Kaç bilet?',
    question: 'İki öğrenci bileti almak istediğini nasıl söylersin?',
    options: [
      { text: 'Due biglietti ridotti per studenti, per favore. Possiamo sederci al centro?', isCorrect: true, feedback: 'Süper! İtalya’da öğrenci/indirimli bilete "biglietto ridotto" denir.' },
      { text: 'Vorrei comprare un frigorifero bianco.', isCorrect: false, feedback: 'Sinemada buzdolabı satılmıyor 😄' },
      { text: 'Il film è troppo salato.', isCorrect: false, feedback: 'Film tuzlu ("salato") olamaz, patlamış mısır tuzlu olabilir!' }
    ]
  },
  {
    id: 'ex28', category: 'sinema', level: 'B1', type: 'reading',
    title: 'Piazza Walther Açık Hava Konseri',
    context: 'Bolzano etkinlik takvimindeki paylaşımı oku:',
    messageBox: {
      sender: 'Eventi Bolzano', time: '18:00',
      text: 'Venerdì sera concerto gratuito di musica indie italiana in Piazza Walther! L’ingresso è libero fino ad esaurimento posti. Consigliamo di arrivare almeno venti minuti prima.'
    },
    question: 'Etkinlik organizatörleri neden 20 dakika erken gelmeyi öneriyor?',
    options: [
      { text: 'Giriş ücretsiz olduğu ve yerler dolana kadar (fino ad esaurimento posti) açık olduğu için', isCorrect: true, feedback: 'Harika okudun! "ingresso libero" = ücretsiz giriş.' },
      { text: 'Biletler çok pahalı olduğu için', isCorrect: false, feedback: 'Konser tamamen ücretsiz ("gratuito").' },
      { text: 'Konser sabah 6’da başlayacağı için', isCorrect: false, feedback: 'Konser cuma akşamı ("Venerdì sera") yapılacak.' }
    ]
  },

  // AİLE & EV HAYATI (3)
  {
    id: 'ex10', category: 'aile', level: 'C1', type: 'reading',
    title: 'Aileye Bolzano Mektubu',
    context: 'İtalyanca kursundaki ödevin için ailene Bolzano’daki hayatını anlatan paragrafı tamamla:',
    sentenceBefore: 'All’inizio avevo un po’ di nostalgia di casa, ma ormai mi sono ',
    sentenceAfter: ' perfettamente al ritmo di questa città.',
    question: 'C1 seviyesinde "şehrin ritmine mükemmel şekilde alıştım/adapte oldum" demek için hangisi doğru?',
    options: [
      { text: 'ambientata', isCorrect: true, feedback: 'Muhteşem C1 seviyesi! "ambientarsi" = yeni bir ortama alışmak, uyum sağlamak.' },
      { text: 'dimenticata', isCorrect: false, feedback: '"dimenticata" unutmak anlamına gelir.' },
      { text: 'arrabbiata', isCorrect: false, feedback: '"arrabbiata" sinirlenmek anlamına gelir.' }
    ]
  },
  {
    id: 'ex29', category: 'aile', level: 'A2', type: 'dialogue',
    title: 'Ev Arkadaşıyla Ev İşleri Paylaşımı',
    context: 'Ev arkadaşın Marta mutfak temizliği ve çöp günleri hakkında konuşuyor:',
    speaker: 'Marta (Coinquilina)',
    speakerLine: 'Domani mattina passano a ritirare la plastica e la carta. Puoi portarle giù tu stasera?',
    speakerTr: 'Yarın sabah plastik ve kağıt geri dönüşümünü alacaklar. Bu akşam aşağı indirebilir misin?',
    question: 'Memnuniyetle halledeceğini nasıl söylersin?',
    options: [
      { text: 'Certo, nessun problema! Lo faccio subito dopo cena.', isCorrect: true, feedback: 'Harika! "Certo, nessun problema!" (Tabii, hiç sorun değil!) çok samimi ve doğal.' },
      { text: 'La mia bicicletta è verde.', isCorrect: false, feedback: 'Bisikletinin rengi şu an Marta’nın sorusuna cevap değil 😄' },
      { text: 'Non mi piace la matematica.', isCorrect: false, feedback: 'Matematik değil geri dönüşüm konuşuyorduk!' }
    ]
  },
  {
    id: 'ex30', category: 'aile', level: 'B1', type: 'reading',
    title: 'Ev Sahibinden (Proprietario) Mesaj',
    context: 'Ev sahibinin gönderdiği mesajı oku:',
    messageBox: {
      sender: 'Signor Rossi (Ev Sahibi)', time: '11:20',
      text: 'Buongiorno Nehir, domani pomeriggio viene il tecnico per controllare il riscaldamento prima dell’inverno. Sarà lì verso le 15:00, c’è qualcuno in casa?'
    },
    question: 'Teknisyen yarın saat 15:00 civarında eve neden gelecek?',
    options: [
      { text: 'Kış gelmeden önce kaloriferi/ısıtmayı (riscaldamento) kontrol etmek için', isCorrect: true, feedback: 'Doğru! "riscaldamento" = ısıtma sistemi.' },
      { text: 'Televizyonu satın almak için', isCorrect: false, feedback: 'Hayır, ısıtma kontrolü için gelecek.' },
      { text: 'Pizza pişirmek için', isCorrect: false, feedback: 'Teknisyen pizza yapmaya gelmiyor 😄' }
    ]
  }
];

const MEDIA_RECOMMENDATIONS = [
  {
    id: 'm1',
    title: 'Skam Italia (Kısa Klipler)',
    platform: 'YouTube / Netflix',
    duration: '8 - 15 dk',
    level: 'A2 - B1',
    genre: 'Gençlik & Üniversite',
    desc: 'Roma’daki lise ve üniversite gençlerinin gerçek günlük konuşmaları, mesajlaşmaları ve arkadaşlıkları. Günlük argo ve doğal konuşma için 1 numara!',
    searchQuery: 'Skam Italia clip ita',
    badge: 'En Popüler 🔥',
    gradient: 'from-pink-500 to-rose-600'
  },
  {
    id: 'm2',
    title: 'Easy Italian - Street Interviews',
    platform: 'YouTube',
    duration: '10 - 14 dk',
    level: 'A2 - B2',
    genre: 'Sokak Röportajları',
    desc: 'İtalya sokaklarında insanlara günlük hayat, yemek, aşk ve kültür soruları soruluyor. Hem İtalyanca hem İngilizce çift altyazılı!',
    searchQuery: 'Easy Italian street interviews',
    badge: 'Çift Altyazılı 🎯',
    gradient: 'from-emerald-500 to-teal-600'
  },
  {
    id: 'm3',
    title: 'Camera Café (İtalyan Versiyonu)',
    platform: 'YouTube / RaiPlay',
    duration: '5 - 7 dk',
    level: 'A2 - B1',
    genre: 'Komedi Skeçleri',
    desc: 'Sabit bir kahve makinesi kamerasından ofis çalışanlarının kahve molasındaki komik dedikoduları ve maceraları. Çok kısa ve eğlenceli!',
    searchQuery: 'Camera Cafe Italia episodi completi',
    badge: 'Kahve Molası ☕',
    gradient: 'from-amber-500 to-orange-600'
  },
  {
    id: 'm4',
    title: 'Love Bugs (Kısa Bölümler)',
    platform: 'YouTube',
    duration: '12 - 18 dk',
    level: 'A2 - B1',
    genre: 'Romantik Komedi',
    desc: 'Bir çiftin ev, alışveriş, aile ve tatil maceralarını anlatan hızlı tempolu, günlük kelimelerle dolu efsane İtalyan mini dizisi.',
    searchQuery: 'Love Bugs Italia episodi',
    badge: 'Günlük Hayat 💑',
    gradient: 'from-purple-500 to-indigo-600'
  },
  {
    id: 'm5',
    title: 'Strappare lungo i bordi (Zerocalcare)',
    platform: 'Netflix',
    duration: '16 - 20 dk',
    level: 'B1 - C1',
    genre: 'Yetişkin Animasyon & Komedi',
    desc: 'Her bölümü sadece 15-20 dakika süren, hem çok güldüren hem duygulandıran modern bir İtalyan başyapıtı. Hızlı İtalyanca kulağını açar!',
    searchQuery: 'Strappare lungo i bordi trailer ita',
    badge: 'Bölümler 16 dk 🎬',
    gradient: 'from-blue-600 to-cyan-600'
  },
  {
    id: 'm6',
    title: 'Learn Italian with Lucrezia (Vlog)',
    platform: 'YouTube',
    duration: '10 - 15 dk',
    level: 'A2 - B2',
    genre: 'Yaşam Tarzı & Vlog',
    desc: 'Roma’da yaşayan Lucrezia’nın günlük vlogları, İtalyan kültürü, kafe siparişleri ve üniversite hayatı üzerine samimi videoları.',
    searchQuery: 'Learn Italian with Lucrezia vlog',
    badge: 'Vlog Estetiği ✨',
    gradient: 'from-orange-500 to-red-500'
  }
];

const CHAT_SCENARIOS = [
  { id: 'aperitivo', label: '🍹 Piazza Walther’de Aperitivo', starter: 'Ciao Nehir! Finalmente sei arrivata a Bolzano! Cosa prendi da bere, uno Spritz o qualcosa di analcolico?' },
  { id: 'unibz', label: '🎓 unibz Kampüste İlk Gün', starter: 'Ehi Nehir! Benvenuta all’università di Bolzano! Come ti sembrano i corsi finora? Hai già conosciuto qualcuno?' },
  { id: 'weekend', label: '🏔️ Dolomitler’de Hafta Sonu Planı', starter: 'Ciao Nehir! Questo weekend c’è il sole. Ti va di prendere la funivia del Renon o andare a Merano?' },
  { id: 'dinner', label: '🍕 Akşam Yemeği & Gelato', starter: 'Ho una fame incredibile! Stasera preferisci una pizza napoletana o proviamo i canederli tirolesi?' }
];

// --- SESLENDİRME (WEB SPEECH API - İTALYANCA) ---
const speakItalian = (text) => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'it-IT';
  utterance.rate = 0.9;
  const voices = window.speechSynthesis.getVoices();
  const itVoice = voices.find(v => v.lang.includes('it-IT') || v.lang.includes('it'));
  if (itVoice) utterance.voice = itVoice;
  window.speechSynthesis.speak(utterance);
};

// --- KELİME BAZLI TELAFFUZ KARŞILAŞTIRMA ALGORİTMASI ---
const compareItalianPronunciation = (targetText, spokenText) => {
  const clean = (s) =>
    s.toLowerCase()
      .replace(/[.,!?¿¡"“”'’()\-:;]/g, '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();

  const rawTargetWords = targetText.split(/\s+/).filter(Boolean);
  const spokenWordsClean = clean(spokenText).split(/\s+/).filter(Boolean);

  let matchedCount = 0;
  const wordResults = rawTargetWords.map((rawWord) => {
    const cleanTarget = clean(rawWord);
    const isMatched = cleanTarget.length > 0 && spokenWordsClean.includes(cleanTarget);
    if (isMatched) matchedCount++;
    return {
      word: rawWord,
      cleanWord: cleanTarget,
      isCorrect: isMatched
    };
  });

  const score = rawTargetWords.length > 0
    ? Math.round((matchedCount / rawTargetWords.length) * 100)
    : 0;

  return {
    score,
    wordResults,
    wrongWords: wordResults.filter(w => !w.isCorrect).map(w => w.word)
  };
};

// --- MİKROFON & TELAFFUZ KOÇU BİLEŞENİ ---
function PronunciationCoach({ targetText, itemId, customApiKey, onPronunciationResult }) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [aiPhoneticTip, setAiPhoneticTip] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [micError, setMicError] = useState('');

  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const chunksRef = useRef([]);
  const transcriptRef = useRef('');

  useEffect(() => {
    setAudioUrl(null);
    setSpokenTranscript('');
    setAnalysis(null);
    setAiPhoneticTip('');
    setMicError('');
  }, [targetText]);

  const startRecording = async () => {
    setMicError('');
    setAnalysis(null);
    setAiPhoneticTip('');
    transcriptRef.current = '';
    setSpokenTranscript('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        stream.getTracks().forEach(t => t.stop());

        const finalSpoken = transcriptRef.current.trim();
        setIsAnalyzing(true);
        const compResult = compareItalianPronunciation(targetText, finalSpoken);
        setAnalysis(compResult);

        const tip = await analyzePronunciationWithGemini(
          targetText,
          finalSpoken,
          compResult.wrongWords,
          customApiKey
        );
        setAiPhoneticTip(tip);
        setIsAnalyzing(false);

        if (onPronunciationResult) {
          onPronunciationResult({
            itemId,
            targetText,
            spokenText: finalSpoken,
            score: compResult.score,
            wrongWords: compResult.wrongWords,
            tip
          });
        }
      };

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.lang = 'it-IT';
        recognition.interimResults = true;
        recognition.continuous = true;

        recognition.onresult = (event) => {
          let full = '';
          for (let i = 0; i < event.results.length; i++) {
            full += event.results[i][0].transcript + ' ';
          }
          transcriptRef.current = full;
          setSpokenTranscript(full.trim());
        };
        recognition.onerror = () => {};
        recognition.start();
        recognitionRef.current = recognition;
      }

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      setMicError('Mikrofon izni verilmedi veya cihazda mikrofon bulunamadı. Tarayıcı ayarlarından mikrofona izin ver.');
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (e) {}
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const playOwnRecording = () => {
    if (!audioUrl) return;
    const audio = new Audio(audioUrl);
    audio.play();
  };

  return (
    <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AudioLines className="w-4 h-4 text-orange-600" />
          <span className="text-xs font-extrabold text-stone-800 uppercase tracking-wide">
            Telaffuz Stüdyosu (Sesini Kaydet & Analiz Et)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => speakItalian(targetText)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-orange-50 text-orange-700 border border-orange-200 text-xs font-bold shadow-sm transition-all"
          >
            <Volume2 className="w-3.5 h-3.5" /> Doğrusunu Dinle
          </button>

          {!isRecording ? (
            <button
              type="button"
              onClick={startRecording}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold shadow-sm transition-all"
            >
              <Mic className="w-3.5 h-3.5" /> Mikrofona Oku
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-stone-900 text-white text-xs font-extrabold animate-pulse"
            >
              <Square className="w-3.5 h-3.5 fill-rose-500 text-rose-500" /> Kaydı Bitir
            </button>
          )}
        </div>
      </div>

      {isRecording && (
        <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl flex items-center justify-between">
          <span>🎙️ Dinleniyor... Cümleyi İtalyanca sesli oku: <strong>“{spokenTranscript || '...'}”</strong></span>
        </div>
      )}

      {micError && (
        <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 p-2.5 rounded-xl">
          {micError}
        </div>
      )}

      {(audioUrl || isAnalyzing) && (
        <div className="bg-white border border-stone-200 rounded-xl p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-2.5">
            <div className="flex items-center gap-2">
              {audioUrl && (
                <button
                  type="button"
                  onClick={playOwnRecording}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs border border-indigo-200"
                >
                  <Ear className="w-3.5 h-3.5" /> Kendi Sesini Dinle
                </button>
              )}
              <button
                type="button"
                onClick={startRecording}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs"
              >
                <RotateCcw className="w-3 h-3" /> Tekrar Dene
              </button>
            </div>

            {analysis && (
              <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${
                analysis.score >= 80
                  ? 'bg-emerald-100 text-emerald-800'
                  : analysis.score >= 50
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-rose-100 text-rose-800'
              }`}>
                Telaffuz Skoru: %{analysis.score}
              </span>
            )}
          </div>

          {analysis && (
            <div className="space-y-2">
              <div className="text-[11px] font-bold text-stone-500">
                Kelime Analizi (Yeşil: Doğru • Kırmızı: Tekrar Odaklan):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {analysis.wordResults.map((w, idx) => (
                  <span
                    key={idx}
                    onClick={() => speakItalian(w.word)}
                    title="Dinlemek için tıkla"
                    className={`cursor-pointer px-2.5 py-1 rounded-lg text-xs font-extrabold border transition-transform hover:scale-105 ${
                      w.isCorrect
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-rose-50 border-rose-300 text-rose-700 underline decoration-wavy'
                    }`}
                  >
                    {w.word}
                  </span>
                ))}
              </div>
              {spokenTranscript && (
                <p className="text-[11px] text-stone-500">
                  Algılanan okunuş: <span className="italic">“{spokenTranscript}”</span>
                </p>
              )}
            </div>
          )}

          {isAnalyzing ? (
            <div className="flex items-center gap-2 text-xs text-stone-500">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-orange-500" />
              Gemini fonetik koçu telaffuzunu inceliyor...
            </div>
          ) : aiPhoneticTip && (
            <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 text-xs text-amber-950 leading-relaxed">
              <strong>🇮🇹 Fonetik İpucu:</strong> {aiPhoneticTip}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// --- ANA UYGULAMA BİLEŞENİ ---
export default function App() {
  const [user, setUser] = useState(null);
  const [syncStatus, setSyncStatus] = useState('local');
  const [customGeminiKey, setCustomGeminiKey] = useState('');

  // Eğitim & İlerleme State'leri
  const [level, setLevel] = useState('A2');
  const [xp, setXp] = useState(120);
  const [streak, setStreak] = useState(3);
  const [dailyXp, setDailyXp] = useState(35);
  const dailyGoal = 100;

  // Navigasyon
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Akıllı Tekrar & Dinamik Soru Havuzu
  const [exercisePool, setExercisePool] = useState(INITIAL_EXERCISES_DB);
  const [isGeneratingQuestion, setIsGeneratingQuestion] = useState(false);
  const [completedExercises, setCompletedExercises] = useState([]);
  const [weakExerciseIds, setWeakExerciseIds] = useState([]);
  const [weakWordIds, setWeakWordIds] = useState([]);
  const [learnedWordIds, setLearnedWordIds] = useState([]);
  const [watchedMediaIds, setWatchedMediaIds] = useState([]);
  const [favoriteMediaIds, setFavoriteMediaIds] = useState(['m1']);
  const [pronunciationHistory, setPronunciationHistory] = useState([]);
  const [savedChatLogs, setSavedChatLogs] = useState([]);

  // Hatırlatma & Bildirim Ayarları
  const [reminderEmail, setReminderEmail] = useState('neehiryavuz@gmail.com');
  const [reminderTimes, setReminderTimes] = useState(['10:00', '14:00', '18:00', '21:00']);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [lastTriggeredSlot, setLastTriggeredSlot] = useState('');

  // Egzersiz & Döngü Önleme State'leri
  const [currentExerciseId, setCurrentExerciseId] = useState(null);
  const [sessionSeenIds, setSessionSeenIds] = useState([]);
  const [shuffledOptions, setShuffledOptions] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // AI Sohbet State'leri
  const [chatPartner, setChatPartner] = useState('Marco');
  const [selectedScenario, setSelectedScenario] = useState(CHAT_SCENARIOS[0]);
  const [chatMessages, setChatMessages] = useState([
    {
      id: 'init-1',
      sender: 'marco',
      replyIt: CHAT_SCENARIOS[0].starter,
      replyTr: 'Selam Nehir! Nihayet Bolzano’ya geldin! İçmek için ne alırsın, bir Spritz mi yoksa alkolsüz bir şey mi?',
      correction: null,
      suggestion: 'Prendo uno Spritz per favore, e tu cosa prendi?',
      keyPhrase: 'Prendo uno Spritz = Bir Spritz alayım'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isChatRecording, setIsChatRecording] = useState(false);
  const chatRecognitionRef = useRef(null);
  const chatEndRef = useRef(null);

  // Kelime Kartı Çevirme State'i
  const [flippedCards, setFlippedCards] = useState({});
  const [vocabFilter, setVocabFilter] = useState('all');

  const showToast = (msg, type = 'success') => {
    setToastMessage({ msg, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // 1. Firebase Auth & Google Giriş Başlatma
  useEffect(() => {
    try {
      const savedKey = localStorage.getItem('nehir_custom_gemini_key');
      if (savedKey) setCustomGeminiKey(savedKey);
    } catch (e) {}

    if (!auth) {
      try {
        const saved = localStorage.getItem('ciao_nehir_progress_v2');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.level) setLevel(parsed.level);
          if (typeof parsed.xp === 'number') setXp(parsed.xp);
          if (typeof parsed.streak === 'number') setStreak(parsed.streak);
          if (typeof parsed.dailyXp === 'number') setDailyXp(parsed.dailyXp);
          if (parsed.completedExercises) setCompletedExercises(parsed.completedExercises);
          if (parsed.weakExerciseIds) setWeakExerciseIds(parsed.weakExerciseIds);
          if (parsed.weakWordIds) setWeakWordIds(parsed.weakWordIds);
          if (parsed.learnedWordIds) setLearnedWordIds(parsed.learnedWordIds);
          if (parsed.watchedMediaIds) setWatchedMediaIds(parsed.watchedMediaIds);
          if (parsed.favoriteMediaIds) setFavoriteMediaIds(parsed.favoriteMediaIds);
          if (parsed.pronunciationHistory) setPronunciationHistory(parsed.pronunciationHistory);
          if (parsed.savedChatLogs) setSavedChatLogs(parsed.savedChatLogs);
          if (parsed.reminderEmail) setReminderEmail(parsed.reminderEmail);
          if (parsed.reminderTimes) setReminderTimes(parsed.reminderTimes);
        }
      } catch (e) {}
      return;
    }

    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error("Auth error:", err);
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  // 2. Firestore Gerçek Zamanlı Veri Dinleyici
  useEffect(() => {
    if (!user || !db) return;
    const progressDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'nehirProgress', 'main');
    const unsub = onSnapshot(
      progressDocRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data.level) setLevel(data.level);
          if (typeof data.xp === 'number') setXp(data.xp);
          if (typeof data.streak === 'number') setStreak(data.streak);
          if (typeof data.dailyXp === 'number') setDailyXp(data.dailyXp);
          if (Array.isArray(data.completedExercises)) setCompletedExercises(data.completedExercises);
          if (Array.isArray(data.weakExerciseIds)) setWeakExerciseIds(data.weakExerciseIds);
          if (Array.isArray(data.weakWordIds)) setWeakWordIds(data.weakWordIds);
          if (Array.isArray(data.learnedWordIds)) setLearnedWordIds(data.learnedWordIds);
          if (Array.isArray(data.watchedMediaIds)) setWatchedMediaIds(data.watchedMediaIds);
          if (Array.isArray(data.favoriteMediaIds)) setFavoriteMediaIds(data.favoriteMediaIds);
          if (Array.isArray(data.pronunciationHistory)) setPronunciationHistory(data.pronunciationHistory);
          if (Array.isArray(data.savedChatLogs)) setSavedChatLogs(data.savedChatLogs);
          if (data.reminderEmail) setReminderEmail(data.reminderEmail);
          if (Array.isArray(data.reminderTimes)) setReminderTimes(data.reminderTimes);
        }
        setSyncStatus('synced');
      },
      () => setSyncStatus('local')
    );
    return () => unsub();
  }, [user]);

  const saveProgress = async (overrides = {}) => {
    const payload = {
      level,
      xp,
      streak,
      dailyXp,
      completedExercises,
      weakExerciseIds,
      weakWordIds,
      learnedWordIds,
      watchedMediaIds,
      favoriteMediaIds,
      pronunciationHistory,
      savedChatLogs,
      reminderEmail,
      reminderTimes,
      updatedAt: new Date().toISOString(),
      ...overrides
    };

    try {
      localStorage.setItem('ciao_nehir_progress_v2', JSON.stringify(payload));
    } catch (e) {}

    if (user && db) {
      setSyncStatus('saving');
      try {
        const progressDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'nehirProgress', 'main');
        await setDoc(progressDocRef, payload, { merge: true });
        setSyncStatus('synced');
      } catch (e) {
        setSyncStatus('local');
      }
    }
  };

  const handleGoogleSignIn = async () => {
    if (!auth) {
      showToast('Tarayıcı yerel profili aktif. İlerlemelerin otomatik kaydediliyor!', 'info');
      return;
    }
    try {
      const provider = new GoogleAuthProvider();
      const res = await signInWithPopup(auth, provider);
      if (res.user?.email) {
        setReminderEmail(res.user.email);
      }
      await saveProgress({ reminderEmail: res.user?.email || reminderEmail });
      showToast(`Hoş geldin ${res.user?.displayName || 'Nehir'}! Hesabın senkronize edildi 🎉`);
    } catch (err) {
      showToast('Google penceresi kapatıldı veya izin verilmedi. Misafir kaydın devam ediyor.', 'warning');
    }
  };

  const handleSignOut = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      await signInAnonymously(auth);
      showToast('Google hesabından çıkış yapıldı.');
    } catch (e) {}
  };

  // 3. Günde 4 Kez Hatırlatma Bildirim Zamanlayıcısı
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotificationsEnabled(Notification.permission === 'granted');
    }

    const interval = setInterval(() => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;

      if (reminderTimes.includes(currentHHMM) && lastTriggeredSlot !== currentHHMM) {
        setLastTriggeredSlot(currentHHMM);
        triggerStudyReminder();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [reminderTimes, lastTriggeredSlot, weakWordIds, weakExerciseIds]);

  const requestNotificationPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      showToast('Bu cihaz web bildirimlerini desteklemiyor. E-posta hatırlatıcısını kullanabilirsin!', 'warning');
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      setNotificationsEnabled(true);
      showToast('Harika! Günde 4 kez İtalyanca mini çalışma bildirimi aktif 🔔');
      new Notification('Ciao Nehir! 🇮🇹 Bolzano Hatırlatıcısı', {
        body: 'Bildirimler aktif! Bugün Piazza Walther’de bir kahve molası verip 5 dk İtalyanca pratik yapalım mı?'
      });
    } else {
      setNotificationsEnabled(false);
      showToast('Bildirim izni kapalı. Aşağıdan neehiryavuz@gmail.com adresine e-posta gönderebilirsin.', 'warning');
    }
  };

  const triggerStudyReminder = () => {
    const randomWord = VOCABULARY_DECK[Math.floor(Math.random() * VOCABULARY_DECK.length)];
    const msg = `Günün Kelimesi: "${randomWord.it}" (${randomWord.tr}) — Tekrar bekleyen ${weakExerciseIds.length} diyaloğun var!`;

    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification('Ciao Nehir! ☀️ İtalyanca Mola Zamanı', { body: msg });
    }
    showToast(`🔔 Hatırlatma: ${msg}`);
  };

  const sendEmailReminder = () => {
    const weakWordsList = VOCABULARY_DECK.filter(w => weakWordIds.includes(w.id))
      .map(w => `• ${w.it} (${w.tr})`)
      .join('%0D%0A');

    const subject = encodeURIComponent(`Ciao Nehir! 🇮🇹 Bolzano Günlük İtalyanca Çalışma Özetin (Seviye ${level})`);
    const body =
      `Ciao Nehir! ☀️%0D%0A%0D%0A` +
      `Bolzano Erasmus İtalyanca koçundan günlük hatırlatma:%0D%0A` +
      `• Aktif Seviye: ${level}%0D%0A` +
      `• Toplam Puan: ${xp} XP | Günlük Hedef: ${dailyXp}/${dailyGoal} XP%0D%0A` +
      `• Tekrar Bekleyen Diyalog Sayısı: ${weakExerciseIds.length}%0D%0A%0D%0A` +
      `📌 Bugün Tekrar Etmen Gereken Kelimeler:%0D%0A` +
      `${weakWordsList || '• Tüm kelimeler güncel! Yeni bir senaryoya geçebilirsin.'}%0D%0A%0D%0A` +
      `Hadi 10 dakikalık kahve molasında uygulamayı açıp Marco ile İtalyanca sohbet et! 🍹🏔️`;

    window.open(`mailto:${reminderEmail}?subject=${subject}&body=${body}`, '_blank');
    showToast(`${reminderEmail} için hatırlatma e-postası hazırlandı! ✉️`);
  };

  // --- SINIRSIZ ÇEŞİTLİLİK & DÖNGÜSÜZ SORU SEÇİMİ ---
  const getEligibleExercises = (poolList, targetLevel, targetCategory) => {
    const levelOrder = { A2: 1, B1: 2, B2: 3, C1: 4 };
    const currentLvlRank = levelOrder[targetLevel] || 1;

    const filtered = poolList.filter(ex => {
      const catMatch = targetCategory === 'all' || ex.category === targetCategory;
      const exRank = levelOrder[ex.level] || 1;
      const lvlMatch = exRank <= currentLvlRank + 1 && exRank >= Math.max(1, currentLvlRank - 1);
      return catMatch && lvlMatch;
    });

    if (filtered.length > 0) return filtered;
    const catOnly = poolList.filter(ex => targetCategory === 'all' || ex.category === targetCategory);
    return catOnly.length > 0 ? catOnly : poolList;
  };

  const applySelectedExercise = (chosen, updatedSeen) => {
    setCurrentExerciseId(chosen.id);
    setSessionSeenIds(updatedSeen);
    setShuffledOptions(shuffleArray(chosen.options));
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
  };

  const handleGenerateAiQuestion = async (targetLevel = level, targetCategory = selectedCategory, currentSeen = sessionSeenIds) => {
    if (isGeneratingQuestion) return;
    setIsGeneratingQuestion(true);
    const existingTitles = exercisePool.map(e => e.title);
    const freshEx = await generateFreshExerciseWithGemini(targetLevel, targetCategory, existingTitles, customGeminiKey);
    setIsGeneratingQuestion(false);

    if (freshEx) {
      setExercisePool(prev => [freshEx, ...prev]);
      applySelectedExercise(freshEx, [...currentSeen, freshEx.id]);
      showToast('✨ Gemini senin için yepyeni bir İtalyanca senaryo üretti!');
    } else {
      const fallbackPool = getEligibleExercises(exercisePool, targetLevel, targetCategory).filter(e => e.id !== currentExerciseId);
      const chosen = fallbackPool[Math.floor(Math.random() * fallbackPool.length)] || exercisePool[0];
      applySelectedExercise(chosen, [chosen.id]);
    }
  };

  const pickNextExercise = async (targetLevel = level, targetCategory = selectedCategory, currentSeen = sessionSeenIds, currentId = currentExerciseId) => {
    const pool = getEligibleExercises(exercisePool, targetLevel, targetCategory);
    const unseen = pool.filter(ex => !currentSeen.includes(ex.id) && ex.id !== currentId);

    if (unseen.length === 0) {
      await handleGenerateAiQuestion(targetLevel, targetCategory, currentSeen);
      return;
    }

    const weakPool = unseen.filter(ex => weakExerciseIds.includes(ex.id));
    const freshPool = unseen.filter(ex => !completedExercises.includes(ex.id));

    const candidateList = weakPool.length > 0
      ? weakPool
      : freshPool.length > 0
      ? freshPool
      : unseen;

    const chosen = candidateList[Math.floor(Math.random() * candidateList.length)];
    applySelectedExercise(chosen, [...currentSeen, chosen.id]);
  };

  useEffect(() => {
    if (!currentExerciseId) {
      pickNextExercise(level, selectedCategory, [], null);
    }
  }, []);

  const activeExercise = useMemo(() => {
    return exercisePool.find(ex => ex.id === currentExerciseId) || exercisePool[0];
  }, [exercisePool, currentExerciseId]);

  const handleLevelChange = (newLevel) => {
    setLevel(newLevel);
    saveProgress({ level: newLevel });
    pickNextExercise(newLevel, selectedCategory, [], currentExerciseId);
    showToast(`Seviye ${newLevel} olarak güncellendi! İçerikler uyarlandı.`);
  };

  const handleCategorySelect = (catId) => {
    setSelectedCategory(catId);
    pickNextExercise(level, catId, [], currentExerciseId);
  };

  const handlePronunciationResult = (result) => {
    const entry = {
      id: Date.now().toString(),
      targetText: result.targetText,
      spokenText: result.spokenText,
      score: result.score,
      wrongWords: result.wrongWords,
      date: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
    };

    const updatedHistory = [entry, ...pronunciationHistory].slice(0, 20);
    let updatedWeakWords = [...weakWordIds];
    let updatedWeakEx = [...weakExerciseIds];
    let bonusXp = xp;

    if (result.score < 75) {
      if (result.itemId?.startsWith('v') && !updatedWeakWords.includes(result.itemId)) {
        updatedWeakWords.push(result.itemId);
      }
      if ((result.itemId?.startsWith('ex') || result.itemId?.startsWith('ai-')) && !updatedWeakEx.includes(result.itemId)) {
        updatedWeakEx.push(result.itemId);
      }
      showToast(`Telaffuz skoru %${result.score}. Bu cümleyi Akıllı Tekrar listene ekledim! 🎙️`, 'warning');
    } else {
      bonusXp += 15;
      showToast(`Harika telaffuz (%${result.score})! +15 XP kazandın 🎉`);
    }

    setPronunciationHistory(updatedHistory);
    setWeakWordIds(updatedWeakWords);
    setWeakExerciseIds(updatedWeakEx);
    setXp(bonusXp);

    saveProgress({
      pronunciationHistory: updatedHistory,
      weakWordIds: updatedWeakWords,
      weakExerciseIds: updatedWeakEx,
      xp: bonusXp
    });
  };

  const handleAnswerSubmit = () => {
    if (selectedOption === null || isAnswerSubmitted) return;
    setIsAnswerSubmitted(true);

    const chosen = shuffledOptions[selectedOption];
    let newXp = xp;
    let newDailyXp = dailyXp;
    let newCompleted = [...completedExercises];
    let newWeak = [...weakExerciseIds];

    if (chosen.isCorrect) {
      newXp += 20;
      newDailyXp = Math.min(dailyGoal, dailyXp + 20);
      if (!newCompleted.includes(activeExercise.id)) newCompleted.push(activeExercise.id);
      newWeak = newWeak.filter(id => id !== activeExercise.id);
      showToast('Bravissima Nehir! +20 XP kazandın 🎉');
    } else {
      if (!newWeak.includes(activeExercise.id)) newWeak.push(activeExercise.id);
      showToast('Bu konuyu Akıllı Tekrar listene ekledim, yakında tekrar pekiştireceğiz! 💪', 'warning');
    }

    setXp(newXp);
    setDailyXp(newDailyXp);
    setCompletedExercises(newCompleted);
    setWeakExerciseIds(newWeak);

    saveProgress({
      xp: newXp,
      dailyXp: newDailyXp,
      completedExercises: newCompleted,
      weakExerciseIds: newWeak
    });
  };

  const handleNextExercise = () => {
    pickNextExercise(level, selectedCategory, sessionSeenIds, currentExerciseId);
  };

  const toggleWordWeak = (wordId) => {
    const isWeak = weakWordIds.includes(wordId);
    const updated = isWeak ? weakWordIds.filter(id => id !== wordId) : [...weakWordIds, wordId];
    setWeakWordIds(updated);
    saveProgress({ weakWordIds: updated });
    showToast(isWeak ? 'Tekrar listesinden çıkarıldı' : 'Tekrar edilecek kelimelere eklendi 📌');
  };

  const toggleWordLearned = (wordId) => {
    const isLearned = learnedWordIds.includes(wordId);
    const updated = isLearned ? learnedWordIds.filter(id => id !== wordId) : [...learnedWordIds, wordId];
    const bonusXp = !isLearned ? xp + 10 : xp;
    setLearnedWordIds(updated);
    setXp(bonusXp);
    saveProgress({ learnedWordIds: updated, xp: bonusXp });
    if (!isLearned) showToast('Kelime dağarcığına eklendi! +10 XP ✨');
  };

  const toggleChatVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast('Tarayıcı sesli dikteyi desteklemiyor, klavyeden yazabilirsin.', 'warning');
      return;
    }

    if (isChatRecording && chatRecognitionRef.current) {
      chatRecognitionRef.current.stop();
      setIsChatRecording(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'it-IT';
    recognition.interimResults = false;
    recognition.onresult = (e) => {
      const spoken = e.results[0][0].transcript;
      setChatInput(prev => (prev ? `${prev} ${spoken}` : spoken));
    };
    recognition.onend = () => setIsChatRecording(false);
    recognition.onerror = () => setIsChatRecording(false);
    recognition.start();
    chatRecognitionRef.current = recognition;
    setIsChatRecording(true);
  };

  const handleSendChat = async (customText = null) => {
    const textToSend = (customText || chatInput).trim();
    if (!textToSend || isChatLoading) return;

    const userMsg = { id: Date.now().toString(), sender: 'user', text: textToSend };
    const updatedHistory = [...chatMessages, userMsg];
    setChatMessages(updatedHistory);
    setChatInput('');
    setIsChatLoading(true);

    const aiResponse = await callGeminiAI(
      textToSend,
      level,
      selectedScenario.label,
      updatedHistory,
      customGeminiKey,
      chatPartner
    );

    const aiMsg = {
      id: (Date.now() + 1).toString(),
      sender: 'marco',
      ...aiResponse
    };

    const fullConvo = [...updatedHistory, aiMsg];
    setChatMessages(fullConvo);
    setIsChatLoading(false);

    const newLogEntry = {
      id: Date.now().toString(),
      partner: chatPartner,
      scenario: selectedScenario.label,
      userLine: textToSend,
      aiReply: aiResponse.replyIt,
      correction: aiResponse.correction,
      keyPhrase: aiResponse.keyPhrase || '',
      timestamp: new Date().toLocaleDateString('tr-TR')
    };

    const updatedLogs = [newLogEntry, ...savedChatLogs].slice(0, 30);
    const nextXp = xp + 15;
    const nextDaily = Math.min(dailyGoal, dailyXp + 15);

    setSavedChatLogs(updatedLogs);
    setXp(nextXp);
    setDailyXp(nextDaily);

    saveProgress({
      savedChatLogs: updatedLogs,
      xp: nextXp,
      dailyXp: nextDaily
    });
  };

  const handleScenarioChange = (scen) => {
    setSelectedScenario(scen);
    setChatMessages([
      {
        id: Date.now().toString(),
        sender: 'marco',
        replyIt: scen.starter,
        replyTr: 'Yeni senaryo başlatıldı! Hadi İtalyanca cevap ver.',
        correction: null,
        suggestion: 'Ciao! Che bella idea, parliamone!',
        keyPhrase: 'Che bella idea = Ne güzel fikir'
      }
    ]);
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isChatLoading]);

  const toggleWatchedMedia = (mediaId) => {
    const exists = watchedMediaIds.includes(mediaId);
    const updated = exists ? watchedMediaIds.filter(id => id !== mediaId) : [...watchedMediaIds, mediaId];
    const nextXp = !exists ? xp + 25 : xp;
    setWatchedMediaIds(updated);
    setXp(nextXp);
    saveProgress({ watchedMediaIds: updated, xp: nextXp });
    if (!exists) showToast('Harika! İtalyanca dizi/video izleme bonusu: +25 XP 🎬');
  };

  const toggleFavoriteMedia = (mediaId) => {
    const exists = favoriteMediaIds.includes(mediaId);
    const updated = exists ? favoriteMediaIds.filter(id => id !== mediaId) : [...favoriteMediaIds, mediaId];
    setFavoriteMediaIds(updated);
    saveProgress({ favoriteMediaIds: updated });
  };

  const displayedVocab = useMemo(() => {
    return VOCABULARY_DECK.filter(w => {
      if (vocabFilter === 'weak') return weakWordIds.includes(w.id);
      if (vocabFilter === 'learned') return learnedWordIds.includes(w.id);
      return true;
    }).sort((a, b) => {
      const aWeak = weakWordIds.includes(a.id) ? 1 : 0;
      const bWeak = weakWordIds.includes(b.id) ? 1 : 0;
      return bWeak - aWeak;
    });
  }, [vocabFilter, weakWordIds, learnedWordIds]);

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-stone-800 font-sans pb-24 md:pb-12">
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-stone-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-amber-400/40 flex items-center gap-2.5 max-w-sm">
          <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
          <span className="text-sm font-medium">{toastMessage.msg}</span>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-orange-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 via-rose-500 to-amber-500 flex items-center justify-center text-white shadow-md shadow-orange-200">
              <Mountain className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-lg sm:text-xl tracking-tight text-stone-900">
                  Ciao <span className="text-orange-600">Nehir!</span>
                </h1>
                <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Bolzano 🇮🇹
                </span>
              </div>
              <p className="text-xs text-stone-500 flex items-center gap-1.5">
                {user && !user.isAnonymous ? user.email : 'Erasmus İtalyanca Koçun'}
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span className="text-[11px] text-emerald-700 font-medium">
                  {syncStatus === 'synced' ? 'Buluta Kayıtlı' : 'Cihaza Kayıtlı'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center bg-stone-100 p-1 rounded-xl border border-stone-200/80">
            <span className="text-xs font-semibold text-stone-500 px-2 hidden sm:inline">Seviye:</span>
            {['A2', 'B1', 'B2', 'C1'].map((lvl) => (
              <button
                key={lvl}
                onClick={() => handleLevelChange(lvl)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                  level === lvl
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm scale-105'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-white/60'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-orange-50 border border-orange-200 px-2.5 py-1.5 rounded-xl">
              <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
              <span className="font-extrabold text-xs sm:text-sm text-orange-700">{streak}g</span>
            </div>
            <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded-xl">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span className="font-extrabold text-xs sm:text-sm text-amber-800">{xp} XP</span>
            </div>
            <button
              onClick={() => setActiveTab('settings')}
              className="p-2 rounded-xl bg-stone-100 hover:bg-orange-100 text-stone-700 hover:text-orange-700 border border-stone-200 transition-colors"
              title="Hesap, Gemini API & Bildirim Ayarları"
            >
              <Sliders className="w-4 h-4" />
            </button>
          </div>
        </div>

        <nav className="hidden md:flex max-w-6xl mx-auto px-4 gap-2 pb-2">
          {[
            { id: 'dashboard', label: 'Ana Üs & Konular', icon: Sparkles },
            { id: 'practice', label: 'Akıllı Pratik & Telaffuz', icon: Brain, badge: weakExerciseIds.length },
            { id: 'chat', label: 'Marco & Giulia (AI)', icon: MessageCircle },
            { id: 'vocab', label: 'Kelime & Ses Stüdyosu', icon: BookOpen, badge: weakWordIds.length },
            { id: 'media', label: 'Mola Köşesi (Mini Diziler)', icon: Tv },
            { id: 'settings', label: 'Hesap & Hatırlatıcı', icon: Bell }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-stone-900 text-white shadow-sm'
                    : 'text-stone-600 hover:bg-orange-50 hover:text-orange-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {tab.badge > 0 && (
                  <span className={`text-[11px] px-1.5 py-0.5 rounded-full font-extrabold ${
                    active ? 'bg-orange-500 text-white' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6">
        
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-600 via-amber-600 to-emerald-700 text-white p-6 sm:p-8 shadow-xl">
              <div className="relative z-10 grid md:grid-cols-3 gap-6 items-center">
                <div className="md:col-span-2 space-y-3">
                  <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold">
                    <span>🏔️ Güney Tirol / Alto Adige</span>
                    <span>•</span>
                    <span>Seviye: {level}</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                    Benvenuta a Bolzano, Nehir! ☀️
                  </h2>
                  <p className="text-orange-50 text-sm sm:text-base max-w-xl leading-relaxed">
                    Hem mikrofondan telaffuzunu test edip kendi sesini dinleyebilir, hem de Marco & Giulia ile İtalyanca sohbet edebilirsin. Üstelik sınırsız AI soru motoruyla her seferinde yepyeni senaryolar seni bekliyor!
                  </p>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <button
                      onClick={() => {
                       pickNextExercise(level, 'all', sessionSeenIds, currentExerciseId);
                        setActiveTab('practice');
                      }}
                      className="bg-white text-orange-700 hover:bg-orange-50 font-extrabold px-5 py-3 rounded-2xl shadow-md flex items-center gap-2 transition-transform active:scale-95"
                    >
                      <Zap className="w-5 h-5 fill-orange-500 text-orange-500" />
                      Pratiğe Başla {weakExerciseIds.length > 0 ? `(${weakExerciseIds.length} Tekrar)` : ''}
                    </button>
                    <button
                      onClick={() => setActiveTab('chat')}
                      className="bg-stone-900/40 hover:bg-stone-900/60 backdrop-blur-sm text-white border border-white/30 font-bold px-5 py-3 rounded-2xl flex items-center gap-2 transition-all"
                    >
                      <MessageCircle className="w-5 h-5" />
                      Marco ile Konuş
                    </button>
                    <button
                      onClick={sendEmailReminder}
                      className="bg-emerald-950/50 hover:bg-emerald-950/70 text-emerald-100 border border-emerald-300/30 font-bold px-4 py-3 rounded-2xl text-xs flex items-center gap-1.5"
                    >
                      <Mail className="w-4 h-4" />
                      Mail Özeti Gönder
                    </button>
                  </div>
                </div>

                <div className="bg-white/15 backdrop-blur-md border border-white/25 rounded-2xl p-5 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm">Günlük Erasmus Hedefi</span>
                    <span className="font-extrabold text-amber-200">{dailyXp} / {dailyGoal} XP</span>
                  </div>
                  <div className="w-full h-3 bg-black/20 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-300 to-lime-300 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, (dailyXp / dailyGoal) * 100)}%` }}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                    <div className="bg-black/15 rounded-xl p-2">
                      <div className="text-lg font-extrabold">{learnedWordIds.length}</div>
                      <div className="text-[10px] text-orange-100">Kelime</div>
                    </div>
                    <div className="bg-black/15 rounded-xl p-2">
                      <div className="text-lg font-extrabold">{pronunciationHistory.length}</div>
                      <div className="text-[10px] text-orange-100">Ses Kaydı</div>
                    </div>
                    <div className="bg-black/15 rounded-xl p-2">
                      <div className="text-lg font-extrabold">{savedChatLogs.length}</div>
                      <div className="text-[10px] text-orange-100">AI Sohbet</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {(weakExerciseIds.length > 0 || weakWordIds.length > 0) && (
              <div className="bg-amber-50 border-2 border-amber-200/80 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="p-3 bg-amber-500 text-white rounded-2xl shrink-0 shadow-sm">
                    <Brain className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-stone-900 text-base">
                      Akıllı Tekrar Algoritması Devrede!
                    </h3>
                    <p className="text-sm text-stone-600 mt-0.5">
                      Takıldığın <strong className="text-orange-700">{weakExerciseIds.length} senaryo</strong> ve telaffuzda zorlandığın <strong className="text-orange-700">{weakWordIds.length} kelime</strong> kalıcı hafızana yerleşene kadar öncelikli çıkacak.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('practice')}
                  className="shrink-0 bg-amber-500 hover:bg-amber-600 text-white font-bold px-4 py-2.5 rounded-xl text-sm flex items-center gap-1.5 shadow-sm transition-all"
                >
                  Hemen Pekiştir <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <div>
              <div className="mb-4">
                <h3 className="text-xl font-extrabold text-stone-900">Günlük Hayat & Senaryo Modülleri</h3>
                <p className="text-sm text-stone-500">Bir konu seç, diyalogları çöz ve mikrofonla telaffuzunu test et</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const catExercises = exercisePool.filter(e => e.category === cat.id);
                  const hasWeak = catExercises.some(e => weakExerciseIds.includes(e.id));

                  return (
                    <button
                      key={cat.id}
                      onClick={() => {
                        handleCategorySelect(cat.id);
                        setActiveTab('practice');
                      }}
                      className={`group text-left p-5 rounded-3xl bg-white border-2 ${cat.borderCol} hover:shadow-lg transition-all duration-200 hover:-translate-y-1 relative overflow-hidden`}
                    >
                      {hasWeak && (
                        <span className="absolute top-3 right-3 bg-orange-100 text-orange-700 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-orange-200">
                          Tekrar Önerisi
                        </span>
                      )}
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${cat.color} text-white flex items-center justify-center mb-4 shadow-md group-hover:scale-110 transition-transform`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <h4 className="font-extrabold text-stone-900 text-base mb-1">{cat.title}</h4>
                      <p className="text-xs text-stone-500 mb-3">{cat.subtitle}</p>
                      <div className={`inline-flex items-center gap-1 text-xs font-bold ${cat.textCol}`}>
                        Pratiğe Başla <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'practice' && activeExercise && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 flex-1">
                <button
                  onClick={() => handleCategorySelect('all')}
                  className={`px-4 py-2 rounded-full text-xs font-extrabold shrink-0 transition-all ${
                    selectedCategory === 'all' ? 'bg-stone-900 text-white' : 'bg-white border border-stone-200 text-stone-600 hover:bg-orange-50'
                  }`}
                >
                  🎯 Tümü ({exercisePool.length} Senaryo)
                </button>
                {CATEGORIES.map(c => (
                  <button
                    key={c.id}
                    onClick={() => handleCategorySelect(c.id)}
                    className={`px-4 py-2 rounded-full text-xs font-bold shrink-0 transition-all ${
                      selectedCategory === c.id ? 'bg-orange-600 text-white' : 'bg-white border border-stone-200 text-stone-600 hover:bg-orange-50'
                    }`}
                  >
                    {c.title}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={isGeneratingQuestion}
                onClick={() => handleGenerateAiQuestion(level, selectedCategory, sessionSeenIds)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 text-white text-xs font-extrabold shadow-sm shrink-0 transition-all"
              >
                {isGeneratingQuestion ? (
                  <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Üretiliyor...</>
                ) : (
                  <><Wand2 className="w-3.5 h-3.5" /> Yeni AI Soru Üret</>
                )}
              </button>
            </div>

            <div className="bg-white rounded-3xl border border-stone-200/90 shadow-lg p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-orange-100 text-orange-800">
                    Seviye {activeExercise.level}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-stone-100 text-stone-600 uppercase">
                    {activeExercise.type === 'dialogue' ? '🗣️ Günlük Diyalog' : activeExercise.type === 'reading' ? '📱 Okuduğunu Anlama' : '✍️ Cümle Tamamlama'}
                  </span>
                  {activeExercise.isAiGenerated && (
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-purple-100 text-purple-800 border border-purple-200">
                      ✨ AI Özgün Senaryo
                    </span>
                  )}
                </div>

                {weakExerciseIds.includes(activeExercise.id) && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-rose-100 text-rose-700 border border-rose-200">
                    <RotateCcw className="w-3.5 h-3.5" /> Akıllı Tekrar (Öncelikli)
                  </span>
                )}
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900">{activeExercise.title}</h2>
                <p className="text-sm text-stone-600 mt-1">{activeExercise.context}</p>
              </div>

              {activeExercise.type === 'dialogue' && (
                <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-2xl p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-orange-800 uppercase tracking-wider">
                      {activeExercise.speaker}
                    </span>
                    <button
                      onClick={() => speakItalian(activeExercise.speakerLine)}
                      className="flex items-center gap-1.5 bg-white hover:bg-orange-100 text-orange-700 px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm border border-orange-200 transition-all"
                    >
                      <Volume2 className="w-4 h-4" /> Dinle
                    </button>
                  </div>
                  <p className="text-lg font-bold text-stone-900">“{activeExercise.speakerLine}”</p>
                  <p className="text-xs text-stone-500 italic">({activeExercise.speakerTr})</p>
                </div>
              )}

              {activeExercise.type === 'reading' && activeExercise.messageBox && (
                <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5 space-y-2">
                  <div className="flex items-center justify-between border-b border-emerald-200/60 pb-2">
                    <span className="font-extrabold text-sm text-emerald-900">{activeExercise.messageBox.sender}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-emerald-700">{activeExercise.messageBox.time}</span>
                      <button
                        onClick={() => speakItalian(activeExercise.messageBox.text)}
                        className="p-1.5 bg-white rounded-lg text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                        title="Sesli Dinle"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-base font-medium text-stone-800 leading-relaxed">
                    {activeExercise.messageBox.text}
                  </p>
                </div>
              )}

              {activeExercise.type === 'fill' && (
                <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-5 text-center">
                  <p className="text-lg font-bold text-stone-900 leading-relaxed">
                    “{activeExercise.sentenceBefore}
                    <span className="inline-block mx-2 px-4 py-0.5 border-b-2 border-dashed border-indigo-500 text-indigo-700 bg-white rounded">
                      {selectedOption !== null && shuffledOptions[selectedOption] ? shuffledOptions[selectedOption].text : '.......'}
                    </span>
                    {activeExercise.sentenceAfter}”
                  </p>
                </div>
              )}

              <div className="space-y-3">
                <p className="font-bold text-stone-800 text-sm sm:text-base">{activeExercise.question}</p>
                <div className="space-y-2.5">
                  {shuffledOptions.map((opt, idx) => {
                    const optionLetter = String.fromCharCode(65 + idx);
                    let btnStyle = 'border-stone-200 hover:border-orange-400 hover:bg-orange-50/40 text-stone-800';
                    if (selectedOption === idx && !isAnswerSubmitted) {
                      btnStyle = 'border-orange-500 bg-orange-50 ring-2 ring-orange-200 text-stone-900';
                    } else if (isAnswerSubmitted) {
                      if (opt.isCorrect) {
                        btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-200';
                      } else if (selectedOption === idx && !opt.isCorrect) {
                        btnStyle = 'border-rose-500 bg-rose-50 text-rose-900';
                      } else {
                        btnStyle = 'border-stone-200 opacity-50';
                      }
                    }

                    return (
                      <div key={idx} className="flex items-center gap-2">
                        <button
                          disabled={isAnswerSubmitted}
                          onClick={() => setSelectedOption(idx)}
                          className={`flex-1 text-left p-4 rounded-2xl border-2 font-semibold text-sm sm:text-base transition-all flex items-center justify-between gap-3 ${btnStyle}`}
                        >
                          <span className="flex items-center gap-3">
                            <span className="w-7 h-7 rounded-lg bg-stone-100 border border-stone-200 text-xs font-extrabold flex items-center justify-center shrink-0 text-stone-700">
                              {optionLetter}
                            </span>
                            <span>{opt.text}</span>
                          </span>
                          {isAnswerSubmitted && opt.isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                          {isAnswerSubmitted && selectedOption === idx && !opt.isCorrect && <XCircle className="w-5 h-5 text-rose-600 shrink-0" />}
                        </button>
                        <button
                          onClick={() => speakItalian(opt.text)}
                          className="p-3.5 rounded-2xl border border-stone-200 hover:bg-stone-100 text-stone-600 shrink-0"
                          title="Telaffuzu Dinle"
                        >
                          <Volume2 className="w-5 h-5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {isAnswerSubmitted && selectedOption !== null && shuffledOptions[selectedOption] && (
                <div className="space-y-4">
                  <div className={`p-4 rounded-2xl border ${
                    shuffledOptions[selectedOption].isCorrect
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}>
                    <p className="font-bold text-sm">
                      {shuffledOptions[selectedOption].feedback}
                    </p>
                  </div>

                  <PronunciationCoach
                    targetText={
                      activeExercise.type === 'fill'
                        ? `${activeExercise.sentenceBefore}${activeExercise.options.find(o => o.isCorrect)?.text || ''}${activeExercise.sentenceAfter}`
                        : (activeExercise.options.find(o => o.isCorrect)?.text || '')
                    }
                    itemId={activeExercise.id}
                    customApiKey={customGeminiKey}
                    onPronunciationResult={handlePronunciationResult}
                  />
                </div>
              )}

              <div className="pt-2 flex justify-between items-center gap-3">
                <button
                  type="button"
                  disabled={isGeneratingQuestion}
                  onClick={handleNextExercise}
                  className="text-xs font-bold text-stone-500 hover:text-stone-800 px-3 py-2 rounded-xl hover:bg-stone-100"
                >
                  Farklı Soru Getir ↻
                </button>

                {!isAnswerSubmitted ? (
                  <button
                    disabled={selectedOption === null}
                    onClick={handleAnswerSubmit}
                    className="w-full sm:w-auto bg-gradient-to-r from-orange-500 to-amber-500 disabled:opacity-40 text-white font-extrabold px-8 py-3.5 rounded-2xl shadow-md hover:shadow-lg transition-all"
                  >
                    Cevabı Kontrol Et
                  </button>
                ) : (
                  <button
                    disabled={isGeneratingQuestion}
                    onClick={handleNextExercise}
                    className="w-full sm:w-auto bg-stone-900 hover:bg-stone-800 text-white font-extrabold px-8 py-3.5 rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all"
                  >
                    Sonraki Yeni Senaryo <ArrowRight className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6">
            <div className="space-y-4">
              <div className="bg-white rounded-3xl border border-stone-200 p-5 shadow-sm space-y-3">
                <div className="text-xs font-extrabold uppercase tracking-wider text-stone-400">Sohbet Arkadaşını Seç</div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { name: 'Marco', role: 'Dağ & Aperitivo', color: 'from-emerald-500 to-teal-600' },
                    { name: 'Giulia', role: 'Tasarım & Sinema', color: 'from-rose-500 to-pink-600' }
                  ].map(p => (
                    <button
                      key={p.name}
                      onClick={() => setChatPartner(p.name)}
                      className={`p-3 rounded-2xl border-2 text-left transition-all ${
                        chatPartner === p.name
                          ? 'border-orange-500 bg-orange-50/60'
                          : 'border-stone-200 hover:bg-stone-50'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${p.color} text-white font-extrabold flex items-center justify-center text-sm mb-1.5`}>
                        {p.name[0]}
                      </div>
                      <div className="font-extrabold text-xs text-stone-900">{p.name}</div>
                      <div className="text-[10px] text-stone-500">{p.role}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-stone-200 p-4 shadow-sm space-y-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-stone-400 px-2">Sohbet Konusu Seç</h4>
                {CHAT_SCENARIOS.map(sc => (
                  <button
                    key={sc.id}
                    onClick={() => handleScenarioChange(sc)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                      selectedScenario.id === sc.id
                        ? 'bg-orange-500 text-white shadow-sm'
                        : 'hover:bg-stone-100 text-stone-700'
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>

              <div className="bg-white rounded-3xl border border-stone-200 p-4 shadow-sm space-y-2.5 max-h-60 overflow-y-auto">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-extrabold text-stone-700 flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-orange-600" /> Kaydedilen Sohbet Kalıpları
                  </span>
                  <span className="text-[11px] font-bold text-stone-400">{savedChatLogs.length}</span>
                </div>
                {savedChatLogs.length === 0 ? (
                  <p className="text-[11px] text-stone-400 px-1">
                    Sohbet ettikçe öğrendiğin yeni İtalyanca kalıplar ve düzeltmeler burada otomatik birikir.
                  </p>
                ) : (
                  savedChatLogs.slice(0, 8).map(log => (
                    <div key={log.id} className="p-2.5 rounded-xl bg-stone-50 border border-stone-100 text-[11px] space-y-1">
                      <div className="font-bold text-orange-700">{log.keyPhrase || log.aiReply}</div>
                      <div className="text-stone-500 truncate">Sen: “{log.userLine}”</div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="md:col-span-2 bg-white rounded-3xl border border-stone-200 shadow-lg flex flex-col h-[620px] overflow-hidden">
              <div className="px-5 py-3.5 bg-stone-50 border-b border-stone-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm text-stone-900">{chatPartner} (Bolzano)</span>
                  <span className="text-xs text-stone-400">•</span>
                  <span className="text-xs font-bold text-stone-600">{selectedScenario.label}</span>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                  Seviye: {level}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-[#FAF7F2]">
                {chatMessages.map((msg) => (
                  <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                    {msg.sender === 'user' ? (
                      <div className="bg-orange-600 text-white px-4 py-3 rounded-2xl rounded-tr-sm max-w-[85%] shadow-sm">
                        <p className="text-sm font-medium">{msg.text}</p>
                      </div>
                    ) : (
                      <div className="space-y-2 max-w-[90%]">
                        <div className="bg-white border border-stone-200 px-4 py-3.5 rounded-2xl rounded-tl-sm shadow-sm space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm sm:text-base font-bold text-stone-900">{msg.replyIt}</p>
                            <button
                              onClick={() => speakItalian(msg.replyIt)}
                              className="p-1.5 rounded-lg bg-orange-50 text-orange-600 hover:bg-orange-100 shrink-0"
                              title="Sesli Dinle"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-xs text-stone-500 border-t border-stone-100 pt-1.5">
                            🇹🇷 {msg.replyTr}
                          </p>
                        </div>

                        {msg.correction && (
                          <div className="bg-emerald-50 border border-emerald-200/80 px-3.5 py-2 rounded-xl text-xs text-emerald-900 flex items-start gap-2">
                            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span><strong>Koç Notu:</strong> {msg.correction}</span>
                          </div>
                        )}

                        {msg.suggestion && (
                          <button
                            onClick={() => setChatInput(msg.suggestion)}
                            className="inline-flex items-center gap-1.5 text-xs bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 px-3 py-1.5 rounded-full transition-colors"
                          >
                            <span>💡 Örnek cevap: “{msg.suggestion}”</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {isChatLoading && (
                  <div className="flex items-center gap-2 text-xs text-stone-500 font-medium px-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-orange-500" />
                    {chatPartner} yazıyor...
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <form
                onSubmit={(e) => { e.preventDefault(); handleSendChat(); }}
                className="p-3 bg-white border-t border-stone-200 flex items-center gap-2"
              >
                <button
                  type="button"
                  onClick={toggleChatVoiceInput}
                  className={`p-3.5 rounded-2xl border transition-all shrink-0 ${
                    isChatRecording
                      ? 'bg-rose-600 text-white border-rose-600 animate-pulse'
                      : 'bg-stone-100 hover:bg-rose-50 text-stone-700 hover:text-rose-600 border-stone-200'
                  }`}
                  title="Mikrofona İtalyanca Konuş"
                >
                  <Mic className="w-5 h-5" />
                </button>
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={isChatRecording ? 'Seni dinliyorum, İtalyanca konuş...' : 'İtalyanca yaz veya mikrofona konuş...'}
                  className="flex-1 bg-stone-100 focus:bg-white border border-stone-200 focus:border-orange-400 rounded-2xl px-4 py-3 text-sm outline-none transition-all"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || isChatLoading}
                  className="bg-orange-600 hover:bg-orange-700 disabled:opacity-40 text-white p-3.5 rounded-2xl shadow-sm transition-all shrink-0"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'vocab' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-stone-200 shadow-sm">
              <div>
                <h2 className="text-xl font-extrabold text-stone-900">Kelime Defteri & Mikrofonlu Telaffuz Pratiği</h2>
                <p className="text-sm text-stone-500">
                  Her kelimenin okunuşunu dinle, mikrofona okuyup kendi sesinle karşılaştır ve zorlandıklarını işaretle.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'all', label: `Tümü (${VOCABULARY_DECK.length})` },
                  { id: 'weak', label: `📌 Tekrar (${weakWordIds.length})` },
                  { id: 'learned', label: `✅ Öğrendim (${learnedWordIds.length})` }
                ].map(f => (
                  <button
                    key={f.id}
                    onClick={() => setVocabFilter(f.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all ${
                      vocabFilter === f.id ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-600 hover:bg-orange-50'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {displayedVocab.map((word) => {
                const isFlipped = !!flippedCards[word.id];
                const isWeak = weakWordIds.includes(word.id);
                const isLearned = learnedWordIds.includes(word.id);

                return (
                  <div
                    key={word.id}
                    className={`rounded-3xl border-2 p-5 transition-all flex flex-col justify-between bg-white shadow-sm space-y-4 ${
                      isWeak ? 'border-amber-400 bg-amber-50/15' : isLearned ? 'border-emerald-200' : 'border-stone-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{word.emoji}</span>
                          <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
                            {word.level}
                          </span>
                        </div>
                        <button
                          onClick={() => speakItalian(word.it)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-orange-50 text-orange-700 hover:bg-orange-100 text-xs font-bold transition-colors"
                        >
                          <Volume2 className="w-4 h-4" /> Dinle
                        </button>
                      </div>

                      <div
                        onClick={() => setFlippedCards(prev => ({ ...prev, [word.id]: !prev[word.id] }))}
                        className="cursor-pointer py-1"
                      >
                        <h3 className="text-lg font-extrabold text-stone-900">{word.it}</h3>
                        <p className="text-xs font-mono text-orange-700 mt-0.5">Okunuşu: [{word.phonetic}]</p>
                        {isFlipped ? (
                          <div className="space-y-1.5 mt-2.5 pt-2.5 border-t border-stone-100">
                            <p className="text-sm font-bold text-stone-800">{word.tr}</p>
                            <p className="text-xs text-stone-600 bg-stone-50 p-2.5 rounded-xl italic">
                              “{word.example}”
                            </p>
                          </div>
                        ) : (
                          <p className="text-xs text-stone-400 font-medium mt-1.5">
                            Türkçe anlamı ve örnek cümle için dokun 👆
                          </p>
                        )}
                      </div>
                    </div>

                    <PronunciationCoach
                      targetText={word.it}
                      itemId={word.id}
                      customApiKey={customGeminiKey}
                      onPronunciationResult={handlePronunciationResult}
                    />

                    <div className="flex items-center gap-2 pt-2 border-t border-stone-100">
                      <button
                        onClick={() => toggleWordWeak(word.id)}
                        className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                          isWeak
                            ? 'bg-amber-500 text-white'
                            : 'bg-stone-100 text-stone-600 hover:bg-amber-100 hover:text-amber-800'
                        }`}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        {isWeak ? 'Tekrar Listesinde' : 'Zorlandım'}
                      </button>

                      <button
                        onClick={() => toggleWordLearned(word.id)}
                        className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                          isLearned
                            ? 'bg-emerald-600 text-white'
                            : 'bg-stone-100 text-stone-600 hover:bg-emerald-100 hover:text-emerald-800'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        {isLearned ? 'Öğrendim' : 'Öğrendim İşaretle'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'media' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-stone-900 via-stone-800 to-orange-950 text-white rounded-3xl p-6 sm:p-8 shadow-lg">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2 max-w-2xl">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-orange-500/30 text-orange-200 border border-orange-400/30">
                    🍿 Pausa Caffè & Chill
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold">
                    Sıkılmadan İtalyanca: Maksimum 20 Dakikalık Diziler & Klipler
                  </h2>
                  <p className="text-sm text-stone-300">
                    Bolzano’da kahveni içerken izleyebileceğin 5-20 dakikalık gerçek İtalyan yapımları. İzlediklerini işaretle, +25 XP kap!
                  </p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center shrink-0 border border-white/15">
                  <div className="text-2xl font-extrabold text-amber-400">{watchedMediaIds.length} / {MEDIA_RECOMMENDATIONS.length}</div>
                  <div className="text-xs text-stone-300">İzlenen Yapım</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {MEDIA_RECOMMENDATIONS.map((item) => {
                const isWatched = watchedMediaIds.includes(item.id);
                const isFav = favoriteMediaIds.includes(item.id);
                const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(item.searchQuery)}`;

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className={`h-32 bg-gradient-to-br ${item.gradient} p-5 text-white flex flex-col justify-between relative`}>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-extrabold bg-black/30 backdrop-blur-sm px-2.5 py-1 rounded-full">
                            ⏱️ {item.duration}
                          </span>
                          <button
                            onClick={() => toggleFavoriteMedia(item.id)}
                            className="p-2 rounded-full bg-black/25 hover:bg-black/40 transition-colors"
                          >
                            <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-400 text-rose-400' : 'text-white'}`} />
                          </button>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold bg-white/20 px-2.5 py-0.5 rounded-lg">
                            {item.badge}
                          </span>
                          <span className="text-xs font-extrabold bg-white text-stone-900 px-2.5 py-0.5 rounded-lg">
                            {item.level}
                          </span>
                        </div>
                      </div>

                      <div className="p-5 space-y-2.5">
                        <div className="text-xs font-bold text-orange-600 uppercase tracking-wide">
                          {item.platform} • {item.genre}
                        </div>
                        <h3 className="text-lg font-extrabold text-stone-900">{item.title}</h3>
                        <p className="text-xs text-stone-600 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>

                    <div className="p-5 pt-0 flex flex-col gap-2">
                      <a
                        href={youtubeSearchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full bg-stone-900 hover:bg-orange-600 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        YouTube’da Bölümleri Aç
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>

                      <button
                        onClick={() => toggleWatchedMedia(item.id)}
                        className={`w-full py-2 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-all ${
                          isWatched
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                        }`}
                      >
                        <CheckCircle2 className={`w-4 h-4 ${isWatched ? 'text-emerald-600' : 'text-stone-400'}`} />
                        {isWatched ? 'İzlendi (+25 XP Alındı)' : 'İzledim Olarak İşaretle'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-blue-50 text-blue-600">
                    <UserCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-stone-900">Google Hesabı & Bulut Kaydı</h3>
                    <p className="text-xs text-stone-500">Tüm cihazlardan (Web, iOS, Android) ilerlemeni senkronize et</p>
                  </div>
                </div>

                {user && !user.isAnonymous ? (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-3">
                    <div className="text-xs font-bold text-emerald-900">
                      ✅ Bağlı Hesap: {user.displayName || 'Nehir'} ({user.email})
                    </div>
                    <button
                      onClick={handleSignOut}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-bold text-stone-700 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Çıkış Yap
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-stone-600 leading-relaxed">
                      Şu an misafir profilindesin ve ilerlemelerin otomatik kaydediliyor. Kendi Google hesabını bağlayarak hem telefonundan hem bilgisayarından aynı verilere ulaşabilirsin.
                    </p>
                    <button
                      onClick={handleGoogleSignIn}
                      className="w-full bg-stone-900 hover:bg-stone-800 text-white font-extrabold py-3 px-4 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
                    >
                      <UserCheck className="w-4 h-4 text-amber-400" />
                      Google Hesabı ile Bağlan
                    </button>
                  </div>
                )}

                <div className="pt-4 border-t border-stone-100 space-y-2.5">
                  <label className="text-xs font-extrabold text-stone-800 flex items-center gap-1.5">
                    <Key className="w-4 h-4 text-orange-600" />
                    Kendi Gemini Hesabı / API Anahtarı (İsteğe Bağlı)
                  </label>
                  <p className="text-[11px] text-stone-500">
                    Uygulama dahili Gemini bağlantısıyla doğrudan çalışır. İstersen kendi Google AI Studio / Gemini anahtarını da buraya bağlayabilirsin:
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      value={customGeminiKey}
                      onChange={(e) => setCustomGeminiKey(e.target.value)}
                      placeholder="AIzaSy... (Opsiyonel kişisel anahtar)"
                      className="flex-1 bg-stone-100 border border-stone-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-orange-400"
                    />
                    <button
                      onClick={() => {
                        try { localStorage.setItem('nehir_custom_gemini_key', customGeminiKey); } catch (e) {}
                        showToast('Gemini bağlantı ayarın kaydedildi! ✨');
                      }}
                      className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-4 py-2 rounded-xl text-xs"
                    >
                      Kaydet
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-amber-50 text-amber-600">
                    <Bell className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-stone-900">Günde 4 Kez Hatırlatma & E-posta</h3>
                    <p className="text-xs text-stone-500">Telefon bildirimi ve e-posta ile düzenli çalışma takibi</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-stone-700 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-orange-600" />
                    Günlük Otomatik Hatırlatma Saatleri (4 Öğün İtalyanca):
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {reminderTimes.map((t, i) => (
                      <input
                        key={i}
                        type="time"
                        value={t}
                        onChange={(e) => {
                          const updated = [...reminderTimes];
                          updated[i] = e.target.value;
                          setReminderTimes(updated);
                          saveProgress({ reminderTimes: updated });
                        }}
                        className="bg-stone-100 border border-stone-200 rounded-xl px-2 py-2 text-xs font-extrabold text-center text-stone-800"
                      />
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={requestNotificationPermission}
                    className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all ${
                      notificationsEnabled
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-500 hover:bg-amber-600 text-white'
                    }`}
                  >
                    <Bell className="w-4 h-4" />
                    {notificationsEnabled ? 'Bildirimler Aktif ✅' : 'Telefon Bildirimlerini Aç'}
                  </button>
                  <button
                    onClick={triggerStudyReminder}
                    className="py-2.5 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold"
                  >
                    Test Bildirimi Gönder
                  </button>
                </div>

                <div className="pt-4 border-t border-stone-100 space-y-2.5">
                  <label className="text-xs font-extrabold text-stone-800 flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-rose-600" />
                    E-posta Hatırlatma Adresi (Bildirim kapalıysa yedek):
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={reminderEmail}
                      onChange={(e) => setReminderEmail(e.target.value)}
                      className="flex-1 bg-stone-100 border border-stone-200 rounded-xl px-3 py-2 text-xs font-medium text-stone-800"
                    />
                    <button
                      onClick={() => {
                        saveProgress({ reminderEmail });
                        showToast('E-posta adresi kaydedildi!');
                      }}
                      className="bg-stone-200 hover:bg-stone-300 text-stone-800 font-bold px-3 py-2 rounded-xl text-xs"
                    >
                      Güncelle
                    </button>
                  </div>
                  <button
                    onClick={sendEmailReminder}
                    className="w-full bg-rose-600 hover:bg-rose-700 text-white font-extrabold py-3 px-4 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
                  >
                    <Mail className="w-4 h-4" />
                    {reminderEmail} Adresine Şimdi Çalışma Özeti Gönder
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-3">
              <h3 className="font-extrabold text-stone-900 flex items-center gap-2">
                <AudioLines className="w-5 h-5 text-orange-600" />
                Son Telaffuz Analizlerin ({pronunciationHistory.length})
              </h3>
              {pronunciationHistory.length === 0 ? (
                <p className="text-xs text-stone-500">
                  Henüz ses kaydı yapmadın. Pratik veya Kelime Defteri sekmesinde mikrofona basıp İtalyanca cümleleri okuduğunda skorların buraya kaydedilecek!
                </p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {pronunciationHistory.slice(0, 6).map(item => (
                    <div key={item.id} className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-stone-900 truncate max-w-[75%]">
                          “{item.targetText}”
                        </span>
                        <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                          item.score >= 75 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          %{item.score}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-500">
                        Okunan: <span className="italic">{item.spokenText || '(Anlaşılamadı)'}</span> • {item.date}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 px-1 py-2 flex justify-around items-center shadow-lg">
        {[
          { id: 'dashboard', label: 'Ana Üs', icon: Sparkles },
          { id: 'practice', label: 'Pratik', icon: Brain },
          { id: 'chat', label: 'AI Sohbet', icon: MessageCircle },
          { id: 'vocab', label: 'Telaffuz', icon: Mic },
          { id: 'media', label: 'Dizi', icon: Tv },
          { id: 'settings', label: 'Bildirim', icon: Bell }
        ].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-xl transition-all ${
                active ? 'text-orange-600 bg-orange-50 font-extrabold' : 'text-stone-500 font-medium'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px]">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
