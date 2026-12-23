/**
 * Scalable data-driven level definitions for the five playable levels.
 * Each level specifies its column count and a sequence of target puzzles.
 */
export const LEVELS = [
  {
    id: 1,
    title: 'First Reckoning',
    subtitle: 'Units & Tens',
    columns: 2,
    duration: 180,
    puzzles: [
      { prompt: '7', target: 7 },
      { prompt: '14', target: 14 },
      { prompt: '28', target: 28 },
      { prompt: '45', target: 45 },
    ],
  },
  {
    id: 2,
    title: "The Merchant's Ledger",
    subtitle: 'Hundreds & Tide Currents',
    columns: 3,
    duration: 135,
    tideStrength: 18,
    plasterDryRate: 1.15,
    puzzles: [
      { prompt: '125', target: 125 },
      { prompt: '304', target: 304 },
      { prompt: '560', target: 560 },
      { prompt: '789', target: 789 },
    ],
  },
  {
    id: 3,
    title: 'Addition on the Plaster',
    subtitle: '4 Columns & Strong Tides',
    columns: 4,
    duration: 100,
    tideStrength: 34,
    tideInterval: 8,
    plasterDryRate: 1.25,
    linkedTracks: true,
    puzzles: [
      { prompt: '24 + 15', target: 39 },
      { prompt: '130 + 48', target: 178 },
      { prompt: '256 + 144', target: 400 },
      { prompt: '415 + 273', target: 688 },
    ],
  },
  {
    id: 4,
    title: 'Subtraction & Borrowing',
    subtitle: '5 Columns & Collapsing Scaffold',
    columns: 5,
    duration: 110,
    tideStrength: 44,
    tideInterval: 6,
    plasterDryRate: 1.65,
    linkedTracks: true,
    restrictedPeg: true,
    collapsingScaffold: true,
    puzzles: [
      { prompt: '12,450 - 2,130', target: 10320 },
      { prompt: '25,400 - 11,125', target: 14275 },
      { prompt: '34,712 - 12,348', target: 22364 },
      { prompt: '45,905 - 14,467', target: 31438 },
    ],
  },
  {
    id: 5,
    title: 'Master of the Fresco',
    subtitle: 'Thousands & Grand Challenge',
    columns: 4,
    duration: 125,
    tideStrength: 32,
    plasterDryRate: 1.45,
    linkedTracks: true,
    restrictedPeg: true,
    puzzles: [
      { prompt: '1,250 + 340', target: 1590 },
      { prompt: '2,026 - 418', target: 1608 },
      { prompt: '3,589', target: 3589 },
      { prompt: '4,444 + 1,111', target: 5555 },
    ],
  },
];

export function getLevelById(id) {
  return LEVELS.find((lvl) => lvl.id === id) || LEVELS[0];
}
