// Small enhancements. Every page works without this file.

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Before and after sliders: the range input moves the dividing line.
function setUpCompareSliders() {
  document.querySelectorAll('.compare input').forEach((input) => {
    const slider = input.closest('.compare');
    input.addEventListener('input', () => {
      slider.style.setProperty('--pos', `${input.value}%`);
    });
  });
}

// Looping videos (<video data-loop> inside .video-box): play only while on
// screen, always offer a pause button, and never autoplay when the visitor
// prefers reduced motion.
function setUpLoopingVideos() {
  document.querySelectorAll('video[data-loop]').forEach((video) => {
    let pausedByVisitor = prefersReducedMotion;

    video.muted = true;
    video.loop = true;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'video-toggle';

    const updateButton = () => {
      button.setAttribute('aria-pressed', String(video.paused));
      button.setAttribute('aria-label', video.paused ? 'Play video' : 'Pause video');
    };

    // The browser can refuse to play, for example in low power mode.
    const play = () => video.play().catch(() => {});

    button.addEventListener('click', (event) => {
      event.preventDefault(); // the video may sit inside a link
      event.stopPropagation();
      pausedByVisitor = !video.paused;
      if (pausedByVisitor) video.pause();
      else play();
    });
    video.addEventListener('play', updateButton);
    video.addEventListener('pause', updateButton);

    const box = video.closest('.video-box') || video.parentElement;
    box.appendChild(button);
    updateButton();

    // Play only while on screen. On the homepage deck, cards stacked behind
    // the front one stay paused, so their videos are not downloaded yet.
    let onScreen = false;
    const card = video.closest('.project-card');
    const behindFrontCard = () =>
      Boolean(card && card.closest('.is-deck') && !card.classList.contains('is-front'));
    // Wait for the homepage opening animation (js/intro.js) to finish.
    const introPlaying = () => document.documentElement.matches('.intro-waiting, .intro-playing');
    const playOrPause = () => {
      if (onScreen && !pausedByVisitor && !behindFrontCard() && !introPlaying()) play();
      else video.pause();
    };
    card?.addEventListener('frontchange', playOrPause);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          onScreen = entry.isIntersecting;
          playOrPause();
        });
      },
      { threshold: 0.25 },
    );
    observer.observe(video);
  });
}

// Home: Blanca waves once when the page opens, and again on hover. The clip is
// about four seconds long, so it stops by itself and needs no pause button.
function setUpWave() {
  const wave = document.querySelector('.wave');
  if (!wave || prefersReducedMotion) return;

  // If the browser refuses to play, the poster image stays in place.
  const play = () => wave.play().catch(() => {});

  play();
  wave.addEventListener('mouseenter', play);
}

// Home: the projects are a stack of cards. Scrolling drops the front card out of
// the way and brings the next one forward. This only works out each card's
// position; css/home.css decides what that looks like.
function setUpProjectDeck() {
  const list = document.querySelector('.project-list');
  if (!list) return;

  const deck = list.querySelector('.project-deck');
  const cards = [...deck.querySelectorAll('.project-card')];
  const canStack = window.matchMedia(
    '(prefers-reduced-motion: no-preference) and (min-height: 600px)',
  );
  list.style.setProperty('--cards', cards.length);

  const listTop = () => list.getBoundingClientRect().top + window.scrollY;
  const scrollPerCard = () => (list.offsetHeight - deck.offsetHeight) / (cards.length - 1);

  // Each card rests at the front for a while, then moves during the middle of
  // its stretch of scrolling.
  const withRest = (progress) => {
    const card = Math.floor(progress);
    const moved = Math.min(Math.max((progress - card - 0.3) / 0.4, 0), 1);
    return card + moved * moved * (3 - 2 * moved);
  };

  function update() {
    if (!canStack.matches) return;
    const scrolled = (window.scrollY - listTop()) / scrollPerCard();
    const position = withRest(Math.min(Math.max(scrolled, 0), cards.length - 1));
    cards.forEach((card, index) => {
      const distance = index - position;
      card.style.setProperty('--depth', Math.max(distance, 0));
      card.style.setProperty('--exit', Math.min(Math.max(-distance, 0), 1));
      card.style.zIndex = cards.length - index;
      const wasFront = card.classList.contains('is-front');
      card.classList.toggle('is-front', Math.abs(distance) < 0.4);
      if (wasFront !== card.classList.contains('is-front')) {
        card.dispatchEvent(new Event('frontchange')); // lets its video play or pause
      }
    });
  }

  function bringForward(index) {
    window.scrollTo({ top: listTop() + index * scrollPerCard(), behavior: 'smooth' });
  }

  cards.forEach((card, index) => {
    // Clicking a card in the back brings it forward. Keyboard clicks have no
    // detail, and always open the project.
    card.addEventListener('click', (event) => {
      if (!canStack.matches || event.detail === 0 || card.classList.contains('is-front')) return;
      event.preventDefault();
      bringForward(index);
    });
    card.addEventListener('focus', () => {
      if (canStack.matches && card.matches(':focus-visible')) bringForward(index);
    });
  });

  function chooseLayout() {
    list.classList.toggle('is-deck', canStack.matches);
    update();
    cards.forEach((card) => card.dispatchEvent(new Event('frontchange')));
  }

  canStack.addEventListener('change', chooseLayout);
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  chooseLayout();
}

// Callouts fade in when their visual scrolls into view.
function setUpCallouts() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.6 },
  );
  document.querySelectorAll('.callout').forEach((callout) => observer.observe(callout));
}

// Case studies: highlight the current section in the side list.
function setUpSectionNav() {
  const nav = document.querySelector('.section-nav');
  if (!nav) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const link = nav.querySelector(`a[href="#${entry.target.id}"]`);
        if (!entry.isIntersecting || !link) return;
        nav.querySelector('.is-current')?.classList.remove('is-current');
        link.classList.add('is-current');
      });
    },
    { rootMargin: '-30% 0px -60% 0px' },
  );
  document.querySelectorAll('.section[id]').forEach((section) => observer.observe(section));
}

// Main navigation: a pill marks the current page. Clicking another link slides
// the pill there first, then opens the page.
function setUpSiteNav() {
  const nav = document.querySelector('.site-nav');
  if (!nav) return;
  const links = [...nav.querySelectorAll('a')];
  const pill = document.createElement('span');
  pill.className = 'site-nav__pill';
  pill.setAttribute('aria-hidden', 'true');
  nav.prepend(pill);

  const pageLink = nav.querySelector('[aria-current="page"]');
  const SLIDE_MS = 320;

  const placePill = (link) => {
    pill.style.width = `${link.offsetWidth}px`;
    pill.style.transform = `translateX(${link.offsetLeft}px)`;
  };
  const markCurrent = (link) => {
    links.forEach((a) => a.classList.toggle('is-active', a === link));
  };
  const reset = () => {
    pill.classList.add('no-slide');
    if (pageLink) placePill(pageLink);
    pill.classList.toggle('is-hidden', !pageLink);
    markCurrent(pageLink);
    pill.offsetWidth; // apply the position before sliding is allowed again
    pill.classList.remove('no-slide');
  };

  reset();
  nav.classList.add('has-pill'); // after reset, so the current label starts light
  window.addEventListener('resize', reset);
  window.addEventListener('pageshow', reset); // coming back with the browser's back button

  links.forEach((link) => {
    link.addEventListener('click', (event) => {
      const newTab = event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0;
      if (newTab || link === pageLink || prefersReducedMotion) return;
      event.preventDefault();
      if (pill.classList.contains('is-hidden')) {
        // No current page here, so the pill appears on the link instead of sliding.
        pill.classList.add('no-slide');
        placePill(link);
        pill.offsetWidth;
        pill.classList.remove('no-slide', 'is-hidden');
      } else {
        placePill(link);
      }
      markCurrent(link);
      setTimeout(() => {
        window.location.href = link.href;
      }, SLIDE_MS);
    });
  });
}

// Click an image or diagram in a case study to see it larger. Click anywhere,
// or press Escape, to close.
function setUpLightbox() {
  const images = [...document.querySelectorAll('main img')].filter(
    (img) =>
      img.alt && !img.closest('a, .compare, .case-hero, .phone, .member-profile, .about-header'),
  );
  const diagrams = [
    ...document.querySelectorAll('main .journey-map, main .ia-map, main .result-types'),
  ];
  const targets = [...images, ...diagrams];
  if (!targets.length) return;

  const dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.setAttribute('aria-label', 'Enlarged view');
  document.body.append(dialog);

  const close = () => dialog.close();
  dialog.addEventListener('click', close);
  dialog.addEventListener('close', () => {
    dialog.replaceChildren();
    document.documentElement.classList.remove('lightbox-open');
  });

  const open = (target) => {
    let view;
    if (target.tagName === 'IMG') {
      view = document.createElement('img');
      view.src = target.currentSrc || target.src;
      view.alt = target.alt;
    } else {
      view = target.cloneNode(true);
      view.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
      view.removeAttribute('id');
      view.classList.remove('zoomable');
      view.classList.add('lightbox__diagram');
      ['tabindex', 'role', 'aria-label'].forEach((name) => view.removeAttribute(name));
    }
    const hint = document.createElement('p');
    hint.className = 'lightbox__hint';
    hint.textContent = 'Click anywhere or press Esc to close';
    dialog.replaceChildren(view, hint);
    document.documentElement.classList.add('lightbox-open');
    dialog.showModal();
  };

  targets.forEach((target) => {
    const label = target.tagName === 'IMG' ? target.alt : 'diagram';
    target.classList.add('zoomable');
    target.tabIndex = 0;
    target.setAttribute('role', 'button');
    target.setAttribute('aria-label', `Enlarge: ${label}`);
    target.addEventListener('click', () => open(target));
    target.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        open(target);
      }
    });
  });
}

document.documentElement.classList.add('has-js'); // lets CSS hide callouts until they fade in
setUpCompareSliders();
setUpLoopingVideos();
setUpWave();
setUpProjectDeck();
setUpCallouts();
setUpSectionNav();
setUpSiteNav();
setUpLightbox();
