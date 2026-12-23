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
        speaker: 'aurelio',
        text: 'Now, combine two quantities in your mind and set the sum upon the plaster. Addition is the art of gathering.',
      },
      {
        speaker: 'leonardo',
        text: 'I will picture the beads joining together before I even touch the brass rods.',
      },
    ],
    post: [
      {
        speaker: 'aurelio',
        text: 'Splendid! You carried the tens without hesitation.',
      },
      {
        speaker: 'leonardo',
        text: 'When the numbers align, the whole frame seems to sing.',
      },
    ],
  },
  4: {
    pre: [
      {
        speaker: 'aurelio',
        text: 'To carve a fresco, we also scrape away excess plaster. Subtraction and borrowing require a steady eye.',
      },
      {
        speaker: 'leonardo',
        text: 'Taking away without losing the whole—let us test my focus.',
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
        text: 'Behold the four-column abacus, reaching into the thousands. Master this, and the dome’s grand fresco is yours to design.',
      },
      {
        speaker: 'leonardo',
        text: 'Thousands, hundreds, tens, and ones—I will not falter, Master Aurelio!',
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
