import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Coffee, GraduationCap, Train, ShoppingBag, Heart, Home, Film, Stethoscope,
  Sparkles, Volume2, Mic, Square, Ear, RotateCcw, CheckCircle2, XCircle,
  ArrowRight, Flame, Trophy, MessageCircle, BookOpen, Tv, Bell, Sliders,
  Brain, Zap, ChevronRight, Send, RefreshCw, Check, Play, ExternalLink,
  Mail, Clock, AudioLines, Wand2, History
} from 'lucide-react';
import {
  buildLargeExercisePool,
  createInstantDynamicScenario,
  type ExerciseItem
} from './questionsEngine';

const CATEGORIES = [
  { id: 'kafe', title: 'Kafe & Aperitivo', subtitle: 'Kahve, sipariş & restoran', icon: Coffee, color: 'from-amber-500 to-orange-600', borderCol: 'border-amber-200', textCol: 'text-amber-700' },
  { id: 'universite', title: 'unibz & Kampüs', subtitle: 'Dersler, kütüphane & hocalar', icon: GraduationCap, color: 'from-blue-500 to-indigo-600', borderCol: 'border-blue-200', textCol: 'text-blue-700' },
  { id: 'seyahat', title: 'Tren & Dolomitler', subtitle: 'Bilet, aktarma & dağ rotaları', icon: Train, color: 'from-emerald-500 to-teal-600', borderCol: 'border-emerald-200', textCol: 'text-emerald-700' },
  { id: 'alisveris', title: 'Portici & Pazar', subtitle: 'Giyim, beden & meyve pazarı', icon: ShoppingBag, color: 'from-pink-500 to-rose-600', borderCol: 'border-pink-200', textCol: 'text-pink-700' },
  { id: 'flort', title: 'Sosyal & Arkadaşlık', subtitle: 'Buluşma, davet & sohbet', icon: Heart, color: 'from-rose-500 to-red-600', borderCol: 'border-rose-200', textCol: 'text-rose-700' },
  { id: 'aile', title: 'Ev & Ev Arkadaşı', subtitle: 'Kira, temizlik & günlük düzen', icon: Home, color: 'from-violet-500 to-purple-600', borderCol: 'border-violet-200', textCol: 'text-violet-700' },
  { id: 'sinema', title: 'Sinema & Kültür', subtitle: 'Filmler, konserler & etkinlik', icon: Film, color: 'from-cyan-500 to-sky-600', borderCol: 'border-cyan-200', textCol: 'text-cyan-700' },
  { id: 'saglik', title: 'Sağlık & Spor', subtitle: 'Eczane, doktor & spor salonu', icon: Stethoscope, color: 'from-lime-600 to-green-700', borderCol: 'border-lime-200', textCol: 'text-lime-700' }
];

const VOCABULARY_DECK = [
  { id: 'v1', level: 'A2', emoji: '☕', it: 'Un cappuccino e una brioche', phonetic: 'un kap-puç-çi-no e u-na bri-oş', tr: 'Bir kapuçino ve bir kruvasan', example: 'Buongiorno, vorrei un cappuccino e una brioche alla crema.' },
  { id: 'v2', level: 'A2', emoji: '🚆', it: 'Da quale binario parte il treno?', phonetic: 'da kva-le bi-nar-yo par-te il tre-no', tr: 'Tren hangi perondan kalkıyor?', example: 'Scusi, da quale binario parte il treno per Verona?' },
  { id: 'v3', level: 'B1', emoji: '🍹', it: 'Facciamo aperitivo in Piazza Walther?', phonetic: 'faç-ça-mo a-pe-ri-ti-vo in pyat-sa val-ter', tr: 'Walther Meydanı’nda aperitivo yapalım mı?', example: 'Stasera dopo le lezioni facciamo aperitivo in Piazza Walther?' },
  { id: 'v4', level: 'B1', emoji: '🎟️', it: 'Convalidare il biglietto', phonetic: 'kon-va-li-da-re il bil-yet-to', tr: 'Bileti makinede onaylatmak/damgalatmak', example: 'Ricordati di convalidare il biglietto prima di salire!' },
  { id: 'v5', level: 'B1', emoji: '🏔️', it: 'Uno spettacolo mozzafiato', phonetic: 'u-no spet-ta-ko-lo mot-sa-fya-to', tr: 'Nefes kesici bir manzara', example: 'Le Dolomiti al tramonto sono uno spettacolo mozzafiato.' },
  { id: 'v6', level: 'B2', emoji: '🎓', it: 'Superare l’esame a pieni voti', phonetic: 'su-pe-ra-re le-za-me a pye-ni vo-ti', tr: 'Sınavı tam notla geçmek', example: 'Nehir ha studiato molto e ha superato l’esame a pieni voti.' },
  { id: 'v7', level: 'B2', emoji: '🧊', it: 'Rompere il ghiaccio', phonetic: 'rom-pe-re il gyat-ço', tr: 'Buzları eritmek / ilk adımı atmak', example: 'Una battuta simpatica è bastata per rompere il ghiaccio.' },
  { id: 'v8', level: 'C1', emoji: '✨', it: 'Ambientarsi perfettamente', phonetic: 'am-byen-tar-si per-fet-ta-men-te', tr: 'Ortama mükemmel şekilde uyum sağlamak', example: 'Mi sono ambientata perfettamente al ritmo di Bolzano.' }
];

const MEDIA_RECOMMENDATIONS = [
  { id: 'm1', title: 'Skam Italia (Kısa Klipler)', platform: 'YouTube / Netflix', duration: '8 - 15 dk', level: 'A2 - B1', genre: 'Gençlik & Üniversite', desc: 'Roma’daki üniversite gençlerinin gerçek günlük konuşmaları ve arkadaşlıkları.', searchQuery: 'Skam Italia clip ita', badge: 'En Popüler 🔥', gradient: 'from-pink-500 to-rose-600' },
  { id: 'm2', title: 'Easy Italian - Street Interviews', platform: 'YouTube', duration: '10 - 14 dk', level: 'A2 - B2', genre: 'Sokak Röportajları', desc: 'İtalya sokaklarında günlük hayat üzerine çift altyazılı röportajlar.', searchQuery: 'Easy Italian street interviews', badge: 'Çift Altyazılı 🎯', gradient: 'from-emerald-500 to-teal-600' },
  { id: 'm3', title: 'Camera Café Italia', platform: 'YouTube / RaiPlay', duration: '5 - 7 dk', level: 'A2 - B1', genre: 'Komedi Skeçleri', desc: 'Kahve makinesi önündeki kısa ve eğlenceli diyaloglar.', searchQuery: 'Camera Cafe Italia episodi completi', badge: 'Kahve Molası ☕', gradient: 'from-amber-500 to-orange-600' },
  { id: 'm4', title: 'Strappare lungo i bordi', platform: 'Netflix', duration: '16 - 20 dk', level: 'B1 - C1', genre: 'Modern İtalyan Animasyon', desc: 'Her bölümü 16 dakika süren modern bir İtalyan başyapıtı.', searchQuery: 'Strappare lungo i bordi trailer ita', badge: 'Bölümler 16 dk 🎬', gradient: 'from-blue-600 to-cyan-600' }
];

const CHAT_SCENARIOS = [
  { id: 'aperitivo', label: '🍹 Piazza Walther’de Aperitivo', starter: 'Ciao Nehir! Finalmente sei a Bolzano! Cosa prendi da bere, uno Spritz o qualcosa di analcolico?' },
  { id: 'unibz', label: '🎓 unibz Kampüste İlk Gün', starter: 'Ehi Nehir! Benvenuta all’università di Bolzano! Come ti sembrano i corsi finora?' },
  { id: 'weekend', label: '🏔️ Dolomitler’de Hafta Sonu', starter: 'Ciao Nehir! Questo weekend c’è il sole. Ti va di prendere la funivia del Renon?' },
  { id: 'dinner', label: '🍕 Akşam Yemeği & Gelato', starter: 'Ho una fame incredibile! Stasera preferisci una pizza o proviamo i canederli tirolesi?' }
];

const shuffleArray = <T,>(arr: T[]): T[] => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const speakItalian = (text: string) => {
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

async function generateFreshExerciseWithGemini(
  level: 'A2' | 'B1' | 'B2' | 'C1',
  category: string,
  existingTitles: string[],
  customKey: string,
  seedCounter: number
): Promise<ExerciseItem> {
  const cleanKey = customKey.trim();
  if (cleanKey) {
    try {
      const prompt = `Sen Bolzano (Güney Tirol, İtalya) şehrinde Erasmus yapan Türk üniversite öğrencisi Nehir için İtalyanca öğretmeni yapay zekasın.
Seviye: ${level}. Kategori: ${category === 'all' ? 'Günlük İtalyan hayatı' : category}.
Daha önce sorulmuş şu başlıklardan tamamen farklı yeni bir soru üret: ${existingTitles.slice(-15).join(', ')}.
Sadece aşağıdaki JSON formatında yanıt ver:
{"category":"${category === 'all' ? 'kafe' : category}","level":"${level}","type":"dialogue","title":"Kısa Türkçe başlık","context":"Türkçe bağlam açıklaması","speaker":"İtalyan karakter adı","speakerLine":"İtalyanca cümle","speakerTr":"Türkçe çeviri","question":"Türkçe soru","options":[{"text":"Doğru İtalyanca cevap","isCorrect":true,"feedback":"Türkçe açıklama"},{"text":"Yanlış şık 1","isCorrect":false,"feedback":"Türkçe neden yanlış"},{"text":"Yanlış şık 2","isCorrect":false,"feedback":"Türkçe neden yanlış"}]}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(cleanKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.95 }
          })
        }
      );

      if (res.ok) {
        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const parsed = JSON.parse(rawText);
        if (parsed && parsed.title && Array.isArray(parsed.options) && parsed.options.length >= 3) {
          return {
            ...parsed,
            id: `gemini-ai-${Date.now()}-${seedCounter}`,
            isAiGenerated: true
          };
        }
      }
    } catch (e) {
      // API hatası olursa anında yerleşik dinamik üretece geç
    }
  }

  return createInstantDynamicScenario(level, category, seedCounter);
}

async function callChatAI(
  userMessage: string,
  level: string,
  scenarioLabel: string,
  customKey: string,
  partnerName: string
) {
  const cleanKey = customKey.trim();
  if (cleanKey) {
    try {
      const prompt = `Sen Bolzano'da yaşayan İtalyan üniversite öğrencisi ${partnerName}'sun. Nehir ile "${scenarioLabel}" konusunda (Seviye: ${level}) sohbet ediyorsun.
Nehir şunu yazdı: "${userMessage}".
Sadece şu JSON formatında yanıt ver:
{"replyIt":"Doğal İtalyanca cevabın","replyTr":"Cevabının Türkçe çevirisi","correction":"Nehir'in cümlesinde hata varsa nazik Türkçe düzeltme, yoksa null","suggestion":"Nehir'in devam edebileceği örnek İtalyanca cevap"}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(cleanKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.85 }
          })
        }
      );
      if (res.ok) {
        const data = await res.json();
        const parsed = JSON.parse(data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');
        if (parsed.replyIt) return parsed;
      }
    } catch (e) {}
  }

  return {
    replyIt: `Che bello sentirti Nehir! A Bolzano oggi c’è un’atmosfera fantastica. Raccontami di più!`,
    replyTr: `Seni duymak ne güzel Nehir! Bugün Bolzano’da harika bir atmosfer var. Bana biraz daha anlat!`,
    correction: null,
    suggestion: `Grazie ${partnerName}! Mi piace tantissimo vivere qui a Bolzano.`
  };
}

function PronunciationCoach({ targetText, customApiKey, onScore }: { targetText: string; customApiKey: string; onScore: (score: number, spoken: string) => void }) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [spoken, setSpoken] = useState('');
  const [score, setScore] = useState<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<any>(null);
  const chunksRef = useRef<Blob[]>([]);
  const spokenRef = useRef('');

  useEffect(() => {
    setAudioUrl(null);
    setSpoken('');
    setScore(null);
  }, [targetText]);

  const startRec = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      chunksRef.current = [];
      spokenRef.current = '';

      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach(t => t.stop());

        const clean = (s: string) => s.toLowerCase().replace(/[.,!?'"’]/g, '').trim();
        const tWords = clean(targetText).split(/\s+/).filter(Boolean);
        const sWords = clean(spokenRef.current).split(/\s+/).filter(Boolean);
        const matched = tWords.filter(w => sWords.includes(w)).length;
        const calcScore = tWords.length ? Math.round((matched / tWords.length) * 100) : 0;
        setScore(calcScore);
        onScore(calcScore, spokenRef.current);
      };

      const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRec) {
        const rec = new SpeechRec();
        rec.lang = 'it-IT';
        rec.interimResults = true;
        rec.onresult = (e: any) => {
          let txt = '';
          for (let i = 0; i < e.results.length; i++) txt += e.results[i][0].transcript + ' ';
          spokenRef.current = txt.trim();
          setSpoken(txt.trim());
        };
        rec.start();
        recognitionRef.current = rec;
      }

      mr.start();
      setIsRecording(true);
    } catch (e) {
      alert('Mikrofon izni verilmedi. Tarayıcı ayarlarından mikrofona izin ver.');
    }
  };

  const stopRec = () => {
    try { recognitionRef.current?.stop(); } catch (e) {}
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  return (
    <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-extrabold text-stone-700 flex items-center gap-1.5">
          <AudioLines className="w-4 h-4 text-orange-600" /> Telaffuz Stüdyosu
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => speakItalian(targetText)}
            className="px-3 py-1.5 rounded-xl bg-white border border-orange-200 text-orange-700 text-xs font-bold flex items-center gap-1"
          >
            <Volume2 className="w-3.5 h-3.5" /> Dinle
          </button>
          {!isRecording ? (
            <button
              type="button"
              onClick={startRec}
              className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold flex items-center gap-1"
            >
              <Mic className="w-3.5 h-3.5" /> Sesini Kaydet
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRec}
              className="px-3 py-1.5 rounded-xl bg-stone-900 text-white text-xs font-bold flex items-center gap-1 animate-pulse"
            >
              <Square className="w-3.5 h-3.5" /> Bitir
            </button>
          )}
        </div>
      </div>

      {isRecording && (
        <div className="text-xs text-rose-700 bg-rose-50 p-2 rounded-xl">
          🎙️ Okunuyor: <strong>{spoken || '...'}</strong>
        </div>
      )}

      {audioUrl && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-3 rounded-xl border border-stone-200">
          <button
            type="button"
            onClick={() => new Audio(audioUrl).play()}
            className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold flex items-center gap-1"
          >
            <Ear className="w-3.5 h-3.5" /> Kendi Sesini Dinle
          </button>
          {score !== null && (
            <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
              Eşleşme Skoru: %{score}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const initialPool = useMemo(() => buildLargeExercisePool(), []);
  const [exercisePool, setExercisePool] = useState<ExerciseItem[]>(initialPool);
  const [level, setLevel] = useState<'A2' | 'B1' | 'B2' | 'C1'>('A2');
  const [xp, setXp] = useState(120);
  const [streak] = useState(3);
  const [dailyXp, setDailyXp] = useState(35);
  const dailyGoal = 100;

  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('nehir_completed_ids_v3');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [weakIds, setWeakIds] = useState<string[]>([]);
  const [weakWordIds, setWeakWordIds] = useState<string[]>([]);
  const [learnedWordIds, setLearnedWordIds] = useState<string[]>([]);
  const [watchedMediaIds, setWatchedMediaIds] = useState<string[]>([]);
  const [customGeminiKey, setCustomGeminiKey] = useState(() => {
    try { return localStorage.getItem('nehir_custom_gemini_key') || ''; } catch { return ''; }
  });
  const [reminderEmail, setReminderEmail] = useState('neehiryavuz@gmail.com');

  const [currentExerciseId, setCurrentExerciseId] = useState<string>('');
  const [recentHistoryIds, setRecentHistoryIds] = useState<string[]>([]);
  const [shuffledOptions, setShuffledOptions] = useState<any[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [isGeneratingQuestion, setIsGeneratingQuestion] = useState(false);
  const [aiCounter, setAiCounter] = useState(1);
  const [toast, setToast] = useState<string | null>(null);

  const [chatPartner, setChatPartner] = useState('Marco');
  const [selectedScenario, setSelectedScenario] = useState(CHAT_SCENARIOS[0]);
  const [chatMessages, setChatMessages] = useState<any[]>([
    {
      id: 'init-1',
      sender: 'marco',
      replyIt: CHAT_SCENARIOS[0].starter,
      replyTr: 'Selam Nehir! Nihayet Bolzano’dasın! İçmek için ne alırsın?',
      correction: null,
      suggestion: 'Prendo uno Spritz per favore!'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    try {
      localStorage.setItem('nehir_completed_ids_v3', JSON.stringify(completedIds));
    } catch {}
  }, [completedIds]);

  const selectExercise = (item: ExerciseItem) => {
    setCurrentExerciseId(item.id);
    setRecentHistoryIds(prev => [...prev.slice(-80), item.id]);
    setShuffledOptions(shuffleArray(item.options));
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
  };

  const pickNextQuestion = (
    targetLevel = level,
    targetCategory = selectedCategory,
    poolList = exercisePool,
    excludeId = currentExerciseId
  ) => {
    const levelMatches = poolList.filter(
      ex => (targetCategory === 'all' || ex.category === targetCategory) && ex.level === targetLevel
    );
    const categoryMatches = poolList.filter(
      ex => targetCategory === 'all' || ex.category === targetCategory
    );
    const basePool = levelMatches.length >= 10 ? levelMatches : categoryMatches.length > 0 ? categoryMatches : poolList;

    // 1. Öncelik: Daha önce hiç çözülmemiş VE son 80 soruda çıkmamış sorular
    const neverSeen = basePool.filter(
      ex => !completedIds.includes(ex.id) && !recentHistoryIds.includes(ex.id) && ex.id !== excludeId
    );
    // 2. Öncelik: Yanlış yapılmış tekrar soruları (en az 5 soru aradan sonra)
    const dueWeak = basePool.filter(
      ex => weakIds.includes(ex.id) && !recentHistoryIds.slice(-6).includes(ex.id) && ex.id !== excludeId
    );
    // 3. Öncelik: Son 80 soruda çıkmamış herhangi bir soru
    const notRecent = basePool.filter(
      ex => !recentHistoryIds.includes(ex.id) && ex.id !== excludeId
    );

    const candidates =
      dueWeak.length > 0 && Math.random() < 0.25
        ? dueWeak
        : neverSeen.length > 0
        ? neverSeen
        : notRecent.length > 0
        ? notRecent
        : basePool.filter(ex => ex.id !== excludeId);

    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || basePool[0];
    if (chosen) selectExercise(chosen);
  };

  useEffect(() => {
    if (!currentExerciseId && exercisePool.length > 0) {
      pickNextQuestion(level, selectedCategory, exercisePool, '');
    }
  }, []);

  const handleGenerateNewAiQuestion = async () => {
    if (isGeneratingQuestion) return;
    setIsGeneratingQuestion(true);
    const nextCount = aiCounter + 1;
    setAiCounter(nextCount);

    const existingTitles = exercisePool.slice(0, 20).map(e => e.title);
    const freshQuestion = await generateFreshExerciseWithGemini(
      level,
      selectedCategory,
      existingTitles,
      customGeminiKey,
      nextCount
    );

    const updatedPool = [freshQuestion, ...exercisePool];
    setExercisePool(updatedPool);
    selectExercise(freshQuestion);
    setIsGeneratingQuestion(false);
    showToast('✨ Yeni özgün senaryo hazırlandı!');
  };

  const activeExercise = useMemo(() => {
    return exercisePool.find(e => e.id === currentExerciseId) || exercisePool[0];
  }, [exercisePool, currentExerciseId]);

  const handleCheckAnswer = () => {
    if (selectedOption === null || isAnswerSubmitted) return;
    setIsAnswerSubmitted(true);
    const chosen = shuffledOptions[selectedOption];
    if (chosen.isCorrect) {
      setXp(prev => prev + 20);
      setDailyXp(prev => Math.min(dailyGoal, prev + 20));
      setCompletedIds(prev => (prev.includes(activeExercise.id) ? prev : [...prev, activeExercise.id]));
      setWeakIds(prev => prev.filter(id => id !== activeExercise.id));
      showToast('Bravissima Nehir! +20 XP 🎉');
    } else {
      setWeakIds(prev => (prev.includes(activeExercise.id) ? prev : [...prev, activeExercise.id]));
      showToast('Tekrar listene eklendi, ileride tekrar sorulacak 💪');
    }
  };

  const handleSendChat = async () => {
    const txt = chatInput.trim();
    if (!txt || isChatLoading) return;
    const userMsg = { id: Date.now().toString(), sender: 'user', text: txt };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsChatLoading(true);

    const reply = await callChatAI(txt, level, selectedScenario.label, customGeminiKey, chatPartner);
    setChatMessages(prev => [...prev, { id: (Date.now() + 1).toString(), sender: 'marco', ...reply }]);
    setIsChatLoading(false);
    setXp(prev => prev + 15);
  };

  const remainingInLevel = useMemo(() => {
    const total = exercisePool.filter(
      e => (selectedCategory === 'all' || e.category === selectedCategory) && e.level === level
    ).length;
    const solved = exercisePool.filter(
      e => (selectedCategory === 'all' || e.category === selectedCategory) && e.level === level && completedIds.includes(e.id)
    ).length;
    return { total, solved };
  }, [exercisePool, selectedCategory, level, completedIds]);

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-stone-800 font-sans pb-24 md:pb-12">
      {toast && (
        <div className="fixed top-20 right-4 z-50 bg-stone-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-amber-400/40 flex items-center gap-2 text-sm font-medium">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-orange-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white font-extrabold shadow">
              🇮🇹
            </div>
            <div>
              <h1 className="font-extrabold text-lg text-stone-900">
                Ciao <span className="text-orange-600">Nehir!</span>
              </h1>
              <p className="text-xs text-stone-500">Bolzano Erasmus • {exercisePool.length} Soru Havuzu</p>
            </div>
          </div>

          <div className="flex items-center bg-stone-100 p-1 rounded-xl border border-stone-200">
            {(['A2', 'B1', 'B2', 'C1'] as const).map(lvl => (
              <button
                key={lvl}
                onClick={() => {
                  setLevel(lvl);
                  pickNextQuestion(lvl, selectedCategory, exercisePool, currentExerciseId);
                  showToast(`Seviye ${lvl} seçildi!`);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                  level === lvl ? 'bg-orange-600 text-white shadow-sm' : 'text-stone-600 hover:bg-white'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 bg-orange-50 border border-orange-200 px-2.5 py-1.5 rounded-xl text-xs font-extrabold text-orange-700">
              <Flame className="w-4 h-4 text-orange-500" /> {streak}g
            </span>
            <span className="flex items-center gap-1 bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded-xl text-xs font-extrabold text-amber-800">
              <Trophy className="w-4 h-4 text-amber-500" /> {xp} XP
            </span>
            <button
              onClick={() => setActiveTab('settings')}
              className="p-2 rounded-xl bg-stone-100 hover:bg-orange-100 text-stone-700 border border-stone-200"
            >
              <Sliders className="w-4 h-4" />
            </button>
          </div>
        </div>

        <nav className="hidden md:flex max-w-6xl mx-auto px-4 gap-2 pb-2">
          {[
            { id: 'dashboard', label: 'Ana Üs', icon: Sparkles },
            { id: 'practice', label: `Pratik (${exercisePool.length} Soru)`, icon: Brain },
            { id: 'chat', label: 'Marco & Giulia (AI)', icon: MessageCircle },
            { id: 'vocab', label: 'Kelime & Telaffuz', icon: BookOpen },
            { id: 'media', label: 'Mini Diziler', icon: Tv },
            { id: 'settings', label: 'Ayarlar & API', icon: Bell }
          ].map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold ${
                  activeTab === t.id ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-orange-50'
                }`}
              >
                <Icon className="w-4 h-4" /> {t.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6">
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="rounded-3xl bg-gradient-to-br from-orange-600 via-amber-600 to-emerald-700 text-white p-6 sm:p-8 shadow-xl grid md:grid-cols-3 gap-6 items-center">
              <div className="md:col-span-2 space-y-3">
                <span className="inline-block bg-white/20 px-3 py-1 rounded-full text-xs font-bold">
                  🏔️ Bolzano / Alto Adige • {exercisePool.length} Benzersiz Senaryo
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold">Benvenuta a Bolzano, Nehir! ☀️</h2>
                <p className="text-orange-50 text-sm sm:text-base">
                  675+ benzersiz günlük diyalog, okuma parçası ve anlık yeni senaryo üreteciyle tekrar etmeden İtalyanca pratik yap.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    onClick={() => {
                      pickNextQuestion(level, 'all', exercisePool, currentExerciseId);
                      setActiveTab('practice');
                    }}
                    className="bg-white text-orange-700 font-extrabold px-5 py-3 rounded-2xl shadow flex items-center gap-2"
                  >
                    <Zap className="w-5 h-5 text-orange-500" /> Pratiğe Başla
                  </button>
                  <button
                    onClick={() => setActiveTab('chat')}
                    className="bg-stone-900/40 text-white border border-white/30 font-bold px-5 py-3 rounded-2xl flex items-center gap-2"
                  >
                    <MessageCircle className="w-5 h-5" /> Marco ile Sohbet Et
                  </button>
                </div>
              </div>

              <div className="bg-white/15 backdrop-blur-md border border-white/25 rounded-2xl p-5 space-y-3">
                <div className="flex justify-between text-sm font-bold">
                  <span>Günlük Hedef</span>
                  <span>{dailyXp} / {dailyGoal} XP</span>
                </div>
                <div className="w-full h-3 bg-black/20 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-300 rounded-full" style={{ width: `${Math.min(100, (dailyXp / dailyGoal) * 100)}%` }} />
                </div>
                <div className="text-xs text-orange-100">
                  Çözülen Benzersiz Soru: <strong>{completedIds.length} / {exercisePool.length}</strong>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {CATEGORIES.map(cat => {
                const Icon = cat.icon;
                const count = exercisePool.filter(e => e.category === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      pickNextQuestion(level, cat.id, exercisePool, currentExerciseId);
                      setActiveTab('practice');
                    }}
                    className={`text-left p-5 rounded-3xl bg-white border-2 ${cat.borderCol} hover:shadow-lg transition-all`}
                  >
                    <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${cat.color} text-white flex items-center justify-center mb-3`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h4 className="font-extrabold text-stone-900">{cat.title}</h4>
                    <p className="text-xs text-stone-500 mt-0.5">{cat.subtitle} • {count} Soru</p>
                    <div className={`mt-3 inline-flex items-center gap-1 text-xs font-bold ${cat.textCol}`}>
                      Başla <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'practice' && activeExercise && (
          <div className="max-w-3xl mx-auto space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 flex-1">
                <button
                  onClick={() => {
                    setSelectedCategory('all');
                    pickNextQuestion(level, 'all', exercisePool, currentExerciseId);
                  }}
                  className={`px-3.5 py-2 rounded-full text-xs font-extrabold shrink-0 ${
                    selectedCategory === 'all' ? 'bg-stone-900 text-white' : 'bg-white border border-stone-200 text-stone-600'
                  }`}
                >
                  🎯 Tümü ({exercisePool.length})
                </button>
                {CATEGORIES.map(c => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setSelectedCategory(c.id);
                      pickNextQuestion(level, c.id, exercisePool, currentExerciseId);
                    }}
                    className={`px-3.5 py-2 rounded-full text-xs font-bold shrink-0 ${
                      selectedCategory === c.id ? 'bg-orange-600 text-white' : 'bg-white border border-stone-200 text-stone-600'
                    }`}
                  >
                    {c.title}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={isGeneratingQuestion}
                onClick={handleGenerateNewAiQuestion}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-extrabold shadow shrink-0"
              >
                {isGeneratingQuestion ? (
                  <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Üretiliyor...</>
                ) : (
                  <><Wand2 className="w-3.5 h-3.5" /> Yeni AI Soru Üret</>
                )}
              </button>
            </div>

            <div className="bg-white rounded-3xl border border-stone-200 shadow-lg p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-orange-100 text-orange-800">
                    Seviye {activeExercise.level}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-stone-100 text-stone-600">
                    {remainingInLevel.solved} / {remainingInLevel.total} Çözüldü
                  </span>
                  {activeExercise.isAiGenerated && (
                    <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800">
                      ✨ Yeni Üretilen Senaryo
                    </span>
                  )}
                </div>
              </div>

              <div>
                <h2 className="text-xl font-extrabold text-stone-900">{activeExercise.title}</h2>
                <p className="text-sm text-stone-600 mt-1">{activeExercise.context}</p>
              </div>

              {activeExercise.type === 'dialogue' && (
                <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-orange-800">{activeExercise.speaker}</span>
                    <button
                      onClick={() => speakItalian(activeExercise.speakerLine || '')}
                      className="px-2.5 py-1 rounded-lg bg-white text-orange-700 text-xs font-bold border border-orange-200 flex items-center gap-1"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Dinle
                    </button>
                  </div>
                  <p className="text-base font-bold text-stone-900">“{activeExercise.speakerLine}”</p>
                  <p className="text-xs text-stone-500 italic">({activeExercise.speakerTr})</p>
                </div>
              )}

              {activeExercise.type === 'reading' && activeExercise.messageBox && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-emerald-900">{activeExercise.messageBox.sender}</span>
                    <button
                      onClick={() => speakItalian(activeExercise.messageBox?.text || '')}
                      className="p-1.5 bg-white rounded-lg text-emerald-700 border border-emerald-200"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm font-medium text-stone-800">{activeExercise.messageBox.text}</p>
                </div>
              )}

              {activeExercise.type === 'fill' && (
                <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 text-center">
                  <p className="text-lg font-bold text-stone-900">
                    “{activeExercise.sentenceBefore}
                    <span className="mx-1.5 px-3 py-0.5 bg-white border-b-2 border-indigo-500 text-indigo-700 rounded">
                      {selectedOption !== null && shuffledOptions[selectedOption] ? shuffledOptions[selectedOption].text : '.....'}
                    </span>
                    {activeExercise.sentenceAfter}”
                  </p>
                </div>
              )}

              <div className="space-y-2.5">
                <p className="font-bold text-stone-800 text-sm">{activeExercise.question}</p>
                {shuffledOptions.map((opt, idx) => {
                  let cls = 'border-stone-200 hover:border-orange-400 text-stone-800';
                  if (selectedOption === idx && !isAnswerSubmitted) cls = 'border-orange-500 bg-orange-50';
                  if (isAnswerSubmitted) {
                    if (opt.isCorrect) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                    else if (selectedOption === idx) cls = 'border-rose-500 bg-rose-50 text-rose-900';
                    else cls = 'border-stone-200 opacity-50';
                  }
                  return (
                    <div key={idx} className="flex items-center gap-2">
                      <button
                        disabled={isAnswerSubmitted}
                        onClick={() => setSelectedOption(idx)}
                        className={`flex-1 text-left p-3.5 rounded-2xl border-2 font-semibold text-sm flex items-center justify-between ${cls}`}
                      >
                        <span>{String.fromCharCode(65 + idx)}. {opt.text}</span>
                        {isAnswerSubmitted && opt.isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                        {isAnswerSubmitted && selectedOption === idx && !opt.isCorrect && <XCircle className="w-5 h-5 text-rose-600 shrink-0" />}
                      </button>
                      <button
                        onClick={() => speakItalian(opt.text)}
                        className="p-3.5 rounded-2xl border border-stone-200 hover:bg-stone-100 text-stone-600"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {isAnswerSubmitted && selectedOption !== null && shuffledOptions[selectedOption] && (
                <div className="space-y-3">
                  <div className={`p-4 rounded-2xl border text-sm font-bold ${
                    shuffledOptions[selectedOption].isCorrect
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}>
                    {shuffledOptions[selectedOption].feedback}
                  </div>
                  <PronunciationCoach
                    targetText={activeExercise.options.find(o => o.isCorrect)?.text || ''}
                    customApiKey={customGeminiKey}
                    onScore={(sc) => { if (sc >= 75) setXp(prev => prev + 10); }}
                  />
                </div>
              )}

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => pickNextQuestion(level, selectedCategory, exercisePool, currentExerciseId)}
                  className="text-xs font-bold text-stone-500 hover:text-stone-900 px-3 py-2 rounded-xl hover:bg-stone-100"
                >
                  Soruyu Atla ↻
                </button>
                {!isAnswerSubmitted ? (
                  <button
                    disabled={selectedOption === null}
                    onClick={handleCheckAnswer}
                    className="bg-orange-600 disabled:opacity-40 text-white font-extrabold px-6 py-3 rounded-2xl shadow"
                  >
                    Cevabı Kontrol Et
                  </button>
                ) : (
                  <button
                    onClick={() => pickNextQuestion(level, selectedCategory, exercisePool, currentExerciseId)}
                    className="bg-stone-900 text-white font-extrabold px-6 py-3 rounded-2xl shadow flex items-center gap-2"
                  >
                    Sonraki Soru <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="max-w-4xl mx-auto grid md:grid-cols-3 gap-5">
            <div className="space-y-3">
              <div className="bg-white p-4 rounded-3xl border border-stone-200 space-y-2">
                <div className="text-xs font-extrabold text-stone-400 uppercase">Partner</div>
                <div className="grid grid-cols-2 gap-2">
                  {['Marco', 'Giulia'].map(p => (
                    <button
                      key={p}
                      onClick={() => setChatPartner(p)}
                      className={`p-2.5 rounded-xl border text-xs font-extrabold ${
                        chatPartner === p ? 'border-orange-500 bg-orange-50 text-orange-800' : 'border-stone-200'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
              <div className="bg-white p-4 rounded-3xl border border-stone-200 space-y-1.5">
                <div className="text-xs font-extrabold text-stone-400 uppercase">Konu</div>
                {CHAT_SCENARIOS.map(sc => (
                  <button
                    key={sc.id}
                    onClick={() => {
                      setSelectedScenario(sc);
                      setChatMessages([{ id: Date.now().toString(), sender: 'marco', replyIt: sc.starter, replyTr: 'Yeni konu başladı!' }]);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold ${
                      selectedScenario.id === sc.id ? 'bg-orange-500 text-white' : 'hover:bg-stone-100'
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-2 bg-white rounded-3xl border border-stone-200 shadow flex flex-col h-[520px] overflow-hidden">
              <div className="px-4 py-3 bg-stone-50 border-b border-stone-200 font-extrabold text-sm">
                {chatPartner} • {selectedScenario.label}
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF7F2]">
                {chatMessages.map(m => (
                  <div key={m.id} className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
                    {m.sender === 'user' ? (
                      <div className="bg-orange-600 text-white px-4 py-2.5 rounded-2xl text-sm max-w-[80%]">{m.text}</div>
                    ) : (
                      <div className="bg-white border border-stone-200 p-3.5 rounded-2xl max-w-[85%] space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-stone-900">{m.replyIt}</span>
                          <button onClick={() => speakItalian(m.replyIt)} className="text-orange-600"><Volume2 className="w-4 h-4" /></button>
                        </div>
                        <p className="text-xs text-stone-500">🇹🇷 {m.replyTr}</p>
                        {m.correction && <p className="text-xs text-emerald-700 bg-emerald-50 p-2 rounded-lg">💡 {m.correction}</p>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <form onSubmit={(e) => { e.preventDefault(); handleSendChat(); }} className="p-3 border-t border-stone-200 flex gap-2">
                <input
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  placeholder="İtalyanca mesaj yaz..."
                  className="flex-1 bg-stone-100 rounded-xl px-3.5 py-2.5 text-sm outline-none"
                />
                <button type="submit" className="bg-orange-600 text-white px-4 rounded-xl">
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'vocab' && (
          <div className="grid md:grid-cols-2 gap-4">
            {VOCABULARY_DECK.map(w => (
              <div key={w.id} className="bg-white rounded-3xl border border-stone-200 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xl">{w.emoji} <strong className="text-base">{w.it}</strong></span>
                  <button onClick={() => speakItalian(w.it)} className="px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 text-xs font-bold flex items-center gap-1">
                    <Volume2 className="w-3.5 h-3.5" /> Dinle
                  </button>
                </div>
                <p className="text-xs font-mono text-orange-700">[{w.phonetic}]</p>
                <div onClick={() => setFlippedCards(p => ({ ...p, [w.id]: !p[w.id] }))} className="cursor-pointer text-xs text-stone-600 bg-stone-50 p-2.5 rounded-xl">
                  {flippedCards[w.id] ? `${w.tr} — "${w.example}"` : 'Anlamı görmek için tıkla 👆'}
                </div>
                <PronunciationCoach targetText={w.it} customApiKey={customGeminiKey} onScore={() => {}} />
                <div className="flex gap-2">
                  <button
                    onClick={() => setWeakWordIds(p => p.includes(w.id) ? p.filter(x => x !== w.id) : [...p, w.id])}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold ${weakWordIds.includes(w.id) ? 'bg-amber-500 text-white' : 'bg-stone-100'}`}
                  >
                    <RotateCcw className="w-3.5 h-3.5 inline mr-1" /> Zorlandım
                  </button>
                  <button
                    onClick={() => setLearnedWordIds(p => p.includes(w.id) ? p.filter(x => x !== w.id) : [...p, w.id])}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold ${learnedWordIds.includes(w.id) ? 'bg-emerald-600 text-white' : 'bg-stone-100'}`}
                  >
                    <Check className="w-3.5 h-3.5 inline mr-1" /> Öğrendim
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'media' && (
          <div className="grid md:grid-cols-2 gap-5">
            {MEDIA_RECOMMENDATIONS.map(item => (
              <div key={item.id} className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-sm">
                <div className={`h-24 bg-gradient-to-r ${item.gradient} p-4 text-white flex items-center justify-between`}>
                  <span className="text-xs font-extrabold bg-black/25 px-2.5 py-1 rounded-full">{item.duration}</span>
                  <span className="text-xs font-extrabold bg-white text-stone-900 px-2.5 py-1 rounded-lg">{item.level}</span>
                </div>
                <div className="p-5 space-y-3">
                  <h3 className="font-extrabold text-stone-900">{item.title}</h3>
                  <p className="text-xs text-stone-600">{item.desc}</p>
                  <div className="flex gap-2">
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(item.searchQuery)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 bg-stone-900 text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5" /> YouTube'da Aç <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      onClick={() => setWatchedMediaIds(p => p.includes(item.id) ? p : [...p, item.id])}
                      className="px-3 py-2.5 rounded-xl border border-stone-200 text-xs font-bold"
                    >
                      {watchedMediaIds.includes(item.id) ? '✅ İzlendi' : 'İzledim'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-stone-200 p-6 space-y-5">
            <h3 className="font-extrabold text-lg text-stone-900 flex items-center gap-2">
              <History className="w-5 h-5 text-orange-600" /> Gemini API & Hatırlatma Ayarları
            </h3>
            <div className="space-y-2">
              <label className="text-xs font-extrabold text-stone-700">Gemini API Anahtarı (İsteğe Bağlı):</label>
              <p className="text-xs text-stone-500">
                Uygulamada şu an <strong>{exercisePool.length} soru</strong> yerleşik olarak aktif ve anahtar olmadan da "Yeni AI Soru Üret" butonu çalışır. Kendi Google AI Studio anahtarını girersen canlı yapay zeka sohbeti ve sınırsız özel senaryolar da açılır:
              </p>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={customGeminiKey}
                  onChange={e => setCustomGeminiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="flex-1 bg-stone-100 border border-stone-200 rounded-xl px-3 py-2 text-xs"
                />
                <button
                  onClick={() => {
                    try { localStorage.setItem('nehir_custom_gemini_key', customGeminiKey); } catch {}
                    showToast('API anahtarı kaydedildi!');
                  }}
                  className="bg-orange-600 text-white font-bold px-4 py-2 rounded-xl text-xs"
                >
                  Kaydet
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-stone-100">
              <label className="text-xs font-extrabold text-stone-700">E-posta Özeti Gönder:</label>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={reminderEmail}
                  onChange={e => setReminderEmail(e.target.value)}
                  className="flex-1 bg-stone-100 border border-stone-200 rounded-xl px-3 py-2 text-xs"
                />
                <a
                  href={`mailto:${reminderEmail}?subject=${encodeURIComponent('Ciao Nehir! Bolzano İtalyanca Özeti')}&body=${encodeURIComponent(`Ciao Nehir! Seviye: ${level} | Puan: ${xp} XP | Çözülen Soru: ${completedIds.length}/${exercisePool.length}`)}`}
                  className="bg-rose-600 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1"
                >
                  <Mail className="w-3.5 h-3.5" /> Mail Gönder
                </a>
              </div>
            </div>

            <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
              <span className="text-xs text-stone-500">Çözülen soru geçmişini sıfırla ({completedIds.length} soru):</span>
              <button
                onClick={() => {
                  setCompletedIds([]);
                  setRecentHistoryIds([]);
                  showToast('Soru geçmişi sıfırlandı!');
                }}
                className="text-xs font-bold text-rose-600 hover:underline"
              >
                Geçmişi Temizle
              </button>
            </div>
          </div>
        )}
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-stone-200 px-2 py-2 flex justify-around">
        {[
          { id: 'dashboard', label: 'Ana Üs', icon: Sparkles },
          { id: 'practice', label: 'Pratik', icon: Brain },
          { id: 'chat', label: 'Sohbet', icon: MessageCircle },
          { id: 'vocab', label: 'Telaffuz', icon: Mic },
          { id: 'settings', label: 'Ayarlar', icon: Clock }
        ].map(item => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 px-2 py-1 rounded-xl ${
                activeTab === item.id ? 'text-orange-600 font-extrabold' : 'text-stone-500'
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
