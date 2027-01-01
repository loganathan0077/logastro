export type Language = 'ta' | 'en';

export type BirdCode = 'vallooru' | 'aanthai' | 'kagam' | 'kozhi' | 'mayil';

export type ActivityCode = 'arasu' | 'oon' | 'nadai' | 'thuyil' | 'saavu';

export type LunarPhase = 'valarpirai' | 'theipirai';

export type DayPart = 'day' | 'night';

export type PlanetCode =
  | 'sun'
  | 'moon'
  | 'mars'
  | 'mercury'
  | 'jupiter'
  | 'venus'
  | 'saturn';

export type FinalStatus =
  | 'padupakshi'
  | 'adhikara_arasu'
  | 'ordinary_arasu'
  | 'normal';

export type NavTab =
  | 'home'
  | 'calendar'
  | 'neramKuri'
  | 'birthCalculator'
  | 'panchapakshi'
  | 'hora'
  | 'gowri'
  | 'settings';

export interface PanchapakshiSlot {
  slotIndex: number;
  part: DayPart;
  startAt: Date;
  endAt: Date;
  activity: ActivityCode;
  isPadupakshi: boolean;
  isAdhikaraPakshi: boolean;
  finalStatus: FinalStatus;
}

export interface HoraSlot {
  slotIndex: number;
  part: DayPart;
  startAt: Date;
  endAt: Date;
  planet: PlanetCode;
  isSubha: boolean;
}

export interface FavourableWindow {
  startAt: Date;
  endAt: Date;
  durationMinutes: number;
  activity: ActivityCode;
  planet: PlanetCode;
  isAdhikaraPakshi: boolean;
}
