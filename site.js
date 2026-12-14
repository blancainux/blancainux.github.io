// Small enhancements. The site works without this file.
document.documentElement.classList.add('js');

// Before/after sliders
document.querySelectorAll('.compare input').forEach(function (input) {
  var box = input.closest('.compare');
  input.addEventListener('input', function () { box.style.setProperty('--pos', input.value + '%'); });
});

var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Looping videos: play only while on screen, always with a pause button,
// and never autoplay when the visitor prefers reduced motion.
document.querySelectorAll('video[data-loop]').forEach(function (v) {
  v.muted = true; v.loop = true; v.playsInline = true;
  var host = v.closest('.vc') || v.parentElement;
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'vbtn';
  btn.setAttribute('aria-label', 'Pause video');
  btn.setAttribute('aria-pressed', 'false');
  var userPaused = reduce;
  function sync() {
    btn.setAttribute('aria-pressed', String(v.paused));
    btn.setAttribute('aria-label', v.paused ? 'Play video' : 'Pause video');
  }
  btn.addEventListener('click', function (e) {
    e.preventDefault(); e.stopPropagation();
    if (v.paused) { userPaused = false; v.play(); } else { userPaused = true; v.pause(); }
  });
  v.addEventListener('play', sync); v.addEventListener('pause', sync);
  host.appendChild(btn); sync();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting && !userPaused) { v.play().catch(function () {}); }
        else if (!en.isIntersecting) { v.pause(); }
      });
    }, { threshold: 0.25 }).observe(v);
  } else if (!userPaused) { v.play().catch(function () {}); }
});

// Callouts draw in when their visual scrolls into view
if ('IntersectionObserver' in window) {
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.6 });
  document.querySelectorAll('.cl').forEach(function (c) { io.observe(c); });
} else {
  document.querySelectorAll('.cl').forEach(function (c) { c.classList.add('in'); });
}

// Highlight the current section in a case study's side list
var toc = document.querySelector('.toc');
if (toc && 'IntersectionObserver' in window) {
  var links = {};
  toc.querySelectorAll('a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var tio = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (en.isIntersecting && links[en.target.id]) {
        toc.querySelectorAll('a.on').forEach(function (a) { a.classList.remove('on'); });
        links[en.target.id].classList.add('on');
      }
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  document.querySelectorAll('.sec[id]').forEach(function (s) { tio.observe(s); });
}
