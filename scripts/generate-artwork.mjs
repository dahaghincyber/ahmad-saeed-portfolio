import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outputRoot = path.join(root, "public", "images", "projects");

const projects = [
  {
    slug: "alderee",
    seed: 11,
    motif: "terrain",
    palette: ["#1C2420", "#3F5142", "#C9A66B", "#0B0F0C"],
  },
  {
    slug: "ziyafet",
    seed: 23,
    motif: "arches",
    palette: ["#3B1712", "#8C3B2A", "#D9A05B", "#150806"],
  },
  {
    slug: "mr-judge",
    seed: 37,
    motif: "court",
    palette: ["#1A1D24", "#3C4553", "#B08A5A", "#0A0C10"],
  },
  {
    slug: "our-home",
    seed: 41,
    motif: "window",
    palette: ["#2A241D", "#6F5C46", "#D8C3A5", "#120E09"],
  },
  {
    slug: "lets-build",
    seed: 53,
    motif: "scaffold",
    palette: ["#20302C", "#4C6B5D", "#D2B48C", "#0B120F"],
  },
  {
    slug: "bad-safar",
    seed: 67,
    motif: "route",
    palette: ["#1B2733", "#3E6274", "#D9A441", "#080E14"],
  },
  {
    slug: "karsaz",
    seed: 71,
    motif: "grid",
    palette: ["#232128", "#4A4456", "#C7A25B", "#0D0C11"],
  },
  {
    slug: "bride-of-the-flood",
    seed: 83,
    motif: "flood",
    palette: ["#142A2F", "#2F5C61", "#C9B79C", "#061115"],
  },
  {
    slug: "maher",
    seed: 97,
    motif: "workshop",
    palette: ["#2B211B", "#5A453A", "#B98B5E", "#100B08"],
  },
  {
    slug: "no-return-flight",
    seed: 109,
    motif: "wetland",
    palette: ["#172A2C", "#3D6060", "#C2B280", "#061012"],
  },
];

function mulberry32(seed) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let next = value;
    next = Math.imul(next ^ (next >>> 15), next | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(rng, min, max) {
  return min + rng() * (max - min);
}

function filterDefs(seed) {
  return `<filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.86" numOctaves="3" seed="${seed}" stitchTiles="stitch" result="noise"/>
      <feColorMatrix in="noise" type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="linear" slope="0.16"/></feComponentTransfer>
    </filter>`;
}

function grain(w, h) {
  return `<rect width="${w}" height="${h}" filter="url(#grain)" opacity="0.55" style="mix-blend-mode:soft-light"/>
    <rect width="${w}" height="${h}" fill="url(#vignette)"/>
    <rect x="22" y="22" width="${w - 44}" height="${h - 44}" fill="none" stroke="#F4F3EF" stroke-opacity="0.10" stroke-width="1"/>
    ${frameMarks(w, h)}`;
}

function frameMarks(w, h) {
  const ticks = [];
  const count = 14;
  for (let index = 0; index < count; index += 1) {
    const x = (w / count) * index + w / (count * 3);
    const width = w / (count * 2.6);
    ticks.push(
      `<rect x="${x.toFixed(1)}" y="16" width="${width.toFixed(1)}" height="3" fill="#F4F3EF" opacity="0.16"/>`,
    );
    ticks.push(
      `<rect x="${x.toFixed(1)}" y="${h - 19}" width="${width.toFixed(1)}" height="3" fill="#F4F3EF" opacity="0.16"/>`,
    );
  }
  return ticks.join("");
}

function terrain(w, h, rng, colors) {
  const horizon = h * pick(rng, 0.58, 0.66);
  const sunX = w * pick(rng, 0.6, 0.74);
  const sunY = horizon - h * pick(rng, 0.16, 0.28);
  const sunR = w * pick(rng, 0.09, 0.13);
  const pylons = [];
  let x = w * 0.08;
  while (x < w * 0.92) {
    const height = h * pick(rng, 0.1, 0.32);
    const width = w * pick(rng, 0.012, 0.03);
    pylons.push(
      `<rect x="${x.toFixed(1)}" y="${(horizon - height).toFixed(1)}" width="${width.toFixed(1)}" height="${(height + 2).toFixed(1)}" fill="${colors[3]}" opacity="0.82"/>`,
    );
    x += w * pick(rng, 0.05, 0.11);
  }
  return `
    <circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="${colors[2]}" opacity="0.9"/>
    <circle cx="${sunX}" cy="${sunY}" r="${sunR * 1.8}" fill="${colors[2]}" opacity="0.08"/>
    <rect x="0" y="${horizon}" width="${w}" height="${h - horizon}" fill="${colors[3]}" opacity="0.9"/>
    ${pylons}
    <path d="M0 ${h * 0.3} L${w} ${h * 0.08}" stroke="${colors[2]}" stroke-opacity="0.18" stroke-width="2"/>
    <path d="M${w * 0.2} 0 L${w * 0.55} ${horizon}" stroke="#F4F3EF" stroke-opacity="0.06" stroke-width="40"/>
    <path d="M0 ${horizon + h * 0.13} L${w} ${horizon + h * 0.09}" stroke="${colors[2]}" stroke-opacity="0.12" stroke-width="1"/>
    <path d="M0 ${horizon + h * 0.22} L${w} ${horizon + h * 0.2}" stroke="${colors[2]}" stroke-opacity="0.08" stroke-width="1"/>`;
}

function arches(w, h, rng, colors) {
  const baseY = h * 0.78;
  const count = 3;
  const archWidth = w * 0.21;
  const gap = w * 0.045;
  const total = count * archWidth + (count - 1) * gap;
  const startX = (w - total) / 2;
  let shapes = "";
  for (let index = 0; index < count; index += 1) {
    const x = startX + index * (archWidth + gap);
    const archHeight = h * pick(rng, 0.42, 0.56);
    const top = baseY - archHeight;
    const r = archWidth / 2;
    shapes += `<path d="M${x} ${baseY} L${x} ${top + r} A${r} ${r} 0 0 1 ${x + archWidth} ${top + r} L${x + archWidth} ${baseY} Z" fill="${index === 1 ? colors[2] : colors[1]}" opacity="${index === 1 ? 0.9 : 0.62}"/>`;
    shapes += `<path d="M${x} ${baseY} L${x} ${top + r} A${r} ${r} 0 0 1 ${x + archWidth} ${top + r} L${x + archWidth} ${baseY}" fill="none" stroke="${colors[3]}" stroke-width="3" opacity="0.35"/>`;
  }
  const tableY = h * 0.8;
  return `
    <circle cx="${w * 0.5}" cy="${h * 0.3}" r="${w * 0.2}" fill="${colors[2]}" opacity="0.07"/>
    ${shapes}
    <rect x="0" y="${tableY}" width="${w}" height="${h - tableY}" fill="${colors[3]}" opacity="0.55"/>
    <line x1="${w * 0.12}" y1="${tableY}" x2="${w * 0.88}" y2="${tableY}" stroke="${colors[2]}" stroke-width="2" opacity="0.45"/>
    ${[0.22, 0.5, 0.78]
      .map(
        (factor, index) =>
          `<circle cx="${w * factor}" cy="${tableY - h * 0.02}" r="${w * 0.028}" fill="${colors[2]}" opacity="${0.28 + index * 0.08}"/>`,
      )
      .join("")}
    <circle cx="${w * 0.5}" cy="${h * 0.17}" r="${w * 0.014}" fill="${colors[2]}" opacity="0.6"/>`;
}

function court(w, h, rng, colors) {
  const columns = [0.12, 0.3, 0.5, 0.7, 0.88];
  return `
    ${columns
      .map(
        (factor, index) =>
          `<rect x="${w * factor - w * 0.012}" y="0" width="${w * 0.024}" height="${h}" fill="${index === 2 ? colors[2] : colors[3]}" opacity="${index === 2 ? 0.32 : 0.4}"/>`,
      )
      .join("")}
    <path d="M${w * 0.38} ${h * 0.76} L${w * 0.38} ${h * 0.3} A${w * 0.12} ${w * 0.12} 0 0 1 ${w * 0.62} ${h * 0.3} L${w * 0.62} ${h * 0.76} Z" fill="${colors[2]}" opacity="0.14"/>
    <rect x="${w * 0.16}" y="${h * 0.62}" width="${w * 0.68}" height="${h * 0.03}" fill="${colors[2]}" opacity="0.42"/>
    <rect x="${w * 0.16}" y="${h * 0.65}" width="${w * 0.68}" height="${h * 0.11}" fill="${colors[3]}" opacity="0.6"/>
    <rect x="${w * 0.24}" y="${h * 0.36}" width="${w * 0.52}" height="${h * 0.26}" fill="none" stroke="${colors[2]}" stroke-opacity="0.18" stroke-width="1.5"/>
    <circle cx="${w * 0.5}" cy="${h * 0.24}" r="${w * 0.06}" fill="${colors[2]}" opacity="0.18"/>
    <path d="M${w * 0.5} ${h * 0.3} L${w * 0.5} ${h * 0.58}" stroke="${colors[2]}" stroke-opacity="0.35" stroke-width="2"/>
    <path d="M${w * 0.42} ${h * 0.36} L${w * 0.58} ${h * 0.36}" stroke="${colors[2]}" stroke-opacity="0.3" stroke-width="2"/>`;
}

function windowMotif(w, h, rng, colors) {
  const panes = [];
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const x = w * 0.16 + column * w * 0.17;
      const y = h * 0.14 + row * h * 0.2;
      if (rng() > 0.25) {
        panes.push(
          `<rect x="${x}" y="${y}" width="${w * 0.14}" height="${h * 0.16}" fill="${colors[2]}" opacity="${0.1 + rng() * 0.3}"/>`,
        );
      }
    }
  }
  return `
    <rect x="${w * 0.12}" y="${h * 0.1}" width="${w * 0.76}" height="${h * 0.66}" fill="${colors[3]}" opacity="0.32"/>
    ${panes.join("")}
    <rect x="${w * 0.12}" y="${h * 0.1}" width="${w * 0.76}" height="${h * 0.66}" fill="none" stroke="${colors[2]}" stroke-opacity="0.3" stroke-width="2"/>
    <ellipse cx="${w * 0.52}" cy="${h * 0.8}" rx="${w * 0.24}" ry="${h * 0.045}" fill="${colors[2]}" opacity="0.5"/>
    <rect x="${w * 0.4}" y="${h * 0.78}" width="${w * 0.24}" height="${h * 0.02}" fill="${colors[3]}" opacity="0.5"/>
    <path d="M${w * 0.52} 0 L${w * 0.52} ${h * 0.12}" stroke="${colors[3]}" stroke-width="2" opacity="0.4"/>
    <circle cx="${w * 0.52}" cy="${h * 0.11}" r="${w * 0.014}" fill="${colors[2]}" opacity="0.8"/>`;
}

function scaffold(w, h, rng, colors) {
  const lines = [];
  for (let index = 1; index < 6; index += 1) {
    const x = w * 0.1 + index * w * 0.13;
    lines.push(
      `<line x1="${x}" y1="${h * 0.12}" x2="${x}" y2="${h * 0.86}" stroke="${colors[2]}" stroke-opacity="0.18" stroke-width="1.5"/>`,
    );
  }
  for (let index = 1; index < 4; index += 1) {
    const y = h * 0.16 + index * h * 0.19;
    lines.push(
      `<line x1="${w * 0.08}" y1="${y}" x2="${w * 0.9}" y2="${y}" stroke="${colors[2]}" stroke-opacity="0.15" stroke-width="1.5"/>`,
    );
  }
  return `
    <rect x="0" y="${h * 0.72}" width="${w}" height="${h * 0.28}" fill="${colors[3]}" opacity="0.65"/>
    ${lines.join("")}
    <rect x="${w * 0.2}" y="${h * 0.48}" width="${w * 0.2}" height="${h * 0.24}" fill="${colors[1]}" opacity="0.8"/>
    <rect x="${w * 0.45}" y="${h * 0.36}" width="${w * 0.16}" height="${h * 0.36}" fill="${colors[2]}" opacity="0.55"/>
    <rect x="${w * 0.65}" y="${h * 0.5}" width="${w * 0.14}" height="${h * 0.22}" fill="${colors[1]}" opacity="0.7"/>
    <path d="M${w * 0.08} ${h * 0.72} L${w * 0.72} ${h * 0.14}" stroke="${colors[2]}" stroke-opacity="0.5" stroke-width="3"/>
    <path d="M${w * 0.7} ${h * 0.14} L${w * 0.8} ${h * 0.18}" stroke="${colors[2]}" stroke-opacity="0.35" stroke-width="2"/>
    <circle cx="${w * 0.82}" cy="${h * 0.24}" r="${w * 0.06}" fill="${colors[2]}" opacity="0.3"/>`;
}

function route(w, h, rng, colors) {
  return `
    <path d="M0 ${h * 0.55} Q ${w * 0.3} ${h * 0.34} ${w * 0.58} ${h * 0.6} T ${w} ${h * 0.5} L${w} ${h} L0 ${h} Z" fill="${colors[3]}" opacity="0.6"/>
    <path d="M${w * 0.1} ${h * 0.68} C ${w * 0.32} ${h * 0.4}, ${w * 0.48} ${h * 0.82}, ${w * 0.68} ${h * 0.52} S ${w * 0.9} ${h * 0.34}, ${w * 0.98} ${h * 0.46}" fill="none" stroke="${colors[2]}" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round" opacity="0.9"/>
    <circle cx="${w * 0.1}" cy="${h * 0.68}" r="${w * 0.015}" fill="${colors[2]}"/>
    <circle cx="${w * 0.68}" cy="${h * 0.52}" r="${w * 0.02}" fill="${colors[2]}"/>
    <circle cx="${w * 0.68}" cy="${h * 0.52}" r="${w * 0.06}" fill="none" stroke="${colors[2]}" stroke-opacity="0.4" stroke-width="1"/>
    <circle cx="${w * 0.46}" cy="${h * 0.32}" r="${w * 0.1}" fill="${colors[2]}" opacity="0.22"/>
    <path d="M0 ${h * 0.44} L${w} ${h * 0.4}" stroke="${colors[2]}" stroke-opacity="0.2" stroke-width="1"/>
    <path d="M0 ${h * 0.78} L${w} ${h * 0.74}" stroke="${colors[2]}" stroke-opacity="0.12" stroke-width="1"/>`;
}

function grid(w, h, rng, colors) {
  const bars = [];
  const values = [0.2, 0.32, 0.28, 0.5, 0.42, 0.64, 0.58, 0.78];
  values.forEach((value, index) => {
    const barWidth = w * 0.055;
    const x = w * 0.16 + index * w * 0.085;
    bars.push(
      `<rect x="${x}" y="${h * (0.82 - value)}" width="${barWidth}" height="${h * value * 0.82}" fill="${index > 4 ? colors[2] : colors[1]}" opacity="${index > 4 ? 0.7 : 0.55}"/>`,
    );
  });
  const gridLines = [];
  for (let index = 1; index < 8; index += 1) {
    gridLines.push(
      `<line x1="${w * 0.1}" y1="${h * (0.1 + index * 0.1)}" x2="${w * 0.9}" y2="${h * (0.1 + index * 0.1)}" stroke="${colors[2]}" stroke-opacity="0.08" stroke-width="1"/>`,
    );
  }
  return `
    ${gridLines.join("")}
    ${bars.join("")}
    <circle cx="${w * 0.72}" cy="${h * 0.3}" r="${w * 0.16}" fill="none" stroke="${colors[2]}" stroke-opacity="0.55" stroke-width="${w * 0.006}"/>
    <circle cx="${w * 0.72}" cy="${h * 0.3}" r="${w * 0.05}" fill="${colors[2]}" opacity="0.35"/>
    <line x1="${w * 0.08}" y1="${h * 0.82}" x2="${w * 0.92}" y2="${h * 0.82}" stroke="${colors[2]}" stroke-opacity="0.35" stroke-width="2"/>
    <path d="M${w * 0.16} ${h * 0.52} L${w * 0.84} ${h * 0.28}" stroke="${colors[2]}" stroke-opacity="0.18" stroke-width="1"/>`;
}

function flood(w, h, rng, colors) {
  const waterLines = [];
  for (let index = 0; index < 7; index += 1) {
    const y = h * 0.66 + index * h * 0.045;
    waterLines.push(
      `<path d="M0 ${y} Q ${w * 0.25} ${y - 10}, ${w * 0.5} ${y} T ${w} ${y}" fill="none" stroke="${colors[2]}" stroke-opacity="${0.22 - index * 0.02}" stroke-width="1.2"/>`,
    );
  }
  return `
    <circle cx="${w * 0.74}" cy="${h * 0.24}" r="${w * 0.13}" fill="${colors[2]}" opacity="0.32"/>
    <path d="M${w * 0.24} ${h * 0.62} L${w * 0.34} ${h * 0.48} L${w * 0.44} ${h * 0.62} Z" fill="${colors[3]}" opacity="0.75"/>
    <rect x="${w * 0.28}" y="${h * 0.62}" width="${w * 0.12}" height="${h * 0.14}" fill="${colors[3]}" opacity="0.7"/>
    <rect x="${w * 0.34}" y="${h * 0.66}" width="${w * 0.025}" height="${h * 0.04}" fill="${colors[2]}" opacity="0.55"/>
    <rect x="0" y="${h * 0.74}" width="${w}" height="${h * 0.26}" fill="${colors[3]}" opacity="0.45"/>
    ${waterLines.join("")}
    <path d="M0 ${h * 0.74} L${w} ${h * 0.72}" stroke="${colors[2]}" stroke-opacity="0.4" stroke-width="1.5"/>
    <path d="M${w * 0.12} 0 L${w * 0.2} ${h * 0.4}" stroke="#F4F3EF" stroke-opacity="0.05" stroke-width="26"/>`;
}

function workshop(w, h, rng, colors) {
  return `
    <rect x="${w * 0.18}" y="${h * 0.1}" width="${w * 0.44}" height="${h * 0.78}" fill="${colors[2]}" opacity="0.16"/>
    <rect x="${w * 0.18}" y="${h * 0.1}" width="${w * 0.44}" height="${h * 0.78}" fill="none" stroke="${colors[2]}" stroke-opacity="0.3" stroke-width="2"/>
    <path d="M${w * 0.18} ${h * 0.1} L${w * 0.62} ${h * 0.88}" stroke="${colors[3]}" stroke-opacity="0.5" stroke-width="18"/>
    <circle cx="${w * 0.7}" cy="${h * 0.46}" r="${w * 0.13}" fill="none" stroke="${colors[2]}" stroke-opacity="0.4" stroke-width="${w * 0.005}"/>
    <circle cx="${w * 0.7}" cy="${h * 0.46}" r="${w * 0.03}" fill="${colors[2]}" opacity="0.4"/>
    <path d="M${w * 0.78} ${h * 0.7} L${w * 0.9} ${h * 0.36}" stroke="${colors[2]}" stroke-opacity="0.3" stroke-width="3"/>
    <rect x="0" y="${h * 0.78}" width="${w}" height="${h * 0.22}" fill="${colors[3]}" opacity="0.55"/>
    <line x1="${w * 0.1}" y1="${h * 0.78}" x2="${w * 0.6}" y2="${h * 0.78}" stroke="${colors[2]}" stroke-opacity="0.35" stroke-width="2"/>
    ${[0.2, 0.28, 0.36]
      .map(
        (factor, index) =>
          `<line x1="${w * factor}" y1="${h * (0.84 + index * 0.03)}" x2="${w * (factor + 0.14)}" y2="${h * (0.84 + index * 0.03)}" stroke="${colors[2]}" stroke-opacity="0.22" stroke-width="2"/>`,
      )
      .join("")}`;
}

function wetland(w, h, rng, colors) {
  const reeds = [];
  for (let index = 0; index < 9; index += 1) {
    const x = w * (0.06 + index * 0.11) + pick(rng, -18, 18);
    const height = h * pick(rng, 0.16, 0.34);
    reeds.push(
      `<path d="M${x} ${h * 0.78} C ${x - 8} ${h * 0.6}, ${x + 10} ${h * 0.4}, ${x - 4} ${h * 0.78 - height}" fill="none" stroke="${colors[3]}" stroke-width="2.5" opacity="0.75"/>`,
    );
  }
  const birds = [0.34, 0.42, 0.5, 0.6, 0.68].map((x, index) => {
    const y = h * (0.16 + (index % 3) * 0.035);
    return `<path d="M${w * x} ${y} q ${w * 0.012} -${h * 0.012} ${w * 0.024} 0 q ${w * 0.012} -${h * 0.012} ${w * 0.024} 0" fill="none" stroke="${colors[2]}" stroke-opacity="0.55" stroke-width="1.6"/>`;
  });
  return `
    <circle cx="${w * 0.26}" cy="${h * 0.26}" r="${w * 0.11}" fill="${colors[2]}" opacity="0.3"/>
    ${birds.join("")}
    <rect x="0" y="${h * 0.78}" width="${w}" height="${h * 0.22}" fill="${colors[3]}" opacity="0.55"/>
    ${reeds.join("")}
    ${[0.83, 0.88, 0.93].map(
      (factor) =>
        `<path d="M0 ${h * factor} Q ${w * 0.3} ${h * (factor - 0.02)} ${w * 0.6} ${h * factor} T ${w} ${h * factor}" fill="none" stroke="${colors[2]}" stroke-opacity="0.2" stroke-width="1.2"/>`,
    ).join("")}
    <path d="M0 ${h * 0.78} L${w} ${h * 0.78}" stroke="${colors[2]}" stroke-opacity="0.3" stroke-width="1"/>`;
}

const motifs = {
  terrain,
  arches,
  court,
  window: windowMotif,
  scaffold,
  route,
  grid,
  flood,
  workshop,
  wetland,
};

const stillScenes = ["corridor", "horizon", "facade", "portrait", "water"];

function cinematicStill(project, index, width, height, seed) {
  const rng = mulberry32(seed);
  const [base, mid, accent, deep] = project.palette;
  const paper = "#ECE8DF";
  const scene = stillScenes[(index - 1) % stillScenes.length];
  let shapes = "";

  if (scene === "corridor") {
    const vx = width * pick(rng, 0.56, 0.68);
    const vy = height * pick(rng, 0.4, 0.5);
    shapes = `
      <path d="M0 0 L${vx} ${vy} L0 ${height} Z" fill="${deep}" opacity="0.72"/>
      <path d="M${width} 0 L${vx} ${vy} L${width} ${height} Z" fill="${base}" opacity="0.5"/>
      <path d="M${vx - width * 0.035} ${vy - height * 0.115} H${vx + width * 0.035} V${vy + height * 0.16} H${vx - width * 0.035} Z" fill="${paper}" opacity="0.88"/>
      <path d="M${vx - width * 0.025} ${vy - height * 0.08} H${vx + width * 0.025} V${vy + height * 0.125} H${vx - width * 0.025} Z" fill="${accent}" opacity="0.44"/>
      <path d="M${width * 0.08} ${height} L${vx} ${vy + height * 0.16}" stroke="${paper}" stroke-opacity="0.2" stroke-width="2"/>
      <path d="M${width * 0.92} ${height} L${vx} ${vy + height * 0.16}" stroke="${paper}" stroke-opacity="0.12" stroke-width="2"/>
      <path d="M${width * 0.08} 0 L${vx} ${vy - height * 0.115}" stroke="${paper}" stroke-opacity="0.1" stroke-width="1.5"/>
      <path d="M${width * 0.92} 0 L${vx} ${vy - height * 0.115}" stroke="${paper}" stroke-opacity="0.08" stroke-width="1.5"/>
      <rect x="0" y="${height * 0.9}" width="${width}" height="${height * 0.1}" fill="${deep}" opacity="0.45"/>`;
  } else if (scene === "horizon") {
    const horizon = height * pick(rng, 0.64, 0.72);
    const sunX = width * pick(rng, 0.66, 0.76);
    const sunY = horizon - height * pick(rng, 0.18, 0.26);
    const sunR = width * pick(rng, 0.08, 0.11);
    shapes = `
      <rect x="0" y="${horizon}" width="${width}" height="${height - horizon}" fill="${deep}" opacity="0.82"/>
      <circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="${accent}" opacity="0.9"/>
      <circle cx="${sunX}" cy="${sunY}" r="${sunR * 1.9}" fill="${accent}" opacity="0.07"/>
      <line x1="0" y1="${horizon}" x2="${width}" y2="${horizon}" stroke="${paper}" stroke-opacity="0.3" stroke-width="1.5"/>
      <line x1="0" y1="${horizon + 2}" x2="${width}" y2="${horizon + 2}" stroke="${accent}" stroke-opacity="0.22" stroke-width="1"/>
      <rect x="${width * 0.27}" y="${horizon - height * 0.16}" width="${width * 0.008}" height="${height * 0.16}" fill="${deep}" opacity="0.9"/>
      <circle cx="${width * 0.274}" cy="${horizon - height * 0.17}" r="${width * 0.006}" fill="${paper}" opacity="0.8"/>
      <path d="M0 ${horizon + height * 0.08} H${width}" stroke="${paper}" stroke-opacity="0.08" stroke-width="1"/>
      <path d="M0 ${horizon + height * 0.16} H${width}" stroke="${paper}" stroke-opacity="0.05" stroke-width="1"/>`;
  } else if (scene === "facade") {
    const bars = [];
    for (let i = 0; i < 7; i += 1) {
      const x = width * (0.08 + i * 0.125);
      bars.push(
        `<rect x="${x}" y="0" width="${width * 0.055}" height="${height}" fill="${deep}" opacity="${0.35 + (i % 3) * 0.12}"/>`,
      );
    }
    shapes = `
      <rect x="0" y="0" width="${width}" height="${height}" fill="${base}" opacity="0.24"/>
      ${bars.join("")}
      <rect x="${width * 0.17}" y="${height * 0.18}" width="${width * 0.2}" height="${height * 0.34}" fill="${paper}" opacity="0.84"/>
      <rect x="${width * 0.2}" y="${height * 0.22}" width="${width * 0.14}" height="${height * 0.26}" fill="${accent}" opacity="0.72"/>
      <path d="M${width * 0.55} 0 H${width} V${height * 0.58} Z" fill="${paper}" opacity="0.07"/>
      <path d="M${width * 0.08} ${height * 0.78} H${width * 0.92}" stroke="${paper}" stroke-opacity="0.18" stroke-width="2"/>
      <rect x="${width * 0.08}" y="${height * 0.78}" width="${width * 0.84}" height="${height * 0.18}" fill="${deep}" opacity="0.48"/>
      <line x1="${width * 0.56}" y1="0" x2="${width * 0.3}" y2="${height}" stroke="${accent}" stroke-opacity="0.16" stroke-width="${width * 0.06}"/>`;
  } else if (scene === "portrait") {
    const cx = width * pick(rng, 0.52, 0.62);
    const cy = height * pick(rng, 0.36, 0.44);
    const r = width * pick(rng, 0.2, 0.25);
    shapes = `
      <rect x="0" y="0" width="${width * 0.52}" height="${height}" fill="${deep}" opacity="0.62"/>
      <rect x="${width * 0.52}" y="0" width="${width * 0.48}" height="${height}" fill="${base}" opacity="0.28"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${deep}" opacity="0.92"/>
      <path d="M${cx - r * 1.25} ${height} Q${cx} ${cy + r * 1.55} ${cx + r * 1.25} ${height} Z" fill="${deep}" opacity="0.88"/>
      <circle cx="${cx + r * 0.32}" cy="${cy - r * 0.24}" r="${r * 0.24}" fill="${accent}" opacity="0.5"/>
      <path d="M${width * 0.52} 0 V${height}" stroke="${paper}" stroke-opacity="0.14" stroke-width="1.5"/>
      <path d="M${width * 0.08} ${height * 0.82} H${width * 0.42}" stroke="${paper}" stroke-opacity="0.2" stroke-width="2"/>
      <circle cx="${width * 0.18}" cy="${height * 0.2}" r="${width * 0.012}" fill="${accent}" opacity="0.7"/>`;
  } else {
    const waterline = height * pick(rng, 0.58, 0.66);
    const reeds = [];
    for (let i = 0; i < 7; i += 1) {
      const x = width * (0.08 + i * 0.13) + pick(rng, -10, 10);
      const h = height * pick(rng, 0.1, 0.24);
      reeds.push(
        `<path d="M${x} ${height * 0.82} C ${x - 7} ${height * 0.68}, ${x + 9} ${height * 0.55}, ${x - 4} ${height * 0.82 - h}" fill="none" stroke="${deep}" stroke-width="2.5" opacity="0.82"/>`,
      );
    }
    shapes = `
      <rect x="0" y="${waterline}" width="${width}" height="${height - waterline}" fill="${deep}" opacity="0.78"/>
      <circle cx="${width * 0.7}" cy="${waterline - height * 0.18}" r="${width * 0.09}" fill="${accent}" opacity="0.8"/>
      <path d="M${width * 0.7} ${waterline} V${height}" stroke="${accent}" stroke-opacity="0.3" stroke-width="2" stroke-dasharray="5 11"/>
      ${[0.86, 0.91, 0.96].map((factor) => `<path d="M0 ${height * factor} Q ${width * 0.3} ${height * (factor - 0.018)} ${width * 0.6} ${height * factor} T ${width} ${height * factor}" fill="none" stroke="${paper}" stroke-opacity="0.14" stroke-width="1"/>`).join("")}
      <rect x="0" y="${height * 0.82}" width="${width}" height="${height * 0.18}" fill="${deep}" opacity="0.58"/>
      ${reeds.join("")}
      <path d="M${width * 0.36} ${height * 0.18} q ${width * 0.012} -${height * 0.012} ${width * 0.024} 0 q ${width * 0.012} -${height * 0.012} ${width * 0.024} 0" fill="none" stroke="${paper}" stroke-opacity="0.5" stroke-width="1.6"/>
      <path d="M${width * 0.46} ${height * 0.24} q ${width * 0.012} -${height * 0.012} ${width * 0.024} 0 q ${width * 0.012} -${height * 0.012} ${width * 0.024} 0" fill="none" stroke="${paper}" stroke-opacity="0.34" stroke-width="1.4"/>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0.85" y2="1">
      <stop offset="0" stop-color="${deep}"/>
      <stop offset="0.6" stop-color="${base}"/>
      <stop offset="1" stop-color="${mid}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.66" cy="0.3" r="0.78">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.36"/>
      <stop offset="0.55" stop-color="${accent}" stop-opacity="0.05"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="vignette" cx="0.5" cy="0.46" r="0.8">
      <stop offset="0.48" stop-color="${deep}" stop-opacity="0"/>
      <stop offset="1" stop-color="${deep}" stop-opacity="0.66"/>
    </radialGradient>
    ${filterDefs(seed)}
  </defs>
  <rect width="${width}" height="${height}" fill="url(#sky)"/>
  <rect width="${width}" height="${height}" fill="url(#glow)"/>
  ${shapes}
  ${grain(width, height)}
</svg>
`;
}

function buildSvg(project, width, height, seed) {
  const rng = mulberry32(seed);
  const [base, mid, accent, deep] = project.palette;
  const shapes = motifs[project.motif](width, height, rng, project.palette);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0.9" y2="1">
      <stop offset="0" stop-color="${deep}"/>
      <stop offset="0.48" stop-color="${base}"/>
      <stop offset="1" stop-color="${mid}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.68" cy="0.34" r="0.75">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.5"/>
      <stop offset="0.55" stop-color="${accent}" stop-opacity="0.08"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="vignette" cx="0.5" cy="0.46" r="0.78">
      <stop offset="0.5" stop-color="${deep}" stop-opacity="0"/>
      <stop offset="1" stop-color="${deep}" stop-opacity="0.62"/>
    </radialGradient>
    ${filterDefs(seed)}
  </defs>
  <rect width="${width}" height="${height}" fill="url(#sky)"/>
  <rect width="${width}" height="${height}" fill="url(#glow)"/>
  ${shapes}
  ${grain(width, height)}
</svg>
`;
}

function ensureDir(directory) {
  fs.mkdirSync(directory, { recursive: true });
}

function hashSeed(text) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

for (const project of projects) {
  const directory = path.join(outputRoot, project.slug);
  ensureDir(directory);

  const cover = buildSvg(project, 1600, 1000, project.seed + hashSeed(project.slug));
  fs.writeFileSync(path.join(directory, "cover.svg"), cover, "utf8");

  for (let index = 1; index <= 5; index += 1) {
    const still = cinematicStill(
      project,
      index,
      1600,
      900,
      project.seed + hashSeed(`${project.slug}-${index}`) + index * 137,
    );
    fs.writeFileSync(
      path.join(directory, `still-${String(index).padStart(2, "0")}.svg`),
      still,
      "utf8",
    );
  }
  console.log(`artwork: ${project.slug}`);
}

const publicDir = path.join(root, "public");
ensureDir(publicDir);

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#111111"/>
  <path d="M14 46 26 18h5l12 28h-6l-3-8H23l-3 8Zm11-13h7l-3.5-9Z" fill="#F4F3EF"/>
  <circle cx="47" cy="46" r="4" fill="#B83B28"/>
</svg>`;
fs.writeFileSync(path.join(publicDir, "favicon.svg"), favicon, "utf8");

console.log("artwork complete");
