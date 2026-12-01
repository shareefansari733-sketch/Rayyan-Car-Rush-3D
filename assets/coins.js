// Transient snapshots are retried while the page is open. Durable progress lives on Netlify.
export function setupCoins(onChange) {
  const races = new Map();
  let current, saved = 0, ready = false, busy = false, failed = false;
  const notify = () => onChange({
    saved,
    total: saved + [...races.values()].reduce((sum, r) => sum + Math.floor(r.meters / 25) - r.credited, 0),
    ready, failed,
    pending: [...races.values()].some(r => Math.floor(r.meters / 25) > r.credited),
  });
  async function sync() {
    if (busy) return;
    busy = true;
    const snapshots = [...races.values()].filter(r => Math.floor(r.meters / 25) > r.credited)
      .slice(0, 50).map(r => ({ id: r.id, meters: r.meters }));
    try {
      // Establish the anonymous browser cookie before sending any race rewards.
      if (!ready) {
        const response = await fetch('/api/progress', { cache: 'no-store' });
        if (!response.ok) throw new Error('Progress unavailable');
        saved = (await response.json()).coins;
        ready = true;
      }
      if (snapshots.length) {
        const response = await fetch('/api/progress', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ races: snapshots }), keepalive: true,
        });
        if (!response.ok) throw new Error('Save failed');
        saved = (await response.json()).coins;
        for (const snapshot of snapshots) {
          const race = races.get(snapshot.id);
          race.credited = Math.floor(snapshot.meters / 25);
          if (race !== current && Math.floor(race.meters / 25) === race.credited) races.delete(race.id);
        }
      }
      failed = false;
    } catch { failed = true; }
    finally { busy = false; notify(); }
  }
  window.addEventListener('online', sync);
  window.addEventListener('pagehide', sync);
  document.addEventListener('visibilitychange', () => { if (document.hidden) sync(); });
  setInterval(sync, 10000);
  sync();
  return {
    begin() {
      sync();
      if (current && Math.floor(current.meters / 25) === current.credited) races.delete(current.id);
      current = { id: crypto.randomUUID(), meters: 0, credited: 0 };
      races.set(current.id, current);
      notify();
    },
    update(meters) {
      if (!current) return;
      const before = Math.floor(current.meters / 25);
      current.meters = Math.max(current.meters, Math.floor(meters));
      if (Math.floor(current.meters / 25) !== before) { notify(); sync(); }
    },
    sync,
  };
}
