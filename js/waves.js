// Configuration des 10 vagues (data-driven : ajouter une vague = ajouter une entrée ici).
// Chaque entrée d'une vague définit un flux d'ennemis : type, nombre, intervalle entre spawns (s).
export const WAVES = [
  { entries: [{ type: 'basic', count: 8, interval: 0.8 }] },
  { entries: [{ type: 'basic', count: 12, interval: 0.65 }] },
  { entries: [{ type: 'basic', count: 8, interval: 0.6 }, { type: 'fast', count: 4, interval: 0.6 }] },
  { entries: [{ type: 'fast', count: 10, interval: 0.5 }, { type: 'basic', count: 6, interval: 0.55 }] },
  { entries: [{ type: 'tank', count: 3, interval: 1.2 }, { type: 'basic', count: 8, interval: 0.6 }] },
  { entries: [{ type: 'tank', count: 5, interval: 1.0 }, { type: 'fast', count: 8, interval: 0.5 }, { type: 'blinde', count: 3, interval: 1.1 }] },
  { entries: [{ type: 'basic', count: 14, interval: 0.5 }, { type: 'fast', count: 10, interval: 0.45 }, { type: 'blinde', count: 4, interval: 1.0 }] },
  { entries: [{ type: 'tank', count: 6, interval: 0.9 }, { type: 'fast', count: 10, interval: 0.45 }, { type: 'basic', count: 6, interval: 0.5 }, { type: 'blinde', count: 5, interval: 0.9 }, { type: 'regen', count: 4, interval: 1.0 }] },
  { entries: [{ type: 'tank', count: 8, interval: 0.8 }, { type: 'fast', count: 12, interval: 0.4 }, { type: 'basic', count: 10, interval: 0.45 }, { type: 'blinde', count: 6, interval: 0.8 }, { type: 'regen', count: 6, interval: 0.9 }] },
  { entries: [{ type: 'tank', count: 10, interval: 0.7 }, { type: 'fast', count: 14, interval: 0.35 }, { type: 'basic', count: 14, interval: 0.4 }, { type: 'blinde', count: 8, interval: 0.7 }, { type: 'regen', count: 8, interval: 0.8 }] },
];

// Entrelace les flux d'une vague pour un spawn qui alterne les types
// plutôt que d'envoyer chaque type l'un après l'autre.
function buildSpawnQueue(waveConfig) {
  const streams = waveConfig.entries.map((entry) => ({
    type: entry.type,
    remaining: entry.count,
    interval: entry.interval,
    nextTime: 0,
  }));

  const events = [];
  while (streams.some((s) => s.remaining > 0)) {
    const active = streams.filter((s) => s.remaining > 0);
    const earliest = active.reduce((a, b) => (a.nextTime <= b.nextTime ? a : b));
    events.push({ type: earliest.type, time: earliest.nextTime });
    earliest.remaining--;
    earliest.nextTime += earliest.interval;
  }

  events.sort((a, b) => a.time - b.time);
  return events;
}

export class WaveManager {
  constructor(waves) {
    this.waves = waves;
    this.currentIndex = -1;
    this.spawnQueue = [];
    this.queuePos = 0;
    this.elapsed = 0;
    this.spawning = false;
  }

  get currentWaveNumber() {
    return this.currentIndex + 1;
  }

  get totalWaves() {
    return this.waves.length;
  }

  hasMoreWaves() {
    return this.currentIndex + 1 < this.waves.length;
  }

  startNextWave() {
    if (!this.hasMoreWaves()) return false;
    this.currentIndex++;
    this.spawnQueue = buildSpawnQueue(this.waves[this.currentIndex]);
    this.queuePos = 0;
    this.elapsed = 0;
    this.spawning = true;
    return true;
  }

  update(dt, onSpawn) {
    if (!this.spawning) return;
    this.elapsed += dt;

    while (this.queuePos < this.spawnQueue.length && this.spawnQueue[this.queuePos].time <= this.elapsed) {
      onSpawn(this.spawnQueue[this.queuePos].type);
      this.queuePos++;
    }

    if (this.queuePos >= this.spawnQueue.length) {
      this.spawning = false;
    }
  }
}
