"""
Extract clickable PDF option hotspots, question crop boxes, and KKTC MEB
curriculum topic labels for ALL exams in data/exams.json (2016-2026).
Uses the visually verified answer keys from data/exams.json.
Outputs:
  - data/hotspots/<id>.json         (full exam hotspots for interactive PDF viewer)
  - data/hotspots_index.json        (compact 34-exam catalog + past-question index for client quiz engine)
"""

import json
import re
from pathlib import Path
import fitz

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
HOTSPOTS_DIR = DATA_DIR / "hotspots"
HOTSPOTS_DIR.mkdir(parents=True, exist_ok=True)

KEY_TO_SUBJECT = {
    "Türkçe": "turkce",
    "Fen ve Teknoloji": "fen",
    "Sosyal Bilgiler": "sosyal",
    "İngilizce": "ingilizce",
    "Matematik": "matematik",
}

LEGACY_TR_MAP = str.maketrans({
    "Ý": "İ", "ý": "ı",
    "Þ": "Ş", "þ": "ş",
    "Ð": "Ğ", "ð": "ğ",
})


def norm_text(s: str) -> str:
    return s.translate(LEGACY_TR_MAP)


TOPIC_RULES = {
    "turkce": [
        ("tr_sozcuk_anlam", ["eş anlam", "zıt anlam", "karşıt anlam", "eş sesli", "sesteş", "mecaz", "gerçek anlam", "terim anlam", "anlamdaş", "kelimesinin anlamı", "sözcüğünün anlamı"]),
        ("tr_deyim_atasozu", ["deyim", "atasöz", "özdeyiş"]),
        ("tr_yazim_noktalama", ["yazım yanlış", "büyük harf", "noktalama", "virgül", "kesme işareti", "soru işareti", "ünlem", "tırnak", "iki nokta", "hece", "alfabetik", "sözlük sırası", "satır sonu"]),
        ("tr_ekler_yapi", ["yapım eki", "çekim eki", "türemiş", "birleşik", "kök", "çoğul eki", "ek almış", "ünsüz yumuşa", "ünlü düşme", "ses olayı"]),
        ("tr_sozcuk_turleri", ["adıl", "zamir", "sıfat", "ön ad", "eylem", "fiil", "isim", "ad ", "adlar", "belirteç", "zarf", "edat", "bağlaç", "tekil", "çoğul", "özel ad", "cins ad", "somut", "soyut"]),
        ("tr_cumle_anlami", ["sebep", "neden-sonuç", "amaç-sonuç", "koşul", "karşılaştırma", "örneklendirme", "öznel", "nesnel", "abartma", "benzetme", "kişileştirme", "duygu", "anlatım", "kurallı", "devrik", "olumlu", "olumsuz", "soru cümlesi"]),
        ("tr_paragraf", ["ana fikir", "ana düşünce", "konusu", "başlık", "paragraf", "metne göre", "parçaya göre", "şiire göre", "hikaye", "masal", "fabl", "olay", "kahraman", "hangisine ulaşılamaz", "hangisi çıkarılamaz", "çıkarılabilir"]),
    ],
    "matematik": [
        ("mat_kesirler", ["kesir", "payda", "pay ", "bileşik kesir", "tam sayılı", "birim kesir", "çeyrek", "yarım", "sadeleştir", "genişlet"]),
        ("mat_ondalik_yuzde", ["ondalık", "yüzde", "%", "virgül", "onda bir", "yüzde bir", "binde bir"]),
        ("mat_zaman", ["saat", "dakika", "saniye", "takvim", "hafta", "yıl ", "ay ", "gün ", "zaman", "kronometre"]),
        ("mat_geometri_temel", ["nokta", "doğru parçası", "ışın", "paralel", "dik ", "kesişen"]),
        ("mat_aci_ucgen", ["açı", "derece", "°", "dar açı", "geniş açı", "dik açı", "üçgen", "ikizkenar", "eşkenar", "çeşitkenar"]),
        ("mat_dortgen_cisim", ["dörtgen", "kare", "dikdörtgen", "paralelkenar", "eşkenar dörtgen", "yamuk", "prizma", "küp", "silindir", "koni", "küre", "köşegen", "yüzey", "ayrıt"]),
        ("mat_cevre_alan", ["çevre", "alan", "cm²", "m²", "birimkare", "metrekare"]),
        ("mat_simetri_oruntu", ["simetri", "örüntü", "süsleme", "kural", "adım"]),
        ("mat_olcme", ["metre", "santimetre", "milimetre", "kilometre", "gram", "kilogram", "ton", "litre", "mililitre", "tart", "ağırlık", "kütle", "uzunluk", "sıvı", "tl", "lira", "kuruş", "para"]),
        ("mat_veri", ["grafik", "tablo", "sütun", "sıklık", "çetele", "ortalama", "veri"]),
        ("mat_dogal_sayilar", ["basamak", "bölük", "okunuşu", "rakam", "yuvarla", "en büyük", "en küçük", "doğal sayı", "sayı değeri", "basamak değeri", "milyon", "binler"]),
        ("mat_dort_islem", ["toplam", "fark", "çarpım", "bölüm", "kalan", "bölünen", "bölen", "işlem", "kaçtır", "kaç lira", "kaç tane", "katı", "fazlası", "eksiği"]),
    ],
    "ingilizce": [
        ("eng_unit1_wakeup", ["o'clock", "half past", "quarter", "morning", "afternoon", "evening", "breakfast", "lunch", "dinner", "wake up", "get up", "brush", "shower", "teeth", "milk", "bread", "cheese", "body", "head", "nose", "mouth", "arm", "leg", "routine", "time"]),
        ("eng_unit2_jobs", ["doctor", "teacher", "nurse", "pilot", "chef", "farmer", "police", "firefighter", "engineer", "dentist", "driver", "waiter", "hospital", "school", "bank", "supermarket", "restaurant", "mother", "father", "brother", "sister", "uncle", "aunt", "cousin", "between", "behind", "next to", "in front of", "under", "works", "job"]),
        ("eng_unit3_working", ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday", "sofa", "table", "chair", "bed", "wardrobe", "fridge", "kitchen", "room", "dishes", "homework", "chore", "clean", "rubbish", "always", "usually", "often", "sometimes", "never", "how often", "whose", "which", "when", "why", "where"]),
        ("eng_unit4_animals", ["animal", "lion", "tiger", "elephant", "giraffe", "monkey", "penguin", "whale", "shark", "snake", "rabbit", "horse", "cow", "sheep", "dog", "cat", "bird", "forest", "desert", "jungle", "ocean", "habitat", "can ", "can't", "could", "headache", "toothache", "cough", "cold", "flu", "fever", "ill", "because", "yesterday", "last ", "went", "ate", "played", "did ", "didn't"]),
    ],
    "fen": [
        ("fen_vucudum", ["sindirim", "solunum", "dolaşım", "boşaltım", "kalp", "akciğer", "mide", "bağırsak", "böbrek", "damar", "kan ", "iskelet", "kemik", "kas ", "eklem", "besin", "vitamin", "protein", "karbonhidrat", "yağ", "diş"]),
        ("fen_kuvvet_hareket", ["kuvvet", "hareket", "sürtünme", "dinamometre", "newton", "itme", "çekme", "mıknatıs", "yerçekimi", "hız", "yavaşla", "esnek"]),
        ("fen_madde", ["madde", "katı", "sıvı", "gaz", "erime", "donma", "buharlaşma", "yoğuşma", "kaynama", "ısı", "sıcaklık", "termometre", "genleşme", "büzülme", "hal değişimi", "karışım", "çözünme", "süzme", "mıknatısla ayırma", "kütle", "hacim"]),
        ("fen_isik_ses", ["ışık", "gölge", "saydam", "yarı saydam", "opak", "yansıma", "kırılma", "ayna", "ses ", "titreşim", "yankı", "desibel", "gürültü", "işitme"]),
        ("fen_canlilar", ["canlı", "bitki", "hayvan", "mantar", "mikroskobik", "omurgalı", "omurgasız", "memeli", "kuş", "sürüngen", "kurbağa", "balık", "çiçek", "kök", "gövde", "yaprak", "fotosentez", "besin zinciri", "ekosistem", "çevre kirliliği", "geri dönüşüm"]),
        ("fen_elektrik", ["elektrik", "devre", "pil", "ampul", "anahtar", "kablo", "iletken", "yalıtkan", "parlaklık", "seri", "paralel"]),
    ],
    "sosyal": [
        ("sos_kulturel_miras", ["kültür", "miras", "tarih", "gelenek", "görenek", "bayram", "el sanat", "halk oyun", "kıbrıs", "lefkoşa", "girne", "gazimağusa", "salamis", "bellapais", "selimiye", "büyük han", "müze", "eser", "anıt", "uygarlık"]),
        ("sos_hak_sorumluluk", ["hak ", "haklar", "sorumluluk", "çocuk hakları", "vatandaş", "özgürlük", "eşitlik", "anayasa", "kural", "saygı", "görev", "unicef"]),
        ("sos_toplumsal_kurum", ["kurum", "belediye", "okul", "hastane", "polis", "itfaiye", "sivil toplum", "dernek", "vakıf", "kızılay", "dayanışma", "yardımlaşma"]),
        ("sos_ulke_konum", ["harita", "yön", "pusula", "kuzey", "güney", "doğu", "batı", "akdeniz", "ada", "iklim", "bitki örtüsü", "dağ", "beşparmak", "trodos", "ova", "mesarya", "kıta", "okyanus", "ölçek", "kroki", "coğrafi", "konum", "komşu"]),
        ("sos_ulke_yonetim", ["yönetim", "cumhuriyet", "demokrasi", "meclis", "cumhurbaşkanı", "başbakan", "bakan", "seçim", "oy ", "muhtar", "kaymakam", "devlet", "egemenlik", "bağımsızlık", "bayrak", "marş"]),
        ("sos_uretim_paylasim", ["üretim", "tüketim", "dağıtım", "ekonomi", "tarım", "turizm", "sanayi", "ticaret", "ihracat", "ithalat", "meslek", "bütçe", "tasarruf", "tüketici", "israf", "vergi", "para"]),
    ],
}

DEFAULT_TOPIC = {
    "turkce": "tr_paragraf",
    "matematik": "mat_dort_islem",
    "ingilizce": "eng_unit1_wakeup",
    "fen": "fen_canlilar",
    "sosyal": "sos_kulturel_miras",
}


def classify_topic(subject: str, text: str) -> str:
    low = text.lower()
    best_topic = DEFAULT_TOPIC[subject]
    best_hits = 0
    for topic_id, keywords in TOPIC_RULES.get(subject, []):
        hits = sum(1 for kw in keywords if kw in low)
        if hits > best_hits:
            best_hits = hits
            best_topic = topic_id
    return best_topic


def detect_subject_header(page_text: str, session: int):
    up = norm_text(page_text).upper()
    if session == 1:
        if "TÜRKÇE TEST" in up or ("TÜRKÇE" in up[:120] and "FEN" not in up[:120]):
            return "turkce"
        if "FEN VE TEKNOLOJ" in up[:160] or "FEN BİLİM" in up[:160]:
            return "fen"
        if "SOSYAL BİLGİLER" in up[:160]:
            return "sosyal"
    else:
        if "İNGİLİZCE" in up[:160] or "INGILIZCE" in up[:160] or "ENGLISH" in up[:160]:
            return "ingilizce"
        if "MATEMATİK" in up[:160] or "MATEMATIK" in up[:160]:
            return "matematik"
    return None


def extract_pdf_questions(pdf_path: Path, session: int, keys_by_subject: dict):
    doc = fitz.open(str(pdf_path))
    subj_specs = [(s, len(ans)) for s, ans in keys_by_subject.items()]
    expected_counts = dict(subj_specs)

    current_subject = None
    last_qno_in_subject = 0
    raw_questions = []

    for pno in range(len(doc)):
        page = doc[pno]
        pw, ph = page.rect.width, page.rect.height
        page_text = norm_text(page.get_text("text"))

        if pno == 0:
            continue
        if pno == 1 and ("KOLEJLERE GİRİŞ" in page_text.upper() or "OTURUM" in page_text.upper() or len(page_text.strip()) < 120):
            if not any(h in page_text.upper() for h in ["TÜRKÇE TEST", "İNGİLİZCE TEST", "MATEMATİK TEST", "FEN VE TEKNOLOJİ TEST", "SOSYAL BİLGİLER TEST"]):
                continue

        blocks = page.get_text("dict")["blocks"]
        top_words = []
        for b in blocks:
            if b.get("type") != 0:
                continue
            for line in b["lines"]:
                ltxt = norm_text("".join(sp["text"] for sp in line["spans"])).strip()
                if ltxt and line["bbox"][1] < ph * 0.12:
                    top_words.append(ltxt)

        top_str = " ".join(top_words).upper()
        detected_subj = detect_subject_header(top_str, session)
        if detected_subj:
            if detected_subj != current_subject:
                current_subject = detected_subj
                last_qno_in_subject = 0
        elif current_subject is None:
            detected_subj = detect_subject_header(page_text, session)
            if detected_subj:
                current_subject = detected_subj
                last_qno_in_subject = 0

        if current_subject is None or current_subject not in expected_counts:
            continue

        words = page.get_text("words")
        norm_words = []
        for w in words:
            wt = norm_text(w[4]).strip()
            if wt:
                norm_words.append((w[0], w[1], w[2], w[3], wt, w[5], w[6], w[7]))
        norm_words.sort(key=lambda w: (round(w[1] / 5), w[0]))

        opt_markers = []
        q_markers = []

        for w in norm_words:
            x0, y0, x1, y1, wt, bno, lno, wno = w
            if y0 < ph * 0.055 or y1 > ph * 0.94:
                continue

            m_opt = re.match(r"^([A-D])\)(.*)$", wt)
            if not m_opt:
                m_opt2 = re.match(r"^([A-D])\.$", wt)
                if m_opt2 and x0 < pw * 0.80:
                    m_opt = m_opt2
            if m_opt:
                opt_markers.append({
                    "opt": m_opt.group(1),
                    "x0": x0, "y0": y0, "x1": x1, "y1": y1,
                })
                continue

            m_q = re.match(r"^(\d{1,2})([\)\.])(.*)$", wt)
            if m_q and x0 < pw * 0.16:
                qno = int(m_q.group(1))
                punct = m_q.group(2)
                rest = m_q.group(3)
                if rest and rest[0].isdigit():
                    continue
                if punct == "." and x0 > pw * 0.135 and last_qno_in_subject > 0 and qno < last_qno_in_subject:
                    continue
                max_q = expected_counts[current_subject]
                if 1 <= qno <= max_q:
                    if qno > last_qno_in_subject and qno <= last_qno_in_subject + 6:
                        if not any(q["qno"] == qno for q in q_markers):
                            q_markers.append({"qno": qno, "x0": x0, "y0": y0, "x1": x1, "y1": y1})
                            last_qno_in_subject = qno

        for idx in range(len(norm_words) - 1):
            w1, w2 = norm_words[idx], norm_words[idx + 1]
            if w1[4] in ("A", "B", "C", "D") and w2[4] == ")" and abs(w1[1] - w2[1]) < 4 and 0 <= w2[0] - w1[2] < 8:
                if ph * 0.055 <= w1[1] <= ph * 0.94:
                    opt_markers.append({
                        "opt": w1[4],
                        "x0": w1[0], "y0": w1[1], "x1": w2[2], "y1": w1[3],
                    })

        opt_markers.sort(key=lambda o: (o["y0"], o["x0"]))
        dedup_opts = []
        for o in opt_markers:
            if not any(abs(o["x0"] - d["x0"]) < 5 and abs(o["y0"] - d["y0"]) < 5 and o["opt"] == d["opt"] for d in dedup_opts):
                dedup_opts.append(o)
        opt_markers = dedup_opts
        q_markers.sort(key=lambda q: q["y0"])

        for qi, qm in enumerate(q_markers):
            y_start = qm["y0"] - 4
            y_end = q_markers[qi + 1]["y0"] - 4 if qi + 1 < len(q_markers) else ph * 0.95
            q_opts_raw = [o for o in opt_markers if y_start <= o["y0"] <= y_end]
            by_letter = {}
            for o in q_opts_raw:
                if o["opt"] not in by_letter:
                    by_letter[o["opt"]] = o

            options_pct = {}
            if by_letter:
                ordered = sorted(by_letter.values(), key=lambda o: (round(o["y0"] / 12), o["x0"]))
                for o in ordered:
                    same_row = [ot for ot in ordered if abs(ot["y0"] - o["y0"]) < 14 and ot["x0"] > o["x0"] + 15]
                    right_bound = min((ot["x0"] - 6 for ot in same_row), default=pw * 0.92)
                    below = [ot for ot in ordered if ot["y0"] > o["y0"] + 8 and abs(ot["x0"] - o["x0"]) < pw * 0.25]
                    bottom_bound = min((ot["y0"] - 2 for ot in below), default=min(y_end, o["y1"] + 34))

                    opt_words = [
                        w for w in norm_words
                        if w[0] >= o["x0"] - 3 and w[2] <= right_bound + 8
                        and w[1] >= o["y0"] - 4 and w[3] <= bottom_bound + 4
                    ]
                    if opt_words:
                        bx0 = min(w[0] for w in opt_words) - 4
                        by0 = min(w[1] for w in opt_words) - 2
                        bx1 = max(w[2] for w in opt_words) + 6
                        by1 = max(w[3] for w in opt_words) + 3
                    else:
                        bx0 = o["x0"] - 4
                        by0 = o["y0"] - 2
                        bx1 = min(right_bound, o["x1"] + pw * 0.14)
                        by1 = o["y1"] + 6

                    if bx1 - bx0 < pw * 0.10:
                        bx1 = min(right_bound, bx0 + pw * 0.10)
                    if by1 - by0 < ph * 0.022:
                        by1 = min(ph * 0.96, by0 + ph * 0.022)

                    bx0, by0 = max(0.0, bx0), max(0.0, by0)
                    bx1, by1 = min(pw, bx1), min(ph, by1)
                    options_pct[o["opt"]] = {
                        "top": f"{(by0 / ph) * 100:.2f}%",
                        "left": f"{(bx0 / pw) * 100:.2f}%",
                        "width": f"{((bx1 - bx0) / pw) * 100:.2f}%",
                        "height": f"{((by1 - by0) / ph) * 100:.2f}%",
                    }

            q_words = [w for w in norm_words if y_start <= w[1] <= y_end]
            q_text = " ".join(w[4] for w in q_words)
            if q_words:
                qx0 = min(max(0.0, min(w[0] for w in q_words) - 10), pw * 0.07)
                qy0 = max(0.0, min(w[1] for w in q_words) - 8)
                qx1 = max(min(pw, max(w[2] for w in q_words) + 12), pw * 0.93)
                qy1 = min(ph, max(w[3] for w in q_words) + 10)
                qbox = {
                    "top": f"{(qy0 / ph) * 100:.2f}%",
                    "left": f"{(qx0 / pw) * 100:.2f}%",
                    "width": f"{((qx1 - qx0) / pw) * 100:.2f}%",
                    "height": f"{((qy1 - qy0) / ph) * 100:.2f}%",
                }
            else:
                qbox = {
                    "top": f"{max(0, (y_start / ph) * 100):.2f}%",
                    "left": "5.00%",
                    "width": "90.00%",
                    "height": f"{min(40, ((y_end - y_start) / ph) * 100):.2f}%",
                }

            raw_questions.append({
                "subject": current_subject,
                "subjectQuestionNo": qm["qno"],
                "page": pno + 1,
                "options": options_pct,
                "questionBox": qbox,
                "snippet": q_text[:180],
                "topic": classify_topic(current_subject, q_text),
            })

    by_subj_no = {}
    for rq in raw_questions:
        key = (rq["subject"], rq["subjectQuestionNo"])
        if key not in by_subj_no or len(rq["options"]) > len(by_subj_no[key]["options"]):
            by_subj_no[key] = rq

    final_questions = []
    global_id = 1
    full4 = 0
    for subj, key_str in keys_by_subject.items():
        last_page = 3
        for idx, correct in enumerate(key_str):
            qno = idx + 1
            rq = by_subj_no.get((subj, qno))
            if rq:
                last_page = rq["page"]
                if len(rq["options"]) == 4:
                    full4 += 1
                final_questions.append({
                    "question_id": global_id,
                    "subject": subj,
                    "subjectQuestionNo": qno,
                    "page": rq["page"],
                    "correct_option": correct,
                    "topic": rq["topic"],
                    "questionBox": rq["questionBox"],
                    "options": rq["options"],
                })
            else:
                final_questions.append({
                    "question_id": global_id,
                    "subject": subj,
                    "subjectQuestionNo": qno,
                    "page": last_page,
                    "correct_option": correct,
                    "topic": DEFAULT_TOPIC[subj],
                    "questionBox": {"top": "10.00%", "left": "5.00%", "width": "90.00%", "height": "35.00%"},
                    "options": {},
                })
            global_id += 1

    return final_questions, len(doc), full4


def main():
    raw = json.load(open(DATA_DIR / "exams.json", encoding="utf-8"))
    exams = raw["exams"]
    catalog = []
    past_index = []
    total_q = 0
    total_full4 = 0

    for e in sorted(exams, key=lambda x: (-x["year"], -x["basamak"], x["oturum"])):
        exam_id = e["id"]
        pdf_rel = e["pdf"]
        pdf_path = ROOT / pdf_rel
        if not pdf_path.exists() or not e.get("keys"):
            print(f"SKIP {exam_id}: pdf={pdf_path.exists()} keys={bool(e.get('keys'))}")
            continue

        keys_by_subject = {}
        for tr_name, key_str in e["keys"].items():
            sid = KEY_TO_SUBJECT[tr_name]
            keys_by_subject[sid] = key_str

        questions, num_pages, full4 = extract_pdf_questions(pdf_path, e["oturum"], keys_by_subject)
        kgs_type = f"KGS-{e['basamak']}"
        title = f"{kgs_type} · {e['year']} · {e['oturum']}. Oturum"
        subjects = list(keys_by_subject.keys())
        cov = round((full4 / max(len(questions), 1)) * 100, 1)

        exam_payload = {
            "examId": exam_id,
            "title": title,
            "year": e["year"],
            "kgsType": kgs_type,
            "session": e["oturum"],
            "durationMinutes": 90,
            "pdfFilename": pdf_rel,
            "answerKeyFilename": e.get("answerSheet"),
            "numPages": num_pages,
            "subjects": subjects,
            "questions": questions,
        }

        with open(HOTSPOTS_DIR / f"{exam_id}.json", "w", encoding="utf-8") as f:
            json.dump(exam_payload, f, ensure_ascii=False, separators=(",", ":"))

        catalog.append({
            "examId": exam_id,
            "title": title,
            "year": e["year"],
            "kgsType": kgs_type,
            "session": e["oturum"],
            "durationMinutes": 90,
            "filename": pdf_rel,
            "answerKeyFilename": e.get("answerSheet"),
            "numPages": num_pages,
            "subjects": subjects,
            "isMapped": True,
            "questionCount": len(questions),
            "hotspotCoverage": cov,
        })

        for q in questions:
            if len(q["options"]) >= 2 and q.get("questionBox"):
                past_index.append({
                    "e": exam_id,
                    "t": title,
                    "f": pdf_rel,
                    "id": q["question_id"],
                    "s": q["subject"],
                    "n": q["subjectQuestionNo"],
                    "p": q["page"],
                    "c": q["correct_option"],
                    "k": q["topic"],
                    "b": q["questionBox"],
                })

        total_q += len(questions)
        total_full4 += full4
        print(f"{exam_id:10} | {title:28} | Q={len(questions):2} | Full4={full4:2} ({cov:5.1f}%) | p={num_pages:2}")

    with open(DATA_DIR / "hotspots_index.json", "w", encoding="utf-8") as f:
        json.dump({"catalog": catalog, "pastQuestions": past_index}, f, ensure_ascii=False, separators=(",", ":"))

    print("-" * 74)
    print(f"DONE: {len(catalog)}/34 exams | {total_q} questions | {total_full4} full-4 hotspots ({total_full4/total_q*100:.1f}%) | index={len(past_index)} cropped questions")


if __name__ == "__main__":
    main()
