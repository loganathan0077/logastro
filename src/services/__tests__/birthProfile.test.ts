import { describe, expect, it } from 'vitest';
import { INDIA_STATES, resolveLocationCoordinates } from '../indiaLocations';

describe('India Cascading Locations & Coordinate Resolution', () => {
  it('includes all 28 Indian states and 8 union territories', () => {
    expect(INDIA_STATES.length).toBe(36);
    const names = INDIA_STATES.map((s) => s.name);
    expect(names).toContain('Tamil Nadu');
    expect(names).toContain('Kerala');
    expect(names).toContain('Karnataka');
    expect(names).toContain('Delhi (NCT)');
    expect(names).toContain('Puducherry');
    expect(names).toContain('Ladakh');
  });

  it('resolves exact city coordinates for cascading selection', () => {
    const coords = resolveLocationCoordinates('India', 'Tamil Nadu', 'Coimbatore', 'Pollachi');
    expect(coords).not.toBeNull();
    expect(coords?.latitude).toBeCloseTo(10.6588, 3);
    expect(coords?.longitude).toBeCloseTo(77.0087, 3);
    expect(coords?.timezone).toBe('Asia/Kolkata');
  });

  it('falls back to district coordinates when a manual village/locality is entered', () => {
    const coords = resolveLocationCoordinates('India', 'Tamil Nadu', 'Madurai', 'Custom Village');
    expect(coords).not.toBeNull();
    expect(coords?.latitude).toBeCloseTo(9.9252, 3);
    expect(coords?.longitude).toBeCloseTo(78.1198, 3);
    expect(coords?.timezone).toBe('Asia/Kolkata');
  });

  it('returns null when an unknown Indian state is provided instead of silently substituting Coimbatore', () => {
    const coords = resolveLocationCoordinates('India', 'UnknownState', 'UnknownDist', 'UnknownCity');
    expect(coords).toBeNull();
  });

  it('resolves timezone for non-India countries', () => {
    const coords = resolveLocationCoordinates('Singapore', '', '', '');
    expect(coords).not.toBeNull();
    expect(coords?.timezone).toBe('Asia/Singapore');
  });
});
