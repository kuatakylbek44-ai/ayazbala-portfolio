import type { Language } from '../i18n/translations'

export type ProjectCategory = 'apps' | 'education' | 'business' | 'personal'

export type Project = {
  id: string
  name: string
  accent: string
  category: ProjectCategory
  url: string
  description: Record<Language, string>
  label: Record<Language, string>
  features: Record<Language, string[]>
  cover: 'study' | 'laptop' | 'teacher' | 'kids' | 'resort' | 'code' | 'media' | 'ml' | 'birthday' | 'portfolio'
}

export const projects: Project[] = [
  {
    id: 'aqyl-study',
    name: 'AQYL Study',
    accent: '#a78bfa',
    category: 'apps',
    url: 'https://kuatakylbek44-ai.github.io/aqyl-study-pages/',
    label: { kk: 'Жеке оқу кеңістігі', ru: 'Учебное пространство', en: 'Study dashboard' },
    description: {
      kk: 'Сабақ кестесі, тапсырмалар мен бағаларды бір жерге жинайтын жеке оқу кеңістігі.',
      ru: 'Личное учебное пространство с расписанием, заданиями, оценками и расчётом GPA.',
      en: 'A personal study space for schedules, assignments, grades and GPA calculations.',
    },
    features: { kk: ['Сабақ кестесі', 'GPA есебі'], ru: ['Расписание', 'Расчёт GPA'], en: ['Schedules', 'GPA calculator'] },
    cover: 'study',
  },
  {
    id: 'nout-superman',
    name: 'Nout Superman',
    accent: '#38bdf8',
    category: 'apps',
    url: 'https://kuatakylbek44-ai.github.io/nout-superman/',
    label: { kk: 'Ноутбук таңдау', ru: 'Выбор ноутбука', en: 'Laptop discovery' },
    description: {
      kk: 'Ноутбук модельдерін қарап, оқу мен жұмысқа лайық нұсқаны таңдауға арналған сайт.',
      ru: 'Каталог ноутбуков, который помогает подобрать модель для учёбы, работы и повседневных задач.',
      en: 'A laptop catalogue for finding a model that fits your study, work and everyday needs.',
    },
    features: { kk: ['Модельдер каталогы', 'Үш тіл'], ru: ['Каталог моделей', 'Три языка'], en: ['Model catalogue', 'Three languages'] },
    cover: 'laptop',
  },
  {
    id: 'svm-lab',
    name: 'ML / SVM Lab',
    accent: '#22d3ee',
    category: 'education',
    url: 'https://kuatakylbek44-ai.github.io/svm-lab/',
    label: { kk: 'Оқу зертханасы', ru: 'Учебная лаборатория', en: 'Learning lab' },
    description: {
      kk: 'Машиналық оқыту ұғымдары мен SVM әдісін таныстыратын интерактивті оқу зертханасы.',
      ru: 'Интерактивная учебная лаборатория для знакомства с машинным обучением и методом SVM.',
      en: 'An interactive learning lab introducing machine learning concepts and the SVM method.',
    },
    features: { kk: ['Машиналық оқыту', 'SVM әдісі'], ru: ['Машинное обучение', 'Метод SVM'], en: ['Machine learning', 'SVM method'] },
    cover: 'ml',
  },
  {
    id: 'sara-kuat-english',
    name: 'Sara Kuat',
    accent: '#f9a8d4',
    category: 'education',
    url: 'https://kuatakylbek44-ai.github.io/sara-kuat-english/',
    label: { kk: 'Мұғалім портфолиосы', ru: 'Портфолио преподавателя', en: 'Teacher portfolio' },
    description: {
      kk: 'Ағылшын тілі мұғалімі Сара Қуаттың кәсіби бағытын таныстыратын жеке сайт.',
      ru: 'Личный сайт преподавателя английского языка Сары Куат с представлением её работы.',
      en: 'A personal website introducing English teacher Sara Kuat and her work.',
    },
    features: { kk: ['Ағылшын тілі', 'Жеке таныстырылым'], ru: ['Английский язык', 'Личная презентация'], en: ['English teaching', 'Personal introduction'] },
    cover: 'teacher',
  },
  {
    id: 'balapan-kindergarten',
    name: 'Balapan',
    accent: '#facc15',
    category: 'business',
    url: 'https://kuatakylbek44-ai.github.io/balapan-kindergarten/',
    label: { kk: 'Балабақша сайты', ru: 'Сайт детского сада', en: 'Kindergarten website' },
    description: {
      kk: '«Балапан» балабақшасын таныстырып, ата-аналарға негізгі ақпаратты ұсынатын сайт.',
      ru: 'Сайт детского сада «Балапан» с основной информацией для родителей.',
      en: 'A website introducing Balapan kindergarten with useful information for parents.',
    },
    features: { kk: ['Ата-аналарға', 'Қазақша / орысша'], ru: ['Для родителей', 'Казахский / русский'], en: ['For parents', 'Kazakh / Russian'] },
    cover: 'kids',
  },
  {
    id: 'saryagash-kurort',
    name: 'Saryagash',
    accent: '#6ee7b7',
    category: 'business',
    url: 'https://kuatakylbek44-ai.github.io/saryagash-kurort/',
    label: { kk: 'Курорт сайты', ru: 'Курортный сайт', en: 'Resort website' },
    description: {
      kk: 'Сарыағаштағы демалыс пен курорт мүмкіндіктерін таныстыратын сайт.',
      ru: 'Сайт, знакомящий с курортным отдыхом в Сарыагаше.',
      en: 'A website introducing resort stays and relaxation in Saryagash.',
    },
    features: { kk: ['Демалыс', 'Курорт таныстырылымы'], ru: ['Отдых', 'Презентация курорта'], en: ['Relaxation', 'Resort introduction'] },
    cover: 'resort',
  },
  {
    id: 'java-data-lab-10',
    name: 'Java Data Lab',
    accent: '#fb923c',
    category: 'education',
    url: 'https://kuatakylbek44-ai.github.io/java-data-lab-10/',
    label: { kk: 'Практикалық жұмыс', ru: 'Практическая работа', en: 'Practical coursework' },
    description: {
      kk: 'Java және деректермен жұмыс тақырыбындағы 10-нұсқаға арналған қазақша оқу сайты.',
      ru: 'Учебный сайт на казахском языке для практической работы по Java и данным, вариант 10.',
      en: 'A Kazakh-language learning site for Java and data coursework, variant 10.',
    },
    features: { kk: ['Java', 'Деректермен жұмыс'], ru: ['Java', 'Работа с данными'], en: ['Java', 'Working with data'] },
    cover: 'code',
  },
  {
    id: 'qyzhibek-synthetic-media',
    name: 'Qyzhibek · Synthetic Media',
    accent: '#c084fc',
    category: 'education',
    url: 'https://kuatakylbek44-ai.github.io/qyzhibek-synthetic-media/',
    label: { kk: 'Интерактивті сабақ', ru: 'Интерактивный урок', en: 'Interactive lesson' },
    description: {
      kk: 'Синтетикалық медиа мен генеративті жасанды интеллект туралы қазақ тіліндегі оқу сайты.',
      ru: 'Учебный сайт на казахском языке о синтетических медиа и генеративном искусственном интеллекте.',
      en: 'A Kazakh-language learning site about synthetic media and generative artificial intelligence.',
    },
    features: { kk: ['Генеративті ЖИ', 'Синтетикалық медиа'], ru: ['Генеративный ИИ', 'Синтетические медиа'], en: ['Generative AI', 'Synthetic media'] },
    cover: 'media',
  },
  {
    id: 'sindain-birthday',
    name: 'Sindain Happy Birthday',
    accent: '#fb7185',
    category: 'personal',
    url: 'https://kuatakylbek44-ai.github.io/sindain-birthday-pages/',
    label: { kk: 'Туған күн сайты', ru: 'Сайт-поздравление', en: 'Birthday celebration' },
    description: {
      kk: 'Фотосуреттер, музыка және интерактивті тортпен жасалған туған күн құттықтауы.',
      ru: 'Поздравление с днём рождения с фотографиями, музыкой и интерактивным тортом.',
      en: 'A birthday celebration with photo galleries, music and an interactive cake.',
    },
    features: { kk: ['Фото естеліктер', 'Интерактивті торт'], ru: ['Фотовоспоминания', 'Интерактивный торт'], en: ['Photo memories', 'Interactive cake'] },
    cover: 'birthday',
  },
  {
    id: 'ayazbala-portfolio',
    name: 'Ayazbala Portfolio',
    accent: '#818cf8',
    category: 'personal',
    url: 'https://kuatakylbek44-ai.github.io/ayazbala-portfolio/',
    label: { kk: 'Жеке портфолио', ru: 'Личное портфолио', en: 'Personal portfolio' },
    description: {
      kk: 'Жобаларым, шығармашылық жұмыстарым және мен туралы ақпарат жиналған жеке портфолио.',
      ru: 'Личное портфолио с моими проектами, творческими работами и информацией обо мне.',
      en: 'My personal portfolio bringing together projects, creative work and a little about me.',
    },
    features: { kk: ['Веб-жобалар', 'Шығармашылық жұмыстар'], ru: ['Веб-проекты', 'Творческие работы'], en: ['Web projects', 'Creative work'] },
    cover: 'portfolio',
  },
]

export const legacyProjects: { name: string; accent: string }[] = [
  { name: 'Qalta', accent: 'violet' },
  { name: 'NOTORO', accent: 'cyan' },
  { name: 'ЗакупAI', accent: 'blue' },
]
