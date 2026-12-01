import { setupCoins } from "./coins.js";

// Garage UI and vehicle variants, kept separate from the recovered game bundle.
export function setupGarage(api) {
  const cars = [
    { id: 'sport', name: 'Mahindra Scorpio', type: 'Scorpio Classic SUV', color: '#e8e5da', roof: 23, coins: 0 },
    { id: 'coupe', name: 'Sunset Coupe', type: 'Street coupe', color: '#ffb347', roof: 35, coins: 25 },
    { id: 'rally', name: 'Forest Rally', type: 'Rally car', color: '#53b980', roof: 33, coins: 75 },
    { id: 'suv', name: 'Arctic SUV', type: 'Sport utility', color: '#e4edf4', roof: 23, coins: 150 },
    { id: 'pickup', name: 'Desert Pickup', type: 'Pickup truck', color: '#d59257', roof: 24, coins: 250 },
    { id: 'super', name: 'Azure X', type: 'Supercar', color: '#3ecadd', roof: 43, coins: 400 }
  ];
  const models = new Map();
  let selected = cars[0];
  const screen = document.getElementById('garage-screen');
  const list = document.getElementById('car-options');
  const status = document.getElementById('car-selection');
  let progress = { saved: 0, total: 0, ready: false, failed: false, pending: false };
  const buttons = new Map();
  const wallet = document.getElementById('garage-coins');
  const saveStatus = document.getElementById('coin-save-status');
  const nextCar = document.getElementById('next-car');
  const progressBar = document.getElementById('unlock-progress');
  const hudCoins = document.getElementById('coin-total');
  function renderProgress(next) {
    const before = progress.saved;
    const wasReady = progress.ready;
    progress = next;
    wallet.textContent = next.total.toLocaleString();
    hudCoins.textContent = next.total.toLocaleString();
    saveStatus.textContent = next.failed
      ? 'Save रुका है · Internet आने पर retry होगा। Save होने तक यह page खुला रखें।'
      : !next.ready ? 'Saved coins लोड हो रहे हैं…'
      : next.pending ? 'Coins save हो रहे हैं…' : 'Progress saved · इसी browser में';
    for (const car of cars) {
      const button = buttons.get(car.id);
      if (!button) continue;
      const locked = next.saved < car.coins;
      button.setAttribute('aria-disabled', String(locked));
      button.classList.toggle('locked', locked);
      button.querySelector('.car-unlock').textContent = locked
        ? `${car.coins} coins · Locked` : car.coins === 0 ? 'Starter · Free' : 'Unlocked';
      if (before < car.coins && next.saved >= car.coins) {
        status.textContent = `${car.name} unlocked! अब इसे चुनें।`;
        if (wasReady) api.announce?.(`${car.name} UNLOCKED!`);
      }
    }
    const target = cars.find(car => car.coins > next.saved);
    nextCar.textContent = target
      ? `${target.name} · ${Math.max(0, target.coins - next.total)} coins बाकी${next.total >= target.coins ? ' · Saving…' : ''}`
      : 'सभी 6 cars unlock हो गई हैं!';
    progressBar.max = target?.coins || 400;
    progressBar.value = Math.min(next.total, progressBar.max);
  }
  const coins = setupCoins(renderProgress);
  document.getElementById('retry-coins').addEventListener('click', () => coins.sync());
  function illustration(car) {
    const pickup = car.id === 'pickup';
    if(car.id === 'sport') return `<svg viewBox="0 0 200 100" aria-hidden="true"><path d="M20 49 L53 43 L62 23 H148 L168 45 L180 53 V78 H19Z" fill="#e8e5da"/><path d="M65 29 H88 V49 H56Z M95 29 H118 V49 H95Z M125 29 H145 L158 49 H125Z" fill="#263d46"/><path d="M20 73 H180 M64 21 H146" stroke="#626f72" stroke-width="5"/><circle cx="52" cy="76" r="15" fill="#253033"/><circle cx="149" cy="76" r="15" fill="#253033"/><circle cx="52" cy="76" r="8" fill="#abb5b9"/><circle cx="149" cy="76" r="8" fill="#abb5b9"/><path d="M22 54 H37 V64 H22Z" fill="#fff0ba"/></svg>`;
    return `<svg viewBox="0 0 200 100" aria-hidden="true"><ellipse cx="100" cy="84" rx="80" ry="5" fill="#100c20"/><path d="M21 61 L48 54 L69 ${car.roof} H${pickup ? 105 : 125} L149 55 L177 61 L183 78 H18Z" fill="${car.color}"/><path d="M73 ${car.roof + 4} H${pickup ? 102 : 122} L138 55 H59Z" fill="#1c2940"/>${pickup ? '<path d="M113 44 H166 V57 H113Z" fill="#684c3c"/>' : ''}<path d="M28 63 H45 V68 H26Z" fill="#fff1c2"/><path d="M169 63 H179 V68 H169Z" fill="#e54756"/><path d="M24 76 H178" stroke="#30273e" stroke-width="5"/>${car.id === 'rally' ? '<path d="M78 59 H121 V73 H78Z" fill="#eee7d7"/><text x="99" y="70" text-anchor="middle" font-size="11" fill="#243b30">07</text>' : ''}${car.id === 'super' || car.id === 'sport' ? '<path d="M157 53 V47 H179 V51 H166 V56" fill="currentColor"/>' : ''}<circle cx="54" cy="76" r="15" fill="#171421"/><circle cx="149" cy="76" r="15" fill="#171421"/><circle cx="54" cy="76" r="8" fill="#b9becd"/><circle cx="149" cy="76" r="8" fill="#b9becd"/></svg>`;
  }
  for (const car of cars) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'car-option';
    button.setAttribute('aria-pressed', String(car === selected));
    button.innerHTML = `${illustration(car)}<span class="car-name">${car.name}</span><span class="car-type">${car.type}</span><span class="car-unlock"></span><span class="car-check" aria-hidden="true">✓</span>`;
    button.addEventListener('click', () => {
      if (progress.saved < car.coins) {
        status.textContent = `${car.name}: ${Math.max(0, car.coins - progress.total)} coins और जमा करें।${progress.total >= car.coins ? ' Coins save होने का इंतज़ार करें।' : ''}`;
        return;
      }
      selected = car;
      for (const sibling of list.children) sibling.setAttribute('aria-pressed', String(sibling === button));
      status.textContent = `${car.name} selected · चुनी हुई कार`;
      if (!models.has(car.id)) models.set(car.id, makeCar(car));
      api.select(models.get(car.id));
    });
    buttons.set(car.id, button);
    list.appendChild(button);
  }
  renderProgress(progress);
  function makeCar(car) {
    if(car.id === 'sport') return api.scorpio();
    const vehicle = api.sports(car.color, { player: car.id === 'sport' || car.id === 'super' || car.id === 'rally' });
    const body = vehicle.group.children[1];
    const cabin = vehicle.group.children[2];
    const roof = vehicle.group.children[3];
    const paint = api.paint(car.color);
    const box = (w, h, d, material, x, y, z) => {
      // Shared box geometry avoids allocating GPU resources on each selection.
      const mesh = api.box(material, x, y, z);
      mesh.scale.set(w, h, d);
      vehicle.group.add(mesh);
    };
    if (car.id === 'coupe') {
      cabin.scale.set(.92, .85, .85);
      roof.position.y = 1.46;
      roof.scale.z = .85;
    } else if (car.id === 'suv') {
      body.scale.y = 1.5;
      cabin.scale.set(1.06, 1.65, 1.35);
      cabin.position.set(0, 1.58, .08);
      roof.scale.set(1.1, 1, 1.65);
      roof.position.set(0, 2.06, .08);
      for (const x of [-.65, .65]) box(.08, .1, 2, api.dark, x, 2.15, .08);
    } else if (car.id === 'pickup') {
      body.scale.y = 1.3;
      cabin.scale.set(1, 1.3, .65);
      cabin.position.set(0, 1.4, -.65);
      roof.scale.z = .7;
      roof.position.set(0, 1.77, -.65);
      box(1.6, .08, 1.6, api.dark, 0, 1, 1.15);
      for (const x of [-.87, .87]) box(.12, .44, 1.8, paint, x, 1.12, 1.1);
      box(1.8, .44, .12, paint, 0, 1.12, 1.94);
    } else if (car.id === 'rally') {
      box(.9, .22, .15, api.white, 0, .87, -2.08);
      box(1, .14, 1, api.dark, 0, 1.66, .25);
      for (const wheel of vehicle.wheels) wheel.scale.set(1, 1.12, 1.12);
    } else if (car.id === 'super') {
      body.scale.y = .72;
      cabin.scale.y = .65;
      cabin.position.y = 1.1;
      roof.position.y = 1.3;
      box(1.9, .08, .28, api.dark, 0, .35, -2.06);
    }
    api.shadow(vehicle.group);
    return vehicle;
  }
  function open() {
    coins.sync();
    api.stop();
    screen.classList.remove('hidden');
    document.getElementById('btn-drive').focus({ preventScroll: true });
  }
  document.getElementById('btn-drive').addEventListener('click', () => {
    screen.classList.add('hidden');
    api.start();
    document.getElementById('btn-pause').focus({ preventScroll: true });
  });
  document.querySelectorAll('[data-open-garage]').forEach(button => button.addEventListener('click', open));
  return { open, beginRace: () => coins.begin(), updateCoins: meters => coins.update(meters), saveCoins: () => coins.sync() };
}
