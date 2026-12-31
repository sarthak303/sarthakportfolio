// Desktop apps. Everything about Sarthak is copied from the simple page in index.html.
import { el, copyOf } from './dom.js';
import { buildTerminal } from './terminal.js';
import { buildPhish } from './phish.js';

const find = (selector) => document.querySelector(selector);
const icon = (paths) => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;

const records = [...document.querySelectorAll('article[data-tags]')].map((article) => ({
  id: article.id,
  app: article.closest('section').id === 'work' ? 'experience' : 'projects',
  name: article.querySelector('h3').textContent,
  text: article.textContent.replace(/\s+/g, ' ').trim(),
  tags: article.dataset.tags.split(' '),
  article,
}));

/** A list of entries on the left and the selected one on the right. */
function buildBrowser(app) {
  return (body) => {
    const entries = records.filter((r) => r.app === app);
    const pane = el('div', { className: 'record' });
    const show = (record) => {
      pane.replaceChildren(copyOf(record.article));
      pane.scrollTop = 0;
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', entries[i] === record));
    };
    const buttons = entries.map((r) => el('button', { type: 'button', onclick: () => show(r) }, r.name));
    body.classList.add('browser');
    body.append(el('div', { className: 'record-list' }, ...buttons), pane);
    show(entries[0]);
    return { onOpen: (id) => { if (id) show(entries.find((r) => r.id === id)); } };
  };
}

function buildSkills(body, os) {
  const used = el('p', { className: 'used', ariaLive: 'polite' }, 'Pick an underlined skill to see where I used it.');
  const skills = copyOf(find('.skills'));
  const buttons = [...skills.querySelectorAll('button[data-f]')];
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const hits = records.filter((r) => r.tags.includes(button.dataset.f));
      buttons.forEach((b) => b.setAttribute('aria-pressed', b === button));
      used.replaceChildren(`${button.textContent}: `, ...hits.map((r) =>
        el('button', { type: 'button', onclick: () => os.open(r.app, r.id) }, r.name)));
    });
  }
  body.append(used, skills, copyOf(find('#skills .cols > div:last-child')));
}

export const apps = [
  {
    id: 'about', title: 'About me', color: '#ffb3c7', size: [680, 440],
    icon: icon('<circle cx="12" cy="8" r="4"/><path d="M4 21q0-7 8-7t8 7"/>'),
    build(body) {
      const words = copyOf(find('.words'));
      words.querySelector('.to-desk')?.remove();
      body.append(...words.childNodes);
    },
  },
  {
    id: 'experience', title: 'Experience', color: '#7fa8ff', size: [800, 460],
    icon: icon('<path d="M3 8h18v12H3zM9 8V4h6v4M3 13h18"/>'),
    build: buildBrowser('experience'),
  },
  {
    id: 'projects', title: 'Projects', color: '#ffc22e', size: [820, 480],
    icon: icon('<path d="M3 6h7l2 3h9v11H3z"/>'),
    build: buildBrowser('projects'),
  },
  {
    id: 'research', title: 'Research', color: '#a9e0c8', size: [820, 520],
    icon: icon('<path d="M9 3h6M10 3v6L4 20h16L14 9V3M7 15h10"/>'),
    build: (body) => body.append(copyOf(find('#research .cols'))),
  },
  {
    id: 'skills', title: 'Skills', color: '#ff9d7a', size: [720, 540],
    icon: icon('<path d="M4 6h16M4 12h16M4 18h16M9 4v4M16 10v4M7 16v4"/>'),
    build: buildSkills,
  },
  {
    id: 'faces', title: 'Faces', color: '#c9a8ff', size: [500, 600],
    icon: icon('<circle cx="12" cy="12" r="9"/><path d="M8 14q4 5 8 0M9 9v1M15 9v1"/>'),
    // The original figure moves in, so its buttons and cursor tracking keep working.
    build: (body) => body.append(find('.hero figure')),
  },
  {
    id: 'phish', title: 'Spot the phish', color: '#ff8a8a', size: [600, 470],
    icon: icon('<path d="M3 12q8-9 14 0q-6 9-14 0zM17 12l4-4v8zM8 11v1"/>'),
    build: buildPhish,
  },
  {
    id: 'terminal', title: 'Terminal', color: '#d9cfe6', size: [700, 440],
    icon: icon('<path d="M4 6l6 6-6 6M12 19h8"/>'),
    build: (body, os) => buildTerminal(body, os, records),
  },
  {
    id: 'contact', title: 'Contact', color: '#8fe0ff', size: [620, 310],
    icon: icon('<path d="M3 5h18v14H3zM3 6l9 7 9-7"/>'),
    build(body) {
      const footer = copyOf(find('#contact'));
      footer.querySelector('h2').remove();
      footer.querySelector('button').addEventListener('click', async ({ currentTarget: button }) => {
        try {
          await navigator.clipboard.writeText(footer.querySelector('.mail').textContent);
          button.textContent = 'Copied';
        } catch {
          button.textContent = 'Couldn’t copy';
        }
        setTimeout(() => { button.textContent = 'Copy email'; }, 2000);
      });
      body.append(...footer.childNodes);
    },
  },
];

export function wallpaper() {
  return el('div', { className: 'os-wallpaper' },
    el('p', { className: 'os-name' }, 'Sarthak Agrawal'),
    el('p', {}, 'Machine learning engineer. MS in AI at Columbia.'));
}
