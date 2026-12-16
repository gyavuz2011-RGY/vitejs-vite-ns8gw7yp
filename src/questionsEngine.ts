export interface ExerciseOption {
  text: string;
  isCorrect: boolean;
  feedback: string;
}

export interface ExerciseItem {
  id: string;
  category: string;
  level: 'A2' | 'B1' | 'B2' | 'C1';
  type: 'dialogue' | 'reading' | 'fill';
  title: string;
  context: string;
  speaker?: string;
  speakerLine?: string;
  speakerTr?: string;
  messageBox?: {
    sender: string;
    time: string;
    text: string;
  };
  sentenceBefore?: string;
  sentenceAfter?: string;
  question: string;
  options: ExerciseOption[];
  isAiGenerated?: boolean;
}

// Her mekan SADECE kendi kategorisindeki sorularla eşleşir
const CATEGORY_PLACES: Record<string, Array<{ place: string; time: string; speaker: string }>> = {
  kafe: [
    { place: 'Piazza Walther’deki bir kafede', time: 'sabah dersten önce', speaker: 'Barista' },
    { place: 'Portici caddesindeki tarihi bir restoranda', time: 'akşam yemeğinde', speaker: 'Cameriere' },
    { place: 'Gries semtindeki yerel bir pastanede', time: 'kahve molasında', speaker: 'Pasticcere' },
    { place: 'Bolzano merkezdeki bir şarap & aperitivo barında', time: 'akşamüstü 18:30’da', speaker: 'Cameriera' },
    { place: 'üniversite kantininde', time: 'öğle arasında', speaker: 'Cassiere' },
    { place: 'Dolomitler manzaralı bir teras kafede', time: 'hafta sonu kahvaltısında', speaker: 'Barista' },
    { place: 'Piazza delle Erbe yakınındaki trattoria’da', time: 'akşam yemeği sonunda', speaker: 'Oste' },
    { place: 'Talvera parkı yanındaki dondurmacıda', time: 'güneşli bir öğleden sonra', speaker: 'Gelataio' }
  ],
  universite: [
    { place: 'unibz ana kütüphanesinde', time: 'sınav haftasında', speaker: 'Bibliotecario' },
    { place: 'Bolzano Üniversitesi dersliğinde', time: 'sabah dersi çıkışında', speaker: 'Compagno di corso' },
    { place: 'Erasmus öğrenci koordinasyon ofisinde', time: 'kayıt işlemleri sırasında', speaker: 'Segretaria' },
    { place: 'kampüs çalışma salonunda', time: 'grup sunumu hazırlarken', speaker: 'Lorenzo' },
    { place: 'profesörün ofis saatinde (ricevimento)', time: 'öğleden sonra', speaker: 'Professoressa' },
    { place: 'unibz tasarım atölyesinde', time: 'proje teslimi öncesi', speaker: 'Tutor' },
    { place: 'üniversite dil merkezinde', time: 'İtalyanca kulübünde', speaker: 'Insegnante' },
    { place: 'kampüs avlusunda', time: 'iki ders arasında', speaker: 'Chiara' }
  ],
  seyahat: [
    { place: 'Bolzano tren istasyonunda', time: 'hafta sonu gezisi öncesi', speaker: 'Bigliettaio' },
    { place: 'Renon (Ritten) teleferiği istasyonunda', time: 'cumartesi sabahı', speaker: 'Operatore' },
    { place: 'Verona aktarma peronunda', time: 'tren beklerken', speaker: 'Capotreno' },
    { place: 'Dolomitler’deki Odle dağ kulübesinde (Rifugio)', time: 'yürüyüş molasında', speaker: 'Gestore Rifugio' },
    { place: 'Merano yönüne giden bölgesel trende', time: 'bilet kontrolü sırasında', speaker: 'Controllore' },
    { place: 'Bolzano şehir içi otobüs durağında', time: 'sabah okula giderken', speaker: 'Autista' },
    { place: 'Trento müze çıkışındaki durakta', time: 'dönüş yolculuğunda', speaker: 'Passante' },
    { place: 'turizm danışma bürosunda', time: 'rota planlarken', speaker: 'Guida' }
  ],
  alisveris: [
    { place: 'Portici caddesindeki bir giyim mağazasında', time: 'indirim döneminde', speaker: 'Commessa' },
    { place: 'Piazza delle Erbe açık hava pazarında', time: 'sabah alışverişinde', speaker: 'Fruttivendolo' },
    { place: 'Bolzano merkezdeki süpermarkette', time: 'kasa sırasında', speaker: 'Cassiera' },
    { place: 'yerel el sanatları dükkanında', time: 'hediyelik bakarken', speaker: 'Artigiano' },
    { place: 'Twenty alışveriş merkezinde', time: 'hafta sonu gezisinde', speaker: 'Commesso' },
    { place: 'kitapçıda', time: 'ders kitabı ararken', speaker: 'Libraio' },
    { place: 'ayakkabı mağazasında', time: 'numara sorarken', speaker: 'Commessa' },
    { place: 'organik ürün dükkanında', time: 'alışveriş yaparken', speaker: 'Negoziante' }
  ],
  flort: [
    { place: 'Piazza Walther’de arkadaş grubuyla', time: 'cuma akşamı', speaker: 'Alessandro' },
    { place: 'kampüs kahve molasında', time: 'ders çıkışı', speaker: 'Matteo' },
    { place: 'Talvera nehri kenarında yürüyüşte', time: 'gün batımında', speaker: 'Giulia' },
    { place: 'Erasmus tanışma akşamında', time: 'sohbet ederken', speaker: 'Luca' },
    { place: 'konser alanında', time: 'etkinlik arasında', speaker: 'Sofia' },
    { place: 'akşam yemeği davetinde', time: 'arkadaşlarla masada', speaker: 'Marco' },
    { place: 'hafta sonu göl gezisinde', time: 'öğleden sonra', speaker: 'Elena' },
    { place: 'WhatsApp grubunda plan yaparken', time: 'akşam saatlerinde', speaker: 'Davide' }
  ],
  aile: [
    { place: 'Bolzano’daki öğrenci dairesinin mutfağında', time: 'akşam yemeği hazırlarken', speaker: 'Marta (Ev Arkadaşı)' },
    { place: 'dairenin salonunda', time: 'haftalık temizlik planı yaparken', speaker: 'Sara (Ev Arkadaşı)' },
    { place: 'ev sahibiyle telefonda', time: 'fatura ve aidat konuşurken', speaker: 'Signor Rossi (Ev Sahibi)' },
    { place: 'apartman girişinde', time: 'komşuyla karşılaşınca', speaker: 'Vicina di casa' },
    { place: 'evde internet arızası sırasında', time: 'sabah saatlerinde', speaker: 'Coinquilina' },
    { place: 'kira sözleşmesi yenilerken', time: 'ay sonunda', speaker: 'Proprietario' },
    { place: 'ortak alışveriş listesi yaparken', time: 'cumartesi sabahı', speaker: 'Marta' },
    { place: 'balkonda kahve içerken', time: 'Bolzano’ya alışma sohbetinde', speaker: 'Giulia' }
  ],
  sinema: [
    { place: 'Film Club Bolzano gişesinde', time: 'akşam seansı öncesi', speaker: 'Bigliettaia' },
    { place: 'evde film gecesi seçimi yaparken', time: 'pazar akşamı', speaker: 'Giulia' },
    { place: 'Piazza Walther açık hava konserinde', time: 'etkinlik başlarken', speaker: 'Organizzatore' },
    { place: 'Museion modern sanat müzesinde', time: 'sergi gezerken', speaker: 'Curatore' },
    { place: 'tiyatro fuayesinde', time: 'oyun arasında', speaker: 'Spettatore' },
    { place: 'İtalyan sineması kulübünde', time: 'film tartışmasında', speaker: 'Moderatore' },
    { place: 'kitap ve plak dükkanında', time: 'müzik önerisi alırken', speaker: 'Commesso' },
    { place: 'arkadaşlarla sinema çıkışında', time: 'filmi yorumlarken', speaker: 'Marco' }
  ],
  saglik: [
    { place: 'Bolzano merkezdeki eczanede (Farmacia)', time: 'boğaz ağrısı için ilaç alırken', speaker: 'Farmacista' },
    { place: 'üniversite sağlık danışma biriminde', time: 'aile hekimi kaydı sorarken', speaker: 'Medico' },
    { place: 'spor salonu resepsiyonunda', time: 'öğrenci üyeliği başlatırken', speaker: 'Receptionist' },
    { place: 'dağ yürüyüşü öncesi hazırlıkta', time: 'arkadaşınla konuşurken', speaker: 'Marco' },
    { place: 'nöbetçi eczane önünde', time: 'akşam saatinde', speaker: 'Dottoressa' },
    { place: 'diş kliniği danışmasında', time: 'randevu alırken', speaker: 'Segretaria' },
    { place: 'sınav haftasında dinlenme molasında', time: 'stres yönetimi konuşurken', speaker: 'Giulia' },
    { place: 'yüzme havuzu danışmasında', time: 'sağlık raporu sorarken', speaker: 'Istruttore' }
  ]
};

interface DrillItem {
  category: string;
  level: 'A2' | 'B1' | 'B2' | 'C1';
  itPhrase: string;
  trMeaning: string;
  usageExample: string;
  distractors: [string, string];
  meaningDistractors: [string, string];
}

const DOMAIN_DRILLS: DrillItem[] = [
  // KAFE & RESTORAN
  {
    category: 'kafe', level: 'A2',
    itPhrase: 'Il conto, per favore', trMeaning: 'Hesap lütfen',
    usageExample: 'Scusi, possiamo avere il conto, per favore?',
    distractors: ['Un caffè freddo senza zucchero', 'Vorrei un bicchiere d’acqua'],
    meaningDistractors: ['Menüyü görebilir miyim?', 'Bir bardak su alabilir miyim?']
  },
  {
    category: 'kafe', level: 'A2',
    itPhrase: 'Un cappuccino e una brioche', trMeaning: 'Bir kapuçino ve bir kruvasan',
    usageExample: 'Buongiorno, vorrei un cappuccino e una brioche alla crema.',
    distractors: ['Il conto per due persone', 'Un tavolo vicino alla porta'],
    meaningDistractors: ['İki kişilik hesap lütfen', 'Kapı yanında bir masa']
  },
  {
    category: 'kafe', level: 'A2',
    itPhrase: 'Posso pagare con la carta?', trMeaning: 'Kartla ödeyebilir miyim?',
    usageExample: 'Scusi, posso pagare con la carta o solo in contanti?',
    distractors: ['Avete un tavolo libero?', 'Cosa mi consiglia oggi?'],
    meaningDistractors: ['Boş masanız var mı?', 'Bugün ne önerirsiniz?']
  },
  {
    category: 'kafe', level: 'B1',
    itPhrase: 'Un tavolo all’aperto', trMeaning: 'Açık havada / dışarıda bir masa',
    usageExample: 'Buonasera, c’è un tavolo all’aperto per tre persone?',
    distractors: ['Un piatto senza glutine', 'Il menu del giorno'],
    meaningDistractors: ['Glutensiz bir tabak', 'Günün menüsü']
  },
  {
    category: 'kafe', level: 'B1',
    itPhrase: 'Sono allergica alle arachidi', trMeaning: 'Fıstığa alerjim var',
    usageExample: 'Prima di ordinare, vorrei dirle che sono allergica alle arachidi.',
    distractors: ['Vorrei ordinare il dolce subito', 'Questo piatto è troppo salato'],
    meaningDistractors: ['Tatlıyı hemen sipariş etmek istiyorum', 'Bu yemek çok tuzlu']
  },
  {
    category: 'kafe', level: 'B2',
    itPhrase: 'Sono intollerante al lattosio', trMeaning: 'Laktoz intoleransım var',
    usageExample: 'Avete latte di avena? Purtroppo sono intollerante al lattosio.',
    distractors: ['Vorrei prenotare per domani sera', 'Prendo il menù degustazione'],
    meaningDistractors: ['Yarın akşam için rezervasyon yapmak istiyorum', 'Tadım menüsünü alıyorum']
  },
  {
    category: 'kafe', level: 'B2',
    itPhrase: 'Aggiungere due posti alla prenotazione', trMeaning: 'Rezervasyona iki kişilik yer eklemek',
    usageExample: 'Avevo prenotato per quattro; sarebbe possibile aggiungere due posti?',
    distractors: ['Chiedere il conto separato', 'Ordinare da asporto'],
    meaningDistractors: ['Hesabı ayrı istemek', 'Paket servis sipariş etmek']
  },
  {
    category: 'kafe', level: 'C1',
    itPhrase: 'Un retrogusto leggermente speziato', trMeaning: 'Hafif baharatlı bir art tat',
    usageExample: 'Questo piatto tipico dell’Alto Adige ha un retrogusto leggermente speziato.',
    distractors: ['Una cottura eccessivamente lunga', 'Un servizio particolarmente veloce'],
    meaningDistractors: ['Aşırı uzun bir pişirme süresi', 'Oldukça hızlı bir servis']
  },

  // ÜNİVERSİTE & ERASMUS
  {
    category: 'universite', level: 'A2',
    itPhrase: 'Prendere appunti', trMeaning: 'Not almak',
    usageExample: 'Durante la lezione cerco sempre di prendere appunti in italiano.',
    distractors: ['Consegnare il compito', 'Cercare l’aula magna'],
    meaningDistractors: ['Ödevi teslim etmek', 'Ana konferans salonunu aramak']
  },
  {
    category: 'universite', level: 'A2',
    itPhrase: 'Prendere un libro in prestito', trMeaning: 'Kitap ödünç almak',
    usageExample: 'Posso prendere questo manuale in prestito con la mia Student Card?',
    distractors: ['Sostenere l’esame orale', 'Iscriversi al laboratorio'],
    meaningDistractors: ['Sözlü sınava girmek', 'Laboratuvara kaydolmak']
  },
  {
    category: 'universite', level: 'B1',
    itPhrase: 'Superare l’esame a pieni voti', trMeaning: 'Sınavı tam notla geçmek',
    usageExample: 'Nehir ha studiato tantissimo e ha superato l’esame a pieni voti.',
    distractors: ['Rimandare la sessione estiva', 'Ripetere il primo anno'],
    meaningDistractors: ['Yaz dönemi sınavını ertelemek', 'İlk yılı tekrar etmek']
  },
  {
    category: 'universite', level: 'B1',
    itPhrase: 'La lezione è spostata alle 14:00', trMeaning: 'Ders saat 14:00’e ertelendi/alındı',
    usageExample: 'Avviso: la lezione di stamattina è spostata alle 14:00 in aula D1.02.',
    distractors: ['La biblioteca chiude alle dieci', 'Il corso è già terminato'],
    meaningDistractors: ['Kütüphane saat onda kapanıyor', 'Ders çoktan sona erdi']
  },
  {
    category: 'universite', level: 'B2',
    itPhrase: 'Consegnare la tesina entro venerdì', trMeaning: 'Dönem ödevini cumaya kadar teslim etmek',
    usageExample: 'Dobbiamo consegnare la tesina entro venerdì a mezzogiorno.',
    distractors: ['Prenotare il ricevimento online', 'Scaricare il programma d’esame'],
    meaningDistractors: ['Online ofis saati randevusu almak', 'Sınav müfredatını indirmek']
  },
  {
    category: 'universite', level: 'B2',
    itPhrase: 'In quanto studentessa Erasmus', trMeaning: 'Bir Erasmus öğrencisi olarak',
    usageExample: 'In quanto studentessa Erasmus, vorrei sapere se l’esame sarà scritto o orale.',
    distractors: ['Prima dell’inizio del semestre', 'Durante la pausa pranzo'],
    meaningDistractors: ['Dönem başlamadan önce', 'Öğle arası sırasında']
  },
  {
    category: 'universite', level: 'C1',
    itPhrase: 'Approfondire una tematica interdisciplinare', trMeaning: 'Disiplinlerarası bir konuyu derinlemesine incelemek',
    usageExample: 'Il seminario mira ad approfondire una tematica interdisciplinare.',
    distractors: ['Riassumere un articolo breve', 'Compilare un modulo amministrativo'],
    meaningDistractors: ['Kısa bir makaleyi özetlemek', 'İdari bir formu doldurmak']
  },

  // SEYAHAT & ULAŞIM
  {
    category: 'seyahat', level: 'A2',
    itPhrase: 'Da quale binario parte?', trMeaning: 'Hangi perondan kalkıyor?',
    usageExample: 'Scusi, il treno regionale per Merano da quale binario parte?',
    distractors: ['Quanto dura il viaggio?', 'Dove si trova l’uscita?'],
    meaningDistractors: ['Yolculuk ne kadar sürüyor?', 'Çıkış nerede bulunuyor?']
  },
  {
    category: 'seyahat', level: 'A2',
    itPhrase: 'Biglietto di andata e ritorno', trMeaning: 'Gidiş-dönüş bileti',
    usageExample: 'Vorrei un biglietto di andata e ritorno per Soprabolzano, per favore.',
    distractors: ['Un abbonamento annuale', 'Una prenotazione alberghiera'],
    meaningDistractors: ['Yıllık ulaşım abonmanı', 'Otel rezervasyonu']
  },
  {
    category: 'seyahat', level: 'B1',
    itPhrase: 'Convalidare il biglietto prima di salire', trMeaning: 'Binmeden önce bileti onaylatmak/damgalatmak',
    usageExample: 'Ricorda di convalidare il biglietto cartaceo prima di salire sul treno!',
    distractors: ['Controllare l’orario di arrivo', 'Chiedere il rimborso al binario'],
    meaningDistractors: ['Varış saatini kontrol etmek', 'Peronda para iadesi istemek']
  },
  {
    category: 'seyahat', level: 'B1',
    itPhrase: 'Perdere la coincidenza', trMeaning: 'Aktarmayı kaçırmak',
    usageExample: 'Se il treno ha venti minuti di ritardo, rischio di perdere la coincidenza a Verona.',
    distractors: ['Prenotare il posto finestrino', 'Scendere alla prossima fermata'],
    meaningDistractors: ['Pencere kenarı koltuk ayırtmak', 'Bir sonraki durakta inmek']
  },
  {
    category: 'seyahat', level: 'B2',
    itPhrase: 'Il sentiero è praticabile', trMeaning: 'Patika yürünebilir / açık durumda',
    usageExample: 'Con questo meteo, il sentiero principale verso il rifugio è praticabile?',
    distractors: ['La funivia è fuori servizio', 'Il traffico è completamente bloccato'],
    meaningDistractors: ['Teleferik hizmet dışı', 'Trafik tamamen kilitlenmiş']
  },
  {
    category: 'seyahat', level: 'B2',
    itPhrase: 'Un panorama davvero suggestivo', trMeaning: 'Gerçekten büyüleyici bir manzara',
    usageExample: 'Dalla cima del Renon si gode un panorama davvero suggestivo sulle Dolomiti.',
    distractors: ['Un ritardo del tutto imprevisto', 'Un percorso particolarmente ripido'],
    meaningDistractors: ['Tamamen beklenmedik bir rötar', 'Oldukça dik bir parkur']
  },
  {
    category: 'seyahat', level: 'C1',
    itPhrase: 'Intraprendere un’escursione in alta quota', trMeaning: 'Yüksek irtifada bir doğa yürüyüşüne çıkmak',
    usageExample: 'Prima di intraprendere un’escursione in alta quota conviene verificare le previsioni.',
    distractors: ['Acquistare un biglietto cumulativo', 'Attendere la conferma della partenza'],
    meaningDistractors: ['Kombine bilet satın almak', 'Kalkış onayını beklemek']
  },

  // ALIŞVERİŞ & MODA
  {
    category: 'alisveris', level: 'A2',
    itPhrase: 'Posso provarlo?', trMeaning: 'Deneyebilir miyim?',
    usageExample: 'Mi piace molto questo maglione, dov’è il camerino? Posso provarlo?',
    distractors: ['Quanto costa al chilo?', 'A che ora chiudete?'],
    meaningDistractors: ['Kilosu ne kadar?', 'Saat kaçta kapatıyorsunuz?']
  },
  {
    category: 'alisveris', level: 'A2',
    itPhrase: 'Una taglia in più', trMeaning: 'Bir büyük beden',
    usageExample: 'Questa giacca è un po’ stretta, avete una taglia in più?',
    distractors: ['Un colore più chiaro', 'Lo scontrino fiscale'],
    meaningDistractors: ['Daha açık bir renk', 'Alışveriş fişi']
  },
  {
    category: 'alisveris', level: 'B1',
    itPhrase: 'È in saldo questa settimana', trMeaning: 'Bu hafta indirimde',
    usageExample: 'Che fortuna, questo cappotto è in saldo questa settimana al 30%!',
    distractors: ['È esaurito in negozio', 'È disponibile solo online'],
    meaningDistractors: ['Mağazada tükenmiş', 'Sadece internette mevcut']
  },
  {
    category: 'alisveris', level: 'B1',
    itPhrase: 'Conservare lo scontrino', trMeaning: 'Fişi saklamak',
    usageExample: 'Per cambiare l’articolo entro quindici giorni devi conservare lo scontrino.',
    distractors: ['Pagare alla cassa automatica', 'Scegliere una busta di carta'],
    meaningDistractors: ['Otomatik kasada ödemek', 'Kağıt poşet seçmek']
  },
  {
    category: 'alisveris', level: 'B2',
    itPhrase: 'Chiedere il rimborso', trMeaning: 'Para iadesi istemek',
    usageExample: 'Se il prodotto è difettoso puoi chiedere il rimborso completo.',
    distractors: ['Richiedere la carta fedeltà', 'Confrontare i prezzi'],
    meaningDistractors: ['Sadakat kartı talep etmek', 'Fiyatları karşılaştırmak']
  },
  {
    category: 'alisveris', level: 'C1',
    itPhrase: 'Valorizzare l’artigianato locale', trMeaning: 'Yerel el sanatlarına değer vermek',
    usageExample: 'Nei mercatini dell’Alto Adige si cerca di valorizzare l’artigianato locale.',
    distractors: ['Ridurre i costi di spedizione', 'Ampliare la catena distributiva'],
    meaningDistractors: ['Kargo maliyetlerini düşürmek', 'Dağıtım zincirini genişletmek']
  },

  // FLÖRT & ARKADAŞLIK
  {
    category: 'flort', level: 'A2',
    itPhrase: 'Ti va di uscire stasera?', trMeaning: 'Bu akşam dışarı çıkmak ister misin?',
    usageExample: 'Ciao Nehir! Finisci presto oggi? Ti va di uscire stasera con noi?',
    distractors: ['A che ora inizia la lezione?', 'Dove hai comprato lo zaino?'],
    meaningDistractors: ['Ders saat kaçta başlıyor?', 'Sırt çantanı nereden aldın?']
  },
  {
    category: 'flort', level: 'A2',
    itPhrase: 'Volentieri! A che ora ci troviamo?', trMeaning: 'Memnuniyetle! Saat kaçta buluşuyoruz?',
    usageExample: 'Che bella proposta, volentieri! A che ora ci troviamo in piazza?',
    distractors: ['Purtroppo oggi devo studiare', 'Non ho ancora deciso'],
    meaningDistractors: ['Maalesef bugün ders çalışmalıyım', 'Henüz karar vermedim']
  },
  {
    category: 'flort', level: 'B1',
    itPhrase: 'Non vedo l’ora di rivederti', trMeaning: 'Seni tekrar görmek için sabırsızlanıyorum',
    usageExample: 'Sarà un weekend fantastico, non vedo l’ora di rivederti!',
    distractors: ['Mi dispiace per il ritardo', 'Ci sentiamo la prossima settimana'],
    meaningDistractors: ['Gecikme için üzgünüm', 'Gelecek hafta haberleşiriz']
  },
  {
    category: 'flort', level: 'B1',
    itPhrase: 'Andiamo d’accordissimo', trMeaning: 'Çok iyi anlaşıyoruz',
    usageExample: 'Io e i miei nuovi amici italiani andiamo d’accordissimo.',
    distractors: ['Abbiamo gusti molto diversi', 'Ci vediamo raramente'],
    meaningDistractors: ['Çok farklı zevklerimiz var', 'Nadiren görüşüyoruz']
  },
  {
    category: 'flort', level: 'B2',
    itPhrase: 'Rompere il ghiaccio', trMeaning: 'Buzları eritmek / ilk adımı atmak',
    usageExample: 'All’inizio ero timida, ma una battuta è bastata per rompere il ghiaccio.',
    distractors: ['Cambiare argomento subito', 'Rimandare l’incontro'],
    meaningDistractors: ['Konuyu hemen değiştirmek', 'Buluşmayı ertelemek']
  },
  {
    category: 'flort', level: 'C1',
    itPhrase: 'Instaurare un legame autentico', trMeaning: 'Samimi ve gerçek bir bağ kurmak',
    usageExample: 'Vivere l’Erasmus permette di instaurare un legame autentico con persone di altre culture.',
    distractors: ['Mantenere un rapporto formale', 'Evitare qualsiasi coinvolgimento'],
    meaningDistractors: ['Resmi bir ilişki sürdürmek', 'Her türlü yakınlıktan kaçınmak']
  },

  // EV & EV ARKADAŞI
  {
    category: 'aile', level: 'A2',
    itPhrase: 'Sono finiti il latte e il caffè', trMeaning: 'Süt ve kahve bitti',
    usageExample: 'Se vai al supermercato, ricorda che sono finiti il latte e il caffè.',
    distractors: ['La cucina è già pulita', 'Ho pagato la bolletta ieri'],
    meaningDistractors: ['Mutfak çoktan temizlendi', 'Faturayı dün ödedim']
  },
  {
    category: 'aile', level: 'B1',
    itPhrase: 'Dividere le spese dell’affitto', trMeaning: 'Kira masraflarını bölüşmek',
    usageExample: 'Condividere l’appartamento aiuta a dividere le spese dell’affitto e delle bollette.',
    distractors: ['Firmare il contratto domani', 'Cercare una stanza singola'],
    meaningDistractors: ['Sözleşmeyi yarın imzalamak', 'Tek kişilik oda aramak']
  },
  {
    category: 'aile', level: 'B1',
    itPhrase: 'Controllare il riscaldamento', trMeaning: 'Isıtma sistemini / kaloriferi kontrol etmek',
    usageExample: 'Domani pomeriggio viene il tecnico per controllare il riscaldamento.',
    distractors: ['Riparare la lavatrice', 'Cambiare la serratura'],
    meaningDistractors: ['Çamaşır makinesini tamir etmek', 'Kilidi değiştirmek']
  },
  {
    category: 'aile', level: 'B2',
    itPhrase: 'Sentirsi subito a proprio agio', trMeaning: 'Kendini hemen rahat ve evinde hissetmek',
    usageExample: 'Grazie ai miei coinquilini mi sono sentita subito a proprio agio in casa.',
    distractors: ['Avere difficoltà con le regole', 'Preferire vivere da sola'],
    meaningDistractors: ['Kurallarla zorlanmak', 'Yalnız yaşamayı tercih etmek']
  },
  {
    category: 'aile', level: 'C1',
    itPhrase: 'Ambientarsi perfettamente', trMeaning: 'Ortama mükemmel biçimde uyum sağlamak',
    usageExample: 'Dopo le prime settimane mi sono ambientata perfettamente alla vita di Bolzano.',
    distractors: ['Sentire costantemente nostalgia', 'Rinunciare alle proprie abitudini'],
    meaningDistractors: ['Sürekli memleket özlemi çekmek', 'Kendi alışkanlıklarından vazgeçmek']
  },

  // SİNEMA & KÜLTÜR
  {
    category: 'sinema', level: 'A2',
    itPhrase: 'Guardare il film con i sottotitoli', trMeaning: 'Filmi altyazılı izlemek',
    usageExample: 'Per imparare meglio i dialoghi preferisco guardare il film con i sottotitoli.',
    distractors: ['Comprare i popcorn all’ingresso', 'Arrivare a spettacolo iniziato'],
    meaningDistractors: ['Girişte patlamış mısır almak', 'Gösterim başladıktan sonra gelmek']
  },
  {
    category: 'sinema', level: 'B1',
    itPhrase: 'Ingresso libero fino ad esaurimento posti', trMeaning: 'Yerler dolana kadar ücretsiz giriş',
    usageExample: 'Il concerto in piazza è a ingresso libero fino ad esaurimento posti.',
    distractors: ['Biglietto obbligatorio online', 'Spettacolo riservato agli abbonati'],
    meaningDistractors: ['İnternetten bilet zorunlu', 'Sadece abonelere özel gösteri']
  },
  {
    category: 'sinema', level: 'B2',
    itPhrase: 'Una trama davvero coinvolgente', trMeaning: 'Gerçekten sürükleyici bir konu',
    usageExample: 'Questa serie italiana ha una trama davvero coinvolgente fin dal primo episodio.',
    distractors: ['Un finale piuttosto prevedibile', 'Una durata eccessiva'],
    meaningDistractors: ['Oldukça tahmin edilebilir bir final', 'Aşırı uzun bir süre']
  },
  {
    category: 'sinema', level: 'C1',
    itPhrase: 'Una pellicola d’autore pluripremiata', trMeaning: 'Çok ödüllü bir sanat filmi',
    usageExample: 'Stasera al Film Club proiettano una pellicola d’autore pluripremiata.',
    distractors: ['Un documentario amatoriale', 'Un cortometraggio sperimentale'],
    meaningDistractors: ['Amatör bir belgesel', 'Deneysel bir kısa film']
  },

  // SAĞLIK & SPOR
  {
    category: 'saglik', level: 'A2',
    itPhrase: 'Ho mal di gola da ieri', trMeaning: 'Dünden beri boğazım ağrıyor',
    usageExample: 'Buongiorno, ho mal di gola da ieri. Può consigliarmi delle pastiglie?',
    distractors: ['Vorrei iscrivermi in palestra', 'Ho bisogno di una crema solare'],
    meaningDistractors: ['Spor salonuna kaydolmak istiyorum', 'Güneş kremine ihtiyacım var']
  },
  {
    category: 'saglik', level: 'B1',
    itPhrase: 'Una tariffa agevolata per studenti', trMeaning: 'Öğrenciler için indirimli tarife',
    usageExample: 'Resterò a Bolzano cinque mesi; avete una tariffa agevolata per studenti?',
    distractors: ['Un certificato medico sportivo', 'Un corso di nuoto avanzato'],
    meaningDistractors: ['Spor sağlık raporu', 'İleri seviye yüzme kursu']
  },
  {
    category: 'saglik', level: 'B2',
    itPhrase: 'Rivolgersi al medico di base', trMeaning: 'Aile hekimine başvurmak',
    usageExample: 'Per visite non urgenti è necessario rivolgersi al medico di base.',
    distractors: ['Chiamare il numero di emergenza', 'Acquistare un farmaco senza ricetta'],
    meaningDistractors: ['Acil durum numarasını aramak', 'Reçetesiz ilaç satın almak']
  },
  {
    category: 'saglik', level: 'C1',
    itPhrase: 'Prevenire lo stress da esami', trMeaning: 'Sınav stresini önlemek',
    usageExample: 'Camminare regolarmente all’aria aperta aiuta a prevenire lo stress da esami.',
    distractors: ['Aumentare il carico di studio', 'Trascurare le ore di sonno'],
    meaningDistractors: ['Ders yükünü artırmak', 'Uyku saatlerini ihmal etmek']
  }
];

export function buildLargeExercisePool(): ExerciseItem[] {
  const pool: ExerciseItem[] = [];
  let counter = 1;

  // Her kategori SADECE kendi mekanlarıyla eşleşir -> 0 bağlam hatası!
  for (const drill of DOMAIN_DRILLS) {
    const places = CATEGORY_PLACES[drill.category] || CATEGORY_PLACES.kafe;

    for (let pIdx = 0; pIdx < places.length; pIdx++) {
      const loc = places[pIdx];
      const mode = (counter + pIdx) % 3;

      if (mode === 0) {
        pool.push({
          id: `ex-${drill.category}-${counter++}`,
          category: drill.category,
          level: drill.level,
          type: 'dialogue',
          title: `${drill.trMeaning}`,
          context: `${loc.place}, ${loc.time} konuşuyorsun:`,
          speaker: loc.speaker,
          speakerLine: drill.usageExample,
          speakerTr: `İpucu: "${drill.trMeaning}" kalıbını kullan`,
          question: `"${drill.trMeaning}" anlamına gelen en doğal İtalyanca ifade hangisidir?`,
          options: [
            {
              text: drill.itPhrase,
              isCorrect: true,
              feedback: `Bravissima! "${drill.itPhrase}" = "${drill.trMeaning}".`
            },
            {
              text: drill.distractors[0],
              isCorrect: false,
              feedback: `Bu farklı bir ifade. Doğrusu: "${drill.itPhrase}" (${drill.trMeaning}).`
            },
            {
              text: drill.distractors[1],
              isCorrect: false,
              feedback: `Bu duruma uymuyor. Aradığımız ifade: "${drill.itPhrase}".`
            }
          ]
        });
      } else if (mode === 1) {
        pool.push({
          id: `ex-${drill.category}-${counter++}`,
          category: drill.category,
          level: drill.level,
          type: 'reading',
          title: `Gerçek Kullanım: ${drill.itPhrase}`,
          context: `${loc.place} gördüğün veya duyduğun bu cümleyi incele:`,
          messageBox: {
            sender: `${loc.speaker} • ${loc.place}`,
            time: loc.time,
            text: drill.usageExample
          },
          question: `Bu cümlede geçen "${drill.itPhrase}" kalıbı Türkçe ne anlama gelir?`,
          options: [
            {
              text: drill.trMeaning,
              isCorrect: true,
              feedback: `Tam isabet! "${drill.itPhrase}" = "${drill.trMeaning}".`
            },
            {
              text: drill.meaningDistractors[0],
              isCorrect: false,
              feedback: `Yanlış seçenek. "${drill.itPhrase}" Türkçede "${drill.trMeaning}" demektir.`
            },
            {
              text: drill.meaningDistractors[1],
              isCorrect: false,
              feedback: `Bu anlamı taşımıyor. Doğrusu: "${drill.trMeaning}".`
            }
          ]
        });
      } else {
        const words = drill.itPhrase.split(' ');
        const targetWord = words[words.length - 1].replace(/[?,!.]/g, '');
        const beforePart = words.slice(0, -1).join(' ') + (words.length > 1 ? ' ' : '');
        const punct = drill.itPhrase.endsWith('?') ? '?' : '';

        pool.push({
          id: `ex-${drill.category}-${counter++}`,
          category: drill.category,
          level: drill.level,
          type: 'fill',
          title: `Kalıp Tamamlama: ${drill.trMeaning}`,
          context: `${loc.place}, "${drill.trMeaning}" demek için eksik kelimeyi seç:`,
          sentenceBefore: beforePart,
          sentenceAfter: punct,
          question: `İfadeyi doğru tamamlayan kelime hangisidir?`,
          options: [
            {
              text: targetWord,
              isCorrect: true,
              feedback: `Harika! Tam ifade: "${drill.itPhrase}" (${drill.trMeaning}).`
            },
            {
              text: 'subito',
              isCorrect: false,
              feedback: `"subito" hemen demektir. Doğru kelime: "${targetWord}".`
            },
            {
              text: 'sempre',
              isCorrect: false,
              feedback: `"sempre" her zaman demektir. Doğru kelime: "${targetWord}".`
            }
          ]
        });
      }
    }
  }

  return pool;
}

export function createInstantDynamicScenario(
  level: 'A2' | 'B1' | 'B2' | 'C1',
  category: string,
  seedNumber: number
): ExerciseItem {
  const activeCat = category === 'all'
    ? ['kafe', 'universite', 'seyahat', 'alisveris', 'flort', 'aile', 'sinema', 'saglik'][seedNumber % 8]
    : category;

  const catDrills = DOMAIN_DRILLS.filter(d => d.category === activeCat);
  const chosenDrill = catDrills[seedNumber % catDrills.length] || DOMAIN_DRILLS[0];
  const places = CATEGORY_PLACES[activeCat] || CATEGORY_PLACES.kafe;
  const loc = places[seedNumber % places.length];

  return {
    id: `instant-ai-${Date.now()}-${seedNumber}`,
    category: activeCat,
    level,
    type: 'dialogue',
    isAiGenerated: true,
    title: `Özgün Bolzano Senaryosu #${seedNumber}: ${chosenDrill.trMeaning}`,
    context: `${loc.place}, ${loc.time} gerçekleşen canlı bir Bolzano diyaloğu:`,
    speaker: loc.speaker,
    speakerLine: chosenDrill.usageExample,
    speakerTr: `İpucu: "${chosenDrill.trMeaning}" kalıbını kullan`,
    question: `Bu durumda "${chosenDrill.trMeaning}" anlamını veren en doğal İtalyanca ifade hangisidir?`,
    options: [
      {
        text: chosenDrill.itPhrase,
        isCorrect: true,
        feedback: `Mükemmel! "${chosenDrill.itPhrase}" (${chosenDrill.trMeaning}) bu bağlamda çok doğaldır.`
      },
      {
        text: chosenDrill.distractors[0],
        isCorrect: false,
        feedback: `Bu cümle farklı bir anlama geliyor. Doğrusu: "${chosenDrill.itPhrase}".`
      },
      {
        text: chosenDrill.distractors[1],
        isCorrect: false,
        feedback: `Bu duruma uymuyor. Doğrusu: "${chosenDrill.itPhrase}".`
      }
    ]
  };
}
