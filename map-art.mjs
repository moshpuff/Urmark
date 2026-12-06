const colors = {
  C: ['#66684b', '#8a855e', '#414d36'],
  F: ['#3d5240', '#62704b', '#293d30'],
  W: ['#365a58', '#61817a', '#293f3e'],
  R: ['#595953', '#898579', '#393e3b'],
};

function randomSequence(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function polygon(ctx, points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fill();
}

function tree(ctx, x, y, h) {
  polygon(ctx, [[x, y + 3], [x + h * .53, y], [x + 2, y + 9], [x - h * .4, y + 7]], '#24362e');
  polygon(ctx, [[x - h * .34, y + 1], [x, y - h], [x + h * .35, y + 1]], '#344a35');
  polygon(ctx, [[x - h * .34, y + 1], [x, y - h], [x - 2, y + 2]], '#75805a');
  polygon(ctx, [[x - h * .22, y - h * .38], [x, y - h], [x + h * .18, y - h * .38]], '#647455');
}

function boulder(ctx, x, y, h) {
  polygon(ctx, [[x - h * .55, y], [x - h * .1, y - h * .84], [x + h * .28, y - h], [x + h * .62, y]], '#464741');
  polygon(ctx, [[x - h * .55, y], [x - h * .1, y - h * .84], [x + h * .28, y - h], [x + h * .05, y]], '#828277');
  polygon(ctx, [[x - h * .1, y - h * .84], [x + h * .28, y - h], [x + h * .39, y - h * .66], [x + h * .13, y - h * .72]], '#a39d8d');
}

export function paintTile(canvas, tile) {
  canvas.width = 152;
  canvas.height = 144;
  const ctx = canvas.getContext('2d');
  const rand = randomSequence(937 + tile.x * 139 + tile.y * 791);
  const [base, light, dark] = colors[tile.terrain];
  const gradient = ctx.createLinearGradient(0, 0, 152, 144);
  gradient.addColorStop(0, light);
  gradient.addColorStop(.38, base);
  gradient.addColorStop(1, dark);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 152, 144);

  for (let i = 0; i < 1280; i++) {
    ctx.fillStyle = rand() > .5 ? '#efe8b91c' : '#18211728';
    ctx.fillRect(rand() * 152, rand() * 144, rand() * 3 + .5, rand() * 2 + .5);
  }

  if (tile.terrain === 'W') {
    for (let i = 0; i < 28; i++) {
      const x = rand() * 152;
      const y = rand() * 144;
      const width = 8 + rand() * 30;
      ctx.strokeStyle = i % 3 ? '#a4bb9b42' : '#263f3e80';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + width * .54, y - 2, x + width, y);
      ctx.stroke();
    }
    return;
  }

  const count = tile.terrain === 'F' ? 23 : tile.terrain === 'R' ? 11 : 9;
  const features = Array.from({ length: count }, () => ({
    x: rand() * 152, y: 8 + rand() * 144, size: rand(),
  })).sort((a, b) => a.y - b.y);
  for (const { x, y, size } of features) {
    if (tile.terrain === 'F') tree(ctx, x, y, 13 + size * 24);
    if (tile.terrain === 'R') boulder(ctx, x, y, 12 + size * 30);
    if (tile.terrain === 'C') {
      polygon(ctx, [[x - 3, y], [x - 5, y - 6], [x, y - 2], [x + 4, y - 9 * size], [x + 2, y]], '#3d4d36a0');
    }
  }
}
