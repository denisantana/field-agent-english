/* Shared type declarations for checkJs (no build step — types only). */

/** Raw tuple row in data.js: [id, word, indo, stress, category, example, trap, target, contextTag] */
type WordTuple = [number, string, string, string, string, string, string, string, string?];

/** Normalized word object used across the app. */
interface Word {
  id: string | number;
  word: string;
  indo: string;
  stress: string;
  category: string;
  contextTag: string;
  example: string;
  trap: string;
  target: string;
  pack: string;
}

interface WordStat {
  status: "new" | "learning" | "mastered" | string;
  hits: number;
  misses: number;
}

interface AppState {
  xp: number;
  streak: number;
  lastPlayed: string | null;
  wordStats: Record<string, WordStat>;
  sprint2Unlocked: boolean;
  sprint3Unlocked: boolean;
  sprint4Unlocked: boolean;
  sprint5Unlocked: boolean;
  customWords: Word[];
  customScripts: ShadowScenario[];
}

interface DrillState {
  mode: string;
  pool: Word[];
  artPool: ArticulationDrill[];
  idx: number;
  score: number;
  streak: number;
  totalAsked: number;
  totalCorrect: number;
  missed: Word[];
  seconds: number;
  remaining: number;
  limit: number;
  answered: boolean;
  step321: number;
}

interface ShadowState {
  scenarioId: string | number;
  turnIndex: number;
  mode: "echo" | "role" | string;
  rate: number;
  playingScene: boolean;
  sceneTimer: ReturnType<typeof setTimeout> | null;
}

interface ArticulationDrill {
  word?: string;
  [key: string]: unknown;
}

interface ShadowTurn {
  speaker?: string;
  line?: string;
  targets?: string[];
  [key: string]: unknown;
}

interface ShadowScenario {
  id: string | number;
  title?: string;
  context?: string;
  turns?: ShadowTurn[];
  lines?: ShadowTurn[];
  custom?: boolean;
  [key: string]: unknown;
}

interface ContentStore {
  version: number;
  words: Word[];
}

interface AppConfig {
  appName: string;
  environmentName: string;
  defaultLang: string;
  subject: string;
  analytics: { endpoint: string | null };
}

interface Window {
  APP_CONFIG: AppConfig;
  I18N: Record<string, Record<string, string>>;
  I18N_NAMES: Record<string, string>;
  SpeechRecognition: any;
  webkitSpeechRecognition: any;
}
