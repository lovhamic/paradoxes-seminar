/**
 * Slide deck specification, step captions, photo metadata, and speaker notes.
 * 12 slides · 43 visual beats (~10 minutes live pacing)
 */
window.SLIDES_DATA = [
  {
    id: 'slide-01',
    number: 1,
    layout: 'photo',
    photoSide: 'right',
    eyebrow: 'SEMINAR · 10 MINUTES',
    tag: 'OPENING',
    tagTone: 'cobalt',
    title: 'Paradoxes in Science',
    subtitle: 'Where human intuition collides with reality',
    totalSteps: 2,
    timing: '0:00 – 0:30',
    photo: {
      id: '01-hero',
      keyword: 'minimalist white architecture optical illusion stairs'
    },
    speakerNote:
      'Good morning, everyone. Have you ever been 100% sure of an answer—only to find out reality completely disagrees with you? Welcome to Paradoxes in Science.'
  },
  {
    id: 'slide-02',
    number: 2,
    layout: 'paradox-def',
    eyebrow: 'FOUNDATION',
    tag: 'DEFINITION',
    tagTone: 'cobalt',
    title: 'What is a Paradox?',
    definition:
      'A paradox is what happens when rules we trust and logic we trust collide with human intuition—producing an answer that feels impossible.',
    totalSteps: 3,
    timing: '0:30 – 1:15',
    speakerNote:
      "A paradox is what happens when rules we trust and logic we trust collide with human intuition—producing an answer that feels impossible. It isn't a magic trick; in science, it's a stress test telling us either our intuition is broken or our physics is incomplete."
  },
  {
    id: 'slide-03',
    number: 3,
    layout: 'quine',
    eyebrow: 'TAXONOMY',
    tag: 'THREE TYPES',
    tagTone: 'cobalt',
    title: '3 Classifications of Paradox',
    totalSteps: 3,
    timing: '1:15 – 2:15',
    cards: [
      {
        num: '01',
        name: 'Falsidical',
        desc: 'Hidden flaw inside',
        tone: 'terracotta',
        icon: 'broken-link'
      },
      {
        num: '02',
        name: 'Veridical',
        desc: 'Weird, yet true',
        tone: 'cobalt',
        icon: 'check-circle'
      },
      {
        num: '03',
        name: 'Antinomy',
        desc: 'Breaks the rules',
        tone: 'neutral',
        icon: 'infinity'
      }
    ],
    speakerNote:
      'Paradoxes fall into three classic categories: Falsidical (a hidden logical flaw), Veridical (absurd-sounding, yet 100% true), and Antinomy (breaks cause and effect itself).'
  },
  {
    id: 'slide-04',
    number: 4,
    layout: 'photo',
    photoSide: 'left',
    eyebrow: '01 · FALSIDICAL PARADOX',
    tag: 'MOTION & INFINITY',
    tagTone: 'terracotta',
    title: 'Zeno’s Dichotomy Paradox',
    totalSteps: 4,
    timing: '2:15 – 3:05',
    photo: {
      id: '04-zeno',
      keyword: 'minimalist white corridor vanishing point photography'
    },
    stepCaptions: [
      { tag: 'Setup', tone: 'neutral', text: 'Goal: Walk 1 mile from House (0) to Park (1).' },
      { tag: 'Step 1', tone: 'cobalt', text: 'First, reach the halfway mark (1/2 hr).' },
      { tag: 'Subdivide', tone: 'cobalt', text: 'Then half of what remains: 3/4, 7/8, 15/16, 31/32…' },
      { tag: 'Twist', tone: 'terracotta', text: 'Infinite steps = Infinite time? Motion seems impossible.' }
    ],
    speakerNote:
      "To walk 1 mile to the park, you must walk halfway, then half of what's left, forever. Zeno claimed adding infinitely many finite steps must take infinite time—meaning motion is impossible."
  },
  {
    id: 'slide-05',
    number: 5,
    layout: 'unit-square',
    eyebrow: '01 · FALSIDICAL RESOLUTION',
    tag: 'CONVERGENT SERIES',
    tagTone: 'cobalt',
    title: 'Zeno’s Resolution: The Unit Square',
    totalSteps: 5,
    timing: '3:05 – 3:45',
    stepCaptions: [
      { tag: 'Area = 1', tone: 'neutral', text: 'Start with a crisp 1 × 1 square representing 1 hour.' },
      { tag: '1/2', tone: 'cobalt', text: 'Slice vertically: half the area filled.' },
      { tag: '+ 1/4', tone: 'terracotta', text: 'Slice horizontally: add one-quarter.' },
      { tag: 'Converge', tone: 'cobalt', text: '1/8, 1/16, 1/32, 1/64… never crosses the border.' },
      { tag: 'Resolved', tone: 'cobalt', text: 'Infinitely many shrinking slices sum to exactly 1.' }
    ],
    speakerNote:
      "Zeno's hidden flaw: infinitely many shrinking numbers can still add up to a finite sum. The slices never spill outside the square—proving you reach the park in exactly 1 hour."
  },
  {
    id: 'slide-06',
    number: 6,
    layout: 'photo',
    photoSide: 'right',
    eyebrow: '02 · VERIDICAL · MATHEMATICS',
    tag: 'PERCENTAGE TRAP',
    tagTone: 'cobalt',
    title: 'The Potato Paradox',
    totalSteps: 4,
    timing: '3:45 – 4:45',
    photo: {
      id: '06-potato',
      keyword: 'minimalist still life potato white linen editorial'
    },
    stepCaptions: [
      { tag: 'Setup', tone: 'neutral', text: '100 kg potatoes: 99% water (99 kg) + 1% solid (1 kg).' },
      { tag: 'Prompt', tone: 'terracotta', text: 'They dry from 99% to 98% water. New total weight?' },
      { tag: 'Process', tone: 'cobalt', text: 'Water evaporates to 49 kg. The 1 kg solid stays unchanged—now 2%.' },
      { tag: 'Reality', tone: 'cobalt', text: '50 kg total (1 kg ÷ 0.02 = 50 kg).' }
    ],
    speakerNote:
      "Pause and ask the room—everyone shouts 98 kg! Water evaporates, solid potato doesn't. When that exact same 1 kg of solid becomes 2% of the total weight, the total weight must be 50 kg."
  },
  {
    id: 'slide-07',
    number: 7,
    layout: 'photo',
    photoSide: 'left',
    eyebrow: '02 · VERIDICAL · FLUID PHYSICS',
    tag: 'SECONDARY FLOW',
    tagTone: 'cobalt',
    title: 'Einstein’s Tea Leaf Paradox',
    totalSteps: 4,
    timing: '4:45 – 5:55',
    photo: {
      id: '07-tea',
      keyword: 'minimalist white teacup overhead aesthetic'
    },
    stepCaptions: [
      { tag: 'Expectation', tone: 'terracotta', text: 'Centrifugal force should fling tea leaves outward to the rim.' },
      { tag: 'Friction', tone: 'neutral', text: 'Side cross-section: bottom friction slows water along the floor.' },
      { tag: 'Current', tone: 'cobalt', text: 'Pressure imbalance drives an inward current across the bottom.' },
      { tag: 'Reality', tone: 'cobalt', text: 'Leaves spiral inward and settle at the exact center.' }
    ],
    speakerNote:
      'Stir tea and leaves gather in the center, not the edges. Einstein explained why in 1926: friction slows water at the bottom, creating an inward secondary current along the floor—the same physics that shapes winding rivers.'
  },
  {
    id: 'slide-08',
    number: 8,
    layout: 'photo',
    photoSide: 'right',
    eyebrow: '02 · VERIDICAL · BIOLOGY',
    tag: 'EVOLUTIONARY ARMOR',
    tagTone: 'cobalt',
    title: 'Peto’s Paradox',
    totalSteps: 4,
    timing: '5:55 – 7:00',
    photo: {
      id: '08-whale',
      keyword: 'blue whale minimalist fine art white background'
    },
    stepCaptions: [
      { tag: 'Scale', tone: 'neutral', text: 'A blue whale has ~1,000× more cells than a human.' },
      { tag: 'Expected', tone: 'terracotta', text: 'More dividing cells should mean drastically higher cancer risk.' },
      { tag: 'Actual', tone: 'cobalt', text: 'Reality flips: whales have lower cancer rates than humans.' },
      { tag: 'Resolution', tone: 'cobalt', text: 'Extra tumor-suppressor genes (20× TP53) intercept mutations early.' }
    ],
    speakerNote:
      'A blue whale has 1,000 times more cells than a human, yet whales and elephants have lower cancer rates. Evolution gave them heavy genetic armor—around 20 copies of the tumor-suppressing TP53 gene compared to our 1.'
  },
  {
    id: 'slide-09',
    number: 9,
    layout: 'photo',
    photoSide: 'left',
    eyebrow: '02 · VERIDICAL · RELATIVITY',
    tag: 'LORENTZ CONTRACTION',
    tagTone: 'cobalt',
    title: 'Ladder in a Barn Paradox',
    totalSteps: 4,
    timing: '7:00 – 8:05',
    photo: {
      id: '09-barn',
      keyword: 'minimalist architectural barn monochrome light'
    },
    stepCaptions: [
      { tag: 'At Rest', tone: 'neutral', text: 'A 20 ft ladder cannot fit inside a 10 ft barn.' },
      { tag: 'Barn Frame', tone: 'cobalt', text: 'At 0.87c, the ladder contracts to 10 ft—both doors shut simultaneously (t = 0).' },
      { tag: 'Ladder Frame', tone: 'terracotta', text: 'Barn contracts to 5 ft: back door closes (t = -1.0s), opens, then front closes (t = +1.0s).' },
      { tag: 'Resolution', tone: 'cobalt', text: 'Both are true — simultaneity is relative.' }
    ],
    speakerNote:
      "From the barn's frame, the ladder shrinks and fits. From the ladder's frame, the barn shrinks and it doesn't. Both are right because 'at the same time' depends on your frame of reference."
  },
  {
    id: 'slide-10',
    number: 10,
    layout: 'photo',
    photoSide: 'right',
    eyebrow: '02 · VERIDICAL · QUANTUM',
    tag: 'ENTANGLEMENT',
    tagTone: 'cobalt',
    title: 'Spooky Action at a Distance',
    totalSteps: 4,
    timing: '8:05 – 8:55',
    photo: {
      id: '10-quantum',
      keyword: 'glass prism light refraction white minimalist photography'
    },
    stepCaptions: [
      { tag: 'Entangled', tone: 'neutral', text: 'Two particles born together share an indeterminate ↑ / ↓ state.' },
      { tag: 'Separated', tone: 'cobalt', text: 'Separated by light-years, neither state is decided yet.' },
      { tag: 'Measured', tone: 'terracotta', text: 'Measure A as ↑ — B instantly snaps ↓, outrunning the light sphere.' },
      { tag: 'Resolution', tone: 'cobalt', text: 'Non-local correlation — zero faster-than-light messaging.' }
    ],
    speakerNote:
      'Measure one entangled particle and its twin across the galaxy instantly locks into the opposite state. Nature is truly non-local—but because outcomes are random, no faster-than-light message can be sent.'
  },
  {
    id: 'slide-11',
    number: 11,
    layout: 'photo',
    photoSide: 'left',
    eyebrow: '03 · ANTINOMY',
    tag: 'CAUSAL LOOP',
    tagTone: 'terracotta',
    title: 'The Bootstrap Paradox',
    totalSteps: 4,
    timing: '8:55 – 9:40',
    photo: {
      id: '11-bootstrap',
      keyword: 'minimalist vintage sheet music cream paper aesthetic'
    },
    stepCaptions: [
      { tag: 'Loop Setup', tone: 'neutral', text: 'Three events: You (2026) → Time Travel (1800) → Beethoven.' },
      { tag: 'Transfer', tone: 'cobalt', text: 'You hand Beethoven his own sheet music in 1800.' },
      { tag: 'Closed Cycle', tone: 'cobalt', text: 'He publishes it; history preserves it; you buy it in 2026.' },
      { tag: 'Antinomy', tone: 'terracotta', text: 'Who wrote Beethoven’s 5th? Information with no origin.' }
    ],
    speakerNote:
      "You take Beethoven's 5th back to 1800 and hand it to him. He publishes it, so you can buy it in the future. Who wrote it? Information with no origin—breaking cause and effect."
  },
  {
    id: 'slide-12',
    number: 12,
    layout: 'closing',
    eyebrow: 'CONCLUSION',
    tag: 'TAKEAWAY',
    tagTone: 'cobalt',
    title: 'Closing',
    totalSteps: 2,
    timing: '9:40 – 10:00',
    speakerNote:
      "From a walk to the park to breaking time itself—a paradox isn't a dead end, it's a signpost pointing to the next breakthrough. Thank you!"
  }
];
