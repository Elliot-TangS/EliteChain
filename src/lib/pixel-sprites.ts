// ============================================================
// Pixel Sprites — Code-drawn pixel art for Canvas games
// No image assets needed — all sprites are drawn procedurally
// ============================================================

type SpriteColor = string;

// 16x16 pixel grid for character sprites
// 0 = transparent, other chars map to colors
const PLAYER_FRAMES: string[][] = [
  // Frame 0 — standing
  [
    "......BBBB......",
    ".....BFFFFB.....",
    ".....BFFFFB.....",
    "......FSSF......",
    "......FFFF......",
    "....PPPPPPPP....",
    "...PPPPPPPPPP...",
    "...PP.PPPP.PP...",
    "...PP.PPPP.PP...",
    "......PPPP......",
    "......PPPP......",
    "......P..P......",
    ".....PP..PP.....",
    ".....DD..DD.....",
    ".....DD..DD.....",
    "................",
  ],
  // Frame 1 — running
  [
    "......BBBB......",
    ".....BFFFFB.....",
    ".....BFFFFB.....",
    "......FSSF......",
    "......FFFF......",
    "....PPPPPPPP....",
    "...PPPPPPPPPP...",
    "...PP.PPPP.PP...",
    "......PPPP......",
    ".....PPPP.......",
    "....PP..PP......",
    "...DD....PP.....",
    "..DD......DD....",
    "...........DD...",
    "................",
    "................",
  ],
];

const PLAYER_PALETTE: Record<string, SpriteColor> = {
  B: "#4A3728", // hair
  F: "#FFD5B8", // skin
  S: "#2C2C2C", // eyes
  P: "#6366F1", // body (indigo)
  D: "#8B7355", // shoes
};

const MONSTER_SPRITES: Record<string, { grid: string[]; palette: Record<string, SpriteColor> }> = {
  slime: {
    grid: [
      "................",
      "......GGGG......",
      "....GGGGGGGG....",
      "...GGGGGGGGGG...",
      "..GGGGGGGGGGGG..",
      "..GG.GGGGG.GGG..",
      "..GGEGGGGGEGGGG.",
      "..GGGGGGGGGGGG..",
      ".GGGGGMMMMGGGG..",
      ".GGGGGGGGGGGGGG.",
      ".GGGGGGGGGGGGGG.",
      "..GGGGGGGGGGGG..",
      "...GGGGGGGGGG...",
      ".....GGGGGG.....",
      "................",
      "................",
    ],
    palette: { G: "#4ECDC4", E: "#FFFFFF", M: "#2C3E50" },
  },
  fire: {
    grid: [
      "......RR........",
      ".....RRRR.......",
      "....RROOORR.....",
      "...RROOYOORR....",
      "..RROOYYYOORR...",
      "..RROYYYYYORR...",
      ".RRROYYYYYO RR..",
      ".RRROYYYYYY RR..",
      ".RRROYYYYYO RR..",
      "..RROYYYYOORR...",
      "..RRROYYYORRR...",
      "...RRROOORRR....",
      "....RRRRRRRR....",
      ".....RRRRRR.....",
      "......RRRR......",
      "................",
    ],
    palette: { R: "#FF4757", O: "#FF6B6B", Y: "#FFEAA7" },
  },
  crystal: {
    grid: [
      "......CC........",
      ".....CCCC.......",
      "....CCCCCC......",
      "...CCSCCSCCC....",
      "..CCCSCCSCCC....",
      "..CCCCCCCCCCC...",
      ".CCCCCCCCCCCCC..",
      ".CCCCCSSCCCCCC..",
      ".CCCCCCCCCCCCC..",
      "..CCCCCCCCCCC...",
      "..CCCCCCCCCCC...",
      "...CCCCCCCCC....",
      "....CCCCCCC.....",
      ".....CCCCC......",
      "......CCC.......",
      "................",
    ],
    palette: { C: "#A29BFE", S: "#FFFFFF" },
  },
};

const ITEM_SPRITES: Record<string, { grid: string[]; palette: Record<string, SpriteColor> }> = {
  star: {
    grid: [
      "......YY........",
      "......YY........",
      ".....YYYY.......",
      "...YYYYYYYY.....",
      "..YYYYYYYYYY....",
      "...YYYYYYYY.....",
      "....YYYYYY......",
      "...YYYY.YYYY....",
      "..YYY.....YYY...",
      ".YY.........YY..",
    ],
    palette: { Y: "#FFD700" },
  },
  gem: {
    grid: [
      "....GGGGGG......",
      "...GSSSSSSG.....",
      "..GSSSGSSSG.....",
      "..GSSSGSSSSG....",
      "...GSSSSSSSG....",
      "....GSSSSSG.....",
      ".....GSSSG......",
      "......GGG.......",
    ],
    palette: { G: "#6366F1", S: "#A29BFE" },
  },
  heart: {
    grid: [
      "..RR....RR......",
      ".RRRR..RRRR.....",
      "RRRRRRRRRRRRR...",
      "RRRSRRRRRRRR....",
      ".RRRRRRRRRRR....",
      "..RRRRRRRRR.....",
      "...RRRRRRR......",
      "....RRRRR.......",
      ".....RRR........",
      "......R.........",
    ],
    palette: { R: "#FF6B6B", S: "#FFB8B8" },
  },
};

function drawPixelGrid(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  grid: string[],
  palette: Record<string, SpriteColor>,
  scale: number = 2
): void {
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[row].length; col++) {
      const ch = grid[row][col];
      if (ch === "." || ch === " ") continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x + col * scale, y + row * scale, scale, scale);
    }
  }
}

export function drawPixelCharacter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  frame: number,
  scale: number = 2
): void {
  const frameIdx = frame % PLAYER_FRAMES.length;
  drawPixelGrid(ctx, x, y, PLAYER_FRAMES[frameIdx], PLAYER_PALETTE, scale);
}

export function drawPixelMonster(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  type: string,
  scale: number = 2
): void {
  const sprite = MONSTER_SPRITES[type] || MONSTER_SPRITES.slime;
  drawPixelGrid(ctx, x, y, sprite.grid, sprite.palette, scale);
}

export function drawPixelItem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  type: string,
  scale: number = 2
): void {
  const sprite = ITEM_SPRITES[type] || ITEM_SPRITES.star;
  drawPixelGrid(ctx, x, y, sprite.grid, sprite.palette, scale);
}

// Draw simple pixel-art ground tiles
export function drawGroundTile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tileSize: number,
  variant: number = 0
): void {
  const colors = ["#2D5016", "#3A6B1E", "#2A4A14"];
  ctx.fillStyle = colors[variant % colors.length];
  ctx.fillRect(x, y, tileSize, tileSize);

  // Grass detail
  ctx.fillStyle = "#4A8C2A";
  if (variant % 3 === 0) {
    ctx.fillRect(x + 2, y + tileSize - 4, 2, 2);
    ctx.fillRect(x + tileSize - 6, y + tileSize - 6, 2, 2);
  }
}

// Draw sky gradient background
export function drawSkyBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  topColor: string = "#0B1426",
  bottomColor: string = "#1A2744"
): void {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, topColor);
  gradient.addColorStop(1, bottomColor);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

// Draw pixel-art text
export function drawPixelText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string = "#FFFFFF",
  size: number = 14
): void {
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px 'Courier New', monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Pixel shadow
  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.fillText(text, x + 1, y + 1);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}
