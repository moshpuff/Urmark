// Grid coordinates belong to this world. Real-world coordinates can be added
// as separate metadata without changing a tile's ID or the rules for reach.
export const world = {
  id: 'dimdalen',
  columns: 7,
  rows: [
    'FFCRRFW',
    'FCFRFWW',
    'RCFCWWF',
    'RFCWWCF',
    'CWCWCRF',
    'WWWFCCR',
  ],
};

export const terrains = {
  C: { label: 'Glänta', description: 'Öppen mark där stammen kan slå läger.' },
  F: { label: 'Skog', description: 'Här finns virke till eldstaden och hyddan.' },
  W: { label: 'Vatten', description: 'Grunt vatten där stammen kan fiska.' },
  R: { label: 'Berg', description: 'Här kan stammen samla sten till byggnader.' },
};

export const tiles = world.rows.flatMap((row, y) => Array.from(row, (terrain, x) => ({
  id: `${world.id}:${x},${y}`,
  coordinate: `${String.fromCharCode(65 + x)}${y + 1}`,
  x, y, terrain,
})));

export function isReachable(camp, tile) {
  return Math.max(Math.abs(camp.x - tile.x), Math.abs(camp.y - tile.y)) <= 1;
}
