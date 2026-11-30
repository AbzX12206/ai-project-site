import type { L } from '../i18n';
import type { RegionId } from './regions';

export type PropertyType = 'hotel' | 'lodge' | 'yurt';
export type Amenity = 'wifi' | 'breakfast' | 'parking' | 'spa' | 'pool' | 'transfer' | 'restaurant' | 'fireplace' | 'horse' | 'banya' | 'view' | 'family';

export const propertyTypes: { id: PropertyType; label: L }[] = [
  { id: 'hotel', label: { kz: 'Қонақүй', ru: 'Отель' } },
  { id: 'lodge', label: { kz: 'Эко-лодж / курорт', ru: 'Эко-лодж / курорт' } },
  { id: 'yurt', label: { kz: 'Этно-киіз үй / глэмпинг', ru: 'Этно-юрты / глэмпинг' } },
];

export const amenities: Record<Amenity, L> = {
  wifi: { kz: 'Wi-Fi', ru: 'Wi-Fi' },
  breakfast: { kz: 'Таңғы ас', ru: 'Завтрак' },
  parking: { kz: 'Тұрақ', ru: 'Парковка' },
  spa: { kz: 'SPA', ru: 'SPA' },
  pool: { kz: 'Бассейн', ru: 'Бассейн' },
  transfer: { kz: 'Трансфер', ru: 'Трансфер' },
  restaurant: { kz: 'Мейрамхана', ru: 'Ресторан' },
  fireplace: { kz: 'Алау / камин', ru: 'Костёр / камин' },
  horse: { kz: 'Атпен серуен', ru: 'Конные прогулки' },
  banya: { kz: 'Монша', ru: 'Баня' },
  view: { kz: 'Панорамалық көрініс', ru: 'Панорамный вид' },
  family: { kz: 'Отбасылық нөмірлер', ru: 'Семейные номера' },
};

export type Hotel = {
  id: string;
  name: L;
  region: RegionId;
  place: L;
  type: PropertyType;
  stars: number | null;
  price: number; // per night, KZT
  rating: number;
  reviews: number;
  amenities: Amenity[];
  description: L;
  photo: string;
  nearby: string[]; // destination ids
};

export const hotels: Hotel[] = [
  {
    id: 'esil-riverside', region: 'astana', type: 'hotel', stars: 5, price: 62000, rating: 9.2, reviews: 1284, photo: 'astana', nearby: ['baiterek', 'expo'],
    name: { kz: 'Esil Riverside Hotel', ru: 'Esil Riverside Hotel' }, place: { kz: 'Астана, Есіл жағалауы', ru: 'Астана, набережная Есиля' },
    amenities: ['wifi', 'breakfast', 'spa', 'pool', 'restaurant', 'transfer'],
    description: { kz: 'Сол жағалаудағы бизнес және демалыс қонақүйі, Бәйтерекке 10 минут жаяу.', ru: 'Отель для бизнеса и отдыха на левом берегу, 10 минут пешком до Байтерека.' },
  },
  {
    id: 'saryarka-boutique', region: 'astana', type: 'hotel', stars: 4, price: 34000, rating: 8.8, reviews: 642, photo: 'khanshatyr', nearby: ['expo', 'baiterek'],
    name: { kz: 'Saryarka Boutique Rooms', ru: 'Saryarka Boutique Rooms' }, place: { kz: 'Астана, EXPO маңы', ru: 'Астана, район EXPO' },
    amenities: ['wifi', 'breakfast', 'parking', 'family'],
    description: { kz: 'Қазақ өрнектерімен безендірілген 28 нөмірлі бутик-қонақүй.', ru: 'Бутик-отель на 28 номеров с интерьерами в казахском орнаменте.' },
  },
  {
    id: 'alatau-panorama', region: 'almaty', type: 'hotel', stars: 5, price: 70000, rating: 9.3, reviews: 1710, photo: 'medeu', nearby: ['charyn', 'tamgaly'],
    name: { kz: 'Alatau Panorama Hotel', ru: 'Alatau Panorama Hotel' }, place: { kz: 'Алматы, Медеу ауданы', ru: 'Алматы, Медеуский район' },
    amenities: ['wifi', 'breakfast', 'spa', 'pool', 'view', 'restaurant', 'transfer'],
    description: { kz: 'Іле Алатауына қарайтын террасалы нөмірлер, Медеу мен Шымбұлаққа 15 минут.', ru: 'Номера с террасами и видом на Заилийский Алатау, 15 минут до Медеу и Шымбулака.' },
  },
  {
    id: 'old-square', region: 'almaty', type: 'hotel', stars: 4, price: 38000, rating: 8.9, reviews: 935, photo: 'zenkov', nearby: ['charyn', 'kolsai'],
    name: { kz: 'Old Square Boutique', ru: 'Old Square Boutique' }, place: { kz: 'Алматы, Панфилов саябағы маңы', ru: 'Алматы, у парка Панфиловцев' },
    amenities: ['wifi', 'breakfast', 'restaurant', 'family'],
    description: { kz: 'Тарихи орталықтағы шағын қонақүй — турлардың көбі осы жерден басталады.', ru: 'Небольшой отель в историческом центре — отсюда стартует большинство туров.' },
  },
  {
    id: 'saty-guesthouse', region: 'almaty', type: 'lodge', stars: 3, price: 18000, rating: 9.0, reviews: 412, photo: 'kaindy', nearby: ['kolsai', 'kaindy'],
    name: { kz: 'Saty Mountain Guesthouse', ru: 'Saty Mountain Guesthouse' }, place: { kz: 'Саты ауылы, Көлсай маңы', ru: 'Село Саты, у Кольсая' },
    amenities: ['breakfast', 'parking', 'banya', 'horse', 'family'],
    description: { kz: 'Жергілікті отбасы ұстайтын қонақ үй: үй тағамдары, монша және атқа серуен.', ru: 'Гостевой дом местной семьи: домашняя кухня, баня и конные прогулки.' },
  },
  {
    id: 'okzhetpes-resort', region: 'akmola', type: 'lodge', stars: 4, price: 55000, rating: 8.7, reviews: 1120, photo: 'burabay', nearby: ['burabay', 'zerendi'],
    name: { kz: 'Okzhetpes Lakeside Resort', ru: 'Okzhetpes Lakeside Resort' }, place: { kz: 'Бурабай, Үлкен Шабақты жағасы', ru: 'Бурабай, берег Большого Чебачьего' },
    amenities: ['wifi', 'breakfast', 'spa', 'pool', 'view', 'family', 'parking'],
    description: { kz: 'Қарағайлы орман ішіндегі курорт: жеке жағажай, SPA және шаңғы жолдары.', ru: 'Курорт в сосновом бору: собственный пляж, SPA и лыжные трассы.' },
  },
  {
    id: 'bozzhyra-yurt', region: 'mangystau', type: 'yurt', stars: null, price: 28000, rating: 9.4, reviews: 287, photo: 'yurt', nearby: ['bozzhyra', 'beketata'],
    name: { kz: 'Bozzhyra Ethno-Yurt Camp', ru: 'Bozzhyra Ethno-Yurt Camp' }, place: { kz: 'Маңғыстау, Бозжыра шыңы', ru: 'Мангистау, чинк Бозжыры' },
    amenities: ['fireplace', 'view', 'breakfast'],
    description: { kz: 'Үстірт жиегіндегі алты киіз үй: ұлттық дастархан, алау және жұлдызды аспан.', ru: 'Шесть юрт на краю Устюрта: национальный дастархан, костёр и звёздное небо.' },
  },
  {
    id: 'caspian-shore', region: 'mangystau', type: 'hotel', stars: 4, price: 40000, rating: 8.6, reviews: 768, photo: 'sherkala', nearby: ['sherkala', 'torysh'],
    name: { kz: 'Caspian Shore Hotel', ru: 'Caspian Shore Hotel' }, place: { kz: 'Ақтау, 14-шағын аудан', ru: 'Актау, 14-й микрорайон' },
    amenities: ['wifi', 'breakfast', 'pool', 'view', 'transfer'],
    description: { kz: 'Каспий жағасындағы қонақүй — Маңғыстау экспедицияларының бастапқы нүктесі.', ru: 'Отель на берегу Каспия — стартовая точка экспедиций по Мангистау.' },
  },
  {
    id: 'belukha-lodge', region: 'east', type: 'lodge', stars: 3, price: 25000, rating: 9.1, reviews: 154, photo: 'katon', nearby: ['katon', 'rakhmanov'],
    name: { kz: 'Belukha Eco-Lodge', ru: 'Belukha Eco-Lodge' }, place: { kz: 'Катонқарағай ауылы', ru: 'Село Катон-Карагай' },
    amenities: ['breakfast', 'banya', 'horse', 'fireplace', 'parking'],
    description: { kz: 'Балқарағайдан салынған үйлер, марал фермасына экскурсия және тау маршруттары.', ru: 'Кедровые домики, экскурсии на маралью ферму и горные маршруты.' },
  },
  {
    id: 'yasawi-courtyard', region: 'turkistan', type: 'hotel', stars: 4, price: 36000, rating: 8.9, reviews: 503, photo: 'yasawi', nearby: ['yasawi'],
    name: { kz: 'Yasawi Courtyard Hotel', ru: 'Yasawi Courtyard Hotel' }, place: { kz: 'Түркістан, тарихи орталық', ru: 'Туркестан, исторический центр' },
    amenities: ['wifi', 'breakfast', 'restaurant', 'pool', 'family'],
    description: { kz: 'Ішкі ауласы бар қонақүй, кесенеге 7 минут жаяу.', ru: 'Отель с внутренним двориком, 7 минут пешком до мавзолея.' },
  },
  {
    id: 'basshi-glamping', region: 'zhetysu', type: 'yurt', stars: null, price: 22000, rating: 8.8, reviews: 176, photo: 'altynemel', nearby: ['altynemel'],
    name: { kz: 'Basshi Steppe Glamping', ru: 'Basshi Steppe Glamping' }, place: { kz: 'Басшы ауылы, Алтынемел', ru: 'Село Басши, Алтын-Эмель' },
    amenities: ['breakfast', 'fireplace', 'view', 'parking'],
    description: { kz: 'Ұлттық парк шекарасындағы глэмпинг-шатырлар мен киіз үйлер.', ru: 'Глэмпинг-шатры и юрты на границе национального парка.' },
  },
  {
    id: 'shymbulak-chalet', region: 'almaty', type: 'lodge', stars: 4, price: 48000, rating: 9.0, reviews: 667, photo: 'bigalmaty', nearby: ['charyn'],
    name: { kz: 'Alatau Mountain Chalet', ru: 'Alatau Mountain Chalet' }, place: { kz: 'Алматы, Үлкен Алматы шатқалы', ru: 'Алматы, Большое Алматинское ущелье' },
    amenities: ['wifi', 'breakfast', 'fireplace', 'banya', 'view', 'parking'],
    description: { kz: 'Үлкен Алматы көліне жол бойындағы ағаш шале, тау трекингтеріне ыңғайлы.', ru: 'Деревянное шале по дороге к Большому Алматинскому озеру, удобно для горных треккингов.' },
  },
];

export const hotelById = (id: string) => hotels.find((h) => h.id === id);
