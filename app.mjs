import { foundCamp, jobBlock, jobDuration, jobOptions, jobs, newGame, objectives, resolveJob, startJob, startTile, tileById } from './game.mjs';
import { paintTile } from './map-art.mjs';
import { terrains, tiles, world } from './world.mjs';

const $ = id => document.getElementById(id);
const saveKey = 'urmark:dimdalen:v1';

function loadGame() {
  try {
    const raw = localStorage.getItem(saveKey);
    const saved = raw && JSON.parse(raw);
    if (saved?.version === 1 && saved.worldId === world.id &&
        (saved.campId === null || tileById[saved.campId]?.terrain === 'C') &&
        (!saved.work || Object.hasOwn(jobs, saved.work.jobId))) return saved;
  } catch {
    // The game can still run for this session when storage is unavailable.
  }
  return newGame();
}

let state = loadGame();
let selected = tileById[state.campId] ?? startTile;
const mapButtons = new Map();

function save() {
  try {
    localStorage.setItem(saveKey, JSON.stringify(state));
  } catch {
    $('save-status').textContent = 'Sparning är otillgänglig';
  }
}

function renderProgress(now) {
  const active = state.work;
  if (!active) return;
  const remaining = Math.max(0, active.end - now);
  $('work-time').textContent = String(Math.ceil(remaining / 1000)) + ' s';
  $('work-progress').value = 1 - remaining / (active.end - active.start);
}

function updateTime() {
  const now = Date.now();
  if (resolveJob(state, now)) {
    save();
    render();
  } else {
    renderProgress(now);
  }
}

function buildMap() {
  $('map').style.setProperty('--columns', world.columns);
  for (const tile of tiles) {
    const button = document.createElement('button');
    const art = document.createElement('canvas');
    const position = document.createElement('span');
    const marker = document.createElement('span');
    button.type = 'button';
    button.className = 'tile';
    art.setAttribute('aria-hidden', 'true');
    position.className = 'position';
    position.textContent = tile.coordinate;
    marker.className = 'marker';
    marker.textContent = 'Läger';
    marker.hidden = true;
    button.append(art, position, marker);
    paintTile(art, tile);
    button.addEventListener('click', () => {
      selected = tile;
      render();
    });
    button.addEventListener('keydown', event => {
      const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
      if (!delta) return;
      event.preventDefault();
      const neighbor = tiles.find(candidate => candidate.x === tile.x + delta[0] && candidate.y === tile.y + delta[1]);
      if (neighbor) {
        mapButtons.get(neighbor.id).button.focus();
        mapButtons.get(neighbor.id).button.click();
      }
    });
    mapButtons.set(tile.id, { button, marker });
    $('map').append(button);
  }
}

function renderActions() {
  $('actions').replaceChildren();
  for (const [id, job] of jobOptions(state, selected)) {
    const button = document.createElement('button');
    const detail = document.createElement('small');
    const reason = jobBlock(state, job);
    button.type = 'button';
    button.className = 'action';
    button.dataset.job = id;
    button.textContent = job.name;
    button.disabled = Boolean(reason);
    detail.textContent = [job.note, `${jobDuration(state, selected, job)} s`, reason].filter(Boolean).join(' · ');
    button.append(detail);
    button.addEventListener('click', () => {
      if (startJob(state, selected.id, id, Date.now())) {
        save();
        render();
        $('work-title').focus();
      }
    });
    $('actions').append(button);
  }
}

function render() {
  const camp = selected.id === state.campId;
  const terrain = terrains[selected.terrain];
  for (const tile of tiles) {
    const { button, marker } = mapButtons.get(tile.id);
    button.setAttribute('aria-pressed', String(tile.id === selected.id));
    marker.hidden = tile.id !== state.campId;
    button.setAttribute('aria-label', [tile.coordinate, terrains[tile.terrain].label, marker.hidden ? '' : 'Ditt läger'].filter(Boolean).join(', '));
  }
  for (const [id, value] of Object.entries(state.resources)) $(id).textContent = value;
  $('guide').textContent = state.campId
    ? 'Samla mat, trä och sten. Närliggande rutor går snabbare att nå.'
    : 'Välj en glänta med skog, vatten och sten i närheten.';
  $('tile-title').textContent = camp ? state.tribe : `${terrain.label} ${selected.coordinate}`;
  $('tile-description').textContent = camp ? `Stammens läger i gläntan ${selected.coordinate}.` : terrain.description;
  $('founding').hidden = Boolean(state.campId) || selected.terrain !== 'C';
  $('restart').hidden = !state.campId;
  renderActions();

  $('work').hidden = !state.work;
  $('work-title').textContent = state.work ? jobs[state.work.jobId].name : '';
  $('work-title').tabIndex = -1;
  $('result').hidden = !state.finished;
  $('checklist').replaceChildren(...objectives.map(objective => {
    const li = document.createElement('li');
    const mark = document.createElement('span');
    const done = objective.done(state);
    mark.textContent = done ? '✓' : '○';
    mark.setAttribute('aria-label', done ? 'Klart' : 'Återstår');
    li.classList.toggle('done', done);
    li.append(mark, ` ${objective.label}`);
    return li;
  }));
  $('log').replaceChildren(...(state.log.length ? state.log : ['Stammen söker efter en plats att slå läger.']).map(message => {
    const li = document.createElement('li');
    li.textContent = message;
    return li;
  }));
  renderProgress(Date.now());
}

$('founding').addEventListener('submit', event => {
  event.preventDefault();
  if (foundCamp(state, selected.id, $('tribe').value)) {
    save();
    render();
    mapButtons.get(selected.id).button.focus();
  }
});

$('tribe').addEventListener('input', () => {
  $('tribe').setCustomValidity($('tribe').value && !$('tribe').value.trim() ? 'Skriv ett namn på stammen.' : '');
});

$('restart').addEventListener('click', () => {
  if (!window.confirm('Börja om och ersätta det sparade lägret?')) return;
  state = newGame();
  selected = startTile;
  $('founding').reset();
  $('tribe').setCustomValidity('');
  save();
  render();
  $('tribe').focus();
});

buildMap();
if (resolveJob(state, Date.now())) save();
render();
setInterval(updateTime, 250);
