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

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) video.pause();
          else if (!pausedByVisitor) play();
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

document.documentElement.classList.add('has-js'); // lets CSS hide callouts until they fade in
setUpCompareSliders();
setUpLoopingVideos();
setUpWave();
setUpCallouts();
setUpSectionNav();
