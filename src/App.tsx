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
      { text: 'mozzafiato', isCorrect: true, feedback: 'Muhteşem! "
