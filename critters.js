// Stages: 0 = egg, 1 = baby, 2 = grown, 3 = final form

const CRITTERS = {
  dumpli: {
    names: ["Mystery Egg", "Dumpli", "Dumplump", "Dumplord"],
    body: "#fbeed6",
    shade: "#e9d3ad",
    egg: "#f6e3c4",
    spots: "#e2b98a",
  },
  noodlet: {
    names: ["Mystery Egg", "Noodlet", "Noodlo", "Noodle Sage"],
    body: "#ffd970",
    shade: "#f0bd3f",
    egg: "#fff0b8",
    spots: "#f2b53c",
  },
  pudd: {
    names: ["Mystery Egg", "Pudd", "Puddington", "Grand Flan"],
    body: "#f6c27a",
    shade: "#a8612b",
    egg: "#fde2b8",
    spots: "#c97d3c",
  },
};

function stageForProgress(progress) {
  if (progress >= 1) return 3;
  if (progress >= 0.6) return 2;
  if (progress >= 0.25) return 1;
  return 0;
}

function drawEgg(c) {
  return `
    <ellipse cx="80" cy="88" rx="46" ry="58" fill="${c.egg}" stroke="${c.shade}" stroke-width="3"/>
    <circle cx="62" cy="70" r="8" fill="${c.spots}"/>
    <circle cx="96" cy="100" r="10" fill="${c.spots}"/>
    <circle cx="74" cy="118" r="6" fill="${c.spots}"/>
    <circle cx="100" cy="62" r="5" fill="${c.spots}"/>`;
}

function drawFace(cx, cy, big) {
  const r = big ? 7 : 5.5;
  return `
    <circle cx="${cx - 16}" cy="${cy}" r="${r}" fill="#2d2a32"/>
    <circle cx="${cx + 16}" cy="${cy}" r="${r}" fill="#2d2a32"/>
    <circle cx="${cx - 14}" cy="${cy - 2}" r="2" fill="#fff"/>
    <circle cx="${cx + 18}" cy="${cy - 2}" r="2" fill="#fff"/>
    <ellipse cx="${cx - 28}" cy="${cy + 12}" rx="7" ry="4" fill="#f4a3a3" opacity="0.8"/>
    <ellipse cx="${cx + 28}" cy="${cy + 12}" rx="7" ry="4" fill="#f4a3a3" opacity="0.8"/>
    <path d="M ${cx - 7} ${cy + 12} Q ${cx} ${cy + 19} ${cx + 7} ${cy + 12}"
          stroke="#2d2a32" stroke-width="3" fill="none" stroke-linecap="round"/>`;
}

function drawChefHat(cx, top) {
  return `
    <rect x="${cx - 22}" y="${top + 18}" width="44" height="14" rx="3" fill="#fff" stroke="#ddd" stroke-width="2"/>
    <circle cx="${cx - 16}" cy="${top + 10}" r="13" fill="#fff" stroke="#ddd" stroke-width="2"/>
    <circle cx="${cx + 16}" cy="${top + 10}" r="13" fill="#fff" stroke="#ddd" stroke-width="2"/>
    <circle cx="${cx}" cy="${top + 2}" r="15" fill="#fff" stroke="#ddd" stroke-width="2"/>`;
}

function drawDumpli(stage, c) {
  const scale = [0, 0.8, 0.95, 1.05][stage];
  const rx = 52 * scale, ry = 40 * scale, cy = 104;
  const pleats = stage + 2;
  let pleatPaths = "";
  for (let i = 0; i < pleats; i++) {
    const x = 80 - (pleats - 1) * 9 + i * 18;
    pleatPaths += `<path d="M ${x - 8} ${cy - ry + 6} Q ${x} ${cy - ry - 14} ${x + 8} ${cy - ry + 6}"
                    fill="${c.body}" stroke="${c.shade}" stroke-width="3"/>`;
  }
  return `
    ${pleatPaths}
    <ellipse cx="80" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c.body}" stroke="${c.shade}" stroke-width="3"/>
    ${drawFace(80, cy + 2, stage === 1)}
    ${stage === 3 ? drawChefHat(80, cy - ry - 36) : ""}`;
}

function drawNoodlet(stage, c) {
  const scale = [0, 0.8, 0.95, 1.05][stage];
  const r = 44 * scale, cy = 106;
  const strands = 3 + stage * 2;
  const len = 16 + stage * 8;
  let hair = "";
  for (let i = 0; i < strands; i++) {
    const x = 80 - (strands - 1) * 7 + i * 14;
    const top = cy - r + 4;
    hair += `<path d="M ${x} ${top} q 6 -${len / 3} 0 -${(2 * len) / 3} q -6 -${len / 3} 0 -${len / 2}"
              stroke="${c.shade}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  }
  return `
    ${hair}
    <circle cx="80" cy="${cy}" r="${r}" fill="${c.body}" stroke="${c.shade}" stroke-width="3"/>
    ${drawFace(80, cy, stage === 1)}
    ${stage === 3 ? drawChefHat(80, cy - r - 62) : ""}`;
}

function drawPudd(stage, c) {
  const scale = [0, 0.8, 0.95, 1.05][stage];
  const w = 96 * scale, h = 70 * scale, bottom = 140;
  const top = bottom - h;
  return `
    <path d="M ${80 - w / 2} ${bottom} L ${80 - w / 3} ${top} L ${80 + w / 3} ${top} L ${80 + w / 2} ${bottom} Z"
          fill="${c.body}" stroke="${c.shade}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M ${80 - w / 3} ${top} L ${80 + w / 3} ${top} L ${80 + w / 3 + 3} ${top + 14}
             Q ${80} ${top + 22} ${80 - w / 3 - 3} ${top + 14} Z"
          fill="${c.shade}"/>
    ${drawFace(80, top + h * 0.6, stage === 1)}
    ${stage === 2 ? `<circle cx="80" cy="${top - 8}" r="8" fill="#d6304a"/>
                    <path d="M 80 ${top - 16} q 4 -8 10 -10" stroke="#3f7d3a" stroke-width="3" fill="none"/>` : ""}
    ${stage === 3 ? drawChefHat(80, top - 30) : ""}`;
}

const DRAWERS = { dumpli: drawDumpli, noodlet: drawNoodlet, pudd: drawPudd };

function drawCritter(species, stage) {
  const colors = CRITTERS[species];
  const inner = stage === 0 ? drawEgg(colors) : DRAWERS[species](stage, colors);
  return `<svg viewBox="0 -22 160 182" xmlns="http://www.w3.org/2000/svg" role="img"
               aria-label="${CRITTERS[species].names[stage]}">${inner}</svg>`;
}
