import type { Difficulty, OptionKey, QuizQuestion } from './types';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildMcq(params: {
  topic: string;
  difficulty: Difficulty;
  prompt: string;
  correct: string;
  distractors: string[];
  explanation: string;
}): QuizQuestion {
  const uniqueDistractors: string[] = [];
  for (const d of params.distractors) {
    if (d !== params.correct && !uniqueDistractors.includes(d)) {
      uniqueDistractors.push(d);
    }
  }
  // Fallback if fewer than 3 unique distractors
  let guard = 1;
  while (uniqueDistractors.length < 3) {
    const num = Number(params.correct.replace(/[^\d.-]/g, ''));
    const candidate = Number.isFinite(num)
      ? params.correct.replace(String(num), String(num + guard * 3))
      : `${params.correct} (${guard})`;
    if (candidate !== params.correct && !uniqueDistractors.includes(candidate)) {
      uniqueDistractors.push(candidate);
    }
    guard += 1;
  }

  const all = shuffle([params.correct, ...uniqueDistractors.slice(0, 3)]);
  const keys: OptionKey[] = ['A', 'B', 'C', 'D'];
  const options = {} as Record<OptionKey, string>;
  let correctKey: OptionKey = 'A';

  keys.forEach((k, idx) => {
    options[k] = all[idx];
    if (all[idx] === params.correct) correctKey = k;
  });

  return {
    id: `gen_${params.topic}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    source: 'generated',
    subject: 'matematik',
    topic: params.topic,
    difficulty: params.difficulty,
    prompt: params.prompt,
    options,
    correct_option: correctKey,
    explanation: params.explanation,
  };
}

function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

// ── Topic Generators ─────────────────────────────────────────────────────────

function genDogalSayilar(): QuizQuestion {
  const variant = randInt(1, 3);
  if (variant === 1) {
    const d1 = randInt(1, 9);
    const d2 = randInt(0, 9);
    const d3 = randInt(1, 9);
    const d4 = randInt(0, 9);
    const d5 = randInt(1, 9);
    const d6 = randInt(0, 9);
    const numStr = `${d1}${d2}${d3} ${d4}${d5}${d6}`;
    const placeChoice = pick([
      { name: 'yüz binler', digit: d1, mult: 100000 },
      { name: 'on binler', digit: d2 === 0 ? d1 : d2, mult: d2 === 0 ? 100000 : 10000 },
      { name: 'binler', digit: d3, mult: 1000 },
      { name: 'onlar', digit: d5, mult: 10 },
    ]);
    const val = placeChoice.digit * placeChoice.mult;
    return buildMcq({
      topic: 'mat_dogal_sayilar',
      difficulty: 'kolay',
      prompt: `"${numStr}" doğal sayısında ${placeChoice.name} basamağındaki rakamın basamak değeri kaçtır?`,
      correct: val.toLocaleString('tr-TR'),
      distractors: [
        (placeChoice.digit * placeChoice.mult * 10).toLocaleString('tr-TR'),
        Math.max(1, Math.floor((placeChoice.digit * placeChoice.mult) / 10)).toLocaleString('tr-TR'),
        String(placeChoice.digit),
      ],
      explanation: `${placeChoice.name} basamağındaki rakam ${placeChoice.digit} olduğu için basamak değeri ${placeChoice.digit} × ${placeChoice.mult.toLocaleString('tr-TR')} = ${val.toLocaleString('tr-TR')} olur.`,
    });
  }

  if (variant === 2) {
    const base = randInt(12, 89) * 1000 + randInt(100, 999);
    const rounded = Math.round(base / 1000) * 1000;
    const alt = rounded === Math.floor(base / 1000) * 1000 ? rounded + 1000 : rounded - 1000;
    return buildMcq({
      topic: 'mat_dogal_sayilar',
      difficulty: 'kolay',
      prompt: `${base.toLocaleString('tr-TR')} sayısı en yakın binliğe yuvarlandığında hangi sayı elde edilir?`,
      correct: rounded.toLocaleString('tr-TR'),
      distractors: [
        alt.toLocaleString('tr-TR'),
        (rounded + 2000).toLocaleString('tr-TR'),
        (Math.round(base / 100) * 100).toLocaleString('tr-TR'),
      ],
      explanation: `En yakın binliğe yuvarlarken yüzler basamağına bakarız. Yüzler basamağı ${Math.floor((base % 1000) / 100)} olduğu için sayı ${rounded.toLocaleString('tr-TR')} olarak yuvarlanır.`,
    });
  }

  // Rakamları farklı en büyük / en küçük 5 basamaklı sayı
  const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5);
  const largest = Number([...digits].sort((a, b) => b - a).join(''));
  const smallest = Number([...digits].sort((a, b) => a - b).join(''));
  const diff = largest - smallest;
  return buildMcq({
    topic: 'mat_dogal_sayilar',
    difficulty: 'orta',
    prompt: `${digits.join(', ')} rakamlarının her biri bir kez kullanılarak yazılabilecek en büyük ve en küçük 5 basamaklı doğal sayıların farkı kaçtır?`,
    correct: diff.toLocaleString('tr-TR'),
    distractors: [
      (diff + 90).toLocaleString('tr-TR'),
      (diff - 90).toLocaleString('tr-TR'),
      (diff + 1000).toLocaleString('tr-TR'),
    ],
    explanation: `En büyük sayı: ${largest.toLocaleString('tr-TR')}, en küçük sayı: ${smallest.toLocaleString('tr-TR')}. Farkları: ${largest.toLocaleString('tr-TR')} - ${smallest.toLocaleString('tr-TR')} = ${diff.toLocaleString('tr-TR')}.`,
  });
}

function genDortIslem(): QuizQuestion {
  const variant = randInt(1, 3);
  if (variant === 1) {
    // Bölme: Bölünen = Bölen × Bölüm + Kalan (en büyük kalan)
    const bolen = randInt(7, 19);
    const bolum = randInt(12, 38);
    const maxKalan = bolen - 1;
    const bolunen = bolen * bolum + maxKalan;
    return buildMcq({
      topic: 'mat_dort_islem',
      difficulty: 'orta',
      prompt: `Bir bölme işleminde bölen ${bolen}, bölüm ${bolum}'dir. Bu işlemde bölünen sayı en fazla kaç olabilir?`,
      correct: String(bolunen),
      distractors: [
        String(bolen * bolum),
        String(bolen * bolum + bolen),
        String(bolunen - 1),
      ],
      explanation: `Kalan, bölenden küçük olmak zorundadır; bu yüzden en büyük kalan ${bolen} - 1 = ${maxKalan} olur. Bölünen = ${bolen} × ${bolum} + ${maxKalan} = ${bolunen}.`,
    });
  }

  if (variant === 2) {
    // Çok adımlı alışveriş problemi
    const bookPrice = randInt(35, 85);
    const bookCount = randInt(3, 6);
    const penPrice = randInt(12, 28);
    const penCount = randInt(2, 5);
    const total = bookPrice * bookCount + penPrice * penCount;
    const paid = Math.ceil((total + 20) / 100) * 100;
    const change = paid - total;
    return buildMcq({
      topic: 'mat_dort_islem',
      difficulty: 'kolay',
      prompt: `Defne tanesi ${bookPrice} TL olan kitaplardan ${bookCount} tane ve tanesi ${penPrice} TL olan kalemlerden ${penCount} tane aldı. Satıcıya ${paid} TL verdiğine göre kaç TL para üstü alır?`,
      correct: `${change} TL`,
      distractors: [
        `${change + 10} TL`,
        `${Math.max(5, change - 12)} TL`,
        `${total} TL`,
      ],
      explanation: `Kitaplar: ${bookPrice} × ${bookCount} = ${bookPrice * bookCount} TL. Kalemler: ${penPrice} × ${penCount} = ${penPrice * penCount} TL. Toplam = ${total} TL. Para üstü: ${paid} - ${total} = ${change} TL.`,
    });
  }

  // Kat problemi
  const kucuk = randInt(18, 65);
  const kat = randInt(3, 5);
  const fazla = randInt(6, 24);
  const buyuk = kucuk * kat + fazla;
  const toplam = kucuk + buyuk;
  return buildMcq({
    topic: 'mat_dort_islem',
    difficulty: 'zor',
    prompt: `İki sayının toplamı ${toplam}'dır. Büyük sayı, küçük sayının ${kat} katından ${fazla} fazla olduğuna göre küçük sayı kaçtır?`,
    correct: String(kucuk),
    distractors: [
      String(buyuk),
      String(kucuk + 4),
      String(Math.max(2, kucuk - 5)),
    ],
    explanation: `Toplamdan fazlalığı çıkaralım: ${toplam} - ${fazla} = ${toplam - fazla}. Bu değer küçük sayının ${kat + 1} katına eşittir. Küçük sayı = ${toplam - fazla} ÷ ${kat + 1} = ${kucuk}.`,
  });
}

function genZaman(): QuizQuestion {
  const startH = randInt(8, 16);
  const startM = pick([10, 15, 20, 25, 35, 40, 45, 50]);
  const addMin = pick([75, 85, 95, 105, 115, 130, 145]);
  const totalMin = startH * 60 + startM + addMin;
  const endH = Math.floor(totalMin / 60);
  const endM = totalMin % 60;
  const fmt = (h: number, m: number) =>
    `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

  return buildMcq({
    topic: 'mat_zaman',
    difficulty: 'kolay',
    prompt: `Saat ${fmt(startH, startM)}'de başlayan bir deneme sınavı ${addMin} dakika sürmüştür. Sınav saat kaçta biter?`,
    correct: fmt(endH, endM),
    distractors: [
      fmt(endH, (endM + 10) % 60),
      fmt(endH - 1, endM),
      fmt(endH + 1, endM),
    ],
    explanation: `${addMin} dakika = ${Math.floor(addMin / 60)} saat ${addMin % 60} dakikadır. ${fmt(startH, startM)} üzerine eklediğimizde saat ${fmt(endH, endM)} olur.`,
  });
}

function genGeometriTemel(): QuizQuestion {
  const variant = randInt(1, 2);
  if (variant === 1) {
    return buildMcq({
      topic: 'mat_geometri_temel',
      difficulty: 'kolay',
      prompt: `Bir ucu sabit (başlangıç noktası belli), diğer ucu sınırsız olarak uzayan geometrik şekle ne ad verilir?`,
      correct: 'Işın',
      distractors: ['Doğru parçası', 'Doğru', 'Açı'],
      explanation: `Başlangıç noktası belli olup tek yönde sonsuza uzayan şekle "ışın" denir. İki ucu sınırlı olan doğru parçası, iki yönde sonsuza uzayan ise doğrudur.`,
    });
  }
  return buildMcq({
    topic: 'mat_geometri_temel',
    difficulty: 'kolay',
    prompt: `Aynı düzlemde bulunan ve hiçbir noktada kesişmeyen iki doğruya ne ad verilir?`,
    correct: 'Paralel doğrular',
    distractors: ['Dik doğrular', 'Kesişen doğrular', 'Çakışık doğrular'],
    explanation: `Aralarındaki mesafe her noktada eşit olan ve sonsuza kadar uzatılsalar bile kesişmeyen doğrular paralel doğrulardır.`,
  });
}

function genAciUcgen(): QuizQuestion {
  const variant = randInt(1, 2);
  if (variant === 1) {
    const a1 = randInt(35, 75);
    const a2 = randInt(35, 75);
    const a3 = 180 - a1 - a2;
    return buildMcq({
      topic: 'mat_aci_ucgen',
      difficulty: 'kolay',
      prompt: `Bir üçgenin iki iç açısının ölçüleri ${a1}° ve ${a2}° olduğuna göre üçüncü iç açısı kaç derecedir?`,
      correct: `${a3}°`,
      distractors: [
        `${a3 + 10}°`,
        `${Math.max(10, a3 - 10)}°`,
        `${360 - a1 - a2}°`,
      ],
      explanation: `Üçgenin iç açıları toplamı 180°'dir. ${a1}° + ${a2}° = ${a1 + a2}°. Üçüncü açı: 180° - ${a1 + a2}° = ${a3}°.`,
    });
  }

  // İkizkenar üçgen tepe açısı -> taban açısı
  const tepe = pick([40, 50, 60, 70, 80, 100, 110, 120]);
  const taban = (180 - tepe) / 2;
  return buildMcq({
    topic: 'mat_aci_ucgen',
    difficulty: 'orta',
    prompt: `Tepe açısı ${tepe}° olan bir ikizkenar üçgenin eşit olan taban açılarından her biri kaç derecedir?`,
    correct: `${taban}°`,
    distractors: [
      `${180 - tepe}°`,
      `${taban + 10}°`,
      `${Math.max(10, taban - 5)}°`,
    ],
    explanation: `Üçgenin iç açıları toplamı 180°'dir. İki taban açısının toplamı 180° - ${tepe}° = ${180 - tepe}°. Eşit oldukları için her biri ${180 - tepe}° ÷ 2 = ${taban}° olur.`,
  });
}

function genSimetriOruntu(): QuizQuestion {
  const start = randInt(3, 14);
  const step = randInt(4, 9);
  const terms = [0, 1, 2, 3].map((i) => start + i * step);
  const targetN = randInt(7, 10);
  const ans = start + (targetN - 1) * step;
  return buildMcq({
    topic: 'mat_simetri_oruntu',
    difficulty: 'orta',
    prompt: `${terms.join(', ')}, ... şeklinde sabit artışla devam eden sayı örüntüsünün ${targetN}. adımı kaçtır?`,
    correct: String(ans),
    distractors: [
      String(ans - step),
      String(ans + step),
      String(ans + 2),
    ],
    explanation: `Örüntü her adımda +${step} artıyor. ${targetN}. adım = ${start} + (${targetN} - 1) × ${step} = ${start} + ${(targetN - 1) * step} = ${ans}.`,
  });
}

function genKesirler(): QuizQuestion {
  const variant = randInt(1, 3);
  if (variant === 1) {
    // Bir sayının kesir kadarını bulma
    const payda = pick([4, 5, 6, 7, 8, 9]);
    const pay = randInt(2, payda - 1);
    const birim = randInt(6, 18);
    const sayi = payda * birim;
    const ans = pay * birim;
    return buildMcq({
      topic: 'mat_kesirler',
      difficulty: 'kolay',
      prompt: `${sayi} sayısının ${pay}/${payda}'ü kaçtır?`,
      correct: String(ans),
      distractors: [
        String(birim),
        String((payda - pay) * birim),
        String(ans + birim),
      ],
      explanation: `Önce sayıyı paydaya böleriz: ${sayi} ÷ ${payda} = ${birim}. Sonra pay ile çarparız: ${birim} × ${pay} = ${ans}.`,
    });
  }

  if (variant === 2) {
    // Paydaları farklı (biri diğerinin katı) kesir toplama
    const d1 = pick([2, 3, 4, 5]);
    const mult = pick([2, 3]);
    const d2 = d1 * mult;
    const n1 = randInt(1, d1 - 1);
    const n2 = randInt(1, d2 - 1);
    const sumNum = n1 * mult + n2;
    const g = gcd(sumNum, d2);
    const sNum = sumNum / g;
    const sDen = d2 / g;
    const ansStr = sDen === 1 ? String(sNum) : `${sNum}/${sDen}`;
    return buildMcq({
      topic: 'mat_kesirler',
      difficulty: 'orta',
      prompt: `${n1}/${d1} + ${n2}/${d2} işleminin en sade sonucu aşağıdakilerden hangisidir?`,
      correct: ansStr,
      distractors: [
        `${n1 + n2}/${d1 + d2}`,
        `${sumNum + 1}/${d2}`,
        `${Math.max(1, sumNum - 1)}/${d2}`,
      ],
      explanation: `Paydaları ${d2}'de eşitleyelim: ${n1}/${d1} = ${n1 * mult}/${d2}. Toplam = (${n1 * mult} + ${n2})/${d2} = ${sumNum}/${d2}${g > 1 ? ` = ${ansStr}` : ''}.`,
    });
  }

  // Kesri verilen sayının tamamını bulma
  const payda = pick([5, 6, 7, 8]);
  const pay = randInt(2, payda - 2);
  const unit = randInt(8, 20);
  const part = pay * unit;
  const whole = payda * unit;
  return buildMcq({
    topic: 'mat_kesirler',
    difficulty: 'zor',
    prompt: `${pay}/${payda}'ü ${part} olan sayının tamamı kaçtır?`,
    correct: String(whole),
    distractors: [
      String(unit),
      String((payda - pay) * unit),
      String(whole + unit),
    ],
    explanation: `${pay} parçası ${part} ise 1 parçası ${part} ÷ ${pay} = ${unit} olur. Tamamı ${payda} parça olduğu için ${unit} × ${payda} = ${whole}.`,
  });
}

function genOndalikYuzde(): QuizQuestion {
  const variant = randInt(1, 2);
  if (variant === 1) {
    // Yüzde hesaplama
    const pct = pick([10, 15, 20, 25, 30, 40, 50, 60, 75]);
    const price = pick([80, 120, 160, 200, 240, 300, 400, 500]);
    const discount = (price * pct) / 100;
    const finalPrice = price - discount;
    return buildMcq({
      topic: 'mat_ondalik_yuzde',
      difficulty: 'orta',
      prompt: `Etiket fiyatı ${price} TL olan bir çantaya %${pct} indirim yapılmıştır. Çantanın indirimli fiyatı kaç TL'dir?`,
      correct: `${finalPrice} TL`,
      distractors: [
        `${discount} TL`,
        `${price + discount} TL`,
        `${finalPrice + 10} TL`,
      ],
      explanation: `İndirim tutarı: ${price} × ${pct} / 100 = ${discount} TL. İndirimli fiyat: ${price} - ${discount} = ${finalPrice} TL.`,
    });
  }

  // Ondalık toplama/çıkarma
  const aInt = randInt(12, 48);
  const aDec = randInt(15, 89);
  const bInt = randInt(5, 29);
  const bDec = randInt(10, 85);
  const a = Number(`${aInt}.${aDec}`);
  const b = Number(`${bInt}.${bDec}`);
  const sum = (a + b).toFixed(2).replace('.', ',');
  return buildMcq({
    topic: 'mat_ondalik_yuzde',
    difficulty: 'kolay',
    prompt: `${a.toFixed(2).replace('.', ',')} + ${b.toFixed(2).replace('.', ',')} işleminin sonucu kaçtır?`,
    correct: sum,
    distractors: [
      (a + b + 0.1).toFixed(2).replace('.', ','),
      (a + b - 0.1).toFixed(2).replace('.', ','),
      (a + b + 1).toFixed(2).replace('.', ','),
    ],
    explanation: `Virgüller alt alta gelecek şekilde topladığımızda ${a.toFixed(2).replace('.', ',')} + ${b.toFixed(2).replace('.', ',')} = ${sum} bulunur.`,
  });
}

function genDortgenCisim(): QuizQuestion {
  const variant = randInt(1, 2);
  if (variant === 1) {
    const a = randInt(55, 125);
    const b = 180 - a;
    return buildMcq({
      topic: 'mat_dortgen_cisim',
      difficulty: 'orta',
      prompt: `Bir paralelkenarın bir iç açısının ölçüsü ${a}° ise bu açıya komşu olan diğer iç açısı kaç derecedir?`,
      correct: `${b}°`,
      distractors: [`${a}°`, `${Math.abs(90 - a)}°`, `${360 - a}°`],
      explanation: `Paralelkenarda komşu iki iç açının toplamı 180°'dir. 180° - ${a}° = ${b}°.`,
    });
  }
  const edge = randInt(4, 11);
  const totalEdges = edge * 12;
  return buildMcq({
    topic: 'mat_dortgen_cisim',
    difficulty: 'kolay',
    prompt: `Bir ayrıtının uzunluğu ${edge} cm olan bir küpün tüm ayrıtlarının uzunlukları toplamı kaç cm'dir?`,
    correct: `${totalEdges} cm`,
    distractors: [`${edge * 6} cm`, `${edge * 8} cm`, `${edge * edge * 6} cm`],
    explanation: `Bir küpün birbirine eşit 12 ayrıtı vardır. Tüm ayrıtların toplamı: 12 × ${edge} = ${totalEdges} cm.`,
  });
}

function genCevreAlan(): QuizQuestion {
  const variant = randInt(1, 2);
  if (variant === 1) {
    const kisa = randInt(6, 14);
    const uzun = kisa + randInt(4, 12);
    const alan = kisa * uzun;
    const cevre = 2 * (kisa + uzun);
    return buildMcq({
      topic: 'mat_cevre_alan',
      difficulty: 'orta',
      prompt: `Kısa kenarı ${kisa} cm, uzun kenarı ${uzun} cm olan bir dikdörtgenin alanı kaç cm²'dir?`,
      correct: `${alan} cm²`,
      distractors: [`${cevre} cm²`, `${alan + kisa} cm²`, `${kisa + uzun} cm²`],
      explanation: `Dikdörtgenin alanı = kısa kenar × uzun kenar = ${kisa} × ${uzun} = ${alan} cm².`,
    });
  }

  // Çevresi verilen karenin alanı
  const side = randInt(5, 16);
  const perim = side * 4;
  const area = side * side;
  return buildMcq({
    topic: 'mat_cevre_alan',
    difficulty: 'orta',
    prompt: `Çevre uzunluğu ${perim} cm olan bir karenin alanı kaç cm²'dir?`,
    correct: `${area} cm²`,
    distractors: [`${perim} cm²`, `${side * 2} cm²`, `${(side + 1) * (side + 1)} cm²`],
    explanation: `Karenin 4 eşit kenarı vardır: bir kenar = ${perim} ÷ 4 = ${side} cm. Alan = ${side} × ${side} = ${area} cm².`,
  });
}

function genOlcme(): QuizQuestion {
  const variant = randInt(1, 2);
  if (variant === 1) {
    const km = randInt(2, 7);
    const m = randInt(150, 850);
    const totalM = km * 1000 + m;
    return buildMcq({
      topic: 'mat_olcme',
      difficulty: 'kolay',
      prompt: `${km} km ${m} m uzunluğundaki bir yol toplam kaç metredir?`,
      correct: `${totalM} m`,
      distractors: [`${km * 100 + m} m`, `${km * 10000 + m} m`, `${totalM + 100} m`],
      explanation: `1 km = 1000 m olduğundan ${km} km = ${km * 1000} m. Toplam = ${km * 1000} + ${m} = ${totalM} m.`,
    });
  }
  const liters = randInt(2, 6);
  const cupMl = pick([200, 250]);
  const cups = (liters * 1000) / cupMl;
  return buildMcq({
    topic: 'mat_olcme',
    difficulty: 'orta',
    prompt: `${liters} litre meyve suyu, her biri ${cupMl} mL alan bardaklara tamamen doldurulacaktır. Kaç bardak gerekir?`,
    correct: String(cups),
    distractors: [String(cups / 2), String(cups + 4), String(cups * 2)],
    explanation: `${liters} L = ${liters * 1000} mL. Gereken bardak sayısı = ${liters * 1000} ÷ ${cupMl} = ${cups}.`,
  });
}

function genVeri(): QuizQuestion {
  const avg = randInt(72, 92);
  const d1 = randInt(-10, 10);
  const d2 = randInt(-8, 8);
  const s1 = avg + d1;
  const s2 = avg + d2;
  const s3 = avg - d1 - d2;
  return buildMcq({
    topic: 'mat_veri',
    difficulty: 'orta',
    prompt: `Kerem'in üç Matematik sınavından aldığı puanlar ${s1}, ${s2} ve ${s3}'tür. Kerem'in bu üç sınavdaki puan ortalaması kaçtır?`,
    correct: String(avg),
    distractors: [String(avg + 3), String(avg - 2), String(Math.max(s1, s2, s3))],
    explanation: `Aritmetik ortalama = (${s1} + ${s2} + ${s3}) ÷ 3 = ${s1 + s2 + s3} ÷ 3 = ${avg}.`,
  });
}

const MATH_GENERATORS: Record<string, () => QuizQuestion> = {
  mat_dogal_sayilar: genDogalSayilar,
  mat_dort_islem: genDortIslem,
  mat_zaman: genZaman,
  mat_geometri_temel: genGeometriTemel,
  mat_aci_ucgen: genAciUcgen,
  mat_simetri_oruntu: genSimetriOruntu,
  mat_kesirler: genKesirler,
  mat_ondalik_yuzde: genOndalikYuzde,
  mat_dortgen_cisim: genDortgenCisim,
  mat_cevre_alan: genCevreAlan,
  mat_olcme: genOlcme,
  mat_veri: genVeri,
};

export function generateMathQuestion(topicId?: string): QuizQuestion {
  if (topicId && MATH_GENERATORS[topicId]) {
    return MATH_GENERATORS[topicId]();
  }
  const all = Object.values(MATH_GENERATORS);
  return pick(all)();
}

export function generateMathQuestions(topicIds: string[], count: number): QuizQuestion[] {
  const validTopics = topicIds.filter((t) => MATH_GENERATORS[t]);
  const pool = validTopics.length > 0 ? validTopics : Object.keys(MATH_GENERATORS);
  const results: QuizQuestion[] = [];
  const seenPrompts = new Set<string>();

  let attempts = 0;
  while (results.length < count && attempts < count * 8) {
    attempts += 1;
    const topic = pool[results.length % pool.length];
    const q = generateMathQuestion(topic);
    if (!seenPrompts.has(q.prompt)) {
      seenPrompts.add(q.prompt);
      results.push(q);
    }
  }
  return results;
}
