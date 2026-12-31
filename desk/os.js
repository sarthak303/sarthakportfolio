// The desktop shown on the monitor: icons, draggable windows and a taskbar.
import { el } from './dom.js';

const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));

/**
 * An app is { id, title, icon, color, size: [w, h], build(body, os) }.
 * build runs once, the first time the app opens, and may return
 * { onOpen(detail) } to react each time it is opened.
 */
export function createDesktop(apps, wallpaper) {
  const area = el('div', { className: 'os-area' });
  const icons = el('div', { className: 'os-icons' });
  const tasks = el('div', { className: 'os-tasks' });
  const clock = el('time');
  const root = el('div', { className: 'os' },
    area, el('div', { className: 'os-bar' }, tasks, clock));
  area.append(wallpaper, icons);

  const windows = new Map();
  let top = 1;

  const tile = (app) => el('span', { className: 'os-tile', innerHTML: app.icon, style: `background:${app.color}` });
  const visible = () => [...windows.values()].filter((w) => !w.node.hidden);

  function refreshFocus() {
    const front = visible().sort((a, b) => b.node.style.zIndex - a.node.style.zIndex)[0];
    for (const w of windows.values()) {
      w.node.classList.toggle('front', w === front);
      w.task.setAttribute('aria-pressed', w === front);
    }
    root.classList.toggle('busy', Boolean(front));
  }

  function raise(w) {
    w.node.style.zIndex = ++top;
    refreshFocus();
  }

  function hide(w) {
    w.node.hidden = true;
    refreshFocus();
  }

  function createWindow(app) {
    const body = el('div', { className: 'win-body' });
    const heading = el('h2', { id: `win-${app.id}`, tabIndex: -1 }, app.title);
    const grow = el('button', { type: 'button', className: 'win-grow', ariaLabel: `Maximize ${app.title}`, innerHTML: '<svg viewBox="0 0 12 12"><path d="M2 2h8v8H2z"/></svg>' });
    const shut = el('button', { type: 'button', ariaLabel: `Close ${app.title}`, innerHTML: '<svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8"/></svg>' });
    const bar = el('header', { style: `background:${app.color}` }, heading, grow, shut);
    const node = el('section', { className: `win win-${app.id}`, role: 'dialog' }, bar, body);
    node.setAttribute('aria-labelledby', heading.id);
    const task = el('button', { type: 'button' }, tile(app), el('span', {}, app.title));
    const w = { node, task, heading };
    windows.set(app.id, w);

    const [width, height] = app.size;
    const step = ((windows.size - 1) % 5) * 26;
    // The area has no size yet when a link opens a window during start-up.
    const room = [area.offsetWidth || 1120, area.offsetHeight || 650];
    Object.assign(node.style, {
      width: `${width}px`,
      height: `${height}px`,
      left: `${clamp((room[0] - width) / 2 + 40 + step, 0, room[0] - width)}px`,
      top: `${clamp((room[1] - height) / 2 - 30 + step, 12, room[1] - height - 12)}px`,
    });

    node.addEventListener('pointerdown', () => raise(w));
    const toggleSize = () => node.classList.toggle('max');
    grow.addEventListener('click', toggleSize);
    shut.addEventListener('click', () => {
      hide(w);
      task.remove();
    });
    task.addEventListener('click', () => {
      if (node.classList.contains('front')) return hide(w);
      node.hidden = false;
      raise(w);
    });

    bar.addEventListener('dblclick', (e) => { if (!e.target.closest('button')) toggleSize(); });
    bar.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || node.classList.contains('max') || e.button) return;
      // The desktop is drawn scaled inside the 3D scene, so convert screen pixels.
      const scale = root.getBoundingClientRect().width / root.offsetWidth;
      const from = { x: e.clientX, y: e.clientY, left: node.offsetLeft, top: node.offsetTop };
      const move = (m) => {
        node.style.left = `${clamp(from.left + (m.clientX - from.x) / scale, 80 - node.offsetWidth, area.offsetWidth - 80)}px`;
        node.style.top = `${clamp(from.top + (m.clientY - from.y) / scale, 0, area.offsetHeight - 44)}px`;
      };
      const end = () => {
        bar.removeEventListener('pointermove', move);
        bar.removeEventListener('pointerup', end);
        bar.removeEventListener('pointercancel', end);
      };
      bar.setPointerCapture(e.pointerId);
      bar.addEventListener('pointermove', move);
      bar.addEventListener('pointerup', end);
      bar.addEventListener('pointercancel', end);
    });

    area.append(node);
    w.app = app.build(body, os) ?? {};
    return w;
  }

  const os = {
    root,
    apps,
    open(id, detail) {
      const app = apps.find((a) => a.id === id);
      if (!app) return false;
      const w = windows.get(id) ?? createWindow(app);
      w.node.hidden = false;
      if (!w.task.isConnected) tasks.append(w.task);
      raise(w);
      w.heading.focus({ preventScroll: true });
      w.app.onOpen?.(detail);
      return true;
    },
  };

  icons.append(...apps.map((app) =>
    el('button', { type: 'button', onclick: () => os.open(app.id) }, tile(app), el('span', {}, app.title))));

  const tick = () => {
    clock.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };
  tick();
  setInterval(tick, 10_000);
  return os;
}
