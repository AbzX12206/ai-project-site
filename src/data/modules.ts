import type { L } from '../i18n';

export type IconName =
  | 'shield-check' | 'git-branch' | 'database' | 'table' | 'trending-up' | 'activity'
  | 'file-text' | 'scan-eye' | 'book-open' | 'server' | 'package' | 'user-check';

export type ModuleDef = {
  id: string;
  code: string;
  icon: IconName;
  title: L;
  summary: L;
  tags: string[];
  input: object;
  output: object;
  tools: { name: string; note: L }[];
  metrics: { name: string; note: L }[];
  risk: L;
  mitigation: L;
};

export type LayerDef = { id: string; index: string; title: L; subtitle: L; modules: ModuleDef[] };

export const layers: LayerDef[] = [
  {
    id: 'l1',
    index: '01',
    title: { kz: 'Деректерді дайындау', ru: 'Подготовка данных' },
    subtitle: { kz: 'Деректерді жинау және ETL/ELT', ru: 'Приём данных и ETL/ELT' },
    modules: [
      {
        id: 'schema-validator',
        code: 'DQ-01',
        icon: 'shield-check',
        title: { kz: 'Схема валидаторы және тазалағыш', ru: 'Валидатор схемы и очистка' },
        summary: {
          kz: 'Бос мәндерді өңдеу, қайталамаларды жою, күн мен өлшем бірліктерін біріздендіру.',
          ru: 'Обработка пропусков, дедупликация, нормализация дат и единиц измерения.',
        },
        tags: ['null', 'dedup', 'ISO 8601'],
        input: { source: 's3://raw/orders/2026-10-18.csv', schema_version: 'orders.v3', rules: ['not_null:customer_id', 'unique:order_id', 'range:qty>0'] },
        output: { rows_in: 10, rows_valid: 7, rows_quarantined: 3, violations: [{ rule: 'unique:order_id', count: 1 }, { rule: 'range:qty>0', count: 1 }], completeness: 0.962 },
        tools: [
          { name: 'Pandera / Pydantic', note: { kz: 'DataFrame және жазба деңгейіндегі типтелген схема', ru: 'Типизированная схема на уровне DataFrame и записи' } },
          { name: 'Great Expectations', note: { kz: 'Декларативті күтулер және сапа есептері', ru: 'Декларативные ожидания и отчёты о качестве' } },
          { name: 'dbt tests', note: { kz: 'Қоймадағы unique / not_null / accepted_values', ru: 'unique / not_null / accepted_values в хранилище' } },
        ],
        metrics: [
          { name: 'Completeness %', note: { kz: 'Бос емес міндетті өрістер үлесі', ru: 'Доля заполненных обязательных полей' } },
          { name: 'Duplicate rate', note: { kz: 'Бірегей кілт бойынша қайталамалар үлесі', ru: 'Доля дубликатов по уникальному ключу' } },
          { name: 'Rule violation count', note: { kz: 'Ереже бойынша бұзушылықтар саны', ru: 'Число нарушений по каждому правилу' } },
        ],
        risk: {
          kz: 'Үнсіз схема дрейфі: дереккөз баған атауын немесе типін өзгертеді, ал конвейер қатесіз жұмыс істеп, бос мәндерді әрі қарай жібереді.',
          ru: 'Тихий дрейф схемы: источник меняет имя или тип колонки, а конвейер продолжает работать без ошибок и пропускает пустые значения дальше.',
        },
        mitigation: {
          kz: 'Нұсқаланған келісімшарт (data contract), бұзылған жолдарды карантинге жіберу және шекті мәннен асқанда конвейерді тоқтату.',
          ru: 'Версионируемый контракт данных, карантин для невалидных строк и остановка конвейера при превышении порога нарушений.',
        },
      },
      {
        id: 'etl-router',
        code: 'DQ-02',
        icon: 'git-branch',
        title: { kz: 'ETL / ELT конвейер маршрутизаторы', ru: 'Маршрутизатор ETL / ELT' },
        summary: {
          kz: 'Пакеттік және ағындық жүктеуді деректер қоймасына (DWH) немесе деректер көліне (Data Lake) бағыттау.',
          ru: 'Маршрутизация пакетной и потоковой загрузки в хранилище данных (DWH) или озеро данных (Data Lake).',
        },
        tags: ['batch', 'streaming', 'CDC'],
        input: { source: 'postgres.orders', mode: 'cdc', volume_gb_day: 42, sla_freshness_min: 15, pii_columns: ['phone', 'iin'] },
        output: { pattern: 'ELT', ingestion: 'streaming', sink: 'warehouse.raw.orders', transform_layer: 'dbt', schedule: '*/15 * * * *', pii_policy: 'hash_at_ingest' },
        tools: [
          { name: 'Apache Airflow / Dagster', note: { kz: 'Тапсырмаларды оркестрлеу және тәуелділіктер', ru: 'Оркестрация задач и зависимостей' } },
          { name: 'Kafka + Debezium', note: { kz: 'Өзгерістерді ағынмен түсіру (CDC)', ru: 'Потоковый захват изменений (CDC)' } },
          { name: 'dbt / Spark', note: { kz: 'Қойма ішіндегі немесе үлестірілген түрлендіру', ru: 'Трансформация в хранилище или распределённая' } },
        ],
        metrics: [
          { name: 'Data freshness (min)', note: { kz: 'Дереккөз бен қойма арасындағы кешігу', ru: 'Отставание хранилища от источника' } },
          { name: 'Pipeline success rate', note: { kz: 'Сәтті іске қосулар үлесі', ru: 'Доля успешных запусков' } },
          { name: 'Cost per GB', note: { kz: 'Өңделген гигабайт құны', ru: 'Стоимость обработанного гигабайта' } },
        ],
        risk: {
          kz: 'Қайта іске қосқанда жазбалардың екі рет жүктелуі (идемпотенттіліктің болмауы) KPI мәндерін бұрмалайды.',
          ru: 'Повторная загрузка записей при перезапуске (отсутствие идемпотентности) искажает KPI.',
        },
        mitigation: {
          kz: 'Бірегей кілт бойынша MERGE/upsert, су белгісі (watermark) және бөлімдерді толық қайта жазу.',
          ru: 'MERGE/upsert по бизнес-ключу, водяные знаки (watermark) и полная перезапись партиций.',
        },
      },
      {
        id: 'feature-store',
        code: 'DQ-03',
        icon: 'database',
        title: { kz: 'Белгілер қоймасы және бөлгіш', ru: 'Хранилище признаков и сплиттер' },
        summary: {
          kz: 'Оқыту / валидация / тест жиындарына стратификацияланған бөлу және белгілерді қайта пайдалану.',
          ru: 'Стратифицированное разбиение на train / validation / test и переиспользование признаков.',
        },
        tags: ['train/val/test', 'stratify', 'point-in-time'],
        input: { entity: 'customer_id', features: ['orders_30d', 'avg_check_kzt', 'days_since_last'], label: 'churned', split: { train: 0.7, val: 0.15, test: 0.15 }, stratify_by: 'churned', time_column: 'event_ts' },
        output: { train_rows: 70000, val_rows: 15000, test_rows: 15000, positive_rate: { train: 0.081, val: 0.08, test: 0.082 }, leakage_check: 'passed', feature_view: 'churn_v4' },
        tools: [
          { name: 'Feast', note: { kz: 'Онлайн/офлайн белгілер қоймасы', ru: 'Онлайн/офлайн хранилище признаков' } },
          { name: 'scikit-learn StratifiedKFold', note: { kz: 'Класс үлесін сақтайтын бөлу', ru: 'Разбиение с сохранением долей классов' } },
          { name: 'TimeSeriesSplit', note: { kz: 'Уақыт қатарлары үшін алға қарай валидация', ru: 'Скользящая валидация для временных рядов' } },
        ],
        metrics: [
          { name: 'Class ratio drift', note: { kz: 'Жиындар арасындағы оң класс үлесінің айырмасы', ru: 'Разница доли положительного класса между выборками' } },
          { name: 'Online/offline skew', note: { kz: 'Оқыту мен инференс белгілерінің сәйкессіздігі', ru: 'Расхождение признаков при обучении и инференсе' } },
          { name: 'Feature null rate', note: { kz: 'Белгі бойынша бос мәндер үлесі', ru: 'Доля пропусков по признаку' } },
        ],
        risk: {
          kz: 'Деректер ағуы (data leakage): болашақтағы ақпарат оқыту белгілеріне түсіп, офлайн метрикалар жасанды түрде жоғарылайды.',
          ru: 'Утечка данных (data leakage): информация из будущего попадает в признаки обучения и искусственно завышает офлайн-метрики.',
        },
        mitigation: {
          kz: 'Point-in-time біріктіру, уақыт бойынша бөлу және тест жиынын модельді таңдағанша жабық ұстау.',
          ru: 'Point-in-time соединения, разбиение по времени и закрытый тестовый набор до финального выбора модели.',
        },
      },
    ],
  },
  {
    id: 'l2',
    index: '02',
    title: { kz: 'Болжау және жіктеу', ru: 'Прогноз и классификация' },
    subtitle: { kz: 'Бақыланатын және болжамдық ML', ru: 'Обучение с учителем и предиктивный ML' },
    modules: [
      {
        id: 'tabular-classifier',
        code: 'ML-01',
        icon: 'table',
        title: { kz: 'Кестелік жіктеуіш', ru: 'Табличный классификатор' },
        summary: {
          kz: 'Клиент кетуі, алаяқтық және өтінімдерді сұрыптау үшін логистикалық регрессия, Random Forest және градиенттік бустинг.',
          ru: 'Логистическая регрессия, Random Forest и градиентный бустинг для оттока, фрода и триажа обращений.',
        },
        tags: ['LogReg', 'RF', 'GBM'],
        input: { model: 'churn-gbm', version: '4.2.0', features: { orders_30d: 2, avg_check_kzt: 18500, days_since_last: 41, region: 'KZ-ALA' } },
        output: { label: 'churn', probability: 0.73, threshold: 0.55, top_features: [{ name: 'days_since_last', shap: 0.31 }, { name: 'orders_30d', shap: 0.18 }], model_version: '4.2.0' },
        tools: [
          { name: 'LightGBM / XGBoost / CatBoost', note: { kz: 'Кестелік деректер үшін күшті базалық модель', ru: 'Сильный бейзлайн для табличных данных' } },
          { name: 'Logistic Regression', note: { kz: 'Түсіндірілетін базалық деңгей', ru: 'Интерпретируемый базовый уровень' } },
          { name: 'SHAP', note: { kz: 'Белгілердің жергілікті және жаһандық үлесі', ru: 'Локальный и глобальный вклад признаков' } },
        ],
        metrics: [
          { name: 'ROC-AUC / PR-AUC', note: { kz: 'Теңгерімсіз кластарда PR-AUC басым', ru: 'При дисбалансе приоритет у PR-AUC' } },
          { name: 'Recall @ Precision', note: { kz: 'Бизнес шегіндегі толықтық', ru: 'Полнота при бизнес-пороге точности' } },
          { name: 'Calibration (Brier)', note: { kz: 'Ықтималдықтардың сенімділігі', ru: 'Надёжность вероятностей' } },
        ],
        risk: {
          kz: 'Шек (threshold) бизнес құнын ескермей 0.5-ке қойылады, нәтижесінде FN немесе FP шығыны тым жоғары болады.',
          ru: 'Порог выставлен по умолчанию 0.5 без учёта бизнес-стоимости, из-за чего потери от FN или FP чрезмерны.',
        },
        mitigation: {
          kz: 'Шекті қате құны матрицасы бойынша таңдау, ықтималдықтарды калибрлеу және сегменттер бойынша бағалау.',
          ru: 'Выбор порога по матрице стоимости ошибок, калибровка вероятностей и оценка по сегментам.',
        },
      },
      {
        id: 'regression-forecaster',
        code: 'ML-02',
        icon: 'trending-up',
        title: { kz: 'Регрессиялық болжағыш', ru: 'Регрессионный прогнозатор' },
        summary: {
          kz: 'Сұраныс, баға және ресурс жүктемесін бағалау; MAE / RMSE бақылауы.',
          ru: 'Оценка спроса, цены и нагрузки на ресурсы с контролем MAE / RMSE.',
        },
        tags: ['MAE', 'RMSE', 'quantiles'],
        input: { sku: 'SKU-1042', store_id: 'AST-07', horizon_days: 14, features: { promo: true, holiday: 'nauryz', last_7d_sales: [31, 28, 35, 40, 38, 52, 47] } },
        output: { forecast: [44, 46, 51], p10: [36, 37, 40], p90: [55, 58, 64], unit: 'pcs/day', mae_backtest: 4.1, rmse_backtest: 5.6 },
        tools: [
          { name: 'Gradient Boosting (LightGBM)', note: { kz: 'Лаг және күнтізбелік белгілермен', ru: 'С лаговыми и календарными признаками' } },
          { name: 'Prophet / ETS / SARIMA', note: { kz: 'Маусымдылығы айқын қатарлар үшін', ru: 'Для рядов с выраженной сезонностью' } },
          { name: 'Quantile regression', note: { kz: 'Сенім аралықтары (P10–P90)', ru: 'Интервалы неопределённости (P10–P90)' } },
        ],
        metrics: [
          { name: 'MAE', note: { kz: 'Абсолюттік қатенің орташасы, бірліктерде', ru: 'Средняя абсолютная ошибка в единицах' } },
          { name: 'RMSE', note: { kz: 'Ірі қателерді қатаңырақ айыптайды', ru: 'Сильнее штрафует крупные ошибки' } },
          { name: 'WAPE / Bias', note: { kz: 'Салмақты пайыздық қате және жүйелі ығысу', ru: 'Взвешенная процентная ошибка и систематический сдвиг' } },
        ],
        risk: {
          kz: 'Құрылымдық үзіліс (жаңа баға саясаты, жабылған филиал) кезінде модель ескі үлгіні экстраполяциялап, жүйелі қате жасайды.',
          ru: 'При структурном сдвиге (новая ценовая политика, закрытие филиала) модель экстраполирует старый паттерн и даёт систематическую ошибку.',
        },
        mitigation: {
          kz: 'Жылжымалы бэктест, Bias мониторингі және оқиғалар күнтізбесін белгі ретінде қосу.',
          ru: 'Скользящий бэктест, мониторинг Bias и календарь событий как признак.',
        },
      },
      {
        id: 'drift-detector',
        code: 'ML-03',
        icon: 'activity',
        title: { kz: 'Аномалия және дрейф детекторы', ru: 'Детектор аномалий и дрейфа' },
        summary: {
          kz: 'Статистикалық шектер және үлестірім ығысуын бақылау (PSI, KS-тест).',
          ru: 'Статистические пороги и мониторинг сдвига распределений (PSI, KS-тест).',
        },
        tags: ['PSI', 'KS', 'IsolationForest'],
        input: { feature: 'avg_check_kzt', reference_window: '2026-09-01/2026-09-30', current_window: '2026-10-01/2026-10-18', method: 'psi', bins: 10 },
        output: { psi: 0.27, ks_pvalue: 0.0004, status: 'drift_alert', threshold: { warn: 0.1, alert: 0.25 }, action: 'open_incident:retrain_review' },
        tools: [
          { name: 'Evidently / NannyML', note: { kz: 'Дрейф және өнімділік есептері', ru: 'Отчёты о дрейфе и производительности' } },
          { name: 'Isolation Forest / LOF', note: { kz: 'Көпөлшемді аномалиялар', ru: 'Многомерные аномалии' } },
          { name: 'PSI / KS / Jensen–Shannon', note: { kz: 'Үлестірімдерді салыстыру', ru: 'Сравнение распределений' } },
        ],
        metrics: [
          { name: 'PSI', note: { kz: '< 0.1 тұрақты, 0.1–0.25 ескерту, > 0.25 дабыл', ru: '< 0.1 стабильно, 0.1–0.25 внимание, > 0.25 тревога' } },
          { name: 'Alert precision', note: { kz: 'Нақты инцидентке айналған дабылдар үлесі', ru: 'Доля алертов, подтверждённых инцидентом' } },
          { name: 'Time-to-detect', note: { kz: 'Дрейф басталғаннан анықталғанға дейін', ru: 'Время от начала дрейфа до обнаружения' } },
        ],
        risk: {
          kz: 'Дабыл шаршауы: шектер тым сезімтал болса, команда ескертулерді елемей бастайды және нақты дрейф өткізіледі.',
          ru: 'Усталость от алертов: при слишком чувствительных порогах команда игнорирует уведомления и пропускает реальный дрейф.',
        },
        mitigation: {
          kz: 'Маусымдық эталон терезесі, белгінің маңыздылығына қарай салмақтау және дабылдарды деңгейлеу.',
          ru: 'Сезонное эталонное окно, взвешивание по важности признака и многоуровневые алерты.',
        },
      },
    ],
  },
  {
    id: 'l3',
    index: '03',
    title: { kz: 'Нейрондық желілер және GenAI', ru: 'Нейросети и GenAI' },
    subtitle: { kz: 'Терең оқыту және генеративті ЖИ', ru: 'Глубокое обучение и генеративный ИИ' },
    modules: [
      {
        id: 'nlp-triage',
        code: 'DL-01',
        icon: 'file-text',
        title: { kz: 'NLP және құжаттарды сұрыптау', ru: 'NLP и триаж документов' },
        summary: {
          kz: 'Ниетті жіктеу, атаулы нысандарды шығару және көптілді (KZ/RU/EN) мәтінді бағыттау.',
          ru: 'Классификация намерений, извлечение сущностей и маршрутизация многоязычного (KZ/RU/EN) текста.',
        },
        tags: ['intent', 'NER', 'multilingual'],
        input: { text: { kz: 'Шотым бұғатталды, 18.10.2026 төлем өтпеді', ru: 'Счёт заблокирован, платёж 18.10.2026 не прошёл' }, channel: 'email', lang_hint: 'auto' },
        output: { lang: { kz: 'kk', ru: 'ru' }, intent: 'payment_failure', confidence: 0.91, entities: [{ type: 'DATE', value: '2026-10-18' }], route: 'billing_l2', pii_masked: true },
        tools: [
          { name: 'XLM-RoBERTa / mBERT', note: { kz: 'Қазақ және орыс тілдерін қолдайтын энкодер', ru: 'Энкодер с поддержкой казахского и русского' } },
          { name: 'spaCy / Natasha', note: { kz: 'NER және мәтінді алдын ала өңдеу', ru: 'NER и предобработка текста' } },
          { name: 'fastText langid', note: { kz: 'Тілді жылдам анықтау', ru: 'Быстрое определение языка' } },
        ],
        metrics: [
          { name: 'Macro-F1', note: { kz: 'Сирек ниеттерге тең салмақ береді', ru: 'Равный вес редким намерениям' } },
          { name: 'Entity F1 (span)', note: { kz: 'Нысан шекарасының дәлдігі', ru: 'Точность границ сущностей' } },
          { name: 'Routing accuracy', note: { kz: 'Дұрыс кезекке түскен өтінімдер', ru: 'Обращения, попавшие в верную очередь' } },
        ],
        risk: {
          kz: 'Тілдік теңсіздік: модель орыс тіліндегі мәтінде жақсы, ал қазақ тіліндегі немесе аралас (код-ауысу) мәтінде сапасы күрт төмендейді.',
          ru: 'Языковой перекос: модель хорошо работает на русском, но качество резко падает на казахском и смешанном (code-switching) тексте.',
        },
        mitigation: {
          kz: 'Метрикаларды тіл бойынша бөлек есептеу, қазақ тіліндегі деректерді белгілеу және сенімділігі төмен жағдайларды операторға жіберу.',
          ru: 'Отдельные метрики по языкам, разметка казахскоязычных данных и передача низкоуверенных случаев оператору.',
        },
      },
      {
        id: 'cv-inspector',
        code: 'DL-02',
        icon: 'scan-eye',
        title: { kz: 'Компьютерлік көру инспекторы', ru: 'Инспектор компьютерного зрения' },
        summary: {
          kz: 'Өндіріс желісінде ақауларды автоматты анықтау және визуалды сапа бақылауы.',
          ru: 'Автоматическое обнаружение дефектов и визуальный контроль качества на производственной линии.',
        },
        tags: ['detection', 'segmentation', 'edge'],
        input: { image_uri: 'edge://line-3/cam-2/frame_000184.jpg', resolution: [1920, 1080], product: 'weld_joint_A', conf_threshold: 0.4 },
        output: { defects: [{ class: 'porosity', bbox: [812, 402, 868, 455], confidence: 0.87 }], verdict: 'reject', inference_ms: 23, model: 'yolo-weld-v7-int8' },
        tools: [
          { name: 'YOLO / RT-DETR', note: { kz: 'Нақты уақыттағы нысандарды анықтау', ru: 'Детекция объектов в реальном времени' } },
          { name: 'U-Net / Mask R-CNN', note: { kz: 'Ақау аймағын сегменттеу', ru: 'Сегментация области дефекта' } },
          { name: 'ONNX Runtime / TensorRT', note: { kz: 'Edge құрылғыларда INT8 инференс', ru: 'INT8-инференс на edge-устройствах' } },
        ],
        metrics: [
          { name: 'mAP@0.5:0.95', note: { kz: 'Анықтау сапасының жиынтық көрсеткіші', ru: 'Сводный показатель качества детекции' } },
          { name: 'Defect Recall', note: { kz: 'Өткізіп алынған ақаулар — ең қымбат қате', ru: 'Пропуск дефекта — самая дорогая ошибка' } },
          { name: 'Latency p95 (ms)', note: { kz: 'Конвейер жылдамдығына сай болуы керек', ru: 'Должна соответствовать скорости линии' } },
        ],
        risk: {
          kz: 'Жарық, камера бұрышы немесе жаңа материал өзгергенде модель сапасы ескертусіз төмендейді.',
          ru: 'При смене освещения, угла камеры или материала качество модели падает без предупреждения.',
        },
        mitigation: {
          kz: 'Аугментация, кадр сапасының мониторингі (жарықтық, бұлыңғырлық) және күмәнді кадрларды қолмен тексеру кезегі.',
          ru: 'Аугментации, мониторинг качества кадра (яркость, размытие) и очередь ручной проверки сомнительных кадров.',
        },
      },
      {
        id: 'rag-assistant',
        code: 'DL-03',
        icon: 'book-open',
        title: { kz: 'RAG білім ассистенті', ru: 'RAG-ассистент знаний' },
        summary: {
          kz: 'Тексерілген салалық құжаттарға негізделген іздеу арқылы толықтырылған генерация.',
          ru: 'Генерация, дополненная поиском и опирающаяся на проверенные отраслевые документы.',
        },
        tags: ['retrieval', 'citations', 'guardrails'],
        input: { query: { kz: 'Тапсырыс қайтару мерзімі қандай?', ru: 'Какой срок возврата заказа?' }, top_k: 5, filters: { doc_status: 'approved', lang: ['kk', 'ru'] }, max_tokens: 400 },
        output: { answer: { kz: 'Тапсырысты алған күннен бастап 14 күн ішінде қайтаруға болады.', ru: 'Заказ можно вернуть в течение 14 дней с момента получения.' }, citations: [{ doc_id: 'policy-returns-v3', chunk: 12, score: 0.82 }], groundedness: 0.94, escalate: false },
        tools: [
          { name: 'pgvector / Qdrant / OpenSearch', note: { kz: 'Векторлық және гибридті (BM25) іздеу', ru: 'Векторный и гибридный (BM25) поиск' } },
          { name: 'Multilingual embeddings (e5 / bge-m3)', note: { kz: 'Көптілді мәтін векторлары', ru: 'Многоязычные векторные представления' } },
          { name: 'Cross-encoder reranker', note: { kz: 'Табылған фрагменттерді қайта ранжирлеу', ru: 'Переранжирование найденных фрагментов' } },
        ],
        metrics: [
          { name: 'Groundedness / Faithfulness', note: { kz: 'Жауап дереккөзге қаншалықты сүйенеді', ru: 'Насколько ответ опирается на источники' } },
          { name: 'Recall@k (retrieval)', note: { kz: 'Дұрыс фрагмент top-k ішінде ме', ru: 'Попал ли нужный фрагмент в top-k' } },
          { name: 'Escalation rate', note: { kz: 'Адамға берілген сұраулар үлесі', ru: 'Доля запросов, переданных человеку' } },
        ],
        risk: {
          kz: 'Галлюцинация және промпт-инъекция: модель дереккөзде жоқ фактіні ойлап табады немесе құжат ішіндегі зиянды нұсқаулықты орындайды.',
          ru: 'Галлюцинации и промпт-инъекции: модель выдумывает факты, которых нет в источниках, или исполняет вредоносные инструкции из документа.',
        },
        mitigation: {
          kz: 'Міндетті дәйексөздер, groundedness шегі, құжат мазмұнын нұсқаулықтан бөлу және «жауап жоқ» деп айту рұқсаты.',
          ru: 'Обязательные ссылки на источники, порог groundedness, отделение содержимого документов от инструкций и право ответить «нет данных».',
        },
      },
    ],
  },
  {
    id: 'l4',
    index: '04',
    title: { kz: 'Интеграция және қауіпсіздік', ru: 'Интеграция и безопасность' },
    subtitle: { kz: 'Ұсыну, MLOps және қауіпсіздік', ru: 'Сервинг, MLOps и безопасность' },
    modules: [
      {
        id: 'fastapi-gateway',
        code: 'OPS-01',
        icon: 'server',
        title: { kz: 'FastAPI инференс шлюзі', ru: 'FastAPI-шлюз инференса' },
        summary: {
          kz: 'REST/JSON эндпоинттері, Pydantic схема валидациясы және кешігу SLA.',
          ru: 'REST/JSON-эндпоинты, валидация схем Pydantic и SLA по задержке.',
        },
        tags: ['REST', 'Pydantic', 'SLA'],
        input: { method: 'POST', path: '/v1/predict/churn', headers: { Authorization: 'Bearer <token>', 'X-Request-ID': 'a1f3-77' }, body: { customer_id: 'C-10293', features: { orders_30d: 2 } } },
        output: { status: 200, body: { prediction: 'churn', probability: 0.73, model_version: '4.2.0' }, headers: { 'X-Latency-ms': '18' }, error_example: { status: 422, detail: [{ loc: ['body', 'features', 'orders_30d'], msg: 'Input should be a valid integer' }] } },
        tools: [
          { name: 'FastAPI + Pydantic v2', note: { kz: 'Типтелген келісімшарт және OpenAPI', ru: 'Типизированный контракт и OpenAPI' } },
          { name: 'Uvicorn / Gunicorn', note: { kz: 'ASGI серверлері, көлденең масштабтау', ru: 'ASGI-серверы, горизонтальное масштабирование' } },
          { name: 'Prometheus + OpenTelemetry', note: { kz: 'Метрикалар және үлестірілген трассалау', ru: 'Метрики и распределённая трассировка' } },
        ],
        metrics: [
          { name: 'Latency p50 / p95 / p99', note: { kz: 'SLA бойынша, мысалы p95 < 50 ms', ru: 'По SLA, например p95 < 50 ms' } },
          { name: 'Error rate (4xx / 5xx)', note: { kz: 'Клиент және сервер қателері бөлек', ru: 'Ошибки клиента и сервера раздельно' } },
          { name: 'Throughput (RPS)', note: { kz: 'Секундына өңделген сұраулар', ru: 'Обработанные запросы в секунду' } },
        ],
        risk: {
          kz: 'Валидацияланбаған кіріс: дұрыс емес типтер немесе шекарадан тыс мәндер модельге жетіп, дұрыс емес болжам береді немесе сервисті құлатады.',
          ru: 'Невалидированный вход: неверные типы или значения вне диапазона доходят до модели и дают неверный прогноз либо роняют сервис.',
        },
        mitigation: {
          kz: 'Қатаң Pydantic схемалары (диапазон, enum), сұрау өлшемін шектеу, rate limiting және модель қатесіне fallback жауабы.',
          ru: 'Строгие Pydantic-схемы (диапазоны, enum), ограничение размера запроса, rate limiting и fallback-ответ при ошибке модели.',
        },
      },
      {
        id: 'model-registry',
        code: 'OPS-02',
        icon: 'package',
        title: { kz: 'Модельдер тізілімі және нұсқалау', ru: 'Реестр моделей и версионирование' },
        summary: {
          kz: 'Артефактілерді қадағалау; қауіпті шикі pickle жүктеуін қауіпсіз сериализациямен алмастыру.',
          ru: 'Отслеживание артефактов; замена небезопасной загрузки сырого pickle безопасной сериализацией.',
        },
        tags: ['MLflow', 'ONNX', 'safetensors'],
        input: { name: 'churn-gbm', version: '4.2.0', artifact_format: 'onnx', sha256: '9f2c…e71a', training_data_ref: 'warehouse.features.churn_v4@2026-10-15', stage_request: 'production' },
        output: { registered: true, stage: 'production', previous: '4.1.3', signature_verified: true, model_card: 'registry/churn-gbm/4.2.0/card.md', rollback_ready: true },
        tools: [
          { name: 'MLflow Model Registry', note: { kz: 'Нұсқалар, кезеңдер және тектілік', ru: 'Версии, стадии и происхождение' } },
          { name: 'ONNX / safetensors / skops', note: { kz: 'Кодты орындамайтын сериализация форматтары', ru: 'Форматы сериализации без исполнения кода' } },
          { name: 'Sigstore / SHA-256', note: { kz: 'Артефакт қолтаңбасы және тұтастығы', ru: 'Подпись и целостность артефакта' } },
        ],
        metrics: [
          { name: 'Lineage coverage', note: { kz: 'Деректер мен кодқа сілтемесі бар модельдер', ru: 'Модели со ссылкой на данные и код' } },
          { name: 'Rollback time (min)', note: { kz: 'Алдыңғы нұсқаға қайту уақыты', ru: 'Время отката на предыдущую версию' } },
          { name: 'Unsigned artifacts', note: { kz: 'Мақсатты мән — 0', ru: 'Целевое значение — 0' } },
        ],
        risk: {
          kz: 'pickle.load() сенімсіз файлда ерікті кодты орындайды: ауыстырылған модель артефактісі серверді толық бақылауға мүмкіндік береді.',
          ru: 'pickle.load() исполняет произвольный код из недоверенного файла: подменённый артефакт модели даёт полный контроль над сервером.',
        },
        mitigation: {
          kz: 'Тек ONNX/safetensors/skops форматтары, жүктеу алдында хэш пен қолтаңбаны тексеру, тізілімге жазу құқығын шектеу.',
          ru: 'Только форматы ONNX/safetensors/skops, проверка хэша и подписи перед загрузкой, ограничение прав записи в реестр.',
        },
      },
      {
        id: 'hitl-audit',
        code: 'OPS-03',
        icon: 'user-check',
        title: { kz: 'Адам қатысуы және аудит журналы', ru: 'Human-in-the-Loop и аудит-журнал' },
        summary: {
          kz: 'Сенімділік шектері, қолмен қайта шешу кезегі және сәйкестік журналдары.',
          ru: 'Пороги уверенности, очередь ручного пересмотра и журналы соответствия.',
        },
        tags: ['confidence', 'override', 'audit log'],
        input: { request_id: 'a1f3-77', prediction: 'reject_claim', confidence: 0.58, policy: { auto_approve_min: 0.9, review_band: [0.5, 0.9] } },
        output: { decision_mode: 'human_review', queue: 'claims_l2', sla_hours: 4, audit: { event: 'routed_to_review', model_version: '2.3.1', input_hash: 'b77e…', ts: '2026-10-18T09:42:11Z' } },
        tools: [
          { name: 'Label Studio / Argilla', note: { kz: 'Қолмен тексеру және қайта белгілеу', ru: 'Ручная проверка и переразметка' } },
          { name: 'Append-only audit log (WORM)', note: { kz: 'Өзгертуге болмайтын журнал', ru: 'Неизменяемый журнал' } },
          { name: 'Policy engine (OPA)', note: { kz: 'Шешім ережелерін код ретінде басқару', ru: 'Правила принятия решений как код' } },
        ],
        metrics: [
          { name: 'Override rate', note: { kz: 'Адам модель шешімін өзгерткен үлес', ru: 'Доля решений, изменённых человеком' } },
          { name: 'Review SLA %', note: { kz: 'Мерзімінде қаралған өтінімдер', ru: 'Заявки, рассмотренные в срок' } },
          { name: 'Audit completeness', note: { kz: 'Толық із қалдырған шешімдер', ru: 'Решения с полным аудиторским следом' } },
        ],
        risk: {
          kz: 'Автоматтандыру бейімділігі: операторлар модель ұсынысын тексерусіз растайды, сөйтіп адам бақылауы формалды болып қалады.',
          ru: 'Предвзятость автоматизации: операторы подтверждают рекомендации модели без проверки, и человеческий контроль становится формальным.',
        },
        mitigation: {
          kz: 'Кездейсоқ бақылау үлгілері, модель ұсынысын жасырын қарау режимі және override себебін міндетті түрде көрсету.',
          ru: 'Случайные контрольные выборки, режим «слепой» проверки без подсказки модели и обязательное указание причины override.',
        },
      },
    ],
  },
];

export const allModules = layers.flatMap((l) => l.modules.map((m) => ({ ...m, layer: l })));
