export type NallaNeramVerificationStatus = 'verified' | 'unverified';

export interface NallaNeramSchedule {
  weekday: number; // 0 = Sun .. 6 = Sat
  morning_start: string | null;
  morning_end: string | null;
  evening_start: string | null;
  evening_end: string | null;
  source_name: string;
  verification_status: NallaNeramVerificationStatus;
}

const NALLA_NERAM_SCHEDULES: NallaNeramSchedule[] = [
  {
    weekday: 0,
    morning_start: null,
    morning_end: null,
    evening_start: null,
    evening_end: null,
    source_name: 'Pending authoritative reference',
    verification_status: 'unverified',
  },
  {
    weekday: 1,
    morning_start: null,
    morning_end: null,
    evening_start: null,
    evening_end: null,
    source_name: 'Pending authoritative reference',
    verification_status: 'unverified',
  },
  {
    weekday: 2,
    morning_start: null,
    morning_end: null,
    evening_start: null,
    evening_end: null,
    source_name: 'Pending authoritative reference',
    verification_status: 'unverified',
  },
  {
    weekday: 3, // Wednesday
    morning_start: '09:15 AM',
    morning_end: '10:15 AM',
    evening_start: '04:45 PM',
    evening_end: '05:45 PM',
    source_name: 'Tamil Panchangam Reference (30-12-2026)',
    verification_status: 'verified',
  },
  {
    weekday: 4,
    morning_start: null,
    morning_end: null,
    evening_start: null,
    evening_end: null,
    source_name: 'Pending authoritative reference',
    verification_status: 'unverified',
  },
  {
    weekday: 5,
    morning_start: null,
    morning_end: null,
    evening_start: null,
    evening_end: null,
    source_name: 'Pending authoritative reference',
    verification_status: 'unverified',
  },
  {
    weekday: 6,
    morning_start: null,
    morning_end: null,
    evening_start: null,
    evening_end: null,
    source_name: 'Pending authoritative reference',
    verification_status: 'unverified',
  },
];

/**
 * Returns the weekday-based Nalla Neram reference schedule.
 * Independent of sunrise/sunset.
 */
export function getNallaNeramSchedule(weekdayIndex: number): NallaNeramSchedule {
  return NALLA_NERAM_SCHEDULES[weekdayIndex] ?? NALLA_NERAM_SCHEDULES[0];
}
