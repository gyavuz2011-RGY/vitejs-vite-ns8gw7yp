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

const DIALOGUE_TEMPLATES: Array<{
  category: string;
  level: 'A2' | 'B1' | 'B2' | 'C1';
  title: string;
  context: string;
  speaker: string;
  speakerLine: string;
  speakerTr: string;
  question: string;
  correct: string;
  feedback: string;
  wrongs: [string, string];
  wrongFeedbacks: [string, string];
}> = [
  // KAFE & RESTORAN
  {
    category: 'kafe', level: 'A2', title: 'Piazza Walther Sabah Kahvesi',
    context: 'Sabah dersten önce barda kahve ve kruvasan sipariş ediyorsun:',
    speaker: 'Barista', speakerLine: 'Buongiorno! Cosa ti preparo stamattina?', speakerTr: 'Günaydın! Bu sabah sana ne hazırlayayım?',
    question: 'Sütlü kahve ve kayısılı kruvasan istemek için hangisi en doğal?',
    correct: 'Un cappuccino e una brioche all’albicocca, per favore.',
    feedback: 'Harika! Kuzey İtalya’da (Bolzano dahil) kruvasana genellikle "brioche" denir.',
    wrongs: ['Vorrei comprare un biglietto del treno.', 'La mia valigia è molto pesante.'],
    wrongFeedbacks: ['Burası kafe, tren bileti gişesi değil.', 'Valizinin ağırlığından bahsettin.']
  },
  {
    category: 'kafe', level: 'A2', title: 'Hesap Ödeme & Kartla Ödeme',
    context: 'Yemeğini bitirdin ve kasada kartla ödeme yapmak istiyorsun:',
    speaker: 'Cameriere', speakerLine: 'Tutto bene? Come preferisci pagare?', speakerTr: 'Her şey yolunda mıydı? Nasıl ödemeyi tercih edersin?',
    question: 'Kredi kartıyla ödeyebilir miyim diye nasıl sorarsın?',
    correct: 'Posso pagare con la carta, per favore?',
    feedback: 'Mükemmel! "Posso pagare con la carta?" İtalya’da her yerde geçerli kalıptır.',
    wrongs: ['Dove si trova la biblioteca?', 'Ho mal di testa da stamattina.'],
    wrongFeedbacks: ['Kütüphanenin yerini sordun.', 'Başının ağrıdığını söyledin.']
  },
  {
    category: 'kafe', level: 'B1', title: 'Aperitivo Saati & Atıştırmalıklar',
    context: 'Arkadaşlarınla akşam 18:30’da aperitivo için bir bara oturdunuz:',
    speaker: 'Cameriera', speakerLine: 'Per l’aperitivo portiamo anche un tagliere di stuzzichini. Avete allergie?', speakerTr: 'Aperitivo için bir atıştırmalık tabağı da getiriyoruz. Alerjiniz var mı?',
    question: 'Fıstık alerjin olduğunu ama peynir ve zeytin yiyebileceğini nasıl söylersin?',
    correct: 'Sono allergica alle arachidi, ma posso mangiare formaggi e olive senza problemi.',
    feedback: 'Çok net ve doğal! "Sono allergica a..." kadın konuşmacı için doğru çekimdir.',
    wrongs: ['Prendo due biglietti per il cinema.', 'Il treno parte dal binario tre.'],
    wrongFeedbacks: ['Sinema bileti istedin.', 'Tren peronundan bahsettin.']
  },
  {
    category: 'kafe', level: 'B1', title: 'Güney Tirol Mutfağı: Canederli',
    context: 'Bolzano’da geleneksel bir restoranda garson yöresel yemek öneriyor:',
    speaker: 'Oste', speakerLine: 'Oggi abbiamo i canederli allo speck in brodo, tipici dell’Alto Adige. Li hai mai provati?', speakerTr: 'Bugün Güney Tirol’e özgü et suyunda canederli var. Hiç denedin mi?',
    question: 'Henüz denemediğini ama çok merak ettiğini nasıl söylersin?',
    correct: 'Non li ho mai provati, ma sono molto curiosa di assaggiarli!',
    feedback: 'Süper! "assaggiare" = tadına bakmak, denemek.',
    wrongs: ['Sì, ho già pagato l’affitto.', 'No, non ho la patente di guida.'],
    wrongFeedbacks: ['Kirayı ödediğini söyledin.', 'Ehliyetin olmadığını söyledin.']
  },
  {
    category: 'kafe', level: 'B2', title: 'Rezervasyon Değişikliği',
    context: 'Akşam 20:00 için 4 kişilik rezervasyonun var ama iki arkadaşın daha katılacak:',
    speaker: 'Ristorante', speakerLine: 'Ristorante Laurin, buonasera. Come posso aiutarla?', speakerTr: 'Laurin Restoran, iyi akşamlar. Nasıl yardımcı olabilirim?',
    question: 'Rezervasyonu 4 kişiden 6 kişiye çıkarıp çıkaramayacağını kibar biçimde sor:',
    correct: 'Buonasera, avevo prenotato per quattro alle otto; sarebbe possibile aggiungere due posti?',
    feedback: 'Harika B2 nezaketi! "sarebbe possibile..." (mümkün olur muydu?) çok kibar bir yapıdır.',
    wrongs: ['Voglio mangiare subito adesso!', 'Quanto costa un francobollo?'],
    wrongFeedbacks: ['Çok kaba bir emir cümlesi oldu.', 'Posta pulu fiyatını sordun.']
  },
  {
    category: 'kafe', level: 'C1', title: 'Gastronomi & Şarap Eşleşmesi',
    context: 'Alto Adige yerel üzümlerinden Lagrein veya Gewürztraminer üzerine sohbet ediyorsun:',
    speaker: 'Sommelier', speakerLine: 'Questo Gewürztraminer dell’Alto Adige ha note aromatiche molto intense. Che ne pensi?', speakerTr: 'Bu Güney Tirol Gewürztraminer’i çok yoğun aromatik notalara sahip. Ne düşünüyorsun?',
    question: 'C1 düzeyinde dengeli ve zarif bir değerlendirme yap:',
    correct: 'Ha un profumo davvero avvolgente e un equilibrio straordinario tra freschezza e aromaticità.',
    feedback: 'Muhteşem C1 seviyesi! "avvolgente" (sarıcı/etkileyici) ve "equilibrio" harika seçimler.',
    wrongs: ['È buono perché è bagnato.', 'Non mi piace studiare la chimica.'],
    wrongFeedbacks: ['Islak olduğu için güzel dedin.', 'Kimya çalışmayı sevmediğini söyledin.']
  },

  // ÜNİVERSİTE & ERASMUS
  {
    category: 'universite', level: 'A2', title: 'unibz Kütüphane Kaydı',
    context: 'Bolzano Üniversitesi kütüphanesinde kitap ödünç almak istiyorsun:',
    speaker: 'Bibliotecario', speakerLine: 'Ciao! Hai già attivato la tua Student Card per prendere libri in prestito?', speakerTr: 'Selam! Kitap ödünç almak için öğrenci kartını aktive ettin mi?',
    question: 'Kartını yeni aldığını ve nasıl aktive edeceğini bilmediğini söyle:',
    correct: 'L’ho appena ritirata, ma non so ancora come attivarla. Puoi aiutarmi?',
    feedback: 'Çok doğal! "prendere in prestito" = ödünç almak.',
    wrongs: ['Vorrei ordinare una pizza margherita.', 'Fa molto freddo in spiaggia oggi.'],
    wrongFeedbacks: ['Kütüphanede pizza sipariş ettin.', 'Plajda havanın soğuk olduğunu söyledin.']
  },
  {
    category: 'universite', level: 'B1', title: 'Grup Ödevi Toplantısı',
    context: 'İtalyan sınıf arkadaşlarınla sunum hazırlığı için saat belirliyorsunuz:',
    speaker: 'Lorenzo', speakerLine: 'Ragazzi, ci troviamo domani pomeriggio in aula studio per preparare le slide?', speakerTr: 'Arkadaşlar, yarın öğleden sonra slaytları hazırlamak için çalışma odasında buluşalım mı?',
    question: 'Saat 15:00’te dersinin bittiğini ve hemen gelebileceğini söyle:',
    correct: 'Perfetto! Finisco la lezione alle tre e vi raggiungo subito.',
    feedback: 'Harika! "vi raggiungo" = yanınıza gelirim / size katılırım.',
    wrongs: ['Ho perso le chiavi della macchina.', 'Il gatto dorme sul divano.'],
    wrongFeedbacks: ['Araba anahtarını kaybettiğini söyledin.', 'Kedinin koltukta uyuduğunu söyledin.']
  },
  {
    category: 'universite', level: 'B2', title: 'Profesörle Ofis Saati (Ricevimento)',
    context: 'Sınav formatı ve kaynak kitaplar hakkında hocanın ofisine gittin:',
    speaker: 'Professoressa', speakerLine: 'Prego Nehir, accomodati. Hai dubbi sul programma d’esame?', speakerTr: 'Buyur Nehir, otur. Sınav müfredatı hakkında soruların mı var?',
    question: 'Erasmus öğrencisi olarak sınavın sözlü mü yazılı mı olacağını kibar bir dille sor:',
    correct: 'Sì, professoressa. In quanto studentessa Erasmus, vorrei sapere se l’esame sarà scritto o orale.',
    feedback: 'Mükemmel akademik İtalyanca! "In quanto studentessa Erasmus" (Bir Erasmus öğrencisi olarak) çok şık.',
    wrongs: ['Dimmi le risposte dell’esame adesso.', 'Dove posso comprare delle scarpe?'],
    wrongFeedbacks: ['Hocadan sınav cevaplarını istedin!', 'Ayakkabı mağazası sordun.']
  },
  {
    category: 'universite', level: 'C1', title: 'Seminer Tartışmasında Fikir Beyanı',
    context: 'Üniversitedeki kültürlerarası iletişim seminerinde söz aldın:',
    speaker: 'Moderatore', speakerLine: 'Qual è il tuo punto di vista sul bilinguismo in Alto Adige?', speakerTr: 'Güney Tirol’deki iki dillilik hakkındaki bakış açın nedir?',
    question: 'C1 düzeyinde çok dilliliğin kültürel zenginlik kattığını vurgula:',
    correct: 'Ritengo che la convivenza di più lingue rappresenti un arricchimento culturale unico per chi studia qui.',
    feedback: 'Kusursuz C1! "Ritengo che + congiuntivo (rappresenti)" kullanımı üst düzey.',
    wrongs: ['Non parlo mai con nessuno.', 'Il gelato al cioccolato è buono.'],
    wrongFeedbacks: ['Kimseyle konuşmadığını söyledin.', 'Çikolatalı dondurmadan bahsettin.']
  },

  // SEYAHAT & ULAŞIM
  {
    category: 'seyahat', level: 'A2', title: 'Renon (Ritten) Teleferiği',
    context: 'Bolzano merkezden Soprabolzano’ya çıkan teleferik gişesindesin:',
    speaker: 'Bigliettaio', speakerLine: 'Buongiorno! Solo andata o andata e ritorno per Soprabolzano?', speakerTr: 'Günaydın! Soprabolzano için tek yön mü gidiş-dönüş mü?',
    question: 'Gidiş-dönüş bilet istediğini ve öğrenci indirimi olup olmadığını sor:',
    correct: 'Andata e ritorno, per favore. C’è uno sconto per gli studenti universitari?',
    feedback: 'Süper! "andata e ritorno" = gidiş-dönüş.',
    wrongs: ['Vorrei due chili di pomodori.', 'La finestra è aperta.'],
    wrongFeedbacks: ['İki kilo domates istedin.', 'Pencerenin açık olduğunu söyledin.']
  },
  {
    category: 'seyahat', level: 'B1', title: 'Tren Rötarı ve Aktarma',
    context: 'Verona’ya giderken tren 20 dakika rötar yaptı, kondüktöre aktarmayı soruyorsun:',
    speaker: 'Capotreno', speakerLine: 'Il treno ha un ritardo di circa venti minuti a causa di lavori sulla linea.', speakerTr: 'Hattaki çalışmalar nedeniyle tren yaklaşık yirmi dakika rötarlı.',
    question: 'Verona’daki aktarma trenini kaçırıp kaçırmayacağını sor:',
    correct: 'Rischio di perdere la coincidenza a Verona o il treno aspetterà?',
    feedback: 'Çok pratik ve doğru! "perdere la coincidenza" = aktarmayı kaçırmak.',
    wrongs: ['Mi piace molto nuotare nel lago.', 'Questo maglione è troppo largo.'],
    wrongFeedbacks: ['Gölde yüzmeyi sevdiğini söyledin.', 'Kazağın bol geldiğini söyledin.']
  },
  {
    category: 'seyahat', level: 'B2', title: 'Dağ Kulübesi (Rifugio) Hava Durumu',
    context: 'Dolomitler’de yürüyüşe çıkmadan önce dağ kulübesini arayıp rota durumunu soruyorsun:',
    speaker: 'Gestore Rifugio', speakerLine: 'Pronto, Rifugio Odle. Qui in quota c’è un po’ di vento stamattina.', speakerTr: 'Alo, Odle Dağ Evi. Burada yüksekte bu sabah biraz rüzgar var.',
    question: 'Patikanın açık olup olmadığını ve yağmurluk gerekip gerekmediğini sor:',
    correct: 'Il sentiero principale è praticabile o ci conviene portare l’attrezzatura da pioggia?',
    feedback: 'Harika B2 kelime bilgisi! "sentiero praticabile" = yürünebilir/açık patika.',
    wrongs: ['A che ora chiude il supermercato?', 'Vorrei prenotare un taglio di capelli.'],
    wrongFeedbacks: ['Süpermarket kapanış saatini sordun.', 'Saç kesimi randevusu istedin.']
  },
  {
    category: 'seyahat', level: 'C1', title: 'Kültürel Miras & UNESCO Dolomitleri',
    context: 'Bir İtalyan arkadaşına Dolomitler’in doğasını anlatıyorsun:',
    speaker: 'Chiara', speakerLine: 'Cosa ti ha colpito di più delle Dolomiti rispetto ad altre montagne?', speakerTr: 'Diğer dağlara kıyasla Dolomitler’de seni en çok ne etkiledi?',
    question: 'C1 düzeyinde gün batımındaki renk değişimini (Enrosadira) betimle:',
    correct: 'Mi ha lasciato senza fiato il fenomeno dell’enrosadira, quando le pareti rocciose si tingono di rosa al tramonto.',
    feedback: 'Etkileyici C1 ifadesi! "lasciare senza fiato" = nefesini kesmek.',
    wrongs: ['Non ho mai visto una montagna.', 'Il biglietto costa due euro.'],
    wrongFeedbacks: ['Hiç dağ görmediğini söyledin.', 'Bilet fiyatından bahsettin.']
  },

  // ALIŞVERİŞ & MODA
  {
    category: 'alisveris', level: 'A2', title: 'Portici Caddesi’nde Beden Sorma',
    context: 'Bolzano’nun ünlü Portici caddesinde bir mağazada ceket deniyorsun:',
    speaker: 'Commessa', speakerLine: 'Come ti sta quella giacca? Ti serve un’altra taglia?', speakerTr: 'O ceket üzerine nasıl oldu? Başka bir beden lazım mı?',
    question: 'Biraz dar geldiğini ve bir büyük bedeni (M) denemek istediğini söyle:',
    correct: 'È un po’ stretta sulle spalle, posso provare una taglia in più?',
    feedback: 'Tam isabet! "una taglia in più" = bir büyük beden.',
    wrongs: ['Vorrei un biglietto di sola andata.', 'Il treno arriva alle cinque.'],
    wrongFeedbacks: ['Tek yön bilet istedin.', 'Tren saatini söyledin.']
  },
  {
    category: 'alisveris', level: 'B1', title: 'Piazza delle Erbe Meyve Pazarı',
    context: 'Açık hava pazarında taze elma ve çilek alıyorsun:',
    speaker: 'Fruttivendolo', speakerLine: 'Queste mele sono della Val di Non, dolcissime! Quante ne vuoi?', speakerTr: 'Bu elmalar Val di Non’dan, çok tatlı! Kaç tane istersin?',
    question: 'Yarım kilo elma ve bir sepet çilek istediğini söyle:',
    correct: 'Mezzo chilo di mele e una vaschetta di fragole, grazie!',
    feedback: 'Çok doğal! İtalya’da çilek kutusuna "una vaschetta di fragole" denir.',
    wrongs: ['Ho dimenticato il passaporto a casa.', 'La lezione inizia domani mattina.'],
    wrongFeedbacks: ['Pasaportunu evde unuttuğunu söyledin.', 'Dersin yarın başlayacağını söyledin.']
  },
  {
    category: 'alisveris', level: 'B2', title: 'Ürün Değişimi & Fiş',
    context: 'Dün aldığın kazağı rengini değiştirmek için mağazaya geri götürdün:',
    speaker: 'Commesso', speakerLine: 'Certamente, possiamo cambiarlo. Hai conservato lo scontrino?', speakerTr: 'Elbette değiştirebiliriz. Fişi sakladın mı?',
    question: 'Fişin yanında olduğunu ve lacivert rengini tercih edeceğini söyle:',
    correct: 'Sì, ecco lo scontrino. Preferirei cambiarlo con quello blu scuro, se è disponibile.',
    feedback: 'Harika! "scontrino" = alışveriş fişi.',
    wrongs: ['Non ho mai mangiato la pasta.', 'Il museo è chiuso il lunedì.'],
    wrongFeedbacks: ['Hiç makarna yemediğini söyledin.', 'Müzenin pazartesi kapalı olduğunu söyledin.']
  },

  // GÜNLÜK HAYAT & EV
  {
    category: 'aile', level: 'A2', title: 'Ev Arkadaşıyla Alışveriş Listesi',
    context: 'Ev arkadaşın süpermarkete gidiyor ve evde ne eksik diye soruyor:',
    speaker: 'Marta', speakerLine: 'Vado al supermercato tra dieci minuti. Ci serve qualcosa per casa?', speakerTr: 'On dakika içinde süpermarkete gidiyorum. Ev için bir şey lazım mı?',
    question: 'Süt, kahve ve bulaşık deterjanının bittiğini söyle:',
    correct: 'Sì, sono finiti il latte, il caffè e il detersivo per i piatti!',
    feedback: 'Çok günlük ve net! "sono finiti" = bittiler.',
    wrongs: ['Il volo decolla alle dieci.', 'Vorrei studiare medicina.'],
    wrongFeedbacks: ['Uçağın kalkış saatini söyledin.', 'Tıp okumak istediğini söyledin.']
  },
  {
    category: 'aile', level: 'B1', title: 'Ev Sahibine Arıza Bildirimi',
    context: 'Dairedeki internet modemi sabah beri çalışmıyor, ev sahibine bilgi veriyorsun:',
    speaker: 'Proprietario', speakerLine: 'Pronto Nehir, dimmi pure, va tutto bene nell’appartamento?', speakerTr: 'Alo Nehir, söyle bakalım, dairede her şey yolunda mı?',
    question: 'Sabah beri internet bağlantısının kesik olduğunu ve nasıl çözebileceğini sor:',
    correct: 'Buongiorno! Da stamattina non funziona il Wi-Fi; devo riavviare il router o chiama il tecnico?',
    feedback: 'Mükemmel pratik İtalyanca! "riavviare il router" = modemi yeniden başlatmak.',
    wrongs: ['Mi piace molto il gelato alla fragola.', 'Domani vado a sciare.'],
    wrongFeedbacks: ['Çilekli dondurma sevdiğini söyledin.', 'Yarın kayağa gideceğini söyledin.']
  },

  // FLÖRT & ARKADAŞLIK
  {
    category: 'flort', level: 'A2', title: 'Hafta Sonu Planı Yapma',
    context: 'İtalyan arkadaşın cumartesi akşamı için plan soruyor:',
    speaker: 'Alessandro', speakerLine: 'Ehi Nehir! Che programmi hai per sabato sera? Usciamo con il gruppo?', speakerTr: 'Selam Nehir! Cumartesi akşamı için planın ne? Grupla dışarı çıkalım mı?',
    question: 'Çok sevindiğini ve saat kaçta buluşacağınızı sor:',
    correct: 'Volentieri! A che ora e dove ci troviamo?',
    feedback: 'İtalyanların en sevdiği kelime: "Volentieri!" (Memnuniyetle / Seve seve!).',
    wrongs: ['Il treno è in ritardo di due ore.', 'Ho comprato un quaderno nuovo.'],
    wrongFeedbacks: ['Tren rötarından bahsettin.', 'Yeni defter aldığını söyledin.']
  },
  {
    category: 'flort', level: 'B1', title: 'Kahve Davetine Zarif Cevap',
    context: 'Kampüste tanıştığın biri ders çıkışı kahve içmeyi teklif ediyor:',
    speaker: 'Matteo', speakerLine: 'Ti va di prendere un caffè insieme dopo la lezione? Conosco un posto carino.', speakerTr: 'Dersten sonra birlikte bir kahve içmek ister misin? Şirin bir yer biliyorum.',
    question: 'Sıcak ve samimi biçimde kabul et:',
    correct: 'Che bella idea! Mi farebbe molto piacere, finisco alle quattro.',
    feedback: 'Çok doğal ve kibar! "Mi farebbe molto piacere" = Çok memnun olurum.',
    wrongs: ['Devo comprare tre francobolli.', 'Il fiume Adige è molto lungo.'],
    wrongFeedbacks: ['Posta pulu alacağını söyledin.', 'Adige nehrinin uzunluğundan bahsettin.']
  },

  // SİNEMA & KÜLTÜR
  {
    category: 'sinema', level: 'B1', title: 'Film Önerisi İsteme',
    context: 'İtalyancanı geliştirmek için ev arkadaşından İtalyan filmi önerisi istiyorsun:',
    speaker: 'Giulia', speakerLine: 'Stasera guardiamo un film italiano? Che genere preferisci?', speakerTr: 'Bu akşam bir İtalyan filmi izleyelim mi? Hangi türü tercih edersin?',
    question: 'Hem güldüren hem günlük konuşma dili içeren bir komedi istediğini söyle:',
    correct: 'Preferisco una commedia brillante con dialoghi naturali, così imparo nuove espressioni!',
    feedback: 'Süper! "commedia brillante" = akıcı/eğlenceli komedi.',
    wrongs: ['Il biglietto dell’autobus è scaduto.', 'Ho mal di denti.'],
    wrongFeedbacks: ['Otobüs biletinin süresinin dolduğunu söyledin.', 'Dişinin ağrıdığını söyledin.']
  },

  // SAĞLIK & ECZANE
  {
    category: 'saglik', level: 'A2', title: 'Eczanede Boğaz Ağrısı İlacı',
    context: 'Soğuk havadan sonra boğazın ağrıyor ve eczaneye girdin:',
    speaker: 'Farmacista', speakerLine: 'Buongiorno, dica pure. Come posso aiutarla?', speakerTr: 'Günaydın, buyurun. Nasıl yardımcı olabilirim?',
    question: 'Boğazının ağrıdığını ve pastil istediğini söyle:',
    correct: 'Buongiorno, ho mal di gola da ieri. Può darmi delle pastiglie?',
    feedback: 'Çok net! "ho mal di gola" = boğazım ağrıyor.',
    wrongs: ['Vorrei un tavolo per due vicino alla finestra.', 'Dove parte il traghetto?'],
    wrongFeedbacks: ['Eczanede pencere kenarı masa istedin.', 'Feribotun nereden kalktığını sordun.']
  },
  {
    category: 'saglik', level: 'B1', title: 'Spor Salonuna Kayıt',
    context: 'Bolzano’da öğrenci indirimi olan bir spor salonuna bilgi almaya gittin:',
    speaker: 'Receptionist', speakerLine: 'Ciao! Cerchi un abbonamento mensile o semestrale?', speakerTr: 'Selam! Aylık mı yoksa altı aylık üyelik mi arıyorsun?',
    question: 'Erasmus boyunca 5 ay kalacağını ve öğrenci tarifesi olup olmadığını sor:',
    correct: 'Resterò a Bolzano per cinque mesi; avete una tariffa agevolata per studenti?',
    feedback: 'Harika! "tariffa agevolata" = indirimli tarife.',
    wrongs: ['Vorrei due palline di gelato al pistacchio.', 'La banca chiude alle tredici.'],
    wrongFeedbacks: ['Antep fıstıklı dondurma istedin.', 'Bankanın kapanış saatini söyledin.']
  }
];

const READING_TEMPLATES: Array<{
  category: string;
  level: 'A2' | 'B1' | 'B2' | 'C1';
  title: string;
  context: string;
  sender: string;
  time: string;
  text: string;
  question: string;
  correct: string;
  feedback: string;
  wrongs: [string, string];
  wrongFeedbacks: [string, string];
}> = [
  {
    category: 'universite', level: 'A2', title: 'Ders Saati Değişikliği Duyurusu',
    context: 'unibz öğrenci grubundan gelen mesajı oku:',
    sender: 'Rappresentante Studenti', time: '08:45',
    text: 'Ciao a tutti! La lezione di oggi delle 10:00 è spostata alle 14:00 nell’aula D1.02 perché il professore ha un ritardo con il treno.',
    question: 'Saat 10:00 dersi neden saat 14:00’e ertelendi?',
    correct: 'Profesörün treni rötar yaptığı için',
    feedback: 'Doğru! "spostata alle 14:00" = saat 14:00’e alındı.',
    wrongs: ['Sınıf temizlendiği için', 'Bugün resmi tatil olduğu için'],
    wrongFeedbacks: ['Metinde temizlikten bahsedilmiyor.', 'Ders iptal edilmedi, sadece saati değişti.']
  },
  {
    category: 'seyahat', level: 'B1', title: 'Trenitalia Bilet Onaylama Uyarısı',
    context: 'İstasyondaki bilgilendirme panosunu oku:',
    sender: 'Trenitalia Info', time: 'Duyuru',
    text: 'Ricorda di convalidare il biglietto regionale cartaceo nelle macchinette verdi prima di salire sul treno. I biglietti acquistati online sull’app invece non hanno bisogno di convalida.',
    question: 'Kağıt bölgesel tren bileti alan yolcular trene binmeden önce ne yapmalı?',
    correct: 'Yeşil makinelerde biletlerini damgalatmalı/onaylatmalı (convalidare)',
    feedback: 'Çok kritik kural! Kağıt bileti okutmazsan ceza kesilir.',
    wrongs: ['Uygulamadan ikinci bilet almalı', 'Bileti istasyon görevlisine teslim etmeli'],
    wrongFeedbacks: ['İkinci bilet gerekmez.', 'Sadece yeşil makinede okutmak yeterlidir.']
  },
  {
    category: 'aile', level: 'B1', title: 'Ev Sahibinden Kalorifer Mesajı',
    context: 'Ev sahibinin WhatsApp mesajını oku:',
    sender: 'Signor Rossi (Ev Sahibi)', time: '11:20',
    text: 'Buongiorno Nehir, domani pomeriggio viene il tecnico per controllare il riscaldamento prima dell’inverno. Sarà lì verso le 15:00, c’è qualcuno in casa?',
    question: 'Teknisyen yarın saat 15:00 civarında neden gelecek?',
    correct: 'Kış öncesi ısıtma sistemini (riscaldamento) kontrol etmek için',
    feedback: 'Harika! "riscaldamento" = kalorifer / ısıtma.',
    wrongs: ['İnternet kablosunu sökmek için', 'Kira sözleşmesini iptal etmek için'],
    wrongFeedbacks: ['Metinde internetten bahsedilmiyor.', 'Sözleşme iptali söz konusu değil.']
  },
  {
    category: 'sinema', level: 'B1', title: 'Piazza Walther Açık Hava Etkinliği',
    context: 'Bolzano etkinlik takvimindeki paylaşımı oku:',
    sender: 'Eventi Bolzano', time: '18:00',
    text: 'Venerdì sera concerto gratuito di musica indie italiana in Piazza Walther! L’ingresso è libero fino ad esaurimento posti. Consigliamo di arrivare almeno venti minuti prima.',
    question: 'Organizatörler neden 20 dakika erken gelmeyi öneriyor?',
    correct: 'Giriş ücretsiz olduğu ve yerler dolana kadar açık olduğu için',
    feedback: 'Tam isabet! "fino ad esaurimento posti" = yerler tükenene kadar.',
    wrongs: ['Biletler kapıda çok pahalı olduğu için', 'Konser sabah 6’da başlayacağı için'],
    wrongFeedbacks: ['Konser ücretsiz ("gratuito").', 'Konser cuma akşamı ("Venerdì sera").']
  },
  {
    category: 'alisveris', level: 'B2', title: 'Süpermarket Sadakat Kartı İndirimi',
    context: 'Marketteki kampanya afişini oku:',
    sender: 'Supermercato Poli', time: 'Kampanya',
    text: 'Solo per i possessori della carta fedeltà, tutti i prodotti biologici dell’Alto Adige sono scontati del 30% fino a domenica. Puoi richiedere la carta gratuitamente in cassa.',
    question: '%30 indirimden yararlanmak için ne yapmak gerekiyor?',
    correct: 'Kasadan ücretsiz alınabilen sadakat kartına (carta fedeltà) sahip olmak',
    feedback: 'Harika okudun! "scontati del 30%" = %30 indirimli.',
    wrongs: ['En az 200 Euro alışveriş yapmak', 'Sadece pazartesi sabahı gelmek'],
    wrongFeedbacks: ['Alt limit belirtilmemiş.', 'Kampanya pazar gününe kadar geçerli.']
  },
  {
    category: 'saglik', level: 'B2', title: 'Üniversite Sağlık Merkezi Bilgilendirmesi',
    context: 'Uluslararası öğrenciler için yayınlanan rehberi oku:',
    sender: 'Sportello Studenti', time: 'Rehber',
    text: 'Per accedere alle cure mediche non urgenti è necessario rivolgersi al medico di base presentando la tessera sanitaria europea (TEAM). In caso di emergenza chiamare il 112.',
    question: 'Acil olmayan sağlık durumlarında uluslararası öğrenciler ne yapmalı?',
    correct: 'Avrupa Sağlık Kartı (TEAM) ile aile hekimine (medico di base) başvurmalı',
    feedback: 'Çok faydalı gerçek bilgi! "medico di base" = aile hekimi.',
    wrongs: ['Doğrudan itfaiyeyi aramalı', 'Havalimanına gitmeli'],
    wrongFeedbacks: ['Acil durum numarası 112’dir.', 'Metinde havalimanından bahsedilmiyor.']
  }
];

const FILL_TEMPLATES: Array<{
  category: string;
  level: 'A2' | 'B1' | 'B2' | 'C1';
  title: string;
  context: string;
  sentenceBefore: string;
  sentenceAfter: string;
  question: string;
  correct: string;
  feedback: string;
  wrongs: [string, string];
  wrongFeedbacks: [string, string];
}> = [
  {
    category: 'kafe', level: 'A2', title: 'Kafede İkram Teklifi',
    context: 'Arkadaşına kahveleri senin ısmarlamak istediğini söylüyorsun:',
    sentenceBefore: 'Non ti preoccupare, oggi ',
    sentenceAfter: ' io il caffè!',
    question: 'İtalyanca "ben ısmarlıyorum / ben ödüyorum" anlamında hangi fiil kullanılır?',
    correct: 'offro',
    feedback: 'Harika! İtalyanca’da "Offro io!" (Benden olsun / Ben ısmarlıyorum) çok yaygındır.',
    wrongs: ['dormo', 'corro'],
    wrongFeedbacks: ['"dormo" uyuyorum demektir.', '"corro" koşuyorum demektir.']
  },
  {
    category: 'flort', level: 'B1', title: 'Özlem ve Buluşma Heyecanı',
    context: 'Uzun süredir görmediğin arkadaşına mesaj yazıyorsun:',
    sentenceBefore: 'Non vedo l’',
    sentenceAfter: ' di rivederti questo weekend!',
    question: '"Sabırsızlanıyorum / Dört gözle bekliyorum" deyimini tamamla:',
    correct: 'ora',
    feedback: 'Süper! "Non vedo l’ora di..." İtalyanca’nın en sık kullanılan kalıplarındandır.',
    wrongs: ['scarpa', 'nuvola'],
    wrongFeedbacks: ['"scarpa" ayakkabı demektir.', '"nuvola" bulut demektir.']
  },
  {
    category: 'universite', level: 'B2', title: 'Sınav Başarısı Dileği',
    context: 'Sınava girecek İtalyan arkadaşına şans diliyorsun:',
    sentenceBefore: 'In ',
    sentenceAfter: ' al lupo per l’esame di domani!',
    question: 'İtalya’da "İyi şanslar" anlamındaki ünlü deyimi tamamla:',
    correct: 'bocca',
    feedback: 'Mükemmel! "In bocca al lupo!" (Cevabı da "Crepi il lupo!"dur).',
    wrongs: ['tasca', 'finestra'],
    wrongFeedbacks: ['"tasca" cep demektir.', '"finestra" pencere demektir.']
  },
  {
    category: 'aile', level: 'C1', title: 'Yeni Şehre Uyum Sağlama',
    context: 'Bolzano’daki yeni hayatına tamamen alıştığını anlatıyorsun:',
    sentenceBefore: 'All’inizio avevo un po’ di nostalgia, ma ormai mi sono ',
    sentenceAfter: ' perfettamente al ritmo di questa città.',
    question: 'C1 düzeyinde "ortama uyum sağladım/alıştım" anlamındaki kelime hangisi?',
    correct: 'ambientata',
    feedback: 'Harika C1! "ambientarsi" = yeni bir ortama alışmak.',
    wrongs: ['dimenticata', 'arrabbiata'],
    wrongFeedbacks: ['"dimenticata" unutmak demektir.', '"arrabbiata" sinirlenmek demektir.']
  },
  {
    category: 'sinema', level: 'B1', title: 'Komedi Filmi Yorumu',
    context: 'İzlediğin filmin çok komik olduğunu anlatıyorsun:',
    sentenceBefore: 'Quel film era così divertente che non riuscivo a smettere di ',
    sentenceAfter: '!',
    question: '"Gülmeyi durduramıyordum" cümlesini tamamla:',
    correct: 'ridere',
    feedback: 'Doğru! "smettere di ridere" = gülmeyi bırakmak.',
    wrongs: ['piangere', 'cucinare'],
    wrongFeedbacks: ['"piangere" ağlamak demektir.', '"cucinare" yemek pişirmek demektir.']
  },
  {
    category: 'seyahat', level: 'B2', title: 'Yolculuk Öncesi Hazırlık',
    context: 'Tren kalkmadan önce son kontrolleri yapıyorsun:',
    sentenceBefore: 'Assicurati di avere il biglietto a ',
    sentenceAfter: ' di mano prima che passi il controllore.',
    question: '"El altında / hazırda" anlamına gelen deyimi tamamla:',
    correct: 'portata',
    feedback: 'Çok doğal B2 deyimi! "a portata di mano" = elinin altında.',
    wrongs: ['punta', 'voce'],
    wrongFeedbacks: ['"a punta" sivri uçlu demektir.', '"a voce" sözlü demektir.']
  }
];

// Dinamik kombinasyon verileri: 600+ benzersiz ve doğal İtalyanca senaryo üretir
const CONTEXT_VARIANTS = [
  { place: 'Piazza Walther’de', time: 'sabah dersten önce', cityNote: 'Bolzano merkezde' },
  { place: 'unibz kampüsünde', time: 'öğle arasında', cityNote: 'üniversite binasında' },
  { place: 'Talvera parkı yakınında', time: 'akşamüstü yürüyüşünde', cityNote: 'nehir kenarında' },
  { place: 'Portici caddesinde', time: 'hafta sonu gezisinde', cityNote: 'tarihi kemerlerin altında' },
  { place: 'Bolzano tren istasyonunda', time: 'hafta sonu kaçamağı öncesi', cityNote: 'perona giderken' },
  { place: 'Renon teleferiği durağında', time: 'güneşli bir cumartesi sabahı', cityNote: 'dağa çıkarken' },
  { place: 'Piazza delle Erbe pazarında', time: 'alışveriş yaparken', cityNote: 'meydan kalabalığında' },
  { place: 'ev arkadaşlarınla mutfakta', time: 'akşam yemeği hazırlarken', cityNote: 'dairede' },
  { place: 'kütüphane çalışma salonunda', time: 'sınav haftasında', cityNote: 'sessiz katta' },
  { place: 'yerel bir pastanede', time: 'kahve molasında', cityNote: 'vitrin önünde' },
  { place: 'Merano kaplıcaları dönüşünde', time: 'akşam üzeri', cityNote: 'trendeyken' },
  { place: 'Dolomitler’de bir dağ evinde', time: 'yürüyüş molasında', cityNote: 'manzaraya karşı' },
  { place: 'Erasmus öğrenci buluşmasında', time: 'tanışma gecesinde', cityNote: 'yeni arkadaşlarla' },
  { place: 'şehir merkezindeki eczanede', time: 'yağmurlu bir günde', cityNote: 'kasa önünde' },
  { place: 'Film Club Bolzano girişinde', time: 'akşam seansı öncesi', cityNote: 'fuayede' },
  { place: 'spor salonu resepsiyonunda', time: 'kayıt yenilerken', cityNote: 'antrenman öncesi' },
  { place: 'Verona aktarmasında', time: 'yolculuk sırasında', cityNote: 'istasyon kafesinde' },
  { place: 'Trento gezisinde', time: 'müze çıkışında', cityNote: 'meydanda otururken' },
  { place: 'Gries semtindeki fırında', time: 'taze ekmek alırken', cityNote: 'sabah erken saatte' },
  { place: 'İtalyanca konuşma kulübünde', time: 'pratik oturumunda', cityNote: 'grup sohbetinde' }
];

const EXTRA_VOCAB_DRILLS: Array<{
  category: string;
  level: 'A2' | 'B1' | 'B2' | 'C1';
  itPhrase: string;
  trMeaning: string;
  usageExample: string;
  distractors: [string, string];
}> = [
  { category: 'kafe', level: 'A2', itPhrase: 'Il conto, per favore', trMeaning: 'Hesap lütfen', usageExample: 'Scusi, possiamo avere il conto, per favore?', distractors: ['Il treno è in orario', 'La porta è chiusa'] },
  { category: 'kafe', level: 'B1', itPhrase: 'Un tavolo all’aperto', trMeaning: 'Açık havada / dışarıda bir masa', usageExample: 'C’è un tavolo all’aperto per tre persone?', distractors: ['Un biglietto di sola andata', 'Una camera singola'] },
  { category: 'kafe', level: 'B2', itPhrase: 'Sono intollerante al lattosio', trMeaning: 'Laktoz intoleransım var', usageExample: 'Avete latte di avena? Sono intollerante al lattosio.', distractors: ['Ho perso il passaporto', 'Studio architettura'] },
  { category: 'kafe', level: 'C1', itPhrase: 'Un retrogusto leggermente speziato', trMeaning: 'Hafif baharatlı bir art tat', usageExample: 'Questo piatto tipico ha un retrogusto leggermente speziato.', distractors: ['Il semaforo è rosso', 'Ho dimenticato l’ombrello'] },
  { category: 'universite', level: 'A2', itPhrase: 'Prendere appunti', trMeaning: 'Not almak', usageExample: 'Durante la lezione cerco sempre di prendere appunti in italiano.', distractors: ['Prendere il sole', 'Lavare i piatti'] },
  { category: 'universite', level: 'B1', itPhrase: 'Superare l’esame a pieni voti', trMeaning: 'Sınavı tam notla geçmek', usageExample: 'Ha studiato tantissimo e ha superato l’esame a pieni voti.', distractors: ['Perdere l’autobus', 'Comprare il pane'] },
  { category: 'universite', level: 'B2', itPhrase: 'Consegnare la tesina entro venerdì', trMeaning: 'Dönem ödevini cumaya kadar teslim etmek', usageExample: 'Dobbiamo consegnare la tesina entro venerdì a mezzogiorno.', distractors: ['Prenotare un volo', 'Tagliare i capelli'] },
  { category: 'universite', level: 'C1', itPhrase: 'Approfondire una tematica interdisciplinare', trMeaning: 'Disiplinlerarası bir konuyu derinlemesine incelemek', usageExample: 'La ricerca mira ad approfondire una tematica interdisciplinare.', distractors: ['Accendere la televisione', 'Chiudere la valigia'] },
  { category: 'seyahat', level: 'A2', itPhrase: 'Da quale binario parte?', trMeaning: 'Hangi perondan kalkıyor?', usageExample: 'Scusi, il treno per Merano da quale binario parte?', distractors: ['Quanto costa al chilo?', 'Che taglia porti?'] },
  { category: 'seyahat', level: 'B1', itPhrase: 'Fare il cambio a Verona', trMeaning: 'Verona’da aktarma yapmak', usageExample: 'Per arrivare a Venezia dobbiamo fare il cambio a Verona.', distractors: ['Fare la spesa', 'Fare una doccia'] },
  { category: 'seyahat', level: 'B2', itPhrase: 'Un panorama davvero suggestivo', trMeaning: 'Gerçekten büyüleyici/etkileyici bir manzara', usageExample: 'Dalla cima del Renon si gode un panorama davvero suggestivo.', distractors: ['Un traffico insopportabile', 'Un errore di stampa'] },
  { category: 'seyahat', level: 'C1', itPhrase: 'Intraprendere un’escursione in alta quota', trMeaning: 'Yüksek irtifada bir doğa yürüyüşüne çıkmak', usageExample: 'Prima di intraprendere un’escursione in alta quota controlla il meteo.', distractors: ['Comprare un francobollo', 'Stirare una camicia'] },
  { category: 'alisveris', level: 'A2', itPhrase: 'Posso provarlo?', trMeaning: 'Deneyebilir miyim?', usageExample: 'Mi piace molto questo maglione, posso provarlo?', distractors: ['Posso nuotare qui?', 'Posso parcheggiare?'] },
  { category: 'alisveris', level: 'B1', itPhrase: 'È in saldo questa settimana', trMeaning: 'Bu hafta indirimde', usageExample: 'Che fortuna, questa giacca è in saldo questa settimana!', distractors: ['È chiuso per ferie', 'È scaduto ieri'] },
  { category: 'alisveris', level: 'B2', itPhrase: 'Chiedere il rimborso', trMeaning: 'Para iadesi istemek', usageExample: 'Se l’articolo è difettoso puoi chiedere il rimborso entro trenta giorni.', distractors: ['Chiedere l’ora', 'Chiedere indicazioni'] },
  { category: 'alisveris', level: 'C1', itPhrase: 'Valorizzare l’artigianato locale', trMeaning: 'Yerel el sanatlarına değer vermek', usageExample: 'Nei mercatini di Bolzano si cerca di valorizzare l’artigianato locale.', distractors: ['Perdere tempo', 'Sbagliare strada'] },
  { category: 'flort', level: 'A2', itPhrase: 'Ti va di uscire stasera?', trMeaning: 'Bu akşam dışarı çıkmak ister misin?', usageExample: 'Ciao Nehir, ti va di uscire stasera per un gelato?', distractors: ['Hai mal di stomaco?', 'Dove lavori?'] },
  { category: 'flort', level: 'B1', itPhrase: 'Andiamo d’accordissimo', trMeaning: 'Çok iyi anlaşıyoruz', usageExample: 'Io e la mia coinquilina andiamo d’accordissimo fin dal primo giorno.', distractors: ['Siamo in ritardo', 'Abbiamo fame'] },
  { category: 'flort', level: 'B2', itPhrase: 'Rompere il ghiaccio', trMeaning: 'Buzları eritmek / ilk adımı atmak', usageExample: 'All’inizio ero timida, ma una battuta è bastata per rompere il ghiaccio.', distractors: ['Prendere freddo', 'Perdere la pazienza'] },
  { category: 'flort', level: 'C1', itPhrase: 'Instaurare un legame autentico', trMeaning: 'Samimi ve gerçek bir bağ kurmak', usageExample: 'Vivere all’estero permette di instaurare un legame autentico con persone di tutto il mondo.', distractors: ['Fare una telefonata', 'Pagare una multa'] },
  { category: 'aile', level: 'A2', itPhrase: 'Fare le pulizie di casa', trMeaning: 'Ev temizliği yapmak', usageExample: 'Il sabato mattina di solito facciamo le pulizie di casa insieme.', distractors: ['Fare il biglietto', 'Fare benzina'] },
  { category: 'aile', level: 'B1', itPhrase: 'Dividere le spese dell’affitto', trMeaning: 'Kira masraflarını bölüşmek', usageExample: 'In tre studenti è molto più facile dividere le spese dell’affitto.', distractors: ['Perdere le chiavi', 'Cambiare treno'] },
  { category: 'aile', level: 'B2', itPhrase: 'Sentirsi subito a proprio agio', trMeaning: 'Kendini hemen rahat/evinde hissetmek', usageExample: 'Grazie ai miei coinquilini mi sono sentita subito a proprio agio.', distractors: ['Sentirsi male', 'Essere fuori luogo'] },
  { category: 'aile', level: 'C1', itPhrase: 'Gestire la quotidianità con autonomia', trMeaning: 'Günlük hayatı bağımsız biçimde yönetmek', usageExample: 'L’esperienza Erasmus insegna a gestire la quotidianità con autonomia.', distractors: ['Dimenticare l’appuntamento', 'Arrivare in ritardo'] },
  { category: 'sinema', level: 'A2', itPhrase: 'Guardare con i sottotitoli', trMeaning: 'Altyazılı izlemek', usageExample: 'All’inizio preferisco guardare i film italiani con i sottotitoli.', distractors: ['Guidare la macchina', 'Suonare il piano'] },
  { category: 'sinema', level: 'B1', itPhrase: 'Una trama davvero coinvolgente', trMeaning: 'Gerçekten sürükleyici bir konu/senaryo', usageExample: 'Questa serie ha una trama davvero coinvolgente, non riesco a smettere!', distractors: ['Una sedia scomoda', 'Un biglietto strappato'] },
  { category: 'sinema', level: 'B2', itPhrase: 'La colonna sonora è emozionante', trMeaning: 'Film müziği çok etkileyici', usageExample: 'Oltre alla recitazione, anche la colonna sonora è emozionante.', distractors: ['Il parcheggio è pieno', 'Il negozio è aperto'] },
  { category: 'sinema', level: 'C1', itPhrase: 'Una pellicola d’autore pluripremiata', trMeaning: 'Çok ödüllü bir sanat filmi', usageExample: 'Stasera al cineclub proiettano una pellicola d’autore pluripremiata.', distractors: ['Una ricetta veloce', 'Una passeggiata breve'] },
  { category: 'saglik', level: 'A2', itPhrase: 'Ho un po’ di febbre', trMeaning: 'Biraz ateşim var', usageExample: 'Oggi resto a casa perché ho un po’ di febbre.', distractors: ['Ho fame', 'Ho sonno'] },
  { category: 'saglik', level: 'B1', itPhrase: 'Prendere una boccata d’aria fresca', trMeaning: 'Temiz hava almak', usageExample: 'Dopo tre ore di studio ho bisogno di prendere una boccata d’aria fresca.', distractors: ['Prendere una multa', 'Prendere il raffreddore'] },
  { category: 'saglik', level: 'B2', itPhrase: 'Mantenere uno stile di vita equilibrato', trMeaning: 'Dengeli bir yaşam tarzı sürdürmek', usageExample: 'Camminare in montagna aiuta a mantenere uno stile di vita equilibrato.', distractors: ['Perdere la coincidenza', 'Cambiare indirizzo'] },
  { category: 'saglik', level: 'C1', itPhrase: 'Prevenire lo stress da esami', trMeaning: 'Sınav stresini önlemek', usageExample: 'Lo sport regolare è fondamentale per prevenire lo stress da esami.', distractors: ['Complicare la situazione', 'Rimandare la partenza'] }
];

// 600+ Benzersiz Soru Havuzunu İnşa Eden Motor
export function buildLargeExercisePool(): ExerciseItem[] {
  const pool: ExerciseItem[] = [];
  let counter = 1;

  // 1. Çekirdek diyaloglar, okumalar ve cümle tamamlamalar
  for (const d of DIALOGUE_TEMPLATES) {
    pool.push({
      id: `core-d-${counter++}`,
      category: d.category,
      level: d.level,
      type: 'dialogue',
      title: d.title,
      context: d.context,
      speaker: d.speaker,
      speakerLine: d.speakerLine,
      speakerTr: d.speakerTr,
      question: d.question,
      options: [
        { text: d.correct, isCorrect: true, feedback: d.feedback },
        { text: d.wrongs[0], isCorrect: false, feedback: d.wrongFeedbacks[0] },
        { text: d.wrongs[1], isCorrect: false, feedback: d.wrongFeedbacks[1] }
      ]
    });
  }

  for (const r of READING_TEMPLATES) {
    pool.push({
      id: `core-r-${counter++}`,
      category: r.category,
      level: r.level,
      type: 'reading',
      title: r.title,
      context: r.context,
      messageBox: { sender: r.sender, time: r.time, text: r.text },
      question: r.question,
      options: [
        { text: r.correct, isCorrect: true, feedback: r.feedback },
        { text: r.wrongs[0], isCorrect: false, feedback: r.wrongFeedbacks[0] },
        { text: r.wrongs[1], isCorrect: false, feedback: r.wrongFeedbacks[1] }
      ]
    });
  }

  for (const f of FILL_TEMPLATES) {
    pool.push({
      id: `core-f-${counter++}`,
      category: f.category,
      level: f.level,
      type: 'fill',
      title: f.title,
      context: f.context,
      sentenceBefore: f.sentenceBefore,
      sentenceAfter: f.sentenceAfter,
      question: f.question,
      options: [
        { text: f.correct, isCorrect: true, feedback: f.feedback },
        { text: f.wrongs[0], isCorrect: false, feedback: f.wrongFeedbacks[0] },
        { text: f.wrongs[1], isCorrect: false, feedback: f.wrongFeedbacks[1] }
      ]
    });
  }

  // 2. 32 İfade x 20 Bağlam Varyasyonu = 640 Benzersiz Pratik Sorusu (Toplam ~675 soru)
  for (let vIdx = 0; vIdx < CONTEXT_VARIANTS.length; vIdx++) {
    const variant = CONTEXT_VARIANTS[vIdx];
    for (let eIdx = 0; eIdx < EXTRA_VOCAB_DRILLS.length; eIdx++) {
      const drill = EXTRA_VOCAB_DRILLS[eIdx];
      const mode = (vIdx + eIdx) % 3;

      if (mode === 0) {
        pool.push({
          id: `gen-${counter++}`,
          category: drill.category,
          level: drill.level,
          type: 'dialogue',
          title: `${drill.trMeaning} (${variant.place})`,
          context: `Bolzano’da ${variant.place}, ${variant.time} (${variant.cityNote}) konuşuyorsun:`,
          speaker: 'Interlocutore (Bolzano)',
          speakerLine: drill.usageExample,
          speakerTr: `Bağlam: "${drill.trMeaning}" ifadesinin gerçek kullanımı`,
          question: `"${drill.trMeaning}" anlamına gelen doğru İtalyanca ifade hangisidir?`,
          options: [
            {
              text: drill.itPhrase,
              isCorrect: true,
              feedback: `Harika! "${drill.itPhrase}" = "${drill.trMeaning}". Örnek: "${drill.usageExample}"`
            },
            {
              text: drill.distractors[0],
              isCorrect: false,
              feedback: `Bu ifade farklı bir anlam taşıyor. Doğrusu: "${drill.itPhrase}" (${drill.trMeaning}).`
            },
            {
              text: drill.distractors[1],
              isCorrect: false,
              feedback: `Bu bağlama uymuyor. Aradığımız ifade: "${drill.itPhrase}".`
            }
          ]
        });
      } else if (mode === 1) {
        pool.push({
          id: `gen-${counter++}`,
          category: drill.category,
          level: drill.level,
          type: 'reading',
          title: `Gerçek Kullanım: ${drill.itPhrase}`,
          context: `${variant.time} telefonuna gelen mesajı veya notu incele:`,
          messageBox: {
            sender: `Bolzano Notu • ${variant.place}`,
            time: '12:30',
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
              text: 'Yarın sabah tren seferleri iptal edildi',
              isCorrect: false,
              feedback: `Hayır, cümlede tren iptalinden bahsedilmiyor. Doğru anlam: "${drill.trMeaning}".`
            },
            {
              text: 'Kütüphane hafta sonu tamamen kapalı',
              isCorrect: false,
              feedback: `Yanlış seçenek. "${drill.itPhrase}" Türkçede "${drill.trMeaning}" demektir.`
            }
          ]
        });
      } else {
        const words = drill.itPhrase.split(' ');
        const targetWord = words[words.length - 1].replace(/[?,!.]/g, '');
        const beforePart = words.slice(0, -1).join(' ') + (words.length > 1 ? ' ' : '');
        const punct = drill.itPhrase.endsWith('?') ? '?' : '';

        pool.push({
          id: `gen-${counter++}`,
          category: drill.category,
          level: drill.level,
          type: 'fill',
          title: `Kalıp Tamamlama (${variant.cityNote})`,
          context: `"${drill.trMeaning}" demek için eksik kelimeyi seç:`,
          sentenceBefore: beforePart,
          sentenceAfter: punct,
          question: `İfadeyi doğru tamamlayan kelime hangisidir?`,
          options: [
            {
              text: targetWord,
              isCorrect: true,
              feedback: `Bravissima! Tam kalıp: "${drill.itPhrase}" (${drill.trMeaning}).`
            },
            {
              text: 'ombrello',
              isCorrect: false,
              feedback: `"ombrello" şemsiye demektir. Doğru kelime: "${targetWord}".`
            },
            {
              text: 'frigorifero',
              isCorrect: false,
              feedback: `"frigorifero" buzdolabı demektir. Doğru kelime: "${targetWord}".`
            }
          ]
        });
      }
    }
  }

  return pool;
}

// Çevrimdışı veya API anahtarı yokken bile anında yepyeni AI tarzı senaryo üreten yedek motor
export function createInstantDynamicScenario(
  level: 'A2' | 'B1' | 'B2' | 'C1',
  category: string,
  seedNumber: number
): ExerciseItem {
  const activeCat = category === 'all'
    ? ['kafe', 'universite', 'seyahat', 'alisveris', 'flort', 'aile', 'sinema', 'saglik'][seedNumber % 8]
    : category;

  const matchingDrills = EXTRA_VOCAB_DRILLS.filter(d => d.category === activeCat);
  const chosenDrill = matchingDrills[seedNumber % matchingDrills.length] || EXTRA_VOCAB_DRILLS[0];
  const variant = CONTEXT_VARIANTS[(seedNumber * 7) % CONTEXT_VARIANTS.length];

  return {
    id: `instant-ai-${Date.now()}-${seedNumber}`,
    category: activeCat,
    level,
    type: 'dialogue',
    isAiGenerated: true,
    title: `Özgün Bolzano Senaryosu #${seedNumber}: ${chosenDrill.trMeaning}`,
    context: `${variant.place}, ${variant.time} gerçekleşen canlı bir Bolzano diyaloğu:`,
    speaker: 'Compagno di Bolzano',
    speakerLine: chosenDrill.usageExample,
    speakerTr: `İpucu: "${chosenDrill.trMeaning}" kalıbını kullan`,
    question: `Bu durumda "${chosenDrill.trMeaning}" anlamını veren en doğal İtalyanca ifade hangisidir?`,
    options: [
      {
        text: chosenDrill.itPhrase,
        isCorrect: true,
        feedback: `Mükemmel! "${chosenDrill.itPhrase}" (${chosenDrill.trMeaning}) Bolzano günlük konuşmasında çok doğaldır.`
      },
      {
        text: chosenDrill.distractors[0],
        isCorrect: false,
        feedback: `Bu cümle duruma uymuyor. Doğrusu: "${chosenDrill.itPhrase}".`
      },
      {
        text: chosenDrill.distractors[1],
        isCorrect: false,
        feedback: `Farklı bir konudan bahsediyor. Doğrusu: "${chosenDrill.itPhrase}".`
      }
    ]
  };
}
