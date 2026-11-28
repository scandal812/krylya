// Часы работы одинаковые у всех трёх баров. [открытие, закрытие] в минутах от полуночи; закрытие после полуночи — больше 1440
const HOURS = { 1: [690, 1500], 2: [690, 1500], 3: [690, 1500], 4: [690, 1500], 5: [690, 1620], 6: [780, 1620], 0: [780, 1500] };
const hhmm = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

// Статус «открыто до…» по времени Вологды (Москва), а не по часам посетителя
function barStatus(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Moscow', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(now).map((x) => [x.type, x.value]));
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
  const min = +p.hour * 60 + +p.minute;
  const yday = (day + 6) % 7;
  if (min + 1440 < HOURS[yday][1]) return { open: true, text: `открыто до ${hhmm(HOURS[yday][1])}` }; // ночь после вчерашнего дня
  const [o, c] = HOURS[day];
  if (min >= o && min < c) return { open: true, text: `открыто до ${hhmm(c)}` };
  if (min < o) return { open: false, text: `откроемся в ${hhmm(o)}` };
  return { open: false, text: `завтра с ${hhmm(HOURS[(day + 1) % 7][0])}` };
}
// самопроверка: ночь после пятницы, ночь после четверга, утро понедельника
console.assert(barStatus(new Date('2026-11-27T23:30:00Z')).text === 'открыто до 03:00', 'Сб 02:30 МСК — пятничная ночь');
console.assert(barStatus(new Date('2026-11-26T22:30:00Z')).open === false, 'Пт 01:30 МСК — закрыто');
console.assert(barStatus(new Date('2026-11-23T07:00:00Z')).text === 'откроемся в 11:30', 'Пн 10:00 МСК');

const paintHours = () => {
  const s = barStatus();
  document.querySelectorAll('.hours').forEach((el) => { el.textContent = s.text; el.classList.toggle('is-closed', !s.open); });
};
paintHours();
setInterval(paintHours, 60000);

// Сигнатура: стопка полароидов — клик (или Enter/пробел) уносит верхнее фото вправо и кладёт его под низ
document.querySelectorAll('.stack').forEach((stack) => {
  let busy = false;
  stack.addEventListener('click', () => {
    if (busy) return;
    const top = stack.firstElementChild;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { stack.append(top); return; }
    busy = true;
    top.classList.add('is-fly');
    setTimeout(() => { top.classList.remove('is-fly'); stack.append(top); busy = false; }, 520);
  });
});

// Появление блоков: шаг 50 мс внутри однородных групп
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
}, { threshold: 0.15 });
document.querySelectorAll('.bars__grid, .dishes, .corp__prices, .events__list, .contacts__grid').forEach((g) => {
  [...g.children].forEach((el, i) => el.style.setProperty('--d', `${i * 50}ms`));
});
// первый экран — лесенка из AI-RULES MOT-01
[['.logo', 300], ['.nav', 420], ['.hero__title', 900], ['.hero__sub', 1040], ['.hero__cta', 1200], ['.strip', 1300]]
  .forEach(([s, d]) => document.querySelector(s)?.style.setProperty('--d', `${d}ms`));
document.querySelectorAll('.rise').forEach((el) => { if (!el.closest('.hero, .bar')) io.observe(el); });
requestAnimationFrame(() => document.querySelectorAll('.hero .rise, .bar .rise').forEach((el) => el.classList.add('is-in')));

// Шапка плотнеет после первого экрана; на телефоне текст первого экрана встаёт над полосой баров
const bar = document.querySelector('.bar');
const strip = document.querySelector('.strip');
const onScroll = () => bar.classList.toggle('is-solid', window.scrollY > window.innerHeight * 0.85);
const onResize = () => document.documentElement.style.setProperty('--strip-h', `${strip.offsetHeight}px`);
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onResize);
onScroll(); onResize();

// Cookie: при первом заходе, после появления первого экрана; согласие запоминаем
const cookie = document.querySelector('.cookie');
let agreed = false;
try { agreed = localStorage.getItem('krylya-cookie') === '1'; } catch (e) { /* приватный режим */ }
if (!agreed) setTimeout(() => { cookie.hidden = false; }, 1800);
cookie.querySelector('.cookie__ok').addEventListener('click', () => {
  cookie.hidden = true;
  try { localStorage.setItem('krylya-cookie', '1'); } catch (e) { /* приватный режим */ }
});
