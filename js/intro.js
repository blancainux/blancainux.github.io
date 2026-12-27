// Home page opening animation. The project cards circle "Hi, I'm Blanca". Then the
// greeting moves to its place & the cards leave the circle one at a time, front card
// first, to form the stack.
//
// The small script in the <head> of index.html decides if it plays: once per visit, &
// only when the cards are stacked, so never with reduced motion or on a very short
// screen. The page loads as normal underneath, & any scroll, tap or key press skips
// to the end.
//
// Everything moves with transform & opacity, from keyframes worked out once at the
// start, so the browser does no layout work while it plays.

(function setUpIntro() {
  const root = document.documentElement;
  if (!root.classList.contains('intro-waiting')) return;

  // Times are in ms. Angles are in radians: 0 is the right of the circle, -PI / 2 the top.
  const TIMING = {
    circleOpens: 700, // the circle opens out from behind the name
    turn: 2600, // one full circle, before the cards start leaving
    greetingLeaves: 1300, // with leaveAngle, keeps the cards clear of the moving name
    greetingMoves: 1100,
    firstCardLeaves: 1800,
    speedChange: 400, // the circle speeds up from `turn` to `stackTurn` just before that
    stackTurn: 1500, // one full circle, once the cards are leaving
    cardLands: 750, // one card flies to its place in the stack
  };
  const LEAVE_ANGLE = -1.74; // near the top. Every card leaves from here
  const TILTS = [-5, 9, -8, 6, -10]; // degrees, one per card
  const STEPS = 120; // keyframes per card
  const LONGEST_FONT_WAIT = 600;
  const LONGEST_PICTURE_WAIT = 1500;
  const FULL_CIRCLE = Math.PI * 2;
  const EASE_OUT = 'cubic-bezier(0.16, 1, 0.3, 1)';
  const EASE_IN_OUT = 'cubic-bezier(0.7, 0, 0.15, 1)';

  const greeting = document.querySelector('.greeting');
  const wave = greeting.querySelector('.wave');
  const words = greeting.querySelectorAll('.greeting__word');
  const copy = document.querySelectorAll('.home-intro__text p, .contact-links li');
  const nav = document.querySelector('.site-nav');
  const deck = document.querySelector('.project-deck');
  const cards = [...deck.querySelectorAll('.project-card')];

  // A card leaves each time the next one reaches the leaving spot.
  const timeBetweenCards = TIMING.stackTurn / cards.length;
  const lastCardLands =
    TIMING.firstCardLeaves + (cards.length - 1) * timeBetweenCards + TIMING.cardLands;

  const mix = (from, to, amount) => from + (to - from) * amount;
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const easeOut = (t) => 1 - (1 - t) ** 4;
  const easeInOut = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - 8 * (1 - t) ** 4);
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const animations = [];
  function animate(element, keyframes, { delay = 0, duration, easing = EASE_OUT }) {
    const animation = element.animate(keyframes, { delay, duration, easing, fill: 'backwards' });
    animations.push(animation);
    return animation;
  }

  // The words slide up from behind their own baseline, then the clip pops in.
  function showGreeting() {
    words.forEach((word, index) => {
      const keyframes = {
        transform: ['translateY(100%)', 'none'],
        clipPath: ['inset(-10% -10% 100%)', 'inset(-10% -10% -20%)'],
      };
      animate(word, keyframes, { delay: index * 90, duration: 700 });
    });
    animate(wave, { transform: ['scale(0)', 'none'] }, { delay: 300, duration: 600 });
  }

  // How far the circle has turned at a given time, counted from when the first card
  // leaves. The speed changes gradually, so the cards never jump.
  function turnedSinceLeaving(time) {
    const speed = FULL_CIRCLE / TIMING.turn;
    const stackSpeed = FULL_CIRCLE / TIMING.stackTurn;
    const since = time - TIMING.firstCardLeaves;
    if (since >= 0) return since * stackSpeed;
    const changing = Math.max(since, -TIMING.speedChange);
    const turnedWhileChanging =
      changing * stackSpeed - ((speed - stackSpeed) * changing ** 2) / (2 * TIMING.speedChange);
    return turnedWhileChanging + (since - changing) * speed;
  }

  // Keyframes that carry one card around the circle & then to its place in the stack.
  // They use `translate`, `rotate` & `scale`, which add to the transform that
  // css/home.css stacks the cards with, so every card ends exactly where it belongs.
  function cardKeyframes(card, index, circle) {
    const deckBox = deck.getBoundingClientRect();
    const picture = card.querySelector('.project-visual').getBoundingClientRect();
    const home = { x: picture.left + picture.width / 2, y: picture.top + picture.height / 2 };

    // Cards scale & turn around the middle of their top edge (transform-origin).
    const origin = {
      x: deckBox.left + card.offsetLeft + card.offsetWidth / 2,
      y: deckBox.top + card.offsetTop,
    };
    const smallScale = circle.cardWidth / picture.width;
    const angleBehindFront = (index / cards.length) * FULL_CIRCLE;
    const leavesAt = TIMING.firstCardLeaves + index * timeBetweenCards;

    return Array.from({ length: STEPS + 1 }, (_, step) => {
      const time = (step / STEPS) * lastCardLands;
      const progress = (start, duration) => clamp((time - start) / duration, 0, 1);
      const opened = easeOut(progress(0, TIMING.circleOpens));
      const landed = easeInOut(progress(leavesAt, TIMING.cardLands));

      // While the greeting leaves, the circle follows the cards toward the stack &
      // tightens, to stay off the text.
      const moved = 0.75 * easeInOut(progress(TIMING.greetingLeaves, TIMING.greetingMoves));
      const size = opened * (1 - 0.3 * moved);
      const angle = LEAVE_ANGLE - angleBehindFront + turnedSinceLeaving(time);
      const circleX = mix(circle.x, home.x, moved) + Math.cos(angle) * circle.radiusX * size;
      const circleY = mix(circle.y, home.y, moved) + Math.sin(angle) * circle.radiusY * size;

      const x = mix(circleX, home.x, landed);
      const y = mix(circleY, home.y, landed);
      const scale = mix(smallScale * opened, 1, landed);
      const tilt = mix(TILTS[index % TILTS.length], 0, landed);

      // Move the card so the middle of its picture, not its top edge, is on x, y.
      const radians = (tilt * Math.PI) / 180;
      const offsetX = (home.x - origin.x) * scale;
      const offsetY = (home.y - origin.y) * scale;
      const moveX = x - origin.x - (offsetX * Math.cos(radians) - offsetY * Math.sin(radians));
      const moveY = y - origin.y - (offsetX * Math.sin(radians) + offsetY * Math.cos(radians));

      return { translate: `${moveX}px ${moveY}px`, rotate: `${tilt}deg`, scale: `${scale}` };
    });
  }

  // Sets up the circle, the stacking & the rest of the page, and returns the animations.
  function prepareCircle() {
    const { innerWidth, innerHeight } = window;
    const box = greeting.getBoundingClientRect();
    const greetingScale = Math.min((innerWidth * 0.66) / box.width, 1.6);
    const cardWidth = clamp(innerWidth * 0.16, 96, 230);
    const circle = {
      x: innerWidth / 2,
      y: innerHeight / 2,
      cardWidth,
      // Wide enough that the cards never cover the name. On a phone they swing just
      // past the edges of the screen.
      radiusX: Math.max(innerWidth * 0.36, (box.width * greetingScale + cardWidth) / 2 + 28),
      radiusY: innerHeight * 0.33,
    };
    const stackIsBeside = deck.getBoundingClientRect().left > innerWidth / 3;

    // Measure every card before moving any of them.
    const paths = cards.map((card, index) => cardKeyframes(card, index, circle));

    const moveX = circle.x - (box.left + box.width / 2);
    const moveY = circle.y - (box.top + box.height / 2);
    const inTheMiddle = `translate(${moveX}px, ${moveY}px) scale(${greetingScale})`;

    // On a wide screen the text comes in once the greeting has landed. On a phone the
    // cards pass over it, so it waits until they are nearly done.
    const copyStarts = stackIsBeside
      ? TIMING.greetingLeaves + TIMING.greetingMoves - 200
      : lastCardLands - 500;

    return [
      animate(
        greeting,
        { transform: [inTheMiddle, 'none'] },
        { delay: TIMING.greetingLeaves, duration: TIMING.greetingMoves, easing: EASE_IN_OUT },
      ),
      ...cards.map((card, index) =>
        animate(card, paths[index], { duration: lastCardLands, easing: 'linear' }),
      ),
      ...[...copy].map((item, index) =>
        animate(
          item,
          { opacity: [0, 1], transform: ['translateY(12px)', 'none'] },
          { delay: copyStarts + index * 50, duration: 500 },
        ),
      ),
      animate(nav, { opacity: [0, 1] }, { delay: copyStarts, duration: 500 }),
      animate(
        cards[0].querySelector('.project-summary'),
        { opacity: [0, 1] },
        { delay: lastCardLands - 250, duration: 500 },
      ),
    ];
  }

  // Resolves when the pictures on the cards are ready to show.
  function picturesReady() {
    const pictures = [...deck.querySelectorAll('img, video')].map(({ src, poster }) => {
      const image = new Image();
      image.src = poster || src;
      return image.decode().catch(() => {});
    });
    return Promise.all(pictures);
  }

  // main.js holds the front card's video back while the animation is on.
  function startFrontVideo() {
    cards[0].dispatchEvent(new Event('frontchange'));
  }

  async function play() {
    // The head script gives up after a while & shows the page. Don't start after that.
    if (!root.classList.contains('intro-waiting')) {
      startFrontVideo();
      return;
    }
    root.classList.replace('intro-waiting', 'intro-playing');

    const circle = prepareCircle();
    circle.forEach((animation) => animation.pause());
    showGreeting();

    const skipEvents = ['wheel', 'touchmove', 'pointerdown', 'keydown'];
    let skipped = false;
    const skip = () => {
      skipped = true;
      animations.forEach((animation) => animation.finish());
    };
    skipEvents.forEach((name) => window.addEventListener(name, skip, { passive: true }));

    // The greeting shows right away. The cards join it once their pictures are ready.
    await Promise.all([wait(500), Promise.race([picturesReady(), wait(LONGEST_PICTURE_WAIT)])]);
    circle
      .filter((animation) => animation.playState === 'paused') // not if it was skipped
      .forEach((animation) => animation.play());

    await Promise.allSettled(animations.map((animation) => animation.finished));
    skipEvents.forEach((name) => window.removeEventListener(name, skip));
    // The page ignores taps until .intro-playing goes. Leave time for the one that
    // skipped to end, so it doesn't also open a card.
    if (skipped) await wait(400);
    root.classList.remove('intro-playing');
    startFrontVideo();
  }

  // Wait briefly for the headline font, so the letters don't change shape mid-move.
  const headlineFont = document.fonts.load('600 40px Geist').catch(() => {});
  Promise.race([headlineFont, wait(LONGEST_FONT_WAIT)]).then(play);
})();
