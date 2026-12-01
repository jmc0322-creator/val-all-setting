/**
 * Shared domain types for GAMER.OS.
 * Data in `src/data/` conforms to these, and the diagnostic engines in
 * `src/lib/` consume them. Keep these stable: when the data source moves to
 * Supabase, rows should map 1:1 onto these shapes.
 */

/* ------------------------------------------------------------------ */
/* Common                                                              */
/* ------------------------------------------------------------------ */

export type BudgetTier = "entry" | "mid" | "high";

export const BUDGET_LABELS: Record<BudgetTier, string> = {
  entry: "가성비 (~10만원대)",
  mid: "중급 (10~25만원대)",
  high: "하이엔드 (25만원 이상)",
};

export type RefreshRate = 60 | 75 | 144 | 165 | 240 | 280 | 360 | 480;

/** Approximate street price range in KRW. Reference only; update periodically. */
export type PriceRange = { min: number; max: number };

/* ------------------------------------------------------------------ */
/* Hardware (src/data/hardware.ts)                                     */
/* ------------------------------------------------------------------ */

export type HardwareTier = "S" | "A" | "B" | "C" | "D";

export type CpuSocket = "AM4" | "AM5" | "LGA1151" | "LGA1200" | "LGA1700" | "LGA1851";

export type Cpu = {
  id: string;
  brand: "Intel" | "AMD";
  name: string;
  cores: number;
  threads: number;
  releaseYear: number;
  /** Used to prefer drop-in upgrades on the same platform. */
  socket: CpuSocket;
  tier: HardwareTier;
  /**
   * Estimated average FPS ceiling this CPU can feed in VALORANT
   * (1080p, all-low, Deathmatch-like load, GPU not limiting).
   * VALORANT is CPU-heavy, so this is usually the binding limit.
   */
  valorantFpsCap: number;
  /** Rough 1% low as a fraction of average (X3D chips hold lows better). */
  lowRatio: number;
  price: PriceRange;
  /** Search keywords / aliases for the dropdown search. */
  aliases: string[];
};

export type Gpu = {
  id: string;
  brand: "NVIDIA" | "AMD" | "Intel";
  name: string;
  vramGB: number;
  releaseYear: number;
  tier: HardwareTier;
  /** Estimated FPS ceiling at 1080p all-low in VALORANT if the CPU were unlimited. */
  valorantFpsCap: number;
  supportsReflex: boolean;
  price: PriceRange;
  aliases: string[];
};

export type RamOption = {
  id: string;
  label: string;
  capacityGB: number;
  dualChannel: boolean;
  /** Multiplier applied to the FPS estimate. 1.0 = no penalty. */
  fpsFactor: number;
  /** Whether this config tends to cause stutter / hitching. */
  stutterRisk: boolean;
  note: string;
};

export type MonitorOption = {
  hz: RefreshRate;
  label: string;
  note: string;
};

export type PcSymptom = "fps-drop-fight" | "stutter" | "input-lag" | "upgrade-advice";

export const PC_SYMPTOM_LABELS: Record<PcSymptom, string> = {
  "fps-drop-fight": "교전 시 프레임 드랍",
  stutter: "화면 끊김 / 스터터링",
  "input-lag": "인풋렉 체감",
  "upgrade-advice": "업그레이드 방향 고민",
};

export type OptimizationTip = {
  id: string;
  title: string;
  detail: string;
  path?: string;
  impact: "high" | "medium" | "low";
  /** Shown for everyone regardless of symptoms. */
  always?: boolean;
  /** Shown when any of these symptoms is selected. */
  symptoms?: PcSymptom[];
  /** Shown when the diagnosed bottleneck matches. */
  bottlenecks?: ("cpu" | "gpu" | "ram")[];
  /** Only relevant on NVIDIA GPUs (Reflex etc.). */
  nvidiaOnly?: boolean;
};

/* ------------------------------------------------------------------ */
/* Gear & upgrades (src/data/gears.ts)                                 */
/* ------------------------------------------------------------------ */

export type GripStyle = "palm" | "claw" | "fingertip";
export type HandSize = "small" | "medium" | "large";

export const GRIP_LABELS: Record<GripStyle, string> = {
  palm: "팜 그립",
  claw: "클로 그립",
  fingertip: "핑거팁 그립",
};

export const HAND_SIZE_LABELS: Record<HandSize, string> = {
  small: "작음 (17cm 미만)",
  medium: "보통 (17~19.5cm)",
  large: "큼 (19.5cm 이상)",
};

type AffiliateFields = {
  /**
   * Outbound purchase link. Placeholder search URLs for now; swap for
   * Coupang Partners (or other) affiliate links before launch.
   */
  affiliateUrl: string;
  /** One-line reason shown on the recommendation card. */
  reason: string;
};

export type Mouse = AffiliateFields & {
  id: string;
  kind: "mouse";
  brand: string;
  name: string;
  shape: "symmetric" | "ergonomic";
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  weightG: number;
  wireless: boolean;
  /** Max polling rate in Hz. */
  pollingHz: number;
  sensor: string;
  grips: GripStyle[];
  handSizes: HandSize[];
  budget: BudgetTier;
  price: PriceRange;
  tags: string[];
};

export type Mousepad = AffiliateFields & {
  id: string;
  kind: "mousepad";
  brand: string;
  name: string;
  /** control = slow & stoppy, speed = fast glide, balanced = in between */
  surface: "control" | "balanced" | "speed";
  material: "cloth" | "hybrid" | "glass";
  budget: BudgetTier;
  price: PriceRange;
  tags: string[];
};

export type GamingMonitor = AffiliateFields & {
  id: string;
  kind: "monitor";
  brand: string;
  name: string;
  hz: RefreshRate;
  panel: "TN" | "IPS" | "VA" | "OLED";
  sizeInch: number;
  resolution: string;
  budget: BudgetTier;
  price: PriceRange;
  tags: string[];
};

export type Gear = Mouse | Mousepad | GamingMonitor;

export type UpgradeCategory = "cpu" | "gpu" | "ram" | "monitor";

/** A curated upgrade pick, referencing a hardware/gear id. */
export type UpgradeRecommendation = AffiliateFields & {
  id: string;
  category: UpgradeCategory;
  /** id in hardware.ts (cpu/gpu/ram) or gears.ts (monitor) */
  targetId: string;
  title: string;
  budget: BudgetTier;
  price: PriceRange;
  /** Platform note, e.g. "AM5 메인보드·DDR5 필요" */
  requirement?: string;
};

/* ------------------------------------------------------------------ */
/* VALORANT settings (src/data/settingsPresets.ts)                     */
/* ------------------------------------------------------------------ */

export type ExperienceLevel = "new" | "fps-veteran";
export type MouseDpi = 400 | 800 | 1600;

export type GraphicsSetting = {
  /** In-game label (Korean client) */
  label: string;
  value: string;
  why: string;
};

export type GraphicsPreset = {
  id: string;
  name: string;
  /** Applies when monitor refresh rate is within [minHz, maxHz]. */
  minHz: number;
  maxHz: number;
  summary: string;
  settings: GraphicsSetting[];
};

export type CrosshairPreset = {
  id: string;
  name: string;
  /** Paste into 설정 > 조준선 > 프로필 가져오기 */
  code: string;
  description: string;
  recommendedFor: string;
  /** Simplified parameters for rendering an in-app preview. */
  preview: {
    color: string;
    outline: boolean;
    centerDot: boolean;
    dotSize: number;
    innerLines: boolean;
    innerLength: number;
    innerThickness: number;
    innerOffset: number;
  };
};

export type SensitivityGuide = {
  experience: ExperienceLevel;
  /** Recommended starting eDPI and comfortable range. */
  baseEdpi: number;
  edpiRange: [number, number];
  advice: string;
};

export type SensConversion = {
  game: string;
  /** VALORANT sens = otherSens / divisor */
  divisor: number;
};

export type ChecklistItem = {
  id: string;
  title: string;
  detail: string;
  /** Where to find it (menu path / app). */
  path?: string;
  important?: boolean;
};

export type ChecklistGroup = {
  id: string;
  title: string;
  items: ChecklistItem[];
};

/* ------------------------------------------------------------------ */
/* Aim clinic (src/data/aimRoutines.ts)                                */
/* ------------------------------------------------------------------ */

export type Rank =
  | "iron"
  | "bronze"
  | "silver"
  | "gold"
  | "platinum"
  | "diamond"
  | "ascendant"
  | "immortal"
  | "radiant";

export type WeaponId = "vandal" | "phantom" | "sheriff" | "spectre" | "operator" | "guardian";

export type WeaknessId =
  | "first-shot-miss"
  | "spray-control"
  | "tracking-shake"
  | "low-crosshair"
  | "panic-overaim";

export type PracticeMinutes = 5 | 10 | 15;

export type Drill = {
  id: string;
  name: string;
  /** Where the drill runs. */
  venue: "사격장" | "데스매치" | "팀 데스매치" | "Aim Lab" | "커스텀 게임";
  durationSec: number;
  instructions: string;
  /** Concrete pass criteria so the user knows it worked. */
  successCriteria: string;
};

export type VideoPlaceholder = {
  title: string;
  /** YouTube video id, filled in later. Empty = render placeholder. */
  youtubeId: string;
  note: string;
};

export type WeaknessProfile = {
  id: WeaknessId;
  name: string;
  /** Symptom phrasing the user picks in the survey. */
  symptom: string;
  summary: string;
  /** Why it happens + the correction principle. */
  principle: string[];
  /** Direction for sensitivity tuning. */
  sensitivity: {
    direction: "down" | "up" | "keep";
    /** Suggested eDPI change in percent (negative = lower). */
    changePercent: number;
    guide: string;
  };
  routines: Record<PracticeMinutes, Drill[]>;
  learningPoints: string[];
  videos: VideoPlaceholder[];
};

/* ------------------------------------------------------------------ */
/* Community Q&A (src/data/communitySeeds.ts)                          */
/* ------------------------------------------------------------------ */

export type QnaCategory = "frame" | "gear" | "aim" | "beginner";

export const QNA_CATEGORY_LABELS: Record<QnaCategory, string> = {
  frame: "프레임/최적화",
  gear: "마우스/장비",
  aim: "에임/감도",
  beginner: "입문가이드",
};

export type QnaPost = {
  id: string;
  category: QnaCategory;
  title: string;
  question: string;
  /** Accepted answer. Plain text with line breaks; steps as "1. ..." lines. */
  answer: string;
  tags: string[];
  helpful: number;
  views: number;
  /** ISO date */
  createdAt: string;
  solved: boolean;
  /** true for user-submitted posts stored in LocalStorage */
  isUserPost?: boolean;
};
