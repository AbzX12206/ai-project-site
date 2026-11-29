import type { L } from '../i18n';

export type DataType = 'tabular' | 'text' | 'image' | 'timeseries';
export type Goal = 'classification' | 'forecast' | 'clustering' | 'anomaly' | 'qa';
export type Constraint = 'realtime' | 'batch' | 'private';

export const dataTypes: { id: DataType; label: L }[] = [
  { id: 'tabular', label: { kz: 'Кестелік', ru: 'Табличные' } },
  { id: 'text', label: { kz: 'Мәтін', ru: 'Текст' } },
  { id: 'image', label: { kz: 'Суреттер', ru: 'Изображения' } },
  { id: 'timeseries', label: { kz: 'Уақыт қатарлары', ru: 'Временные ряды' } },
];

export const goals: { id: Goal; label: L }[] = [
  { id: 'classification', label: { kz: 'Жіктеу', ru: 'Классификация' } },
  { id: 'forecast', label: { kz: 'Сандық болжам', ru: 'Числовой прогноз' } },
  { id: 'clustering', label: { kz: 'Кластерлеу', ru: 'Кластеризация' } },
  { id: 'anomaly', label: { kz: 'Аномалияны анықтау', ru: 'Поиск аномалий' } },
  { id: 'qa', label: { kz: 'Сұрақ-жауап ассистенті', ru: 'Q&A-ассистент' } },
];

export const constraints: { id: Constraint; label: L; hint: L }[] = [
  { id: 'realtime', label: { kz: 'Нақты уақыт (< 100 ms)', ru: 'Реальное время (< 100 ms)' }, hint: { kz: 'Синхронды API', ru: 'Синхронный API' } },
  { id: 'batch', label: { kz: 'Пакеттік (сағат / тәулік)', ru: 'Пакетно (час / сутки)' }, hint: { kz: 'Кесте бойынша скоринг', ru: 'Скоринг по расписанию' } },
  { id: 'private', label: { kz: 'Қатаң құпиялық (on-prem)', ru: 'Строгая приватность (on-prem)' }, hint: { kz: 'Деректер периметрден шықпайды', ru: 'Данные не покидают периметр' } },
];

const algo: Record<DataType, Record<Goal, L>> = {
  tabular: {
    classification: { kz: 'Градиенттік бустинг (LightGBM / CatBoost) + түсіндірілетін базалық деңгей ретінде логистикалық регрессия', ru: 'Градиентный бустинг (LightGBM / CatBoost) + логистическая регрессия как интерпретируемый бейзлайн' },
    forecast: { kz: 'Градиенттік бустинг регрессиясы немесе ElasticNet; белгісіздік үшін квантильдік регрессия', ru: 'Регрессия на градиентном бустинге или ElasticNet; квантильная регрессия для неопределённости' },
    clustering: { kz: 'K-Means / Gaussian Mixture (стандарттаудан кейін), аралас типтер үшін K-Prototypes, HDBSCAN', ru: 'K-Means / Gaussian Mixture (после стандартизации), K-Prototypes для смешанных типов, HDBSCAN' },
    anomaly: { kz: 'Isolation Forest, Local Outlier Factor, ережелерге негізделген бизнес шектері', ru: 'Isolation Forest, Local Outlier Factor, бизнес-пороги на основе правил' },
    qa: { kz: 'Text-to-SQL агенті: LLM + семантикалық қабат + тек оқуға арналған SQL рұқсаттары', ru: 'Text-to-SQL агент: LLM + семантический слой + SQL-права только на чтение' },
  },
  text: {
    classification: { kz: 'Көптілді трансформер (XLM-R) fine-tuning; базалық деңгей ретінде TF-IDF + логистикалық регрессия', ru: 'Fine-tuning многоязычного трансформера (XLM-R); бейзлайн TF-IDF + логистическая регрессия' },
    forecast: { kz: 'Мәтіндік эмбеддингтер + регрессиялық бас (мысалы, өтінімді шешу уақытын бағалау)', ru: 'Текстовые эмбеддинги + регрессионная голова (например, оценка времени решения обращения)' },
    clustering: { kz: 'Мультитілді эмбеддингтер + UMAP + HDBSCAN (BERTopic тақырыптық модельдеу)', ru: 'Многоязычные эмбеддинги + UMAP + HDBSCAN (тематическое моделирование BERTopic)' },
    anomaly: { kz: 'Эмбеддинг кеңістігіндегі қашықтық / тығыздық бағалауы, жаңа тақырыптарды анықтау', ru: 'Оценка расстояния / плотности в пространстве эмбеддингов, обнаружение новых тем' },
    qa: { kz: 'RAG: гибридті іздеу (BM25 + вектор) + reranker + дәйексөзді LLM + groundedness қорғаны', ru: 'RAG: гибридный поиск (BM25 + векторы) + reranker + LLM с цитированием + гард groundedness' },
  },
  image: {
    classification: { kz: 'Transfer learning: EfficientNet / ConvNeXt / ViT, сирек ақаулар үшін класс салмақтары', ru: 'Transfer learning: EfficientNet / ConvNeXt / ViT, веса классов для редких дефектов' },
    forecast: { kz: 'CNN регрессиясы (мысалы, өлшемді, тозу деңгейін немесе нысан санын бағалау)', ru: 'CNN-регрессия (например, оценка размера, степени износа или числа объектов)' },
    clustering: { kz: 'Self-supervised эмбеддингтер (DINOv2 / CLIP) + K-Means, белгіленбеген кадрларды топтау', ru: 'Self-supervised эмбеддинги (DINOv2 / CLIP) + K-Means для группировки неразмеченных кадров' },
    anomaly: { kz: 'Тек қалыпты үлгілерде оқытылатын PatchCore / PaDiM / автоэнкодер', ru: 'PatchCore / PaDiM / автоэнкодер, обучаемые только на нормальных образцах' },
    qa: { kz: 'Мультимодальды RAG: сурет пен мәтін эмбеддингтері + визуалды LLM, жауапта бастапқы суретке сілтеме', ru: 'Мультимодальный RAG: эмбеддинги изображений и текста + визуальная LLM со ссылкой на исходный кадр' },
  },
  timeseries: {
    classification: { kz: 'Терезелік белгілер (tsfresh) + градиенттік бустинг, немесе ROCKET / 1D-CNN', ru: 'Оконные признаки (tsfresh) + градиентный бустинг, либо ROCKET / 1D-CNN' },
    forecast: { kz: 'Лаг белгілері бар LightGBM, ETS / SARIMA базалық деңгейі; көп қатар үшін глобалдық модель', ru: 'LightGBM с лаговыми признаками, бейзлайн ETS / SARIMA; глобальная модель для множества рядов' },
    clustering: { kz: 'DTW қашықтығы бар K-Means немесе статистикалық профиль бойынша кластерлеу', ru: 'K-Means с расстоянием DTW или кластеризация по статистическому профилю' },
    anomaly: { kz: 'STL декомпозициясы + қалдыққа робаст z-score, көпөлшемді үшін Isolation Forest', ru: 'STL-декомпозиция + робастный z-score по остаткам, Isolation Forest для многомерных рядов' },
    qa: { kz: 'Метрика қоймасына (TSDB) tool-calling LLM агенті: сұрауды PromQL/SQL-ге аудару, нәтижені графикпен көрсету', ru: 'LLM-агент с вызовом инструментов к TSDB: перевод вопроса в PromQL/SQL и ответ с графиком' },
  },
};

const prep: Record<DataType, L[]> = {
  tabular: [
    { kz: 'Бизнес кілт бойынша қайталамаларды жою', ru: 'Дедупликация по бизнес-ключу' },
    { kz: 'Бос мәндерді толтыру (медиана / «unknown» санаты) + бостық индикаторы', ru: 'Заполнение пропусков (медиана / категория «unknown») + индикатор пропуска' },
    { kz: 'Категорияларды кодтау (target / one-hot), сандарды масштабтау', ru: 'Кодирование категорий (target / one-hot), масштабирование чисел' },
  ],
  text: [
    { kz: 'Тілді анықтау және мәтінді нормализациялау (Unicode NFC, қазақ әріптері)', ru: 'Определение языка и нормализация текста (Unicode NFC, казахские буквы)' },
    { kz: 'PII маскалау (ЖСН, телефон, e-mail)', ru: 'Маскирование PII (ИИН, телефон, e-mail)' },
    { kz: 'Токенизация / чанкинг және шаблон мәтіндерді алып тастау', ru: 'Токенизация / чанкинг и удаление шаблонного текста' },
  ],
  image: [
    { kz: 'Өлшемді біріздендіру, түс кеңістігін нормализациялау', ru: 'Приведение размера, нормализация цветового пространства' },
    { kz: 'Белгілеу сапасын тексеру (аннотаторлар келісімі)', ru: 'Проверка качества разметки (согласие аннотаторов)' },
    { kz: 'Аугментация: жарық, бұру, бұлыңғырлық', ru: 'Аугментации: освещение, поворот, размытие' },
  ],
  timeseries: [
    { kz: 'Біркелкі жиілікке қайта іріктеу және уақыт белдеуін UTC-ге келтіру', ru: 'Ресемплинг к равномерной частоте и приведение часового пояса к UTC' },
    { kz: 'Олқылықтарды интерполяциялау, шығарындыларды белгілеу', ru: 'Интерполяция пропусков, маркировка выбросов' },
    { kz: 'Лаг, жылжымалы терезе және күнтізбе белгілері (мерекелер: Наурыз, т.б.)', ru: 'Лаговые, оконные и календарные признаки (праздники: Наурыз и др.)' },
  ],
};

const goalPrep: Record<Goal, L> = {
  classification: { kz: 'Стратификацияланған train / val / test бөлу', ru: 'Стратифицированное разбиение train / val / test' },
  forecast: { kz: 'Уақыт бойынша бөлу (болашақ ақпарат ағуынсыз)', ru: 'Разбиение по времени (без утечки будущего)' },
  clustering: { kz: 'Белгілерді стандарттау және өлшемділікті азайту (PCA / UMAP)', ru: 'Стандартизация признаков и снижение размерности (PCA / UMAP)' },
  anomaly: { kz: 'Таза «қалыпты» эталон терезесін бөлу', ru: 'Выделение чистого «нормального» эталонного окна' },
  qa: { kz: 'Құжаттарды бекіту, нұсқалау және метадеректермен индекстеу', ru: 'Утверждение, версионирование и индексация документов с метаданными' },
};

const metric: Record<Goal, L> = {
  classification: { kz: 'PR-AUC және бизнес шегіндегі Recall / Precision; Macro-F1 (көп класты)', ru: 'PR-AUC и Recall / Precision при бизнес-пороге; Macro-F1 (многоклассовая)' },
  forecast: { kz: 'MAE және RMSE (бэктест), WAPE және Bias', ru: 'MAE и RMSE (бэктест), WAPE и Bias' },
  clustering: { kz: 'Silhouette, Davies–Bouldin және кластерлердің бизнес-интерпретациясы', ru: 'Silhouette, Davies–Bouldin и бизнес-интерпретируемость кластеров' },
  anomaly: { kz: 'Precision@k дабылдар, Time-to-detect, жалған дабыл жиілігі', ru: 'Precision@k алертов, Time-to-detect, частота ложных тревог' },
  qa: { kz: 'Groundedness, Recall@k (іздеу), жауап дұрыстығы және эскалация үлесі', ru: 'Groundedness, Recall@k (поиск), корректность ответа и доля эскалаций' },
};

const failure: Record<Goal, L> = {
  classification: { kz: 'Класс теңгерімсіздігі мен үлестірім дрейфі: Accuracy тұрақты, ал сирек класс бойынша Recall құлдырайды', ru: 'Дисбаланс и дрейф распределения: Accuracy стабилен, а Recall по редкому классу падает' },
  forecast: { kz: 'Құрылымдық үзіліс және жүйелі ығысу (Bias): модель жаңа шындықты ескі үлгімен экстраполяциялайды', ru: 'Структурный сдвиг и систематический Bias: модель экстраполирует новую реальность старым паттерном' },
  clustering: { kz: 'Кластерлердің тұрақсыздығы: қайта оқытқанда сегменттер ауысып, бизнес-ережелер бұзылады', ru: 'Нестабильность кластеров: при переобучении сегменты «переезжают» и ломают бизнес-правила' },
  anomaly: { kz: 'Дабыл шаршауы: маусымдық өзгерістер аномалия деп белгіленіп, нақты инцидент өткізіледі', ru: 'Усталость от алертов: сезонность помечается как аномалия, а реальный инцидент пропускается' },
  qa: { kz: 'Галлюцинация және промпт-инъекция: дереккөзде жоқ фактілер немесе құжаттағы зиянды нұсқаулық', ru: 'Галлюцинации и промпт-инъекции: факты вне источников или вредоносные инструкции из документа' },
};

const deploy: Record<Constraint, L> = {
  realtime: { kz: 'Топология A: FastAPI + ONNX Runtime, модель жадта, онлайн белгілер Redis-те, p95 бойынша автомасштабтау', ru: 'Топология A: FastAPI + ONNX Runtime, модель в памяти, онлайн-признаки в Redis, автомасштабирование по p95' },
  batch: { kz: 'Топология B: Airflow/dbt кестесі бойынша скоринг, нәтиже қоймаға және BI-ге, сапа тесттері құласа — жариялауды тоқтату', ru: 'Топология B: скоринг по расписанию Airflow/dbt, результат в хранилище и BI, при провале тестов — стоп публикации' },
  private: { kz: 'On-prem / жеке бұлт: ашық салмақты модельдер, ішкі GPU/CPU кластері, сыртқы API жоқ, барлық журналдар периметр ішінде', ru: 'On-prem / частное облако: модели с открытыми весами, внутренний GPU/CPU-кластер, без внешних API, все логи внутри периметра' },
};

const sampleInput: Record<DataType, object> = {
  tabular: { customer_id: 'C-10293', features: { orders_30d: 2, avg_check_kzt: 18500, region: 'KZ-ALA' } },
  text: { text: { kz: 'Тапсырысым әлі келмеді, қашан жеткізіледі?', ru: 'Мой заказ ещё не пришёл, когда доставят?' }, lang_hint: 'auto' },
  image: { image_uri: 'edge://line-3/cam-2/frame_000184.jpg', product: 'weld_joint_A' },
  timeseries: { series_id: 'AST-07:SKU-1042', freq: '1D', history: [31, 28, 35, 40, 38, 52, 47] },
};

function sampleOutput(goal: Goal, d: DataType): object {
  switch (goal) {
    case 'classification':
      return { label: d === 'image' ? 'defect' : d === 'text' ? 'delivery_status' : 'churn', probability: 0.87, threshold: 0.55, model_version: '1.4.0' };
    case 'forecast':
      return { prediction: d === 'timeseries' ? [44, 46, 51] : 37.5, interval: { p10: 31.2, p90: 45.8 }, unit: d === 'timeseries' ? 'pcs/day' : 'hours', model_version: '1.4.0' };
    case 'clustering':
      return { cluster_id: 3, cluster_name: 'high_value_low_frequency', distance_to_centroid: 0.42, model_version: '1.4.0' };
    case 'anomaly':
      return { anomaly_score: 0.91, is_anomaly: true, threshold: 0.8, contributing: ['avg_check_kzt'], model_version: '1.4.0' };
    case 'qa':
      return { answer: '…', citations: [{ doc_id: 'kb-042', chunk: 7 }], groundedness: 0.93, escalate: false };
  }
}

const endpoint: Record<Goal, string> = {
  classification: '/v1/classify',
  forecast: '/v1/forecast',
  clustering: '/v1/segment',
  anomaly: '/v1/anomaly/score',
  qa: '/v1/assistant/answer',
};

export function advise(d: DataType, g: Goal, c: Constraint) {
  const req = { ...sampleInput[d], ...(g === 'qa' ? { question: { kz: 'Қайтару саясаты қандай?', ru: 'Какая политика возврата?' }, top_k: 5 } : {}) };
  const res = sampleOutput(g, d);
  const latency = c === 'realtime' ? 18 : c === 'batch' ? null : 64;
  return {
    algo: algo[d][g],
    prep: [...prep[d], goalPrep[g]],
    metric: metric[g],
    failure: failure[g],
    deploy: deploy[c],
    endpoint: `${c === 'batch' ? 'POST /v1/batch' + endpoint[g] : 'POST ' + endpoint[g]}`,
    request: c === 'batch' ? { job_id: 'nightly-2026-10-18', input_table: 'warehouse.features.daily', output_table: 'warehouse.predictions.daily', items_sample: [req] } : req,
    response: c === 'batch' ? { job_id: 'nightly-2026-10-18', status: 'accepted', rows_scheduled: 125000, result_sample: res } : { ...res, ...(latency ? { latency_ms: latency } : {}) },
  };
}
