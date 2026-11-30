import type { L } from '../i18n';
import type { RegionId } from './regions';

export type Theme = 'steppe' | 'lakes' | 'architecture' | 'traditions';
export type GalleryItem = { photo: string; theme: Theme; region: RegionId; caption: L };

export const gallery: GalleryItem[] = [
  { photo: 'bozzhyra', theme: 'steppe', region: 'mangystau', caption: { kz: 'Бозжыра шатқалы, Үстірт', ru: 'Урочище Бозжыра, Устюрт' } },
  { photo: 'kolsai', theme: 'lakes', region: 'almaty', caption: { kz: 'Бірінші Көлсай көлі', ru: 'Первое Кольсайское озеро' } },
  { photo: 'yasawi', theme: 'architecture', region: 'turkistan', caption: { kz: 'Қожа Ахмет Ясауи кесенесі, Түркістан', ru: 'Мавзолей Ходжи Ахмеда Ясави, Туркестан' } },
  { photo: 'charyn', theme: 'steppe', region: 'almaty', caption: { kz: 'Шарын шатқалы, «Қамалдар аңғары»', ru: 'Чарынский каньон, «Долина замков»' } },
  { photo: 'yurt', theme: 'traditions', region: 'west', caption: { kz: 'Ақтөбе облысындағы жартас етегіндегі киіз үй', ru: 'Юрта у подножия скал, Актюбинская область' } },
  { photo: 'baiterek', theme: 'architecture', region: 'astana', caption: { kz: 'Бәйтерек монументі, Астана', ru: 'Монумент «Байтерек», Астана' } },
  { photo: 'kaindy', theme: 'lakes', region: 'almaty', caption: { kz: 'Қайыңды көліндегі су астында қалған шыршалар', ru: 'Затопленные ели озера Каинды' } },
  { photo: 'khludov', theme: 'traditions', region: 'zhetysu', caption: { kz: 'Н. Хлудов. «Қазақ киіз үйінің іші», 1914', ru: 'Н. Хлудов. «Интерьер казахской юрты», 1914' } },
  { photo: 'sherkala', theme: 'steppe', region: 'mangystau', caption: { kz: 'Шерқала тауы, Маңғыстау', ru: 'Гора Шеркала, Мангистау' } },
  { photo: 'burabay', theme: 'lakes', region: 'akmola', caption: { kz: 'Бурабай көлі мен Оқжетпес жартасы', ru: 'Озеро Бурабай и скала Окжетпес' } },
  { photo: 'khanshatyr', theme: 'architecture', region: 'astana', caption: { kz: '«Хан Шатыр» сауда-ойын-сауық орталығы', ru: 'Торгово-развлекательный центр «Хан Шатыр»' } },
  { photo: 'altynemel', theme: 'steppe', region: 'zhetysu', caption: { kz: 'Алтынемел ұлттық паркі', ru: 'Национальный парк Алтын-Эмель' } },
  { photo: 'bigalmaty', theme: 'lakes', region: 'almaty', caption: { kz: 'Үлкен Алматы көлі', ru: 'Большое Алматинское озеро' } },
  { photo: 'zenkov', theme: 'architecture', region: 'almaty', caption: { kz: 'Вознесенский кафедралдық соборы, Алматы', ru: 'Вознесенский кафедральный собор, Алматы' } },
  { photo: 'tamgaly', theme: 'traditions', region: 'almaty', caption: { kz: 'Таңбалы жартас суреттері', ru: 'Наскальные рисунки Тамгалы' } },
  { photo: 'katon', theme: 'lakes', region: 'east', caption: { kz: 'Катонқарағай, Оңтүстік Алтай', ru: 'Катон-Карагай, Южный Алтай' } },
  { photo: 'aishabibi', theme: 'architecture', region: 'zhambyl', caption: { kz: 'Айша бибі кесенесінің терракота өрнегі', ru: 'Терракотовый декор мавзолея Айша-Биби' } },
  { photo: 'aktolagay', theme: 'steppe', region: 'west', caption: { kz: 'Ақтолағай бор үстірті', ru: 'Меловое плато Актолагай' } },
  { photo: 'rakhmanov', theme: 'lakes', region: 'east', caption: { kz: 'Рахман қайнарлары маңындағы көл', ru: 'Озеро у Рахмановских ключей' } },
  { photo: 'medeu', theme: 'lakes', region: 'almaty', caption: { kz: 'Медеу маңындағы Іле Алатауы', ru: 'Заилийский Алатау в окрестностях Медеу' } },
  { photo: 'baikonur', theme: 'architecture', region: 'kyzylorda', caption: { kz: 'Байқоңыр ғарыш айлағы', ru: 'Космодром Байконур' } },
  { photo: 'ulytau', theme: 'architecture', region: 'central', caption: { kz: 'Жошы хан кесенесі, Ұлытау', ru: 'Мавзолей Джучи-хана, Улытау' } },
  { photo: 'zerendi', theme: 'lakes', region: 'akmola', caption: { kz: 'Зеренді көлі', ru: 'Озеро Зеренди' } },
  { photo: 'astana', theme: 'architecture', region: 'astana', caption: { kz: 'Астананың сол жағалауы', ru: 'Левый берег Астаны' } },
  { photo: 'beketata', theme: 'traditions', region: 'mangystau', caption: { kz: 'Бекет ата жерасты мешітіне зиярат', ru: 'Паломничество к подземной мечети Бекет-Ата' } },
  { photo: 'jungar', theme: 'lakes', region: 'zhetysu', caption: { kz: 'Жоңғар Алатауы', ru: 'Джунгарский Алатау' } },
];
