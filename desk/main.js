// Connects the 3D desk, the desktop on its monitor and the on-screen controls.
import { el } from './dom.js';
import { apps, wallpaper } from './apps.js';
import { createDesktop } from './os.js';
import { createScene } from './scene.js';
import { sound } from './sound.js';

const page = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 760px), (max-height: 520px)');
const button = (className, label, onclick) => el('button', { type: 'button', className, onclick }, label);

// Links to sections of the simple page open the matching window here.
const HASHES = { work: ['experience'], projects: ['projects'], research: ['research'], skills: ['skills'], contact: ['contact'] };

function start() {
  const os = createDesktop(apps, wallpaper());
  const screen = el('div', { className: 'screen' }, os.root);
  const stage = el('div', { id: 'stage' });
  document.body.append(stage);

  const label = el('p', { className: 'hover-label', hidden: true });
  const scene = createScene({
    stage, screen, still,
    onPick: pick,
    onHover(text, x, y) {
      label.hidden = !text;
      if (!text) return;
      label.textContent = text;
      label.style.translate = `${Math.min(x + 16, innerWidth - label.offsetWidth - 8)}px ${y + 18}px`;
    },
  });

  let full = false;
  let pendingFull = 0;
  os.root.inert = true;

  function setFull(value) {
    clearTimeout(pendingFull);
    full = value;
    (value ? stage : screen).append(os.root);
    os.root.classList.toggle('full', value);
    page.classList.toggle('is-full', value);
    scene.setPaused(value);
    fullButton.textContent = value ? 'Back to 3D' : 'Full screen';
  }

  function enter() {
    os.root.inert = false;
    page.classList.add('at-screen');
    scene.setMode('screen');
    // Text on the 3D monitor is too small on phones, so fill the display instead.
    if (small.matches && !full) {
      clearTimeout(pendingFull);
      pendingFull = setTimeout(() => setFull(true), still ? 0 : 750);
    }
  }

  function leave() {
    clearTimeout(pendingFull);
    if (full) setFull(false);
    document.activeElement?.blur();
    os.root.inert = true;
    page.classList.remove('at-screen');
    scene.setMode('desk');
  }

  function openApp(id, detail) {
    enter();
    os.open(id, detail);
  }

  function pick(id) {
    const actions = {
      computer: enter,
      lamp: () => { sound.switch(); scene.toggleLamp(); },
      time: () => { sound.switch(); setDay(); },
      mug: () => { sound.click(); scene.drinkCoffee(); },
      farmwise: () => openApp('projects', 'farmwise'),
      cybersentinel: () => openApp('projects', 'cybersentinel'),
      legal: () => {
        scene.strikeGavel();
        sound.knock();
        setTimeout(() => openApp('projects', 'ai-powered-legal-learning-platform'), still ? 0 : 350);
      },
    };
    (actions[id] ?? (() => openApp(id)))();
  }

  function setDay() {
    const day = scene.toggleDay();
    page.classList.toggle('day', day);
    dayButton.textContent = day ? 'Night' : 'Day';
  }

  const dayButton = button('', 'Day', () => { sound.switch(); setDay(); });
  const soundButton = button('', 'Sound: off', () => { soundButton.textContent = `Sound: ${sound.toggle() ? 'on' : 'off'}`; });
  const fullButton = button('', 'Full screen', () => (full && !small.matches ? setFull(false) : full ? leave() : setFull(true)));
  const shortcuts = ['about', 'experience', 'projects', 'research', 'skills', 'contact'].map((id) =>
    button('', apps.find((a) => a.id === id).title, () => openApp(id)));

  stage.append(
    el('div', { className: 'hud hud-title' },
      el('h1', {}, 'Sarthak Agrawal'),
      el('p', {}, 'Machine learning engineer'),
      el('p', { className: 'hint' }, 'Drag to look around. Click the computer, or anything else on the desk.')),
    el('div', { className: 'hud hud-tools' }, dayButton, soundButton, el('a', { href: '?simple' }, 'Simple version')),
    el('nav', { className: 'hud hud-nav', ariaLabel: 'Sections' }, ...shortcuts),
    el('div', { className: 'hud-screen' }, button('', 'Back to desk', leave), fullButton),
    label,
  );

  /* The desk reacts to what happens on the screen */
  screen.addEventListener('pointermove', (e) => {
    const area = screen.getBoundingClientRect();
    scene.moveMouse(((e.clientX - area.left) / area.width) * 2 - 1, ((e.clientY - area.top) / area.height) * 2 - 1);
  });
  stage.addEventListener('click', (e) => {
    if (e.target.closest('button')) sound.click();
    // A click beside the monitor steps back from it.
    if (page.classList.contains('at-screen') && !full && e.target.closest('.screen-layer') && !e.target.closest('.screen')) leave();
  });
  os.root.addEventListener('leave', leave);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') leave();
    if (scene.pressKey(e.code)) sound.key();
  });

  /* The picture on the wall mirrors the Faces app */
  const faces = document.getElementById('faces');
  const drawFaces = () => scene.drawFaces([...faces.querySelectorAll('svg')]);
  drawFaces();
  faces.closest('figure').addEventListener('click', drawFaces);

  const openHash = () => {
    const target = HASHES[location.hash.slice(1)];
    if (target) openApp(...target);
  };
  addEventListener('hashchange', openHash);
  openHash();
  requestAnimationFrame(() => page.classList.add('desk-ready'));
}

if (page.classList.contains('desk')) {
  try {
    start();
  } catch (error) {
    // No WebGL, or something broke: show the simple page.
    console.error(error);
    document.getElementById('stage')?.remove();
    page.classList.remove('desk');
  }
}
