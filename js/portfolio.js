'use strict';

const find = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const desktop = matchMedia('(min-width: 961px) and (min-height: 580px)');
const mobile = matchMedia('(max-width: 760px)');
const masthead = find('.masthead');
const toggle = find('.menu-toggle');
const navigation = all('nav a').map(link => ({ link, section: find(link.hash) }));

function setMenu(open) {
  masthead.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.addEventListener('click', () => setMenu(!masthead.classList.contains('open')));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!masthead.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && masthead.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
function arrangeLinks() {
  setMenu(false);
  // Keep the tab order in sync with the visual order in both layouts.
  const contactLink = find('.contact-button');
  const repositories = find('.repositories');
  if (mobile.matches) {
    toggle.before(contactLink);
    find('.portfolio').after(repositories);
  } else {
    masthead.append(contactLink);
    find('.section-heading').append(repositories);
  }
}
mobile.addEventListener('change', arrangeLinks);
arrangeLinks();

const taiwanTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Taipei', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
});
const clock = find('[data-clock]');
function updateClock() {
  const now = new Date();
  clock.textContent = taiwanTime.format(now);
  clock.dateTime = now.toISOString();
}
updateClock();
setInterval(updateClock, 1000);
find('#year').textContent = new Date().getFullYear();

const copy = find('.copy');
const statusMessage = find('.copy-status');
let resetCopy;
if (navigator.clipboard) {
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(find('.email a').textContent.trim());
      statusMessage.textContent = 'Email copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(find('.email a'));
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      statusMessage.textContent = 'Address selected for copying';
    }
    clearTimeout(resetCopy);
    resetCopy = setTimeout(() => { statusMessage.textContent = ''; }, 2400);
  });
}
if (location.protocol === 'file:') {
  all('a[href="nycu/"], a[href="pong/"]').forEach(link => { link.href += 'index.html'; });
}

// Contour lines behind the portrait.
const contours = find('.contours');
function drawContour(line) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const points = [];
  for (let n = 0; n < 144; n++) {
    const a = Math.PI * 2 * n / 144;
    const radius = 32 + line * 6.4 + (4 + line * .54) *
      (Math.sin(3 * a + line / 19) + .6 * Math.cos(5 * a) + .2 * Math.sin(9 * a + line / 7));
    points.push([350 + radius * Math.cos(a), 350 + radius * Math.sin(a)].map(v => v.toFixed(1)).join(' '));
  }
  path.setAttribute('d', 'M' + points.join('L') + 'Z');
  contours.append(path);
}

// Keep scrolling native. Only update visible scenes, once per animation frame.
const hero = find('.hero');
const horizon = find('.horizon');
const ridge = find('.ridge');
const pines = find('.pines');
const flock = find('.flock');
const intro = find('.hero-intro');
const gallery = find('.portfolio');
const night = find('.night');
const contact = find('.contact');
const projects = all('.project').map(project => ({
  art: project.querySelector('.art'), copy: project.querySelector('.description')
}));
gallery.style.setProperty('--count', projects.length);

// Stacked images share a position on desktop. Load each near its own text.
if ('IntersectionObserver' in window) {
  const preload = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.previousElementSibling.classList.remove('deferred');
      preload.unobserve(entry.target);
    }
  }, { rootMargin: '900px 0px' });
  projects.forEach(({ art, copy }) => {
    art.classList.add('deferred');
    preload.observe(copy);
  });
}
const clamp = value => Math.max(0, Math.min(value, 1));
let pending = false;
let current;

function paint() {
  pending = false;
  const y = Math.max(0, window.scrollY);
  const height = window.innerHeight;
  const sections = navigation.map(item => item.section.getBoundingClientRect());
  const footer = contact.getBoundingClientRect();
  const heroHeight = hero.offsetHeight;
  const active = sections.findIndex(rect => rect.top <= height * .36 && rect.bottom > height * .36);
  const showWork = sections[1].top < height && sections[1].bottom > 0;
  const views = showWork && !reduced.matches ? projects.map(project => project.copy.getBoundingClientRect()) : [];

  masthead.classList.toggle('scrolled', y > 36);
  masthead.style.setProperty('--progress', clamp(y / (y + footer.bottom - height)));
  if (active !== current) {
    navigation.forEach(({link}, index) => {
      if (active === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    current = active;
  }
  if (sections[0].top < height * 1.1 && !contours.childElementCount) {
    for (let n = 0; n < 41; n++) drawContour(n);
  }
  if (reduced.matches) return;
  if (y < heroHeight + 30) {
    const progress = y / heroHeight;
    horizon.style.transform = `translate3d(0,${y * .38}px,0) scale(${1 + progress * .09})`;
    flock.style.transform = `translate3d(${y * .15}px,${y * .23}px,0)`;
    pines.style.transform = `translate3d(0,${y * .09}px,0)`;
    ridge.style.transform = `scale(${1 + progress * .19})`;
    intro.style.transform = `translate3d(0,${y * .21}px,0)`;
    intro.style.opacity = 1 - clamp((progress - .1) / .34);
  }
  if (sections[0].top < height && sections[0].bottom > 0) {
    contours.style.transform = `translateY(${-sections[0].top * .1}px) rotate(${-sections[0].top * .013}deg)`;
  }
  views.forEach((view, i) => {
    const { art } = projects[i];
    const center = (view.top + view.bottom) / 2;
    if (desktop.matches) {
      // Complete the wipe even when someone stops scrolling between stories.
      art.style.setProperty('--clip', i === 0 || view.top < height * .55 ? '0%' : '100%');
      art.style.setProperty('--shift', (8 * (clamp(center / height) - .5)).toFixed(2) + '%');
    } else {
      art.style.setProperty('--drift', (8 * (.5 - clamp(view.top / (height * 1.3)))).toFixed(2) + '%');
    }
  });
  if (footer.top < height + 30) {
    night.style.transform = `translate3d(0,${Math.min(0, height - footer.bottom) * .19}px,0)`;
  }
}
function schedulePaint() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(paint);
}
function setMotion() {
  gallery.classList.toggle('enhanced', !reduced.matches && desktop.matches);
  [horizon, ridge, pines, flock, intro, contours, night].forEach(node => node.removeAttribute('style'));
  paint();
}
for (const query of [reduced, desktop]) query.addEventListener('change', setMotion);
window.addEventListener('scroll', schedulePaint, { passive: true });
window.addEventListener('resize', schedulePaint);
window.addEventListener('pageshow', schedulePaint);
new ResizeObserver(schedulePaint).observe(document.body);
setMotion();

if ('IntersectionObserver' in window && !reduced.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('will-reveal');
      reveal.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -5%' });
  all('[data-reveal]').forEach(node => {
    if (node.getBoundingClientRect().top < innerHeight) return;
    node.classList.add('will-reveal');
    reveal.observe(node);
  });
}

// Optional wind and distant chimes. Audio starts only on an explicit click.
function soundscape(context) {
  const output = context.createGain();
  output.gain.value = 0;
  output.connect(context.destination);
  const wind = context.createBufferSource();
  wind.buffer = context.createBuffer(1, context.sampleRate * 6, context.sampleRate);
  const samples = wind.buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const breeze = context.createOscillator();
  const depth = context.createGain();
  depth.gain.value = 175;
  breeze.frequency.value = .09;
  breeze.connect(depth).connect(filter.frequency);
  wind.loop = true;
  wind.connect(filter).connect(output);
  wind.start();
  breeze.start();
  const notes = [293.66, 440, 587.33, 659.26, 880, 1174.66];
  function chime() {
    const voice = context.createOscillator();
    voice.frequency.value = notes[Math.floor(Math.random() * notes.length)];
    const envelope = context.createGain();
    const time = context.currentTime;
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(.11, time + .09);
    envelope.gain.exponentialRampToValueAtTime(.0001, time + 5);
    voice.connect(envelope).connect(output);
    voice.start();
    voice.stop(time + 5);
  }
  let timer;
  return enabled => {
    output.gain.setTargetAtTime(enabled ? .24 : 0, context.currentTime, .18);
    clearTimeout(timer);
    if (!enabled) return;
    function play() {
      chime();
      timer = setTimeout(play, 1700 + Math.random() * 4300);
    }
    play();
  };
}
const soundButton = find('.sound');
if (window.AudioContext) {
  soundButton.hidden = false;
  let context, playSound, pause;
  soundButton.addEventListener('click', async () => {
    if (!context) {
      context = new AudioContext();
      playSound = soundscape(context);
    }
    const enabled = soundButton.getAttribute('aria-pressed') !== 'true';
    soundButton.setAttribute('aria-pressed', String(enabled));
    find('.sound-state').textContent = enabled ? 'Sound on' : 'Sound off';
    clearTimeout(pause);
    if (enabled) await context.resume();
    playSound(enabled);
    if (!enabled) pause = setTimeout(() => context.suspend(), 1100);
  });
  document.addEventListener('visibilitychange', () => {
    if (soundButton.getAttribute('aria-pressed') !== 'true') return;
    if (document.hidden) context.suspend();
    else context.resume();
  });
}

const lesson = find('#lesson');
const video = lesson.querySelector('video');
find('.watch').addEventListener('click', () => {
  lesson.showModal();
  if (soundButton.getAttribute('aria-pressed') === 'true') soundButton.click();
  // Controls stay available if a browser requires a second tap to play.
  video.play().catch(() => {});
});
lesson.addEventListener('click', event => {
  if (event.target === lesson) lesson.close();
});
lesson.addEventListener('cancel', () => video.pause());
lesson.addEventListener('close', () => {
  video.pause();
  video.currentTime = 0;
});
