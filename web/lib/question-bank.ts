import type { Difficulty, OptionKey, QuizQuestion, SubjectId } from './types';

interface BankSeed {
  id: string;
  subject: SubjectId;
  topic: string;
  difficulty: Difficulty;
  prompt: string;
  options: Record<OptionKey, string>;
  correct_option: OptionKey;
  explanation: string;
}

const BANK_SEEDS: BankSeed[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // TÜRKÇE (7 konu)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'tr_par_1',
    subject: 'turkce',
    topic: 'tr_paragraf',
    difficulty: 'kolay',
    prompt:
      '"Kitap okumak yalnızca yeni bilgiler öğrenmemizi sağlamaz; aynı zamanda başka insanların duygularını anlamamıza, hayal dünyamızı zenginleştirmemize ve kendimizi daha doğru ifade etmemize yardımcı olur." Bu parçanın ana düşüncesi aşağıdakilerden hangisidir?',
    options: {
      A: 'Kitap okumak sadece ders başarısını artırır.',
      B: 'Kitap okumak bireye hem bilgi hem de duygusal ve dilsel pek çok fayda sağlar.',
      C: 'Hayal gücünü geliştirmenin tek yolu masal okumaktır.',
      D: 'İnsanlar yalnızca boş zamanlarında kitap okumalıdır.',
    },
    correct_option: 'B',
    explanation:
      'Parçada kitap okumanın bilgi yanında empati, hayal gücü ve ifade becerisi kazandırdığı vurgulandığı için ana düşünce B seçeneğidir.',
  },
  {
    id: 'tr_par_2',
    subject: 'turkce',
    topic: 'tr_paragraf',
    difficulty: 'orta',
    prompt:
      '"Arılar doğadaki en çalışkan canlılardandır. Bir arı, ömrü boyunca yalnızca bir çay kaşığının on ikide biri kadar bal üretebilir. Ancak binlerce arı bir arada çalıştığı için kovanlar kısa sürede balla dolar." Bu parçaya en uygun başlık hangisidir?',
    options: {
      A: 'Balın Sağlığa Yararları',
      B: 'Çiçeklerin Büyüme Aşamaları',
      C: 'Arıların Birlikte Çalışma Gücü',
      D: 'Kış Uykusuna Yatan Hayvanlar',
    },
    correct_option: 'C',
    explanation:
      'Parçada tek bir arının az bal ürettiği, ancak birlikte çalışarak büyük iş başardıkları anlatıldığı için en uygun başlık C seçeneğidir.',
  },
  {
    id: 'tr_par_3',
    subject: 'turkce',
    topic: 'tr_paragraf',
    difficulty: 'orta',
    prompt:
      '"Deniz kaplumbağaları her yaz Akdeniz kıyılarına yumurtalarını bırakmak için gelir. Özellikle geceleri kıyılarda yakılan parlak ışıklar, yumurtadan yeni çıkan yavruların denize yönelmesini zorlaştırır." Bu metinden aşağıdakilerden hangisine ulaşılabilir?',
    options: {
      A: 'Deniz kaplumbağaları yalnızca kış aylarında yumurtlar.',
      B: 'Kıyılardaki yapay ışıklar yavru kaplumbağaların yön bulmasını olumsuz etkiler.',
      C: 'Yavru kaplumbağalar yumurtadan çıktıktan sonra karada yaşar.',
      D: 'Akdeniz kıyılarında deniz kaplumbağası yaşamaz.',
    },
    correct_option: 'B',
    explanation:
      'Metinde geceleri kıyılarda yakılan parlak ışıkların yavruların denize yönelmesini zorlaştırdığı açıkça belirtilmektedir.',
  },
  {
    id: 'tr_soz_1',
    subject: 'turkce',
    topic: 'tr_sozcuk_anlam',
    difficulty: 'kolay',
    prompt:
      'Aşağıdaki cümlelerin hangisinde "soğuk" sözcüğü mecaz anlamda kullanılmıştır?',
    options: {
      A: 'Buzdolabından soğuk bir bardak su çıkardı.',
      B: 'Kışın esen soğuk rüzgâr yüzümüzü üşüttü.',
      C: 'Bize karşı çok soğuk davranması hepimizi üzdü.',
      D: 'Sabah hava oldukça soğuk olduğu için montunu giydi.',
    },
    correct_option: 'C',
    explanation:
      'C seçeneğindeki "soğuk davranmak" gerçek ısı anlamından uzaklaşıp "ilgisiz, samimiyetsiz" anlamında (mecaz) kullanılmıştır.',
  },
  {
    id: 'tr_soz_2',
    subject: 'turkce',
    topic: 'tr_sozcuk_anlam',
    difficulty: 'kolay',
    prompt:
      'Aşağıdaki sözcük çiftlerinden hangisi anlam ilişkisi bakımından diğerlerinden farklıdır?',
    options: {
      A: 'Konuk – Misafir',
      B: 'Yanıt – Cevap',
      C: 'Öykü – Hikâye',
      D: 'Cömert – Cimri',
    },
    correct_option: 'D',
    explanation:
      'A, B ve C seçenekleri eş anlamlı sözcük çiftleridir; "cömert – cimri" ise zıt (karşıt) anlamlıdır.',
  },
  {
    id: 'tr_soz_3',
    subject: 'turkce',
    topic: 'tr_sozcuk_anlam',
    difficulty: 'orta',
    prompt:
      'Aşağıdaki cümlelerin hangisinde eş sesli (sesteş) bir sözcük kullanılmıştır?',
    options: {
      A: 'Öğretmenimiz tahtaya yeni kelimeler yazdı.',
      B: 'Bahçedeki rengârenk çiçekler harika kokuyor.',
      C: 'Gözlüğümü okul çantamın içinde unutmuşum.',
      D: 'Bütün öğrenciler kütüphanede sessizce oturuyor.',
    },
    correct_option: 'A',
    explanation:
      '"Yaz" sözcüğü hem "yaz mevsimi" hem de "yazı yazmak" eylemi anlamına geldiği için eş seslidir.',
  },
  {
    id: 'tr_dey_1',
    subject: 'turkce',
    topic: 'tr_deyim_atasozu',
    difficulty: 'kolay',
    prompt:
      '"Haberi duyunca etekleri zil çaldı." cümlesindeki deyimin anlamı aşağıdakilerden hangisidir?',
    options: {
      A: 'Çok korkmak ve telaşlanmak',
      B: 'Çok sevinmek, coşkulanmak',
      C: 'Bir konuda kararsız kalmak',
      D: 'Söylenenlere hiç aldırmamak',
    },
    correct_option: 'B',
    explanation:
      '"Etekleri zil çalmak" deyimi çok sevinmek, büyük bir mutluluk duymak anlamına gelir.',
  },
  {
    id: 'tr_dey_2',
    subject: 'turkce',
    topic: 'tr_deyim_atasozu',
    difficulty: 'orta',
    prompt:
      'Aşağıdaki atasözlerinden hangisi "birlik ve dayanışmanın önemi" ile ilgilidir?',
    options: {
      A: 'Damlaya damlaya göl olur.',
      B: 'Bir elin nesi var, iki elin sesi var.',
      C: 'Sakla samanı, gelir zamanı.',
      D: 'Bugünün işini yarına bırakma.',
    },
    correct_option: 'B',
    explanation:
      '"Bir elin nesi var, iki elin sesi var" atasözü insanların yardımlaşarak ve birlik olarak işleri daha kolay başaracağını anlatır.',
  },
  {
    id: 'tr_cum_1',
    subject: 'turkce',
    topic: 'tr_cumle_anlami',
    difficulty: 'kolay',
    prompt:
      'Aşağıdaki cümlelerin hangisinde "neden-sonuç" ilişkisi vardır?',
    options: {
      A: 'Sınavı kazanmak için her gün düzenli çalıştı.',
      B: 'Yağmur çok yağdığından pikniğe gidemedik.',
      C: 'Kitabını bitirirsen parka çıkabilirsin.',
      D: 'Karpuz, kavundan daha sulu bir meyvedir.',
    },
    correct_option: 'B',
    explanation:
      'B seçeneğinde pikniğe gidememenin nedeni (yağmurun çok yağması) belirtildiği için neden-sonuç cümlesidir. A amaç-sonuç, C koşul, D karşılaştırmadır.',
  },
  {
    id: 'tr_cum_2',
    subject: 'turkce',
    topic: 'tr_cumle_anlami',
    difficulty: 'orta',
    prompt:
      'Aşağıdaki cümlelerin hangisi kanıtlanabilirlik açısından "nesnel" bir yargıdır?',
    options: {
      A: 'Girne Kalesi dünyanın en etkileyici yapısıdır.',
      B: 'Kıbrıs, Akdeniz’in üçüncü büyük adasıdır.',
      C: 'En güzel mevsim kesinlikle ilkbahardır.',
      D: 'Bu romanın son bölümü çok sıkıcıydı.',
    },
    correct_option: 'B',
    explanation:
      'Kıbrıs\'ın Akdeniz\'in üçüncü büyük adası olması herkes tarafından doğrulanabilir nesnel bir bilgidir; diğerleri kişisel görüş (öznel) içerir.',
  },
  {
    id: 'tr_yaz_1',
    subject: 'turkce',
    topic: 'tr_yazim_noktalama',
    difficulty: 'kolay',
    prompt:
      'Aşağıdaki cümlelerin hangisinde büyük harflerin kullanımıyla ilgili bir yazım yanlışı vardır?',
    options: {
      A: 'Gelecek hafta Lefkoşa’da kitap fuarı açılacak.',
      B: 'Kedim Pamuk bütün gün balkonda uyudu.',
      C: 'Okulumuz 23 nisan Ulusal Egemenlik ve Çocuk Bayramı’nı kutladı.',
      D: 'En yakın arkadaşım Ayşe ile kütüphaneye gittik.',
    },
    correct_option: 'C',
    explanation:
      'Belirli bir tarih bildiren ay adları büyük harfle başlar: "23 Nisan" şeklinde yazılmalıdır.',
  },
  {
    id: 'tr_yaz_2',
    subject: 'turkce',
    topic: 'tr_yazim_noktalama',
    difficulty: 'orta',
    prompt:
      'Aşağıdaki cümlelerin hangisinde "de / da" bağlacının yazımı yanlıştır?',
    options: {
      A: 'Bu güzel habere annem de çok sevindi.',
      B: 'Çantamda iki tane hikâye kitabı var.',
      C: 'Yarınki maça sen de gelecek misin?',
      D: 'Ali\'de bizimle sinemaya gelmek istiyor.',
    },
    correct_option: 'D',
    explanation:
      'Bağlaç olan "de" cümleden çıkarıldığında anlam bozulmaz ve her zaman ayrı yazılır, kesme işaretiyle ayrılmaz: "Ali de bizimle..." olmalıdır.',
  },
  {
    id: 'tr_ek_1',
    subject: 'turkce',
    topic: 'tr_ekler_yapi',
    difficulty: 'orta',
    prompt:
      'Aşağıdaki sözcüklerin hangisi yapım eki alarak yeni bir anlam kazanmıştır (türemiş sözcüktür)?',
    options: {
      A: 'Evler',
      B: 'Kitabı',
      C: 'Simitçi',
      D: 'Okulda',
    },
    correct_option: 'C',
    explanation:
      '"Simit" köküne gelen "-çi" eki meslek adı ürettiği için yapım ekidir ve "simitçi" türemiş sözcüktür. Diğerleri çekim ekidir.',
  },
  {
    id: 'tr_ek_2',
    subject: 'turkce',
    topic: 'tr_ekler_yapi',
    difficulty: 'orta',
    prompt:
      'Aşağıdaki cümlelerin hangisinde "ünlü düşmesi" olan bir sözcük vardır?',
    options: {
      A: 'Koşarken dizini hafifçe incitti.',
      B: 'Soğuktan burnu kıpkırmızı olmuştu.',
      C: 'Masadaki kalemi bana uzattı.',
      D: 'Güneş dağların ardından doğdu.',
    },
    correct_option: 'B',
    explanation:
      '"Burun + u → burnu" olurken ikinci hecedeki "u" ünlüsü düşmüştür.',
  },
  {
    id: 'tr_tur_1',
    subject: 'turkce',
    topic: 'tr_sozcuk_turleri',
    difficulty: 'kolay',
    prompt:
      '"Mavi defterini masanın üzerine bıraktı." cümlesinde bir varlığın rengini belirterek onu niteleyen sözcük (sıfat / ön ad) hangisidir?',
    options: {
      A: 'Mavi',
      B: 'Defterini',
      C: 'Masanın',
      D: 'Bıraktı',
    },
    correct_option: 'A',
    explanation:
      '"Mavi" sözcüğü "defter" adının önüne gelerek onun rengini belirttiği için sıfattır (ön ad).',
  },
  {
    id: 'tr_tur_2',
    subject: 'turkce',
    topic: 'tr_sozcuk_turleri',
    difficulty: 'orta',
    prompt:
      'Aşağıdaki cümlelerin hangisinde bir adın yerini tutan sözcük (zamir / adıl) kullanılmıştır?',
    options: {
      A: 'Taze ekmek kokusu bütün sokağı sardı.',
      B: 'Onlar yarın sabah erken yola çıkacak.',
      C: 'Küçük köpek bahçede neşeyle oynuyordu.',
      D: 'Öğrenciler sırayla sınıfa girdi.',
    },
    correct_option: 'B',
    explanation:
      '"Onlar" sözcüğü kişilerin adlarının yerini tuttuğu için kişi zamiridir (adıl).',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // İNGİLİZCE (Official KKTC KGS Units 1–4)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'eng_u1_1',
    subject: 'ingilizce',
    topic: 'eng_unit1_wakeup',
    difficulty: 'kolay',
    prompt:
      'It is 07:45. How do we say this time in English?',
    options: {
      A: 'It is a quarter past seven.',
      B: 'It is a quarter to eight.',
      C: 'It is half past seven.',
      D: 'It is eight o’clock.',
    },
    correct_option: 'B',
    explanation:
      '07:45 "sekize çeyrek var" demektir. İngilizcede "a quarter to eight" şeklinde söylenir.',
  },
  {
    id: 'eng_u1_2',
    subject: 'ingilizce',
    topic: 'eng_unit1_wakeup',
    difficulty: 'kolay',
    prompt:
      'Complete the sentence: "I always brush my teeth ______ breakfast ______ the morning."',
    options: {
      A: 'on / at',
      B: 'after / in',
      C: 'at / on',
      D: 'in / at',
    },
    correct_option: 'B',
    explanation:
      '"Kahvaltıdan sonra" için "after breakfast", günün bölümleri için "in the morning" kullanılır.',
  },
  {
    id: 'eng_u1_3',
    subject: 'ingilizce',
    topic: 'eng_unit1_wakeup',
    difficulty: 'kolay',
    prompt:
      'Which word is DIFFERENT from the others?',
    options: {
      A: 'cheese',
      B: 'bread',
      C: 'shoulder',
      D: 'jam',
    },
    correct_option: 'C',
    explanation:
      'Cheese (peynir), bread (ekmek) ve jam (reçel) yiyecektir; shoulder (omuz) ise vücut bölümüdür.',
  },
  {
    id: 'eng_u1_4',
    subject: 'ingilizce',
    topic: 'eng_unit1_wakeup',
    difficulty: 'orta',
    prompt:
      'A: "What time does Elif wake up?"\nB: "She ______ up at seven o’clock."',
    options: {
      A: 'wake',
      B: 'wakes',
      C: 'waking',
      D: 'to wake',
    },
    correct_option: 'B',
    explanation:
      'Geniş zamanda (Present Simple) "he / she / it" öznelerinden sonra fiile "-s" takısı gelir: "She wakes up".',
  },
  {
    id: 'eng_u2_1',
    subject: 'ingilizce',
    topic: 'eng_unit2_jobs',
    difficulty: 'kolay',
    prompt:
      'My uncle works at a fire station and puts out fires. What is his job?',
    options: {
      A: 'A dentist',
      B: 'A mechanic',
      C: 'A firefighter',
      D: 'A tailor',
    },
    correct_option: 'C',
    explanation:
      'İtfaiye istasyonunda çalışıp yangın söndüren kişi "firefighter" (itfaiyeci) olur.',
  },
  {
    id: 'eng_u2_2',
    subject: 'ingilizce',
    topic: 'eng_unit2_jobs',
    difficulty: 'kolay',
    prompt:
      'The supermarket is ______ the bank and the post office.',
    options: {
      A: 'between',
      B: 'under',
      C: 'on',
      D: 'at',
    },
    correct_option: 'A',
    explanation:
      'İki yerin "arasında" demek için "between ... and ..." kalıbı kullanılır.',
  },
  {
    id: 'eng_u2_3',
    subject: 'ingilizce',
    topic: 'eng_unit2_jobs',
    difficulty: 'orta',
    prompt:
      'A: "How does your father go to work?"\nB: "He usually goes ______ bus, but sometimes he goes ______ foot."',
    options: {
      A: 'on / by',
      B: 'by / on',
      C: 'in / at',
      D: 'at / by',
    },
    correct_option: 'B',
    explanation:
      'Ulaşım araçlarıyla "by bus / by car", yürüyerek demek için ise "on foot" kullanılır.',
  },
  {
    id: 'eng_u2_4',
    subject: 'ingilizce',
    topic: 'eng_unit2_jobs',
    difficulty: 'orta',
    prompt:
      'Choose the correct negative sentence in Present Simple:',
    options: {
      A: 'She don’t work at a hospital.',
      B: 'She doesn’t works at a hospital.',
      C: 'She doesn’t work at a hospital.',
      D: 'She isn’t work at a hospital.',
    },
    correct_option: 'C',
    explanation:
      '"He/She/It" ile olumsuz cümlede "doesn\'t + yalın fiil (work)" kullanılır.',
  },
  {
    id: 'eng_u3_1',
    subject: 'ingilizce',
    topic: 'eng_unit3_working',
    difficulty: 'kolay',
    prompt:
      'Which day comes AFTER Wednesday?',
    options: {
      A: 'Tuesday',
      B: 'Thursday',
      C: 'Monday',
      D: 'Friday',
    },
    correct_option: 'B',
    explanation:
      'Wednesday (Çarşamba) gününden sonra Thursday (Perşembe) gelir.',
  },
  {
    id: 'eng_u3_2',
    subject: 'ingilizce',
    topic: 'eng_unit3_working',
    difficulty: 'kolay',
    prompt:
      'A: "______ do you clean your room?"\nB: "Twice a week."',
    options: {
      A: 'How often',
      B: 'Who',
      C: 'Where',
      D: 'Whose',
    },
    correct_option: 'A',
    explanation:
      '"Twice a week" (haftada iki kez) sıklık belirttiği için soru "How often" (ne sıklıkla) ile sorulur.',
  },
  {
    id: 'eng_u3_3',
    subject: 'ingilizce',
    topic: 'eng_unit3_working',
    difficulty: 'orta',
    prompt:
      'We keep milk, cheese and fruit cold inside the ______ in the kitchen.',
    options: {
      A: 'wardrobe',
      B: 'bookcase',
      C: 'fridge',
      D: 'armchair',
    },
    correct_option: 'C',
    explanation:
      'Yiyecekleri soğuk tuttuğumuz mutfak eşyası "fridge" (buzdolabı) olur.',
  },
  {
    id: 'eng_u3_4',
    subject: 'ingilizce',
    topic: 'eng_unit3_working',
    difficulty: 'orta',
    prompt:
      'A: "______ backpack is this?"\nB: "It is Mert’s backpack."',
    options: {
      A: 'When',
      B: 'Whose',
      C: 'Why',
      D: 'What time',
    },
    correct_option: 'B',
    explanation:
      'Sahiplik sorarken "Whose" (kimin) soru sözcüğü kullanılır.',
  },
  {
    id: 'eng_u4_1',
    subject: 'ingilizce',
    topic: 'eng_unit4_animals',
    difficulty: 'kolay',
    prompt:
      'A penguin ______ swim very well, but it ______ fly.',
    options: {
      A: 'can / can’t',
      B: 'can’t / can',
      C: 'can / can',
      D: 'can’t / can’t',
    },
    correct_option: 'A',
    explanation:
      'Penguenler çok iyi yüzebilir (can swim) ama uçamazlar (can\'t fly).',
  },
  {
    id: 'eng_u4_2',
    subject: 'ingilizce',
    topic: 'eng_unit4_animals',
    difficulty: 'kolay',
    prompt:
      'Can has a terrible toothache, ______ he should see a dentist.',
    options: {
      A: 'because',
      B: 'so',
      C: 'but',
      D: 'or',
    },
    correct_option: 'B',
    explanation:
      'Sonuç bildiren bağlaç "so" (bu yüzden): "Dişi ağrıyor, bu yüzden diş hekimine gitmeli."',
  },
  {
    id: 'eng_u4_3',
    subject: 'ingilizce',
    topic: 'eng_unit4_animals',
    difficulty: 'orta',
    prompt:
      'Yesterday, we ______ to the zoo and ______ a healthy lunch.',
    options: {
      A: 'go / eat',
      B: 'went / ate',
      C: 'goed / eated',
      D: 'going / eating',
    },
    correct_option: 'B',
    explanation:
      '"Yesterday" geçmiş zaman (Past Simple) belirtir. "go → went" ve "eat → ate" düzensiz fiillerdir.',
  },
  {
    id: 'eng_u4_4',
    subject: 'ingilizce',
    topic: 'eng_unit4_animals',
    difficulty: 'orta',
    prompt:
      'Choose the correct Past Simple question:',
    options: {
      A: 'Did you went to the park yesterday?',
      B: 'Do you go to the park yesterday?',
      C: 'Did you go to the park yesterday?',
      D: 'Were you go to the park yesterday?',
    },
    correct_option: 'C',
    explanation:
      'Geçmiş zaman sorularında "Did + özne + yalın fiil (go)" kullanılır.',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // FEN VE TEKNOLOJİ (6 resmi ünite)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'fen_vuc_1',
    subject: 'fen',
    topic: 'fen_vucudum',
    difficulty: 'kolay',
    prompt:
      'Vücudumuzda yapıcı ve onarıcı olarak görev yapan, büyüme ve gelişmemizi sağlayan besin grubu hangisidir?',
    options: {
      A: 'Karbonhidratlar',
      B: 'Proteinler',
      C: 'Yağlar',
      D: 'Su',
    },
    correct_option: 'B',
    explanation:
      'Proteinler (et, süt, yumurta, baklagiller) vücudumuzda yapıcı-onarıcı görev yapar ve büyümeyi destekler.',
  },
  {
    id: 'fen_vuc_2',
    subject: 'fen',
    topic: 'fen_vucudum',
    difficulty: 'orta',
    prompt:
      'Sindirim sistemimizde besinlerin kana geçişinin (emiliminin) gerçekleştiği organ hangisidir?',
    options: {
      A: 'Yemek borusu',
      B: 'Mide',
      C: 'İnce bağırsak',
      D: 'Yutak',
    },
    correct_option: 'C',
    explanation:
      'Besinlerin sindirimi ince bağırsakta tamamlanır ve yararlı besinler buradan kana geçer.',
  },
  {
    id: 'fen_kuv_1',
    subject: 'fen',
    topic: 'fen_kuvvet_hareket',
    difficulty: 'kolay',
    prompt:
      'Kuvvetin büyüklüğünü ölçmek için kullanılan araç ve kuvvetin birimi aşağıdakilerden hangisidir?',
    options: {
      A: 'Termometre – Derece',
      B: 'Dinamometre – Newton (N)',
      C: 'Eşit kollu terazi – Kilogram',
      D: 'Kronometre – Saniye',
    },
    correct_option: 'B',
    explanation:
      'Kuvvet dinamometre ile ölçülür ve birimi Newton (N)\'dur.',
  },
  {
    id: 'fen_kuv_2',
    subject: 'fen',
    topic: 'fen_kuvvet_hareket',
    difficulty: 'orta',
    prompt:
      'Aşağıdaki yüzeylerin hangisinde bir oyuncak arabaya etki eden sürtünme kuvveti EN FAZLA olur?',
    options: {
      A: 'Buzlu zemin',
      B: 'Cam yüzey',
      C: 'Halı kaplı zemin',
      D: 'Cilalı mermer',
    },
    correct_option: 'C',
    explanation:
      'Pürüzlü yüzeylerde sürtünme kuvveti daha fazladır. Halı diğer yüzeylere göre çok daha pürüzlüdür.',
  },
  {
    id: 'fen_mad_1',
    subject: 'fen',
    topic: 'fen_madde',
    difficulty: 'kolay',
    prompt:
      'Buzdolabından çıkarılan soğuk su şişesinin dış yüzeyinde bir süre sonra su damlacıkları oluşması hangi hal değişimine örnektir?',
    options: {
      A: 'Buharlaşma',
      B: 'Erime',
      C: 'Yoğuşma',
      D: 'Donma',
    },
    correct_option: 'C',
    explanation:
      'Havadaki su buharı (gaz), soğuk şişeye temas edip ısı vererek sıvı hale geçer. Gazdan sıvıya geçişe "yoğuşma" denir.',
  },
  {
    id: 'fen_mad_2',
    subject: 'fen',
    topic: 'fen_madde',
    difficulty: 'orta',
    prompt:
      'Yaz aylarında elektrik tellerinin sarkması, kış aylarında ise gerginleşmesi maddenin hangi özelliği ile açıklanır?',
    options: {
      A: 'Çözünme ve buharlaşma',
      B: 'Genleşme ve büzülme',
      C: 'Sürtünme ve kırılma',
      D: 'Süzme ve yüzdürme',
    },
    correct_option: 'B',
    explanation:
      'Isı alan metaller genleşip uzar (teller sarkar), ısı veren metaller ise büzülüp kısalır (teller gerilir).',
  },
  {
    id: 'fen_isk_1',
    subject: 'fen',
    topic: 'fen_isik_ses',
    difficulty: 'kolay',
    prompt:
      'Işığı hiç geçirmeyen ve arkasında tam gölge oluşturan maddelere ne ad verilir?',
    options: {
      A: 'Saydam madde',
      B: 'Yarı saydam madde',
      C: 'Opak (saydam olmayan) madde',
      D: 'Işık kaynağı',
    },
    correct_option: 'C',
    explanation:
      'Tahta, metal ve taş gibi ışığı hiç geçirmeyen maddelere opak madde denir ve tam gölge oluştururlar.',
  },
  {
    id: 'fen_isk_2',
    subject: 'fen',
    topic: 'fen_isik_ses',
    difficulty: 'orta',
    prompt:
      'Bir el feneri ile perde arasına konulan opak bir top, ışık kaynağına (el fenerine) yaklaştırılırsa perdedeki gölgesinin boyu nasıl değişir?',
    options: {
      A: 'Büyür',
      B: 'Küçülür',
      C: 'Değişmez',
      D: 'Tamamen kaybolur',
    },
    correct_option: 'A',
    explanation:
      'Cisim ışık kaynağına yaklaştıkça daha fazla ışığı engeller ve perdedeki gölgesi büyür.',
  },
  {
    id: 'fen_can_1',
    subject: 'fen',
    topic: 'fen_canlilar',
    difficulty: 'kolay',
    prompt:
      'Aşağıdaki hayvanlardan hangisi doğurarak çoğalan ve yavrularını sütle besleyen bir memelidir?',
    options: {
      A: 'Penguen',
      B: 'Yunus',
      C: 'Timsah',
      D: 'Kurbağa',
    },
    correct_option: 'B',
    explanation:
      'Yunus suda yaşamasına rağmen balık değildir; akciğer solunumu yapar, doğurur ve yavrularını sütle besleyen bir memelidir.',
  },
  {
    id: 'fen_can_2',
    subject: 'fen',
    topic: 'fen_canlilar',
    difficulty: 'orta',
    prompt:
      'Çiçekli bir bitkide güneş ışığını kullanarak kendi besinini üreten (fotosentez yapan) temel kısım hangisidir?',
    options: {
      A: 'Kök',
      B: 'Yaprak',
      C: 'Tohum',
      D: 'Gövde kabuğu',
    },
    correct_option: 'B',
    explanation:
      'Yeşil yapraklar güneş ışığı, su ve karbondioksiti kullanarak bitkinin besinini üretir.',
  },
  {
    id: 'fen_elk_1',
    subject: 'fen',
    topic: 'fen_elektrik',
    difficulty: 'kolay',
    prompt:
      'Basit bir elektrik devresinde enerji kaynağı olarak görev yapan devre elemanı hangisidir?',
    options: {
      A: 'Ampul',
      B: 'Anahtar',
      C: 'Pil',
      D: 'Bağlantı kablosu',
    },
    correct_option: 'C',
    explanation:
      'Pil devreye elektrik enerjisi sağlar. Anahtar devreyi açıp kapatır, kablo enerjiyi taşır, ampul ışık verir.',
  },
  {
    id: 'fen_elk_2',
    subject: 'fen',
    topic: 'fen_elektrik',
    difficulty: 'orta',
    prompt:
      'Basit bir elektrik devresinde ampul sayısı sabit tutulup pil sayısı artırılırsa ampulün parlaklığı nasıl değişir?',
    options: {
      A: 'Azalır',
      B: 'Artar',
      C: 'Değişmez',
      D: 'Ampul hemen söner',
    },
    correct_option: 'B',
    explanation:
      'Ampul sayısı sabitken pil sayısını artırmak devreye verilen elektrik enerjisini artırdığı için ampul daha parlak yanar.',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // SOSYAL BİLGİLER (6 resmi KKTC ünitesi)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'sos_kul_1',
    subject: 'sosyal',
    topic: 'sos_kulturel_miras',
    difficulty: 'kolay',
    prompt:
      'Lefkoşa’da bulunan, Osmanlı döneminden kalma önemli tarihi eserimiz aşağıdakilerden hangisidir?',
    options: {
      A: 'Salamis Harabeleri',
      B: 'Büyük Han',
      C: 'Soli Antik Tiyatrosu',
      D: 'Kantara Kalesi',
    },
    correct_option: 'B',
    explanation:
      'Büyük Han, 1572 yılında Osmanlı döneminde Lefkoşa\'da inşa edilmiş önemli bir kültürel miras eserimizdir.',
  },
  {
    id: 'sos_kul_2',
    subject: 'sosyal',
    topic: 'sos_kulturel_miras',
    difficulty: 'orta',
    prompt:
      'Kıbrıs’ta geleneksel olarak yapılan ve UNESCO tarafından da tanınan ünlü el sanatı aşağıdakilerden hangisidir?',
    options: {
      A: 'Lefkara işi (nakışı)',
      B: 'Ebru sanatı',
      C: 'Cam üfleme',
      D: 'Taş oymacılığı',
    },
    correct_option: 'A',
    explanation:
      'Lefkara işi, Kıbrıs\'a özgü dünyaca tanınan geleneksel bir el nakışı sanatıdır.',
  },
  {
    id: 'sos_hak_1',
    subject: 'sosyal',
    topic: 'sos_hak_sorumluluk',
    difficulty: 'kolay',
    prompt:
      'Birleşmiş Milletler Çocuk Hakları Sözleşmesi’ne göre aşağıdakilerden hangisi tüm çocukların temel haklarından biridir?',
    options: {
      A: 'Ağır işlerde çalışmak',
      B: 'Eğitim görmek, oyun oynamak ve sağlık hizmetlerinden yararlanmak',
      C: 'Sadece yetişkinlerin kararlarına uymak ve fikir belirtmemek',
      D: 'Okula gitmeden erken yaşta meslek sahibi olmak',
    },
    correct_option: 'B',
    explanation:
      'Her çocuğun yaşama, eğitim, sağlık, oyun oynama ve düşüncelerini özgürce ifade etme hakkı vardır.',
  },
  {
    id: 'sos_hak_2',
    subject: 'sosyal',
    topic: 'sos_hak_sorumluluk',
    difficulty: 'kolay',
    prompt:
      'Aşağıdakilerden hangisi bir öğrencinin okulundaki sorumluluklarından biridir?',
    options: {
      A: 'Sınıf eşyalarına zarar vermeden özenli kullanmak',
      B: 'Okul bahçesini temizletmek için görevli seçmek',
      C: 'Ders saatlerini kendi isteğine göre değiştirmek',
      D: 'Teneffüs sürelerini belirlemek',
    },
    correct_option: 'A',
    explanation:
      'Okul eşyalarını korumak, derslere zamanında katılmak ve kurallara uymak öğrencinin temel sorumluluklarıdır.',
  },
  {
    id: 'sos_kur_1',
    subject: 'sosyal',
    topic: 'sos_toplumsal_kurum',
    difficulty: 'kolay',
    prompt:
      'Şehirlerde çöplerin toplanması, parkların bakımı ve yerel ulaşım gibi hizmetleri yürüten kurum hangisidir?',
    options: {
      A: 'Belediye',
      B: 'Mahkeme',
      C: 'Merkez Bankası',
      D: 'Meteoroloji Dairesi',
    },
    correct_option: 'A',
    explanation:
      'Belediyeler çevre temizliği, park-bahçe, su ve yerel altyapı hizmetlerinden sorumlu yerel yönetim kurumlarıdır.',
  },
  {
    id: 'sos_kur_2',
    subject: 'sosyal',
    topic: 'sos_toplumsal_kurum',
    difficulty: 'orta',
    prompt:
      'Doğal afetlerde ve zor durumlarda gönüllü olarak yardım toplayıp dayanışma sağlayan kuruluşlara genel olarak ne ad verilir?',
    options: {
      A: 'Ticari şirketler',
      B: 'Sivil toplum kuruluşları (STK)',
      C: 'Fabrikalar',
      D: 'Özel bankalar',
    },
    correct_option: 'B',
    explanation:
      'Kâr amacı gütmeden toplumsal fayda ve dayanışma için gönüllü çalışan dernek ve vakıflar sivil toplum kuruluşlarıdır.',
  },
  {
    id: 'sos_kon_1',
    subject: 'sosyal',
    topic: 'sos_ulke_konum',
    difficulty: 'kolay',
    prompt:
      'Kuzey Kıbrıs Türk Cumhuriyeti’nin (KKTC) kuzey kıyıları boyunca uzanan ünlü sıradağlar hangisidir?',
    options: {
      A: 'Toros Dağları',
      B: 'Beşparmak Dağları',
      C: 'Alpler',
      D: 'Kaçkar Dağları',
    },
    correct_option: 'B',
    explanation:
      'Girne kıyısı boyunca doğu-batı yönünde uzanan sıradağlar Beşparmak (Girne) Dağları\'dır.',
  },
  {
    id: 'sos_kon_2',
    subject: 'sosyal',
    topic: 'sos_ulke_konum',
    difficulty: 'orta',
    prompt:
      'Kıbrıs adasının ortasında yer alan ve tahıl tarımının yoğun olarak yapıldığı en geniş ova hangisidir?',
    options: {
      A: 'Çukurova',
      B: 'Mesarya Ovası',
      C: 'Konya Ovası',
      D: 'Bafra Ovası',
    },
    correct_option: 'B',
    explanation:
      'Beşparmak ve Trodos dağları arasında uzanan Mesarya Ovası, Kıbrıs\'ın en geniş ve verimli tarım ovasıdır.',
  },
  {
    id: 'sos_yon_1',
    subject: 'sosyal',
    topic: 'sos_ulke_yonetim',
    difficulty: 'kolay',
    prompt:
      'Halkın kendi yöneticilerini belirli aralıklarla yapılan serbest seçimlerle belirlediği yönetim biçimi hangisidir?',
    options: {
      A: 'Monarşi',
      B: 'Cumhuriyet (Demokrasi)',
      C: 'Krallık',
      D: 'Oligarşi',
    },
    correct_option: 'B',
    explanation:
      'Egemenliğin halka ait olduğu ve yöneticilerin seçimle belirlendiği demokratik yönetim biçimi cumhuriyettir.',
  },
  {
    id: 'sos_yon_2',
    subject: 'sosyal',
    topic: 'sos_ulke_yonetim',
    difficulty: 'orta',
    prompt:
      'KKTC’de yasaları (kanunları) yapma görevi hangi organa aittir?',
    options: {
      A: 'Cumhuriyet Meclisi',
      B: 'Belediye Meclisi',
      C: 'Okul Aile Birliği',
      D: 'Muhtarlık',
    },
    correct_option: 'A',
    explanation:
      'Yasama (kanun yapma) yetkisi halkın seçtiği milletvekillerinden oluşan KKTC Cumhuriyet Meclisi\'ne aittir.',
  },
  {
    id: 'sos_urt_1',
    subject: 'sosyal',
    topic: 'sos_uretim_paylasim',
    difficulty: 'kolay',
    prompt:
      'Bilinçli bir tüketicinin marketten paketli bir gıda alırken ilk kontrol etmesi gereken bilgi hangisidir?',
    options: {
      A: 'Ambalajın rengi',
      B: 'Son tüketim tarihi ve içerik bilgisi',
      C: 'Ürünün reklam müziği',
      D: 'Rafın yüksekliği',
    },
    correct_option: 'B',
    explanation:
      'Bilinçli tüketici sağlık ve güvenlik için son tüketim tarihini, üretim bilgilerini ve kalite standartlarını kontrol eder.',
  },
  {
    id: 'sos_urt_2',
    subject: 'sosyal',
    topic: 'sos_uretim_paylasim',
    difficulty: 'orta',
    prompt:
      'Kıbrıs’ta narenciye (portakal, limon, greyfurt) yetiştiriciliği en yoğun olarak hangi bölgemizde yapılır?',
    options: {
      A: 'Güzelyurt ve Lefke bölgesi',
      B: 'Yalnızca Karpaz Burnu',
      C: 'Beşparmak Dağlarının zirvesi',
      D: 'Sadece şehir merkezleri',
    },
    correct_option: 'A',
    explanation:
      'Güzelyurt ve Lefke bölgesi verimli toprakları ve su kaynaklarıyla KKTC\'nin narenciye merkezidir.',
  },
];

export function getBankQuestions(filter?: {
  subjects?: SubjectId[];
  topics?: string[];
}): QuizQuestion[] {
  return BANK_SEEDS.filter((q) => {
    if (filter?.subjects && filter.subjects.length > 0 && !filter.subjects.includes(q.subject)) {
      return false;
    }
    if (filter?.topics && filter.topics.length > 0 && !filter.topics.includes(q.topic)) {
      return false;
    }
    return true;
  }).map((seed) => ({
    ...seed,
    source: 'bank',
  }));
}
