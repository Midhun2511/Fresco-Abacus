/**
 * Story conversations between Leonardo and Master Aurelio before (pre)
 * and after (post) each of the five playable levels.
 */
export const LEVEL_DIALOGUES = {
  1: {
    pre: [
      {
        speaker: 'aurelio',
        text: 'Begin with the simplest proportions, Leonardo: units and tens. Slide the lower earth beads up for ones, and the upper lapis bead down for five.',
      },
      {
        speaker: 'leonardo',
        text: 'Five above, ones below—like a hand with its thumb! I am ready, Master Aurelio.',
      },
    ],
    post: [
      {
        speaker: 'aurelio',
        text: 'Well reckoned. Your fingers move with certainty. Now you see how every digit has its place.',
      },
      {
        speaker: 'leonardo',
        text: 'It feels less like counting and more like balancing weights on a scale.',
      },
    ],
  },
  2: {
    pre: [
      {
        speaker: 'aurelio',
        text: 'The guild merchants have arrived with pigment orders. We must add a third rod: the Hundreds column.',
      },
      {
        speaker: 'aurelio',
        text: 'Beware, Leonardo! Alternating ebb and flood currents will tug at your tiles, and the lime plaster is drying faster—reducing your time.',
      },
      {
        speaker: 'leonardo',
        text: 'I will steady the tiles against the tide and finish before the plaster sets!',
      },
    ],
    post: [
      {
        speaker: 'leonardo',
        text: 'Every sack of ultramarine and ochre is accounted for, Master.',
      },
      {
        speaker: 'aurelio',
        text: 'Good. A true artist never lets his patron’s ledger fall out of balance.',
      },
    ],
  },
  3: {
    pre: [
      {
        speaker: 'leonardo',
        text: 'Master Aurelio! Behind the scaffolding, I found an ancient architectural blueprint rolled in oilcloth!',
      },
      {
        speaker: 'aurelio',
        text: 'Ah… the original dome measurements! Those proportions were thought lost when the lower chamber flooded.',
      },
      {
        speaker: 'aurelio',
        text: 'Solve this flooded chamber’s four-column abacus against the rising currents, Leonardo, and the way to Level 4 shall open.',
      },
    ],
    post: [
      {
        speaker: 'aurelio',
        text: 'Splendid! You balanced the original dome measurements even as the flooded chamber surged.',
      },
      {
        speaker: 'leonardo',
        text: 'The blueprint’s proportions are clear now—onward to the fourth chamber!',
      },
    ],
  },
  4: {
    pre: [
      {
        speaker: 'leonardo',
        text: 'Master Aurelio! The timber scaffolding is groaning—plaster is flaking from the upper ribs!',
      },
      {
        speaker: 'aurelio',
        text: 'The dome is shifting! Five columns, narrow tracks, and fierce reversing tides—move quickly before the plaster hardens!',
      },
    ],
    post: [
      {
        speaker: 'leonardo',
        text: 'Borrowing from the hundreds felt like opening a locked chest!',
      },
      {
        speaker: 'aurelio',
        text: 'And you unlocked every one. Only one final trial remains.',
      },
    ],
  },
  5: {
    pre: [
      {
        speaker: 'aurelio',
        text: 'The dome trembles, Leonardo! This is our final reckoning—five columns, timed tide windows, and every track linked!',
      },
      {
        speaker: 'leonardo',
        text: 'I can hear the arches groaning, Master! I will balance the final proportions before the scaffold gives way!',
      },
    ],
    post: [
      {
        speaker: 'aurelio',
        text: 'Magnificent, Leonardo! You have mastered the Fresco Abacus and the proportions of the dome.',
      },
      {
        speaker: 'leonardo',
        text: 'Thank you, Master. Now, let us raise the scaffolding and paint the heavens!',
      },
    ],
  },
};

export function getLevelDialogue(levelId, phase) {
  const entry = LEVEL_DIALOGUES[levelId];
  if (!entry) return [];
  return entry[phase] || [];
}
