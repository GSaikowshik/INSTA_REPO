/**
 * InstaRepo 200 Aesthetic Vibes Matrix
 * 200 Creative, Visually Distinct Portfolio Templates across 5 Iconic Architectural Archetypes:
 * 
 * 1. Sai Neo-Bento Hub (Vibes 001 - 040): Inspired by https://gsaikowshik.is-a.dev/ (Glassmorphic dock, telemetry, radar, interactive terminal, bento cards)
 * 2. Cyber Terminal Pro (Vibes 041 - 080): Hacker terminal, CRT phosphors, matrix rain/grid, telemetry HUD, bash prompt
 * 3. Aurora Celestial (Vibes 081 - 120): Ethereal glassmorphism, floating blur orbs, iridescent gradients, frosted cards
 * 4. Neo-Brutalist Pop (Vibes 121 - 160): Thick black borders, 6px hard offset shadows, pop sticker tags, acid colorways
 * 5. Obsidian Elite (Vibes 161 - 200): Tokyo stealth dark monolith, interactive mouse radial spotlight, Cupertino luxury
 */

// 1. SAI NEO-BENTO PALETTES (Vibes 001 - 040)
const bentoPalettes = [
  { name: 'Emerald Silicon Radar', accent: '#10b981', bg: 'bg-[#050505]', border: 'border-emerald-500/30', badge: 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40', orbs: ['bg-emerald-500/15', 'bg-cyan-500/15'] },
  { name: 'Tokyo Cyan Hyper-Grid', accent: '#06b6d4', bg: 'bg-[#04080e]', border: 'border-cyan-500/30', badge: 'bg-cyan-950/60 text-cyan-300 border-cyan-500/40', orbs: ['bg-cyan-500/15', 'bg-blue-500/15'] },
  { name: 'Electric Violet Telemetry', accent: '#8b5cf6', bg: 'bg-[#090514]', border: 'border-violet-500/30', badge: 'bg-violet-950/60 text-violet-300 border-violet-500/40', orbs: ['bg-violet-500/15', 'bg-fuchsia-500/15'] },
  { name: 'Solar Amber Architect', accent: '#f59e0b', bg: 'bg-[#0a0703]', border: 'border-amber-500/30', badge: 'bg-amber-950/60 text-amber-300 border-amber-500/40', orbs: ['bg-amber-500/15', 'bg-orange-500/15'] },
  { name: 'Cobalt Deep Space Bento', accent: '#3b82f6', bg: 'bg-[#030612]', border: 'border-blue-500/30', badge: 'bg-blue-950/60 text-blue-300 border-blue-500/40', orbs: ['bg-blue-500/15', 'bg-indigo-500/15'] },
  { name: 'Rose Titanium Monolith', accent: '#f43f5e', bg: 'bg-[#0e0409]', border: 'border-rose-500/30', badge: 'bg-rose-950/60 text-rose-300 border-rose-500/40', orbs: ['bg-rose-500/15', 'bg-pink-500/15'] },
  { name: 'Teal Quantum Circuit', accent: '#14b8a6', bg: 'bg-[#030909]', border: 'border-teal-500/30', badge: 'bg-teal-950/60 text-teal-300 border-teal-500/40', orbs: ['bg-teal-500/15', 'bg-emerald-500/15'] },
  { name: 'Sunset Tangerine Hub', accent: '#ea580c', bg: 'bg-[#0c0502]', border: 'border-orange-500/30', badge: 'bg-orange-950/60 text-orange-300 border-orange-500/40', orbs: ['bg-orange-500/15', 'bg-amber-500/15'] },
  { name: 'Acid Lime Cyber-Bento', accent: '#84cc16', bg: 'bg-[#060a02]', border: 'border-lime-500/30', badge: 'bg-lime-950/60 text-lime-300 border-lime-500/40', orbs: ['bg-lime-500/15', 'bg-teal-500/15'] },
  { name: 'Stark Platinum Matrix', accent: '#e4e4e7', bg: 'bg-[#09090b]', border: 'border-zinc-700/50', badge: 'bg-zinc-800 text-zinc-200 border-zinc-600/40', orbs: ['bg-zinc-500/10', 'bg-slate-400/10'] },
];

const bentoVibes = Array.from({ length: 40 }, (_, i) => {
  const pal = bentoPalettes[i % bentoPalettes.length];
  const variant = Math.floor(i / bentoPalettes.length) + 1;
  const num = i + 1;
  const numStr = String(num).padStart(3, '0');
  const effectTypes = ['bento-radar', 'aurora-orbs', 'dot-matrix', 'floating-dock', 'ambient-halo'];
  const effectType = effectTypes[i % effectTypes.length];

  return {
    id: `bento-${numStr}`,
    index: num,
    name: `${pal.name} V${variant}`,
    agent: 'Sai Bento Architect',
    agentId: 'portfolio-sai-bento',
    category: 'bento',
    templateType: 'sai-neo-bento',
    accentColor: pal.accent,
    appBackground: pal.bg,
    surfaceClass: 'bg-zinc-950/80 backdrop-blur-xl border border-zinc-800/80 shadow-[0_10px_30px_rgba(0,0,0,0.5)]',
    borderClass: pal.border,
    textColor: 'text-zinc-100',
    badgeStyle: pal.badge,
    buttonStyle: `bg-zinc-900 hover:bg-zinc-800 text-white border ${pal.border} shadow-[0_0_15px_${pal.accent}33]`,
    navStyle: 'bg-zinc-950/70 border border-zinc-800/80 backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.5)]',
    effectType,
    orbColors: pal.orbs,
    typography: 'font-sans'
  };
});

// 2. CYBER TERMINAL PALETTES (Vibes 041 - 080)
const cyberPalettes = [
  { name: 'Matrix Emerald Phosphor', color: '#10b981', border: 'border-emerald-500/40', bg: 'bg-[#050907]', text: 'text-emerald-400', badge: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/30' },
  { name: 'Neon Cyber Cyan Terminal', color: '#06b6d4', border: 'border-cyan-500/40', bg: 'bg-[#040810]', text: 'text-cyan-400', badge: 'bg-cyan-950/80 text-cyan-300 border-cyan-500/30' },
  { name: 'Amber CRT Vintage Telemetry', color: '#f59e0b', border: 'border-amber-500/40', bg: 'bg-[#0c0803]', text: 'text-amber-400', badge: 'bg-amber-950/80 text-amber-300 border-amber-500/30' },
  { name: 'Synthwave Night Violet Shell', color: '#a855f7', border: 'border-purple-500/40', bg: 'bg-[#090511]', text: 'text-purple-400', badge: 'bg-purple-950/80 text-purple-300 border-purple-500/30' },
  { name: 'Glitch Crimson Protocol', color: '#f43f5e', border: 'border-rose-500/40', bg: 'bg-[#0e0408]', text: 'text-rose-400', badge: 'bg-rose-950/80 text-rose-300 border-rose-500/30' },
  { name: 'Quantum Holo Teal Prompt', color: '#14b8a6', border: 'border-teal-500/40', bg: 'bg-[#030909]', text: 'text-teal-400', badge: 'bg-teal-950/80 text-teal-300 border-teal-500/30' },
  { name: 'Circuit Gold Telemetry Grid', color: '#eab308', border: 'border-yellow-500/40', bg: 'bg-[#0a0802]', text: 'text-yellow-400', badge: 'bg-yellow-950/80 text-yellow-300 border-yellow-500/30' },
  { name: 'Deep Space Cobalt Core', color: '#3b82f6', border: 'border-blue-500/40', bg: 'bg-[#030612]', text: 'text-blue-400', badge: 'bg-blue-950/80 text-blue-300 border-blue-500/30' },
  { name: 'Biohazard Lime Hex Hacker', color: '#84cc16', border: 'border-lime-500/40', bg: 'bg-[#070b02]', text: 'text-lime-400', badge: 'bg-lime-950/80 text-lime-300 border-lime-500/30' },
  { name: 'Hyperdrive Fuchsia Terminal', color: '#d946ef', border: 'border-fuchsia-500/40', bg: 'bg-[#0d0312]', text: 'text-fuchsia-400', badge: 'bg-fuchsia-950/80 text-fuchsia-300 border-fuchsia-500/30' },
];

const cyberVibes = Array.from({ length: 40 }, (_, i) => {
  const pal = cyberPalettes[i % cyberPalettes.length];
  const variant = Math.floor(i / cyberPalettes.length) + 1;
  const num = i + 41;
  const numStr = String(num).padStart(3, '0');
  const effectTypes = ['scanlines', 'matrix-dots', 'grid-blueprint', 'circuit-glow', 'telemetry-hud'];
  const effectType = effectTypes[i % effectTypes.length];

  return {
    id: `cyber-${numStr}`,
    index: num,
    name: `${pal.name} V${variant}`,
    agent: 'Cyber Matrix Architect',
    agentId: 'portfolio-cyber-matrix',
    category: 'cyber',
    templateType: 'cyber-terminal-pro',
    accentColor: pal.color,
    appBackground: pal.bg,
    surfaceClass: 'bg-zinc-950/90 backdrop-blur-md',
    borderClass: pal.border,
    textColor: pal.text,
    badgeStyle: pal.badge,
    buttonStyle: `bg-zinc-900 hover:bg-zinc-800 text-white border ${pal.border} shadow-[0_0_15px_${pal.color}33]`,
    navStyle: 'bg-zinc-950/90 border border-zinc-800 text-zinc-300 shadow-[0_0_20px_rgba(0,0,0,0.8)]',
    effectType,
    typography: 'font-mono'
  };
});

// 3. AURORA CELESTIAL PALETTES (Vibes 081 - 120)
const auroraPalettes = [
  { name: 'Aurora Borealis Cyan', color: '#06b6d4', border: 'border-cyan-500/30', bg: 'bg-[#03151f]', orb1: 'bg-cyan-500/25', orb2: 'bg-emerald-400/20', badge: 'bg-cyan-950/60 text-cyan-300 border-cyan-500/40' },
  { name: 'Silicon Emerald Mist', color: '#10b981', border: 'border-emerald-500/30', bg: 'bg-[#021810]', orb1: 'bg-emerald-500/25', orb2: 'bg-lime-400/20', badge: 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40' },
  { name: 'Solaris Tangerine Sunset', color: '#f97316', border: 'border-orange-500/30', bg: 'bg-[#180a03]', orb1: 'bg-orange-500/25', orb2: 'bg-amber-400/20', badge: 'bg-orange-950/60 text-orange-300 border-orange-500/40' },
  { name: 'Ethereal Rose Amethyst', color: '#f43f5e', border: 'border-rose-500/30', bg: 'bg-[#1a0513]', orb1: 'bg-rose-500/25', orb2: 'bg-pink-400/20', badge: 'bg-rose-950/60 text-rose-300 border-rose-500/40' },
  { name: 'Sapphire Starlight Glass', color: '#3b82f6', border: 'border-blue-500/30', bg: 'bg-[#040e24]', orb1: 'bg-blue-600/25', orb2: 'bg-cyan-400/20', badge: 'bg-blue-950/60 text-blue-300 border-blue-500/40' },
  { name: 'Nebula Gold Sunset', color: '#eab308', border: 'border-yellow-500/30', bg: 'bg-[#171203]', orb1: 'bg-yellow-500/25', orb2: 'bg-amber-400/20', badge: 'bg-yellow-950/60 text-yellow-300 border-yellow-500/40' },
  { name: 'Velvet Moon Platinum', color: '#38bdf8', border: 'border-slate-500/30', bg: 'bg-[#0f172a]', orb1: 'bg-slate-400/25', orb2: 'bg-sky-400/20', badge: 'bg-slate-800/80 text-sky-200 border-sky-400/30' },
  { name: 'Prism Fuchsia Horizon', color: '#ec4899', border: 'border-pink-500/30', bg: 'bg-[#170319]', orb1: 'bg-pink-500/25', orb2: 'bg-fuchsia-400/20', badge: 'bg-pink-950/60 text-pink-300 border-pink-500/40' },
  { name: 'Opal Twilight Indigo', color: '#6366f1', border: 'border-indigo-500/30', bg: 'bg-[#080922]', orb1: 'bg-indigo-600/25', orb2: 'bg-violet-400/20', badge: 'bg-indigo-950/60 text-indigo-300 border-indigo-500/40' },
  { name: 'Celestial Violet Nova', color: '#8b5cf6', border: 'border-violet-500/30', bg: 'bg-[#0f0722]', orb1: 'bg-violet-600/25', orb2: 'bg-purple-400/20', badge: 'bg-violet-950/60 text-violet-300 border-violet-500/40' },
];

const auroraVibes = Array.from({ length: 40 }, (_, i) => {
  const pal = auroraPalettes[i % auroraPalettes.length];
  const variant = Math.floor(i / auroraPalettes.length) + 1;
  const num = i + 81;
  const numStr = String(num).padStart(3, '0');
  const effectTypes = ['aurora-orb', 'glass-shimmer', 'frosted-refraction', 'nebula-swirl', 'specular-halo'];
  const effectType = effectTypes[i % effectTypes.length];

  return {
    id: `aurora-${numStr}`,
    index: num,
    name: `${pal.name} V${variant}`,
    agent: 'Aurora Celestial Architect',
    agentId: 'portfolio-aurora-celestial',
    category: 'aurora',
    templateType: 'aurora-glass-executive',
    accentColor: pal.color,
    appBackground: pal.bg,
    surfaceClass: 'bg-white/[0.04] backdrop-blur-2xl shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]',
    borderClass: pal.border,
    textColor: 'text-zinc-100',
    badgeStyle: pal.badge,
    buttonStyle: `bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-lg shadow-violet-500/25 border border-white/20`,
    navStyle: 'bg-zinc-950/60 backdrop-blur-2xl border border-white/10 text-zinc-200 shadow-2xl',
    effectType,
    orbColors: [pal.orb1, pal.orb2],
    typography: 'font-sans'
  };
});

// 4. NEO-BRUTALIST POP PALETTES (Vibes 121 - 160)
const brutalistPalettes = [
  { name: 'Acid Bumblebee Pop', bg: 'bg-[#fef08a]', card: 'bg-white', border: 'border-4 border-black', shadow: 'shadow-[6px_6px_0px_#000]', accent: '#facc15', text: 'text-black', badge: 'bg-[#fde047] text-black border-2 border-black font-black' },
  { name: 'Tokyo Shibuya Magenta', bg: 'bg-[#fbcfe8]', card: 'bg-white', border: 'border-4 border-black', shadow: 'shadow-[6px_6px_0px_#000]', accent: '#f43f5e', text: 'text-black', badge: 'bg-[#f472b6] text-black border-2 border-black font-black' },
  { name: 'Bauhaus Primary Cyan', bg: 'bg-[#bae6fd]', card: 'bg-white', border: 'border-4 border-black', shadow: 'shadow-[6px_6px_0px_#000]', accent: '#0284c7', text: 'text-black', badge: 'bg-[#38bdf8] text-black border-2 border-black font-black' },
  { name: 'Electric Lime Punk', bg: 'bg-[#d9f99d]', card: 'bg-white', border: 'border-4 border-black', shadow: 'shadow-[6px_6px_0px_#000]', accent: '#84cc16', text: 'text-black', badge: 'bg-[#a3e635] text-black border-2 border-black font-black' },
  { name: 'Hot Tangerine Comic', bg: 'bg-[#fed7aa]', card: 'bg-white', border: 'border-4 border-black', shadow: 'shadow-[6px_6px_0px_#000]', accent: '#ea580c', text: 'text-black', badge: 'bg-[#fb923c] text-black border-2 border-black font-black' },
  { name: 'Stark Monochrome Noir', bg: 'bg-[#f4f4f5]', card: 'bg-white', border: 'border-4 border-black', shadow: 'shadow-[6px_6px_0px_#000]', accent: '#18181b', text: 'text-black', badge: 'bg-black text-white border-2 border-black font-black' },
  { name: 'Neo-Lavender Retro', bg: 'bg-[#e9d5ff]', card: 'bg-white', border: 'border-4 border-black', shadow: 'shadow-[6px_6px_0px_#000]', accent: '#9333ea', text: 'text-black', badge: 'bg-[#c084fc] text-black border-2 border-black font-black' },
  { name: 'Mint Pistachio Wave', bg: 'bg-[#a7f3d0]', card: 'bg-white', border: 'border-4 border-black', shadow: 'shadow-[6px_6px_0px_#000]', accent: '#059669', text: 'text-black', badge: 'bg-[#34d399] text-black border-2 border-black font-black' },
  { name: 'Flamingo Coral Pop', bg: 'bg-[#fecdd3]', card: 'bg-white', border: 'border-4 border-black', shadow: 'shadow-[6px_6px_0px_#000]', accent: '#e11d48', text: 'text-black', badge: 'bg-[#fb7185] text-black border-2 border-black font-black' },
  { name: 'Industrial Slate Grid', bg: 'bg-[#e2e8f0]', card: 'bg-white', border: 'border-4 border-black', shadow: 'shadow-[6px_6px_0px_#000]', accent: '#334155', text: 'text-black', badge: 'bg-[#94a3b8] text-black border-2 border-black font-black' },
];

const brutalistVibes = Array.from({ length: 40 }, (_, i) => {
  const pal = brutalistPalettes[i % brutalistPalettes.length];
  const variant = Math.floor(i / brutalistPalettes.length) + 1;
  const num = i + 121;
  const numStr = String(num).padStart(3, '0');
  const effectTypes = ['hard-shadow', 'sticker-tag', 'marquee-tape', 'brutalist-grid', 'offset-border'];
  const effectType = effectTypes[i % effectTypes.length];

  return {
    id: `brutalist-${numStr}`,
    index: num,
    name: `${pal.name} V${variant}`,
    agent: 'Neo-Brutalist Architect',
    agentId: 'portfolio-neo-brutalist',
    category: 'brutalist',
    templateType: 'neo-brutalist',
    accentColor: pal.accent,
    appBackground: pal.bg,
    surfaceClass: `${pal.card} ${pal.border} ${pal.shadow}`,
    borderClass: pal.border,
    textColor: pal.text,
    badgeStyle: pal.badge,
    buttonStyle: `bg-black text-white font-black px-5 py-2.5 border-3 border-black ${pal.shadow} hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all`,
    navStyle: `bg-white border-4 border-black ${pal.shadow} text-black font-black`,
    effectType,
    typography: 'font-space font-bold'
  };
});

// 5. OBSIDIAN ELITE PALETTES (Vibes 161 - 200)
const obsidianPalettes = [
  { name: 'Tokyo Midnight Navy', color: '#38bdf8', border: 'border-sky-500/30', bg: 'bg-[#060e1d]', card: 'bg-[#0c1930]/75', accent: '#38bdf8', badge: 'bg-[#0f2242] text-sky-300 border-sky-500/30' },
  { name: 'Forest Emerald Monolith', color: '#10b981', border: 'border-emerald-500/30', bg: 'bg-[#03140e]', card: 'bg-[#072419]/75', accent: '#10b981', badge: 'bg-[#0b3323] text-emerald-300 border-emerald-500/30' },
  { name: 'Burgundy Velvet Noir', color: '#f43f5e', border: 'border-rose-500/30', bg: 'bg-[#15040b]', card: 'bg-[#240a15]/75', accent: '#f43f5e', badge: 'bg-[#380e21] text-rose-300 border-rose-500/30' },
  { name: 'Espresso Bronze Titanium', color: '#f59e0b', border: 'border-amber-500/30', bg: 'bg-[#130d05]', card: 'bg-[#22170b]/75', accent: '#f59e0b', badge: 'bg-[#36230f] text-amber-300 border-amber-500/30' },
  { name: 'Deep Oceanic Abyss', color: '#14b8a6', border: 'border-teal-500/30', bg: 'bg-[#031317]', card: 'bg-[#072127]/75', accent: '#14b8a6', badge: 'bg-[#0b313b] text-teal-300 border-teal-500/30' },
  { name: 'Royal Indigo Horizon', color: '#818cf8', border: 'border-indigo-500/30', bg: 'bg-[#07091f]', card: 'bg-[#0f1338]/75', accent: '#818cf8', badge: 'bg-[#161d4e] text-indigo-300 border-indigo-500/30' },
  { name: 'Nordic Glacier Titanium', color: '#93c5fd', border: 'border-slate-500/30', bg: 'bg-[#0b1322]', card: 'bg-[#131f33]/75', accent: '#93c5fd', badge: 'bg-[#1c2c47] text-slate-200 border-slate-400/30' },
  { name: 'Tokyo Stealth Monolith', color: '#e4e4e7', border: 'border-zinc-700/60', bg: 'bg-[#09090b]', card: 'bg-[#18181b]/80', accent: '#ffffff', badge: 'bg-zinc-800 text-zinc-200 border-zinc-600/50' },
  { name: 'Biohazard Lime Stealth', color: '#84cc16', border: 'border-lime-500/30', bg: 'bg-[#081203]', card: 'bg-[#122207]/75', accent: '#84cc16', badge: 'bg-[#1c330b] text-lime-300 border-lime-500/30' },
  { name: 'Monolithic Pure Obsidian', color: '#ffffff', border: 'border-zinc-800', bg: 'bg-[#000000]', card: 'bg-[#0b0b0e]/90', accent: '#ffffff', badge: 'bg-zinc-900 text-white border-zinc-700/60' },
];

const obsidianVibes = Array.from({ length: 40 }, (_, i) => {
  const pal = obsidianPalettes[i % obsidianPalettes.length];
  const variant = Math.floor(i / obsidianPalettes.length) + 1;
  const num = i + 161;
  const numStr = String(num).padStart(3, '0');
  const effectTypes = ['obsidian-dot-grid', 'aurora-spotlight', 'hairline-border', 'bento-elevation', 'ambient-glow'];
  const effectType = effectTypes[i % effectTypes.length];

  return {
    id: `obsidian-${numStr}`,
    index: num,
    name: `${pal.name} V${variant}`,
    agent: 'Obsidian Elite Architect',
    agentId: 'portfolio-obsidian-elite',
    category: 'obsidian',
    templateType: 'obsidian-elite',
    accentColor: pal.color,
    appBackground: pal.bg,
    surfaceClass: `${pal.card} backdrop-blur-xl border ${pal.border} hover:border-zinc-600/60 transition-all shadow-xl`,
    borderClass: pal.border,
    textColor: 'text-zinc-100',
    badgeStyle: pal.badge,
    buttonStyle: 'bg-zinc-100 hover:bg-white text-zinc-950 font-bold px-5 py-2.5 rounded-xl shadow-lg transition-all',
    navStyle: 'bg-zinc-950/85 backdrop-blur-xl border border-zinc-800 text-zinc-300 shadow-2xl',
    effectType,
    typography: 'font-sans'
  };
});

// Master Collection of all 200 Unique Portfolio Templates (5 Archetypes x 40 Styles)
export const portfolioVibesMatrix = [
  ...bentoVibes,
  ...cyberVibes,
  ...auroraVibes,
  ...brutalistVibes,
  ...obsidianVibes
];

export const getVibeById = (id) => {
  return portfolioVibesMatrix.find(v => v.id === id) || portfolioVibesMatrix[0];
};

export const getRandomVibe = (category = null) => {
  const pool = category && category !== 'all' 
    ? portfolioVibesMatrix.filter(v => v.category === category)
    : portfolioVibesMatrix;
  const targetPool = pool.length > 0 ? pool : portfolioVibesMatrix;
  const randomIndex = Math.floor(Math.random() * targetPool.length);
  return targetPool[randomIndex];
};

export const getVibesByCategory = (category) => {
  if (!category || category === 'all') return portfolioVibesMatrix;
  return portfolioVibesMatrix.filter(v => v.category === category);
};

export default portfolioVibesMatrix;
