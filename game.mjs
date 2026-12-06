import { isReachable, tiles, world } from './world.mjs';

export const startTile = tiles.find(tile => tile.coordinate === 'F4');
export const foodTarget = 10;

export const jobs = {
  gatherWood: { name: 'Samla trä', terrain: 'F', seconds: 6, reward: { wood: 4 }, note: '+4 trä' },
  fish: { name: 'Fiska', terrain: 'W', seconds: 8, reward: { food: 5 }, note: '+5 mat' },
  gatherStone: { name: 'Samla sten', terrain: 'R', seconds: 7, reward: { stone: 3 }, note: '+3 sten' },
  hearth: {
    name: 'Bygg eldstad', seconds: 8, cost: { wood: 4, stone: 3 },
    building: 'hearth', note: '4 trä · 3 sten', complete: 'Eldstaden är färdig.',
  },
  shelter: {
    name: 'Bygg hydda', seconds: 12, cost: { wood: 8, stone: 2 },
    building: 'shelter', requires: 'hearth', note: '8 trä · 2 sten', complete: 'Hyddan är färdig.',
  },
};

export const tileById = Object.fromEntries(tiles.map(tile => [tile.id, tile]));
export const objectives = [
  { label: 'Bygg en eldstad', done: state => state.buildings.hearth },
  { label: 'Bygg en hydda', done: state => state.buildings.shelter },
  { label: `Lagra ${foodTarget} mat`, done: state => state.resources.food >= foodTarget },
];

export function newGame() {
  return {
    version: 1, worldId: world.id, tribe: '', campId: null,
    resources: { food: 5, wood: 4, stone: 1 },
    buildings: { hearth: false, shelter: false },
    work: null, finished: false, log: [],
  };
}

function addLog(state, message) {
  state.log.unshift(message);
  state.log.splice(8);
}

export function foundCamp(state, tileId, name) {
  const tribe = name.trim();
  if (state.campId || tileById[tileId]?.terrain !== 'C' || !tribe || tribe.length > 24) return false;
  state.campId = tileId;
  state.tribe = tribe;
  addLog(state, `${tribe} slog läger i gläntan ${tileById[tileId].coordinate}.`);
  return true;
}

export function jobOptions(state, tile) {
  if (!state.campId) return [];
  return Object.entries(jobs).filter(([, job]) => (
    job.building ? state.campId === tile.id : job.terrain === tile.terrain
  ));
}

export function jobDuration(state, tile, job) {
  return job.seconds + (isReachable(tileById[state.campId], tile) ? 0 : 6);
}

export function jobBlock(state, job) {
  if (job.building && state.buildings[job.building]) return 'Färdigbyggd';
  if (job.requires && !state.buildings[job.requires]) return 'Kräver en eldstad';
  if (Object.entries(job.cost ?? {}).some(([resource, amount]) => state.resources[resource] < amount)) {
    return 'För lite resurser';
  }
  if (state.work) return 'Stammen arbetar redan';
  return '';
}

export function startJob(state, tileId, jobId, now) {
  const tile = tileById[tileId];
  if (!tile) return false;
  const entry = jobOptions(state, tile).find(([id]) => id === jobId);
  if (!entry || jobBlock(state, entry[1])) return false;
  const job = entry[1];
  for (const [resource, amount] of Object.entries(job.cost ?? {})) {
    state.resources[resource] -= amount;
  }
  state.work = { jobId, start: now, end: now + jobDuration(state, tile, job) * 1000 };
  return true;
}

export function resolveJob(state, now) {
  if (!state.work || now < state.work.end) return false;
  const job = jobs[state.work.jobId];
  for (const [resource, amount] of Object.entries(job.reward ?? {})) {
    state.resources[resource] += amount;
  }
  if (job.building) state.buildings[job.building] = true;
  state.work = null;
  addLog(state, job.complete ?? job.name + ' · ' + job.note + '.');
  if (!state.finished && objectives.every(objective => objective.done(state))) {
    state.finished = true;
    addLog(state, `${state.tribe} har tryggat sin första bosättning.`);
  }
  return true;
}
