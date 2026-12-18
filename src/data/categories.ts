import type { Category } from '@/types';

export const CATEGORIES: Category[] = [
  {
    id: 'pain',
    name: { ru: 'Обезболивающие', tk: 'Agyry aýyryjylar', en: 'Pain relief' },
    about: {
      ru: 'Применяется при головной, зубной и мышечной боли, а также для снижения температуры.',
      tk: 'Kelle, diş we myşsa agyrylarynda, şeýle hem gyzgyny peseltmek üçin ulanylýar.',
      en: 'Used for headache, toothache and muscle pain, and to reduce fever.',
    },
    color: '#f97316',
    keywords: ['боль', 'болит', 'голова', 'головная', 'зуб', 'температура', 'жар', 'мигрень', 'agyry', 'kelle', 'gyzgyn', 'pain', 'headache', 'fever', 'migraine'],
  },
  {
    id: 'cold',
    name: { ru: 'Простуда и грипп', tk: 'Dümew we gripp', en: 'Cold & flu' },
    about: {
      ru: 'Облегчает симптомы простуды и гриппа: насморк, кашель, боль в горле.',
      tk: 'Dümewiň we grippiň alamatlaryny ýeňilleşdirýär: burun akmasy, üsgülewük, bokurdak agyrysy.',
      en: 'Relieves cold and flu symptoms: runny nose, cough, sore throat.',
    },
    color: '#0ea5e9',
    keywords: ['простуда', 'грипп', 'насморк', 'кашель', 'горло', 'нос', 'орви', 'dümew', 'üsgülewük', 'bokurdak', 'burun', 'cold', 'flu', 'cough', 'throat', 'nose'],
  },
  {
    id: 'gi',
    name: { ru: 'Желудок и пищеварение', tk: 'Aşgazan we iýmit siňdiriş', en: 'Digestion' },
    about: {
      ru: 'Помогает при изжоге, вздутии, диарее и нарушениях пищеварения.',
      tk: 'Içi ýanmada, içi gopmada, içgeçmede we iýmit siňdiriş bozulmalarynda kömek edýär.',
      en: 'Helps with heartburn, bloating, diarrhea and digestive problems.',
    },
    color: '#84cc16',
    keywords: ['живот', 'желудок', 'изжога', 'диарея', 'понос', 'вздутие', 'отравление', 'aşgazan', 'garyn', 'içgeçme', 'stomach', 'diarrhea', 'heartburn', 'bloating'],
  },
  {
    id: 'allergy',
    name: { ru: 'Аллергия', tk: 'Allergiýa', en: 'Allergy' },
    about: {
      ru: 'Снимает проявления аллергии: зуд, чихание, слезотечение, сыпь.',
      tk: 'Allergiýanyň alamatlaryny aýyrýar: gijilewük, asgyrma, göz ýaşlama, döküntgi.',
      en: 'Relieves allergy symptoms: itching, sneezing, watery eyes, rash.',
    },
    color: '#a855f7',
    keywords: ['аллергия', 'зуд', 'крапивница', 'чихание', 'сыпь', 'allergiýa', 'gijilewük', 'allergy', 'itching', 'rash', 'hay fever'],
  },
  {
    id: 'antibiotics',
    name: { ru: 'Антибиотики', tk: 'Antibiotikler', en: 'Antibiotics' },
    about: {
      ru: 'Лечение бактериальных инфекций. Отпускаются по рецепту врача.',
      tk: 'Bakterial ýokançlyklary bejermek üçin. Lukmanyň resepti bilen berilýär.',
      en: 'Treat bacterial infections. Prescription only.',
    },
    color: '#ef4444',
    keywords: ['инфекция', 'ангина', 'антибиотик', 'бронхит', 'ýokançlyk', 'antibiotik', 'infection', 'antibiotic'],
  },
  {
    id: 'heart',
    name: { ru: 'Сердце и давление', tk: 'Ýürek we gan basyşy', en: 'Heart & pressure' },
    about: {
      ru: 'Препараты для контроля давления, работы сердца и уровня холестерина.',
      tk: 'Gan basyşyny, ýüregiň işini we holesteriniň derejesini gözegçilikde saklamak üçin.',
      en: 'Medicines for blood pressure, heart function and cholesterol control.',
    },
    color: '#e11d48',
    keywords: ['давление', 'сердце', 'гипертония', 'холестерин', 'basyş', 'ýürek', 'holesterin', 'pressure', 'heart', 'cholesterol', 'hypertension'],
  },
  {
    id: 'diabetes',
    name: { ru: 'Диабет', tk: 'Diabet', en: 'Diabetes' },
    about: {
      ru: 'Средства для контроля уровня сахара в крови.',
      tk: 'Gandaky şeker derejesini gözegçilikde saklamak üçin serişdeler.',
      en: 'Medicines to control blood sugar.',
    },
    color: '#6366f1',
    keywords: ['сахар', 'диабет', 'инсулин', 'глюкоза', 'şeker', 'diabet', 'insulin', 'sugar', 'diabetes'],
  },
  {
    id: 'vitamins',
    name: { ru: 'Витамины', tk: 'Witaminler', en: 'Vitamins' },
    about: {
      ru: 'Витамины и минералы для поддержки иммунитета и общего самочувствия.',
      tk: 'Immuniteti we umumy saglygy goldamak üçin witaminler we minerallar.',
      en: 'Vitamins and minerals to support immunity and wellbeing.',
    },
    color: '#eab308',
    keywords: ['витамин', 'иммунитет', 'усталость', 'магний', 'witamin', 'immunitet', 'ýadawlyk', 'vitamin', 'immunity', 'fatigue'],
  },
  {
    id: 'nerves',
    name: { ru: 'Нервы и сон', tk: 'Nerw we uky', en: 'Nerves & sleep' },
    about: {
      ru: 'Успокоительные средства, помогают при стрессе и нарушениях сна.',
      tk: 'Rahatlandyryjy serişdeler, stresde we uky bozulmalarynda kömek edýär.',
      en: 'Calming remedies that help with stress and sleep problems.',
    },
    color: '#14b8a6',
    keywords: ['стресс', 'сон', 'бессонница', 'тревога', 'нервы', 'uky', 'stress', 'aladalanma', 'sleep', 'anxiety', 'insomnia'],
  },
  {
    id: 'skin',
    name: { ru: 'Кожа и раны', tk: 'Deri we ýaralar', en: 'Skin & wounds' },
    about: {
      ru: 'Заживление ран и ожогов, уход за поврежденной кожей.',
      tk: 'Ýaralary we ýanyklary bitirmek, zeper ýeten derä ideg.',
      en: 'Healing of wounds and burns, care for damaged skin.',
    },
    color: '#f472b6',
    keywords: ['ожог', 'рана', 'кожа', 'герпес', 'царапина', 'ýara', 'deri', 'ýanyk', 'burn', 'wound', 'skin', 'herpes'],
  },
  {
    id: 'eyes',
    name: { ru: 'Глаза', tk: 'Gözler', en: 'Eyes' },
    about: {
      ru: 'Капли для увлажнения и снятия покраснения глаз.',
      tk: 'Gözleri çyglandyrmak we gyzarmany aýyrmak üçin damjalar.',
      en: 'Drops to moisturize and relieve eye redness.',
    },
    color: '#06b6d4',
    keywords: ['глаза', 'покраснение', 'сухость', 'göz', 'gyzarma', 'eye', 'eyes', 'redness'],
  },
  {
    id: 'antiseptic',
    name: { ru: 'Антисептики', tk: 'Antiseptikler', en: 'Antiseptics' },
    about: {
      ru: 'Обработка ран, порезов и дезинфекция.',
      tk: 'Ýaralary, kesikleri arassalamak we zyýansyzlandyrmak.',
      en: 'Wound and cut care, disinfection.',
    },
    color: '#10b981',
    keywords: ['дезинфекция', 'порез', 'антисептик', 'zyýansyzlandyrma', 'kesik', 'antiseptic', 'cut', 'disinfect'],
  },
  {
    id: 'kids',
    name: { ru: 'Детям', tk: 'Çagalar üçin', en: 'For kids' },
    about: {
      ru: 'Детские формы лекарств с удобной дозировкой.',
      tk: 'Amatly dozirowkaly çaga dermanlary.',
      en: 'Child-friendly forms with convenient dosing.',
    },
    color: '#fb7185',
    keywords: ['дети', 'детский', 'ребенок', 'малыш', 'çaga', 'bäbek', 'kids', 'child', 'baby'],
  },
  {
    id: 'devices',
    name: { ru: 'Медтехника', tk: 'Lukmançylyk enjamlary', en: 'Medical devices' },
    about: {
      ru: 'Приборы и изделия для домашней аптечки.',
      tk: 'Öý dermanhanasy üçin enjamlar we harytlar.',
      en: 'Devices and supplies for the home first-aid kit.',
    },
    color: '#64748b',
    keywords: ['тонометр', 'термометр', 'градусник', 'глюкометр', 'маска', 'бинт', 'enjam', 'termometr', 'device', 'thermometer', 'mask'],
  },
];

export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id);
