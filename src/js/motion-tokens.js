// THE ONE PLACE for timing. Change a number here and both JavaScript and CSS follow
// (the values are published as CSS custom properties). All times are milliseconds.
// Targets and measurements: docs/motion-qa.md

export const time = {
  // Pointer and touch feedback
  hover: 320,
  press: 260,

  // Scroll reveals and headlines
  reveal: 900,
  revealStagger: 130,
  word: 800,
  wordStagger: 95,
  pop: 900,
  count: 1700,

  // Page transitions: starts on the click, whole change about 1.2s
  pageCover: 470,
  pageHold: 170,
  pageReveal: 560,

  // Intro scenes, in order
  introBars: 1500,
  introStandby: 1200,
  introCountdown: 1500, // 3, 2, 1
  introClapper: 1000, // scene slate and a breath of static
  introOnAir: 1000,
  introStage: 1500, // masthead and TV arrive while the intro lifts away
  introFade: 340, // each scene dissolves in over the one before
  introLift: 650,
  introShort: 1400, // reduced motion: one still card

  // Front page
  heroWordStagger: 170, // headline words, one after another
  heroTvOpen: 1700, // thin line of light, then the picture opens
  heroSlide: 6000, // each photograph on the hero set
  heroFade: 1600, // photograph and sentence dissolve into the next

  // Ink circle: one ring drawing itself, and the pause before the next ring
  inkDraw: 1500,
  inkStagger: 600,
  inkArrow: 1500, // an arrow's shaft
  inkHead: 380, // then its head

  // Team photo section (About)
  teamPhoto: 1900, // the photo coming into exposure
  teamText: 1300, // the words that follow the arrow

  // Core skills deck (About)
  deckDeal: 1000, // each card dealt into the stack
  deckDealStagger: 180,
  deckThrow: 560, // a card thrown aside
  deckSettle: 700, // the cards behind moving up
  deckReturn: 650, // a card springing back when not thrown far enough
  deckFade: 360, // reduced motion: cards change with a soft fade

  // Results page
  rsTitle: 1700, // a case study's title card, slow and calm
  rsRow: 950, // each strategy row
  rsStagger: 240, // between rows
  rsProject: 2200, // the projection screen lighting up

  // Television
  staticBurst: 460,
  slideIn: 700,

  // Stories
  storySlide: 5200, // a still picture
  storyChange: 520, // moving to the next story
};

export const ease = {
  out: 'cubic-bezier(.22, .7, .2, 1)', // soft landing
  inOut: 'cubic-bezier(.6, .02, .3, 1)',
  // Visible from the very first frame, so a click never feels ignored.
  cover: 'cubic-bezier(.36, .22, .22, 1)',
  spring: 'cubic-bezier(.22, .7, .2, 1)', // no overshoot: same soft landing
};

export const introTotal = () =>
  time.introBars + time.introStandby + time.introCountdown + time.introClapper + time.introOnAir;

const kebab = (name) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

export function publishTokens(root = document.documentElement) {
  Object.entries(time).forEach(([name, value]) => root.style.setProperty(`--t-${kebab(name)}`, `${value}ms`));
  Object.entries(ease).forEach(([name, value]) => root.style.setProperty(`--e-${name === 'inOut' ? 'in-out' : name}`, value));
}
publishTokens();
