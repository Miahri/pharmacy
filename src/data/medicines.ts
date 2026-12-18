import type { Form, Medicine, PackUnit } from '@/types';

type Row = [
  id: string,
  name: string,
  nameRu: string,
  inn: string,
  innRu: string,
  form: Form,
  dose: string,
  count: number,
  unit: PackUnit,
  manufacturer: string,
  country: string,
  category: string,
  rx: 0 | 1,
  price: number,
  avail: number,
  popularity: number,
];

// Demo catalogue. Prices are in manats (TMT) and are illustrative only.
const ROWS: Row[] = [
  // Pain relief
  ['paracetamol-500', 'Paracetamol', 'Парацетамол', 'Paracetamol', 'Парацетамол', 'tablets', '500 mg', 20, 'pcs', 'Köpetdag Farm', 'TM', 'pain', 0, 4.5, 0.97, 98],
  ['panadol', 'Panadol', 'Панадол', 'Paracetamol', 'Парацетамол', 'tablets', '500 mg', 12, 'pcs', 'GSK', 'GB', 'pain', 0, 18.9, 0.8, 80],
  ['efferalgan', 'Efferalgan', 'Эффералган', 'Paracetamol', 'Парацетамол', 'effervescent', '500 mg', 16, 'pcs', 'UPSA', 'FR', 'pain', 0, 26.5, 0.6, 55],
  ['ibuprofen-400', 'Ibuprofen', 'Ибупрофен', 'Ibuprofen', 'Ибупрофен', 'tablets', '400 mg', 20, 'pcs', 'Polpharma', 'PL', 'pain', 0, 7.8, 0.92, 85],
  ['nurofen', 'Nurofen', 'Нурофен', 'Ibuprofen', 'Ибупрофен', 'tablets', '200 mg', 20, 'pcs', 'Reckitt', 'GB', 'pain', 0, 24.0, 0.78, 90],
  ['mig-400', 'MIG 400', 'МИГ 400', 'Ibuprofen', 'Ибупрофен', 'tablets', '400 mg', 20, 'pcs', 'Berlin-Chemie', 'DE', 'pain', 0, 21.4, 0.55, 40],
  ['ketanov', 'Ketanov', 'Кетанов', 'Ketorolac', 'Кеторолак', 'tablets', '10 mg', 20, 'pcs', 'Sun Pharma', 'IN', 'pain', 1, 14.2, 0.7, 70],
  ['ketorol', 'Ketorol', 'Кеторол', 'Ketorolac', 'Кеторолак', 'tablets', '10 mg', 20, 'pcs', 'Dr. Reddy’s', 'IN', 'pain', 1, 12.6, 0.72, 66],
  ['nimesil', 'Nimesil', 'Нимесил', 'Nimesulide', 'Нимесулид', 'sachet', '100 mg', 9, 'pcs', 'Berlin-Chemie', 'DE', 'pain', 1, 32.0, 0.62, 60],
  ['nise', 'Nise', 'Найз', 'Nimesulide', 'Нимесулид', 'tablets', '100 mg', 20, 'pcs', 'Dr. Reddy’s', 'IN', 'pain', 1, 13.5, 0.75, 58],
  ['no-spa', 'No-Spa', 'Но-шпа', 'Drotaverine', 'Дротаверин', 'tablets', '40 mg', 24, 'pcs', 'Sanofi', 'HU', 'pain', 0, 19.8, 0.85, 88],
  ['drotaverine', 'Drotaverine', 'Дротаверин', 'Drotaverine', 'Дротаверин', 'tablets', '40 mg', 20, 'pcs', 'Köpetdag Farm', 'TM', 'pain', 0, 5.2, 0.9, 62],

  // Cold & flu
  ['coldrex', 'Coldrex MaxGrip', 'Колдрекс МаксГрипп', 'Paracetamol + Phenylephrine', 'Парацетамол + Фенилэфрин', 'powder', 'lemon', 10, 'pcs', 'Perrigo', 'GB', 'cold', 0, 38.0, 0.6, 72],
  ['theraflu', 'Theraflu', 'Терафлю', 'Paracetamol + Pheniramine', 'Парацетамол + Фенирамин', 'powder', 'lemon', 10, 'pcs', 'GSK', 'CH', 'cold', 0, 41.5, 0.58, 76],
  ['fervex', 'Fervex', 'Фервекс', 'Paracetamol + Pheniramine', 'Парацетамол + Фенирамин', 'powder', 'raspberry', 8, 'pcs', 'UPSA', 'FR', 'cold', 0, 36.0, 0.5, 50],
  ['acc-200', 'ACC', 'АЦЦ', 'Acetylcysteine', 'Ацетилцистеин', 'effervescent', '200 mg', 20, 'pcs', 'Sandoz', 'DE', 'cold', 0, 27.9, 0.8, 74],
  ['fluimucil', 'Fluimucil', 'Флуимуцил', 'Acetylcysteine', 'Ацетилцистеин', 'effervescent', '600 mg', 10, 'pcs', 'Zambon', 'IT', 'cold', 0, 34.5, 0.45, 38],
  ['lasolvan', 'Lazolvan', 'Лазолван', 'Ambroxol', 'Амброксол', 'syrup', '15 mg/5 ml', 100, 'ml', 'Sanofi', 'DE', 'cold', 0, 29.0, 0.66, 64],
  ['ambroxol', 'Ambroxol', 'Амброксол', 'Ambroxol', 'Амброксол', 'tablets', '30 mg', 20, 'pcs', 'Hemofarm', 'RS', 'cold', 0, 6.4, 0.88, 52],
  ['otrivin', 'Otrivin', 'Отривин', 'Xylometazoline', 'Ксилометазолин', 'spray', '0.1%', 10, 'ml', 'GSK', 'CH', 'cold', 0, 22.5, 0.75, 70],
  ['rinonorm', 'Rinonorm', 'Ринонорм', 'Xylometazoline', 'Ксилометазолин', 'spray', '0.1%', 15, 'ml', 'Teva', 'DE', 'cold', 0, 11.8, 0.7, 44],
  ['strepsils', 'Strepsils', 'Стрепсилс', 'Amylmetacresol', 'Амилметакрезол', 'lozenges', 'honey-lemon', 24, 'pcs', 'Reckitt', 'GB', 'cold', 0, 25.0, 0.82, 68],
  ['tantum-verde', 'Tantum Verde', 'Тантум Верде', 'Benzydamine', 'Бензидамин', 'spray', '0.255 mg/dose', 30, 'ml', 'Angelini', 'IT', 'cold', 0, 39.0, 0.55, 54],
  ['arbidol', 'Arbidol', 'Арбидол', 'Umifenovir', 'Умифеновир', 'capsules', '100 mg', 10, 'pcs', 'Pharmstandard', 'RU', 'cold', 0, 33.0, 0.6, 58],

  // Digestion
  ['omeprazole', 'Omeprazole', 'Омепразол', 'Omeprazole', 'Омепразол', 'capsules', '20 mg', 30, 'pcs', 'Abdi İbrahim', 'TR', 'gi', 0, 9.6, 0.9, 70],
  ['omez', 'Omez', 'Омез', 'Omeprazole', 'Омепразол', 'capsules', '20 mg', 30, 'pcs', 'Dr. Reddy’s', 'IN', 'gi', 0, 19.0, 0.74, 60],
  ['mezim', 'Mezim forte', 'Мезим форте', 'Pancreatin', 'Панкреатин', 'tablets', '3500 IU', 20, 'pcs', 'Berlin-Chemie', 'DE', 'gi', 0, 16.5, 0.84, 72],
  ['creon', 'Creon 10000', 'Креон 10000', 'Pancreatin', 'Панкреатин', 'capsules', '10000 IU', 20, 'pcs', 'Abbott', 'DE', 'gi', 0, 48.0, 0.22, 56],
  ['pancreatin', 'Pancreatin', 'Панкреатин', 'Pancreatin', 'Панкреатин', 'tablets', '25 IU', 50, 'pcs', 'Köpetdag Farm', 'TM', 'gi', 0, 5.9, 0.9, 46],
  ['imodium', 'Imodium', 'Имодиум', 'Loperamide', 'Лоперамид', 'capsules', '2 mg', 6, 'pcs', 'Kenvue', 'BE', 'gi', 0, 21.0, 0.7, 50],
  ['loperamide', 'Loperamide', 'Лоперамид', 'Loperamide', 'Лоперамид', 'capsules', '2 mg', 20, 'pcs', 'Hemofarm', 'RS', 'gi', 0, 4.8, 0.86, 44],
  ['smecta', 'Smecta', 'Смекта', 'Diosmectite', 'Диосмектит', 'sachet', '3 g', 10, 'pcs', 'Ipsen', 'FR', 'gi', 0, 26.0, 0.8, 78],
  ['activated-charcoal', 'Activated charcoal', 'Активированный уголь', 'Activated charcoal', 'Активированный уголь', 'tablets', '250 mg', 10, 'pcs', 'Köpetdag Farm', 'TM', 'gi', 0, 1.6, 0.98, 66],
  ['espumisan', 'Espumisan', 'Эспумизан', 'Simethicone', 'Симетикон', 'capsules', '40 mg', 25, 'pcs', 'Berlin-Chemie', 'DE', 'gi', 0, 24.0, 0.68, 48],

  // Allergy
  ['loratadine', 'Loratadine', 'Лоратадин', 'Loratadine', 'Лоратадин', 'tablets', '10 mg', 10, 'pcs', 'Köpetdag Farm', 'TM', 'allergy', 0, 3.9, 0.92, 60],
  ['claritin', 'Claritin', 'Кларитин', 'Loratadine', 'Лоратадин', 'tablets', '10 mg', 10, 'pcs', 'Bayer', 'BE', 'allergy', 0, 23.0, 0.66, 52],
  ['zyrtec', 'Zyrtec', 'Зиртек', 'Cetirizine', 'Цетиризин', 'tablets', '10 mg', 7, 'pcs', 'UCB', 'CH', 'allergy', 0, 27.5, 0.6, 58],
  ['cetrin', 'Cetrin', 'Цетрин', 'Cetirizine', 'Цетиризин', 'tablets', '10 mg', 20, 'pcs', 'Dr. Reddy’s', 'IN', 'allergy', 0, 12.4, 0.8, 54],
  ['erius', 'Erius', 'Эриус', 'Desloratadine', 'Дезлоратадин', 'tablets', '5 mg', 10, 'pcs', 'Organon', 'BE', 'allergy', 0, 44.0, 0.18, 40],
  ['suprastin', 'Suprastin', 'Супрастин', 'Chloropyramine', 'Хлоропирамин', 'tablets', '25 mg', 20, 'pcs', 'Egis', 'HU', 'allergy', 0, 14.5, 0.82, 62],

  // Antibiotics
  ['amoxicillin', 'Amoxicillin', 'Амоксициллин', 'Amoxicillin', 'Амоксициллин', 'capsules', '500 mg', 16, 'pcs', 'Hemofarm', 'RS', 'antibiotics', 1, 9.8, 0.85, 64],
  ['flemoxin', 'Flemoxin Solutab', 'Флемоксин Солютаб', 'Amoxicillin', 'Амоксициллин', 'tablets', '500 mg', 20, 'pcs', 'Astellas', 'NL', 'antibiotics', 1, 38.0, 0.0, 60],
  ['augmentin', 'Augmentin', 'Аугментин', 'Amoxicillin + Clavulanic acid', 'Амоксициллин + Клавулановая кислота', 'tablets', '875/125 mg', 14, 'pcs', 'GSK', 'GB', 'antibiotics', 1, 52.0, 0.5, 70],
  ['amoxiclav', 'Amoxiclav', 'Амоксиклав', 'Amoxicillin + Clavulanic acid', 'Амоксициллин + Клавулановая кислота', 'tablets', '875/125 mg', 14, 'pcs', 'Sandoz', 'SI', 'antibiotics', 1, 41.0, 0.6, 62],
  ['sumamed', 'Sumamed', 'Сумамед', 'Azithromycin', 'Азитромицин', 'tablets', '500 mg', 3, 'pcs', 'Teva', 'HR', 'antibiotics', 1, 36.5, 0.62, 66],
  ['azithromycin', 'Azithromycin', 'Азитромицин', 'Azithromycin', 'Азитромицин', 'capsules', '500 mg', 3, 'pcs', 'Nobel İlaç', 'TR', 'antibiotics', 1, 12.9, 0.8, 52],
  ['ciprolet', 'Ciprolet', 'Ципролет', 'Ciprofloxacin', 'Ципрофлоксацин', 'tablets', '500 mg', 10, 'pcs', 'Dr. Reddy’s', 'IN', 'antibiotics', 1, 15.8, 0.7, 40],
  ['suprax', 'Suprax', 'Супракс', 'Cefixime', 'Цефиксим', 'capsules', '400 mg', 6, 'pcs', 'Astellas', 'IT', 'antibiotics', 1, 72.0, 0.15, 36],

  // Heart & pressure
  ['amlodipine', 'Amlodipine', 'Амлодипин', 'Amlodipine', 'Амлодипин', 'tablets', '5 mg', 30, 'pcs', 'KRKA', 'SI', 'heart', 1, 8.2, 0.9, 60],
  ['norvasc', 'Norvasc', 'Норваск', 'Amlodipine', 'Амлодипин', 'tablets', '5 mg', 30, 'pcs', 'Pfizer', 'US', 'heart', 1, 46.0, 0.35, 34],
  ['lisinopril', 'Lisinopril', 'Лизиноприл', 'Lisinopril', 'Лизиноприл', 'tablets', '10 mg', 30, 'pcs', 'Gedeon Richter', 'HU', 'heart', 1, 9.4, 0.86, 50],
  ['enalapril', 'Enalapril', 'Эналаприл', 'Enalapril', 'Эналаприл', 'tablets', '10 mg', 20, 'pcs', 'Köpetdag Farm', 'TM', 'heart', 1, 3.6, 0.94, 56],
  ['concor', 'Concor', 'Конкор', 'Bisoprolol', 'Бисопролол', 'tablets', '5 mg', 30, 'pcs', 'Merck', 'DE', 'heart', 1, 31.0, 0.7, 62],
  ['atoris', 'Atoris', 'Аторис', 'Atorvastatin', 'Аторвастатин', 'tablets', '20 mg', 30, 'pcs', 'KRKA', 'SI', 'heart', 1, 39.5, 0.64, 48],
  ['cardiomagnyl', 'Cardiomagnyl', 'Кардиомагнил', 'Acetylsalicylic acid + Magnesium', 'Ацетилсалициловая кислота + Магний', 'tablets', '75 mg', 30, 'pcs', 'Takeda', 'JP', 'heart', 0, 17.5, 0.82, 68],
  ['aspirin-cardio', 'Aspirin Cardio', 'Аспирин Кардио', 'Acetylsalicylic acid', 'Ацетилсалициловая кислота', 'tablets', '100 mg', 28, 'pcs', 'Bayer', 'DE', 'heart', 0, 22.0, 0.66, 50],

  // Diabetes
  ['metformin', 'Metformin', 'Метформин', 'Metformin', 'Метформин', 'tablets', '850 mg', 60, 'pcs', 'Abdi İbrahim', 'TR', 'diabetes', 1, 11.5, 0.88, 58],
  ['glucophage', 'Glucophage', 'Глюкофаж', 'Metformin', 'Метформин', 'tablets', '850 mg', 60, 'pcs', 'Merck', 'FR', 'diabetes', 1, 28.0, 0.6, 54],
  ['siofor', 'Siofor', 'Сиофор', 'Metformin', 'Метформин', 'tablets', '1000 mg', 60, 'pcs', 'Berlin-Chemie', 'DE', 'diabetes', 1, 32.5, 0.5, 42],
  ['diabeton', 'Diabeton MR', 'Диабетон МВ', 'Gliclazide', 'Гликлазид', 'tablets', '60 mg', 30, 'pcs', 'Servier', 'FR', 'diabetes', 1, 45.0, 0.42, 40],
  ['lantus', 'Lantus SoloStar', 'Лантус СолоСтар', 'Insulin glargine', 'Инсулин гларгин', 'injection', '100 IU/ml', 5, 'pcs', 'Sanofi', 'DE', 'diabetes', 1, 265.0, 0.0, 44],

  // Vitamins
  ['vitamin-c', 'Vitamin C 1000', 'Витамин C 1000', 'Ascorbic acid', 'Аскорбиновая кислота', 'effervescent', '1000 mg', 20, 'pcs', 'Abdi İbrahim', 'TR', 'vitamins', 0, 13.0, 0.9, 70],
  ['aquadetrim', 'Aquadetrim', 'Аквадетрим', 'Cholecalciferol (D3)', 'Колекальциферол (D3)', 'drops', '15000 IU/ml', 10, 'ml', 'Medana', 'PL', 'vitamins', 0, 21.5, 0.72, 66],
  ['magne-b6', 'Magne B6', 'Магне B6', 'Magnesium + Pyridoxine', 'Магний + Пиридоксин', 'tablets', '470 mg', 50, 'pcs', 'Sanofi', 'FR', 'vitamins', 0, 42.0, 0.62, 64],
  ['complivit', 'Complivit', 'Компливит', 'Multivitamins', 'Поливитамины', 'tablets', '—', 60, 'pcs', 'Pharmstandard', 'RU', 'vitamins', 0, 19.9, 0.76, 50],
  ['supradyn', 'Supradyn', 'Супрадин', 'Multivitamins', 'Поливитамины', 'effervescent', '—', 10, 'pcs', 'Bayer', 'CH', 'vitamins', 0, 34.0, 0.48, 46],
  ['omega-3', 'Omega-3 Fish oil', 'Омега-3 Рыбий жир', 'Omega-3', 'Омега-3', 'capsules', '1000 mg', 60, 'pcs', 'Solgar', 'US', 'vitamins', 0, 58.0, 0.38, 42],

  // Nerves & sleep
  ['glycine', 'Glycine', 'Глицин', 'Glycine', 'Глицин', 'tablets', '100 mg', 50, 'pcs', 'Biotiki', 'RU', 'nerves', 0, 5.5, 0.9, 62],
  ['novo-passit', 'Novo-Passit', 'Ново-Пассит', 'Herbal extracts', 'Растительные экстракты', 'syrup', '—', 200, 'ml', 'Teva', 'CZ', 'nerves', 0, 44.0, 0.5, 52],
  ['valerian', 'Valerian extract', 'Валерианы экстракт', 'Valerian', 'Валериана', 'tablets', '20 mg', 50, 'pcs', 'Köpetdag Farm', 'TM', 'nerves', 0, 3.2, 0.92, 58],
  ['afobazol', 'Afobazol', 'Афобазол', 'Fabomotizole', 'Фабомотизол', 'tablets', '10 mg', 60, 'pcs', 'Pharmstandard', 'RU', 'nerves', 0, 37.0, 0.44, 44],

  // Skin
  ['bepanthen', 'Bepanthen', 'Бепантен', 'Dexpanthenol', 'Декспантенол', 'ointment', '5%', 30, 'g', 'Bayer', 'DE', 'skin', 0, 36.0, 0.74, 68],
  ['panthenol-spray', 'Panthenol spray', 'Пантенол спрей', 'Dexpanthenol', 'Декспантенол', 'spray', '5%', 130, 'g', 'Abdi İbrahim', 'TR', 'skin', 0, 24.5, 0.7, 56],
  ['levomekol', 'Levomekol', 'Левомеколь', 'Chloramphenicol + Methyluracil', 'Хлорамфеникол + Метилурацил', 'ointment', '—', 40, 'g', 'Nizhpharm', 'RU', 'skin', 0, 9.9, 0.84, 54],
  ['zovirax', 'Zovirax', 'Зовиракс', 'Aciclovir', 'Ацикловир', 'cream', '5%', 2, 'g', 'GSK', 'GB', 'skin', 0, 29.0, 0.52, 40],
  ['aciclovir', 'Aciclovir', 'Ацикловир', 'Aciclovir', 'Ацикловир', 'cream', '5%', 5, 'g', 'Köpetdag Farm', 'TM', 'skin', 0, 4.4, 0.86, 44],
  ['traumeel', 'Traumeel S', 'Траумель С', 'Herbal complex', 'Растительный комплекс', 'gel', '—', 50, 'g', 'Heel', 'DE', 'skin', 0, 47.0, 0.4, 38],

  // Eyes
  ['visine', 'Visine Classic', 'Визин Классический', 'Tetryzoline', 'Тетризолин', 'drops', '0.05%', 15, 'ml', 'Kenvue', 'US', 'eyes', 0, 26.0, 0.66, 48],
  ['systane', 'Systane Ultra', 'Систейн Ультра', 'Lubricant eye drops', 'Увлажняющие капли', 'drops', '—', 10, 'ml', 'Alcon', 'US', 'eyes', 0, 55.0, 0.3, 36],
  ['taufon', 'Taufon', 'Тауфон', 'Taurine', 'Таурин', 'drops', '4%', 10, 'ml', 'Pharmstandard', 'RU', 'eyes', 0, 12.0, 0.7, 40],

  // Antiseptics
  ['chlorhexidine', 'Chlorhexidine', 'Хлоргексидин', 'Chlorhexidine', 'Хлоргексидин', 'solution', '0.05%', 100, 'ml', 'Köpetdag Farm', 'TM', 'antiseptic', 0, 2.8, 0.96, 60],
  ['miramistin', 'Miramistin', 'Мирамистин', 'Miramistin', 'Мирамистин', 'spray', '0.01%', 150, 'ml', 'Infamed', 'RU', 'antiseptic', 0, 34.0, 0.6, 58],
  ['hydrogen-peroxide', 'Hydrogen peroxide', 'Перекись водорода', 'Hydrogen peroxide', 'Перекись водорода', 'solution', '3%', 100, 'ml', 'Köpetdag Farm', 'TM', 'antiseptic', 0, 1.9, 0.97, 50],
  ['iodine', 'Iodine solution', 'Йод', 'Iodine', 'Йод', 'solution', '5%', 10, 'ml', 'Köpetdag Farm', 'TM', 'antiseptic', 0, 2.2, 0.95, 42],

  // Kids
  ['nurofen-kids', 'Nurofen for children', 'Нурофен для детей', 'Ibuprofen', 'Ибупрофен', 'syrup', '100 mg/5 ml', 100, 'ml', 'Reckitt', 'GB', 'kids', 0, 29.5, 0.72, 74],
  ['calpol', 'Calpol', 'Калпол', 'Paracetamol', 'Парацетамол', 'syrup', '120 mg/5 ml', 100, 'ml', 'Johnson & Johnson', 'GB', 'kids', 0, 24.0, 0.6, 62],
  ['aqualor-baby', 'Aqualor Baby', 'Аквалор Беби', 'Sea water', 'Морская вода', 'drops', '—', 15, 'ml', 'Aqualor', 'FR', 'kids', 0, 31.0, 0.46, 46],
  ['bobotic', 'Bobotic', 'Боботик', 'Simethicone', 'Симетикон', 'drops', '66.66 mg/ml', 30, 'ml', 'Medana', 'PL', 'kids', 0, 23.5, 0.54, 44],

  // Devices
  ['thermometer', 'Digital thermometer', 'Термометр электронный', 'Device', 'Изделие', 'device', '—', 1, 'pcs', 'Microlife', 'CH', 'devices', 0, 35.0, 0.76, 58],
  ['tonometer', 'Omron M2 Basic', 'Тонометр Omron M2 Basic', 'Device', 'Изделие', 'device', '—', 1, 'pcs', 'Omron', 'JP', 'devices', 0, 320.0, 0.2, 52],
  ['glucometer-strips', 'Accu-Chek Active strips', 'Тест-полоски Accu-Chek Active', 'Device', 'Изделие', 'device', '—', 50, 'pcs', 'Roche', 'DE', 'devices', 0, 96.0, 0.34, 46],
  ['masks', 'Medical masks', 'Маски медицинские', 'Device', 'Изделие', 'device', '—', 50, 'pcs', 'Köpetdag Farm', 'TM', 'devices', 0, 12.0, 0.9, 50],
  ['bandage', 'Elastic bandage', 'Бинт эластичный', 'Device', 'Изделие', 'device', '10 cm × 1.5 m', 1, 'pcs', 'Hartmann', 'DE', 'devices', 0, 9.5, 0.8, 34],
];

export const MEDICINES: Medicine[] = ROWS.map((r) => ({
  id: r[0],
  name: r[1],
  nameRu: r[2],
  inn: r[3],
  innRu: r[4],
  form: r[5],
  dose: r[6],
  packCount: r[7],
  packUnit: r[8],
  manufacturer: r[9],
  country: r[10],
  category: r[11],
  rx: r[12] === 1,
  basePrice: r[13],
  avail: r[14],
  popularity: r[15],
}));

const byId = new Map(MEDICINES.map((m) => [m.id, m]));
export const medById = (id: string) => byId.get(id);

/** Same active substance, different product. */
export const analogsOf = (m: Medicine) =>
  m.inn === 'Device' || m.inn === 'Multivitamins' || m.inn.startsWith('Herbal')
    ? []
    : MEDICINES.filter((x) => x.id !== m.id && x.inn === m.inn);
