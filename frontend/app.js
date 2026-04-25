const TASHKENT = { latitude: 41.2995, longitude: 69.2401, method: 3 };

const PRAYERS = [
  { key: 'Fajr',    ru: 'Фаджр',  ar: 'الفجر' },
  { key: 'Dhuhr',   ru: 'Зухр',   ar: 'الظهر' },
  { key: 'Asr',     ru: 'Аср',    ar: 'العصر' },
  { key: 'Maghrib', ru: 'Магриб', ar: 'المغرب' },
  { key: 'Isha',    ru: 'Иша',    ar: 'العشاء' },
];

const dateLabel = new Intl.DateTimeFormat('ru-RU', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
});

function pad(n) { return String(n).padStart(2, '0'); }

function todayParts(date = new Date()) {
  return {
    dd: pad(date.getDate()),
    mm: pad(date.getMonth() + 1),
    yyyy: date.getFullYear(),
  };
}

function buildApiUrl(date) {
  const { dd, mm, yyyy } = todayParts(date);
  const params = new URLSearchParams({
    latitude: TASHKENT.latitude,
    longitude: TASHKENT.longitude,
    method: TASHKENT.method,
  });
  return `https://api.aladhan.com/v1/timings/${dd}-${mm}-${yyyy}?${params}`;
}

async function fetchTimings(date) {
  const res = await fetch(buildApiUrl(date));
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  if (json.code !== 200 || !json.data || !json.data.timings) {
    throw new Error('Bad response payload');
  }
  return json.data.timings;
}

function parseTimeToday(hhmm, base = new Date()) {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(base);
  d.setHours(h, m, 0, 0);
  return d;
}

function determineCurrentPrayer(timings, now = new Date()) {
  let current = null;
  for (const p of PRAYERS) {
    const t = parseTimeToday(timings[p.key], now);
    if (t <= now) current = p.key;
  }
  return current;
}

function findNextPrayer(timings, now = new Date()) {
  for (const p of PRAYERS) {
    const t = parseTimeToday(timings[p.key], now);
    if (t > now) return { ...p, at: t };
  }
  return null;
}

function renderPrayers(timings, now = new Date()) {
  const list = document.getElementById('prayers-list');
  const currentKey = determineCurrentPrayer(timings, now);
  list.innerHTML = '';
  for (const p of PRAYERS) {
    const li = document.createElement('li');
    li.className = 'prayer' + (p.key === currentKey ? ' prayer--current' : '');
    li.innerHTML = `
      <div>
        <div class="prayer__name">${p.ru}
          <span class="prayer__name-ar">${p.ar}</span>
        </div>
      </div>
      <div class="prayer__time">${timings[p.key]}</div>
    `;
    list.appendChild(li);
  }
}

function formatCountdown(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

function renderNext(timings) {
  const box = document.getElementById('next-prayer');
  const nameEl = document.getElementById('next-name');
  const cdEl = document.getElementById('next-countdown');

  function tick() {
    const now = new Date();
    const next = findNextPrayer(timings, now);
    if (!next) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    nameEl.textContent = `${next.ru} • ${timings[next.key]}`;
    cdEl.textContent = formatCountdown(next.at - now);
  }

  tick();
  return setInterval(tick, 1000);
}

function showError() {
  document.getElementById('prayers-list').innerHTML = '';
  document.getElementById('prayers-error').hidden = false;
}

async function init() {
  const now = new Date();
  document.getElementById('today-date').textContent =
    dateLabel.format(now).replace(/^./, c => c.toUpperCase());

  try {
    const timings = await fetchTimings(now);
    renderPrayers(timings, now);
    renderNext(timings);
  } catch (err) {
    console.error('Failed to load prayer times:', err);
    showError();
  }
}

document.addEventListener('DOMContentLoaded', init);
