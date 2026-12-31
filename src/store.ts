import { create } from 'zustand';
import type { ColorMode, OpenPaper, SheetId } from './types';

const ROOM_TEMPERATURE = 293;

interface AppState {
  selected: string | null;
  sheet: SheetId;
  colorMode: ColorMode;
  temperature: number;
  subshell: string | null;
  recipeName: string | null;
  isotope: number | null;
  decays: number;
  touches: number;
  hasSound: boolean;
  tableTemperature: number; 
  tableYear: number;
  highlight: string[] | null; 
  focused: string | null; 
  openPaper: OpenPaper;
  select: (symbol: string | null) => void;
  setSheet: (sheet: SheetId) => void;
  setColorMode: (colorMode: ColorMode) => void;
  setTemperature: (temperature: number) => void;
  setSubshell: (subshell: string | null) => void;
  setRecipe: (recipeName: string | null) => void;
  touch: () => void;
  setIsotope: (isotope: number) => void;
  letDecay: () => void;
  toggleSound: () => void;
  setTableTemperature: (temperature: number) => void;
  setTableYear: (year: number) => void;
  setHighlight: (highlight: string[] | null) => void;
  setFocused: (symbol: string | null) => void;
  setOpenPaper: (paper: OpenPaper) => void;
}

export const useAppStore = create<AppState>((set) => ({
  selected: null,
  sheet: 'intro',
  colorMode: 'real',
  temperature: ROOM_TEMPERATURE,
  subshell: null,
  recipeName: null,
  isotope: null,
  decays: 0,
  touches: 0,
  hasSound: false,
  tableTemperature: ROOM_TEMPERATURE,
  tableYear: 1869,
  highlight: null,
  focused: null,
  openPaper: null,
  select: (selected) => set({ selected, sheet: 'intro', temperature: ROOM_TEMPERATURE, subshell: null, recipeName: null, isotope: null, decays: 0, touches: 0, highlight: null, focused: null, openPaper: null }),
  setSheet: (sheet) => set((state) => (state.sheet === sheet ? state : { sheet })),
  setColorMode: (colorMode) => set({ colorMode }),
  setTemperature: (temperature) => set({ temperature }),
  setSubshell: (subshell) => set({ subshell }),
  setRecipe: (recipeName) => set({ recipeName }),
  touch: () => set((state) => ({ touches: state.touches + 1 })),
  setIsotope: (isotope) => set({ isotope, decays: 0 }),
  letDecay: () => set((state) => ({ decays: state.decays + 1 })),
  toggleSound: () => set((state) => ({ hasSound: !state.hasSound })),
  setTableTemperature: (tableTemperature) => set({ tableTemperature }),
  setTableYear: (tableYear) => set({ tableYear }),
  setHighlight: (highlight) => set({ highlight }),
  setFocused: (focused) => set({ focused }),
  setOpenPaper: (openPaper) => set({ openPaper, highlight: null }),
}));
