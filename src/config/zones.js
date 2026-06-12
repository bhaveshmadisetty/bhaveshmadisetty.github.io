// Zone metadata per DESIGN.md §5 — each zone is an x-range, not a scene.
// Colors are placeholders until real parallax art arrives (DESIGN.md §8).

export const ZONES = [
  {
    id: 'origin',
    name: 'THE ORIGIN',
    nameHindi: 'शुरुआत',
    xStart: 0,
    xEnd: 2500,
    skyTop: 0x7A2230,   // maroon dusk
    skyBottom: 0x1F5E5B, // teal
    groundColor: 0x5C3F30
  },
  {
    id: 'editing-floor',
    name: 'THE EDITING FLOOR',
    nameHindi: 'एडिटिंग फ्लोर',
    xStart: 2500,
    xEnd: 5000,
    skyTop: 0x1A1410,   // dim alley
    skyBottom: 0x3B2A22,
    groundColor: 0x3B2A22
  },
  {
    id: 'turnaround',
    name: 'THE TURNAROUND',
    nameHindi: 'भरोसा',
    xStart: 5000,
    xEnd: 7500,
    skyTop: 0xF2E3C6,   // flat midday cream
    skyBottom: 0xFCD98A,
    groundColor: 0xC46A1F
  },
  {
    id: 'booth',
    name: 'THE BOOTH',
    nameHindi: 'दुकान',
    xStart: 7500,
    xEnd: 10000,
    skyTop: 0x1A1410,   // deep teal night
    skyBottom: 0x1F5E5B,
    groundColor: 0x1A1410
  }
];

export function zoneAt(x) {
  return ZONES.find((z) => x >= z.xStart && x < z.xEnd) ?? ZONES[ZONES.length - 1];
}
