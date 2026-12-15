import type { SubjectId } from './types';

export interface TopicDef {
  id: string;
  subject: SubjectId;
  name: string;
  kgsScope: 'KGS-1' | 'KGS-2' | 'Her İkisi';
  description: string;
}

export interface SubjectDef {
  id: SubjectId;
  name: string;
  shortName: string;
  icon: string;
  session: 1 | 2;
  officialCount: number; // Official KKTC KGS question count (sums to 100)
  color: {
    bg: string;
    soft: string;
    text: string;
    border: string;
    bar: string;
    badge: string;
  };
}

export const SUBJECTS: Record<SubjectId, SubjectDef> = {
  turkce: {
    id: 'turkce',
    name: 'Türkçe',
    shortName: 'Türkçe',
    icon: '📖',
    session: 1,
    officialCount: 27,
    color: {
      bg: 'bg-blue-600',
      soft: 'bg-blue-50',
      text: 'text-blue-700',
      border: 'border-blue-200',
      bar: 'bg-blue-500',
      badge: 'bg-blue-100 text-blue-700',
    },
  },
  matematik: {
    id: 'matematik',
    name: 'Matematik',
    shortName: 'Matematik',
    icon: '🧮',
    session: 2,
    officialCount: 27,
    color: {
      bg: 'bg-indigo-600',
      soft: 'bg-indigo-50',
      text: 'text-indigo-700',
      border: 'border-indigo-200',
      bar: 'bg-indigo-500',
      badge: 'bg-indigo-100 text-indigo-700',
    },
  },
  ingilizce: {
    id: 'ingilizce',
    name: 'İngilizce',
    shortName: 'İngilizce',
    icon: '🇬🇧',
    session: 2,
    officialCount: 22,
    color: {
      bg: 'bg-violet-600',
      soft: 'bg-violet-50',
      text: 'text-violet-700',
      border: 'border-violet-200',
      bar: 'bg-violet-500',
      badge: 'bg-violet-100 text-violet-700',
    },
  },
  fen: {
    id: 'fen',
    name: 'Fen ve Teknoloji',
    shortName: 'Fen',
    icon: '🔬',
    session: 1,
    officialCount: 14,
    color: {
      bg: 'bg-emerald-600',
      soft: 'bg-emerald-50',
      text: 'text-emerald-700',
      border: 'border-emerald-200',
      bar: 'bg-emerald-500',
      badge: 'bg-emerald-100 text-emerald-700',
    },
  },
  sosyal: {
    id: 'sosyal',
    name: 'Sosyal Bilgiler',
    shortName: 'Sosyal',
    icon: '🌍',
    session: 1,
    officialCount: 10,
    color: {
      bg: 'bg-amber-600',
      soft: 'bg-amber-50',
      text: 'text-amber-700',
      border: 'border-amber-200',
      bar: 'bg-amber-500',
      badge: 'bg-amber-100 text-amber-700',
    },
  },
};

export const SUBJECT_LIST: SubjectDef[] = [
  SUBJECTS.turkce,
  SUBJECTS.matematik,
  SUBJECTS.ingilizce,
  SUBJECTS.fen,
  SUBJECTS.sosyal,
];

/**
 * Official KKTC MEB 5th Grade KGS-1 & KGS-2 Curriculum Topics
 * Directly aligned with KGS2025-kilavuz-kitapcigi.pdf (Tablo 2 & 3)
 */
export const TOPICS: TopicDef[] = [
  // ── TÜRKÇE (27 soru) ──
  { id: 'tr_paragraf', subject: 'turkce', name: 'Okuduğunu Anlama ve Paragraf', kgsScope: 'Her İkisi', description: 'Ana fikir, başlık bulma, metin yorumlama ve çıkarım yapma' },
  { id: 'tr_sozcuk_anlam', subject: 'turkce', name: 'Sözcükte Anlam (Eş/Zıt/Mecaz)', kgsScope: 'Her İkisi', description: 'Eş anlamlı, zıt anlamlı, eş sesli, gerçek ve mecaz anlam' },
  { id: 'tr_deyim_atasozu', subject: 'turkce', name: 'Deyimler ve Atasözleri', kgsScope: 'Her İkisi', description: 'Deyim ve atasözlerinin anlamları ve cümlede kullanımı' },
  { id: 'tr_cumle_anlami', subject: 'turkce', name: 'Cümlede Anlam ve İlişkiler', kgsScope: 'Her İkisi', description: 'Neden-sonuç, amaç-sonuç, karşılaştırma, öznel-nesnel yargılar' },
  { id: 'tr_yazim_noktalama', subject: 'turkce', name: 'Yazım Kuralları ve Noktalama', kgsScope: 'Her İkisi', description: 'Büyük harf kullanımı, noktalama işaretleri, hece ve alfabetik sıra' },
  { id: 'tr_ekler_yapi', subject: 'turkce', name: 'Kök, Ekler ve Ses Olayları', kgsScope: 'Her İkisi', description: 'Yapım ve çekim ekleri, türemiş/birleşik sözcükler, ses olayları' },
  { id: 'tr_sozcuk_turleri', subject: 'turkce', name: 'Sözcük Türleri (Ad, Sıfat, Zamir, Fiil)', kgsScope: 'Her İkisi', description: 'Özel/cins ad, tekil/çoğul, sıfat, zamir ve eylemler' },

  // ── MATEMATİK (27 soru) ──
  { id: 'mat_dogal_sayilar', subject: 'matematik', name: 'Doğal Sayılar ve Basamak Değeri', kgsScope: 'KGS-1', description: 'Milyonlu sayılar, bölükler, basamak değeri, sıralama ve yuvarlama' },
  { id: 'mat_dort_islem', subject: 'matematik', name: 'Doğal Sayılarla Dört İşlem', kgsScope: 'KGS-1', description: 'Toplama, çıkarma, çarpma, bölme ve çok adımlı problemler' },
  { id: 'mat_zaman', subject: 'matematik', name: 'Zamanı Ölçme', kgsScope: 'KGS-1', description: 'Saat, dakika, saniye dönüşümleri ve zaman problemleri' },
  { id: 'mat_geometri_temel', subject: 'matematik', name: 'Nokta, Doğru, Doğru Parçası ve Işın', kgsScope: 'KGS-1', description: 'Temel geometrik kavramlar, paralel ve dik doğrular' },
  { id: 'mat_aci_ucgen', subject: 'matematik', name: 'Açılar ve Üçgenler', kgsScope: 'KGS-1', description: 'Dar/dik/geniş açılar, üçgen çeşitleri ve iç açılar toplamı' },
  { id: 'mat_simetri_oruntu', subject: 'matematik', name: 'Simetri, Örüntü ve Süslemeler', kgsScope: 'KGS-1', description: 'Sayı ve şekil örüntüleri, simetri doğruları' },
  { id: 'mat_kesirler', subject: 'matematik', name: 'Kesirler ve İşlemler', kgsScope: 'KGS-2', description: 'Denk kesirler, sıralama, bileşik/tam sayılı dönüşüm ve toplama-çıkarma' },
  { id: 'mat_ondalik_yuzde', subject: 'matematik', name: 'Ondalık Gösterim ve Yüzdeler', kgsScope: 'KGS-2', description: 'Ondalık sayılarla işlemler, kesir-ondalık-yüzde dönüşümleri ve yüzde problemleri' },
  { id: 'mat_dortgen_cisim', subject: 'matematik', name: 'Dörtgenler ve Geometrik Cisimler', kgsScope: 'KGS-2', description: 'Kare, dikdörtgen, paralelkenar, prizmalar ve özellikleri' },
  { id: 'mat_cevre_alan', subject: 'matematik', name: 'Çevre Uzunluğu ve Alan', kgsScope: 'KGS-2', description: 'Kare ve dikdörtgenin çevre ve alan problemleri' },
  { id: 'mat_olcme', subject: 'matematik', name: 'Uzunluk, Tartma, Sıvı ve Paralarımız', kgsScope: 'KGS-2', description: 'm/cm/mm/km, kg/g, L/mL dönüşümleri ve para problemleri' },
  { id: 'mat_veri', subject: 'matematik', name: 'Veri, Tablo ve Grafikler', kgsScope: 'KGS-2', description: 'Sütun grafiği, sıklık tablosu ve aritmetik ortalama' },

  // ── İNGİLİZCE (22 soru) ──
  { id: 'eng_unit1_wakeup', subject: 'ingilizce', name: 'Unit 1: Wake Up! (Time, Daily Routine & Food)', kgsScope: 'KGS-1', description: 'Saatler, zaman edatları (in/on/at), günlük rutinler, yiyecekler ve vücut bölümleri' },
  { id: 'eng_unit2_jobs', subject: 'ingilizce', name: 'Unit 2: Lots of Jobs! (Jobs, Places & Present Simple)', kgsScope: 'KGS-1', description: 'Meslekler, şehirdeki yerler, aile üyeleri, yer edatları ve Geniş Zaman' },
  { id: 'eng_unit3_working', subject: 'ingilizce', name: 'Unit 3: Working Hard! (Chores, Furniture & Wh- Questions)', kgsScope: 'KGS-2', description: 'Ev işleri, mobilyalar, haftanın günleri, sıklık zarfları ve Wh- soruları' },
  { id: 'eng_unit4_animals', subject: 'ingilizce', name: 'Unit 4: Amazing Animals (Animals, Health, Can & Past Simple)', kgsScope: 'KGS-2', description: 'Hayvanlar, yaşam alanları, sağlık şikayetleri, can/can\'t, because/so ve Geçmiş Zaman' },

  // ── FEN VE TEKNOLOJİ (14 soru) ──
  { id: 'fen_vucudum', subject: 'fen', name: 'Vücudum', kgsScope: 'KGS-1', description: 'Besinler, sindirim, boşaltım, iskelet ve kas sistemi' },
  { id: 'fen_kuvvet_hareket', subject: 'fen', name: 'Kuvvet ve Hareket', kgsScope: 'KGS-1', description: 'Kuvvetin ölçülmesi, dinamometre, sürtünme kuvveti ve hareket' },
  { id: 'fen_madde', subject: 'fen', name: 'Madde ve Özellikleri', kgsScope: 'Her İkisi', description: 'Maddenin halleri, hal değişimi, ısı-sıcaklık, genleşme ve karışımlar' },
  { id: 'fen_isik_ses', subject: 'fen', name: 'Işık ve Ses', kgsScope: 'KGS-2', description: 'Işığın yayılması, tam gölge, saydam/opak maddeler ve sesin yayılması' },
  { id: 'fen_canlilar', subject: 'fen', name: 'Canlılar Dünyası', kgsScope: 'KGS-2', description: 'Canlıların sınıflandırılması, bitkiler, hayvanlar, mantarlar ve çevre' },
  { id: 'fen_elektrik', subject: 'fen', name: 'Yaşamımızdaki Elektrik', kgsScope: 'KGS-2', description: 'Basit elektrik devresi, devre elemanları ve ampul parlaklığı' },

  // ── SOSYAL BİLGİLER (10 soru) ──
  { id: 'sos_kulturel_miras', subject: 'sosyal', name: 'Geçmişten Günümüze Kültürel Mirasımız', kgsScope: 'KGS-1', description: 'Kıbrıs kültürü, tarihi eserler, gelenekler ve ortak miras' },
  { id: 'sos_hak_sorumluluk', subject: 'sosyal', name: 'Birey ve Vatandaş Olarak Hak ve Sorumluluklarım', kgsScope: 'KGS-1', description: 'Çocuk hakları, temel hak ve özgürlükler, vatandaşlık görevleri' },
  { id: 'sos_toplumsal_kurum', subject: 'sosyal', name: 'Toplumsal Kurumlar', kgsScope: 'KGS-1', description: 'Resmi kurumlar, sivil toplum kuruluşları ve toplumsal dayanışma' },
  { id: 'sos_ulke_konum', subject: 'sosyal', name: 'Ülkemizin Konumu', kgsScope: 'KGS-2', description: 'KKTC coğrafyası, harita okuma, yönler, iklim ve yeryüzü şekilleri' },
  { id: 'sos_ulke_yonetim', subject: 'sosyal', name: 'Ülkemizin Yönetimi', kgsScope: 'KGS-2', description: 'Demokrasi, cumhuriyet, merkezi ve yerel yönetimler, egemenlik' },
  { id: 'sos_uretim_paylasim', subject: 'sosyal', name: 'Ürettiklerimiz ve Paylaşımı', kgsScope: 'KGS-2', description: 'Üretim-dağıtım-tüketim, ekonomik faaliyetler, bütçe ve bilinçli tüketici' },
];

export const TOPICS_BY_ID: Record<string, TopicDef> = Object.fromEntries(
  TOPICS.map((t) => [t.id, t])
);

export function getTopicsForSubject(subject: SubjectId): TopicDef[] {
  return TOPICS.filter((t) => t.subject === subject);
}

export function getTopicName(topicId: string): string {
  return TOPICS_BY_ID[topicId]?.name ?? topicId;
}

export const TARGET_COLLEGES = [
  'Türk Maarif Koleji (TMK)',
  'Bülent Ecevit Anadolu Lisesi',
  'Gazimağusa Türk Maarif Koleji',
  '19 Mayıs Türk Maarif Koleji',
  'Güzelyurt Türk Maarif Koleji',
  'İskele Evkaf Türk Maarif Koleji',
  'Hala Sultan İlahiyat Koleji',
];
