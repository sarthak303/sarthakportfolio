// A small command line over the same content as the other apps.
import { el } from './dom.js';

export function buildTerminal(body, os, records) {
  const output = el('div', { className: 'term-out', role: 'log' });
  const input = el('input', { type: 'text', ariaLabel: 'Command', autocomplete: 'off', spellcheck: false });
  input.setAttribute('autocapitalize', 'off');
  const history = [];
  let position = 0;

  const print = (text, className = '') => output.append(el('p', { className }, text));
  const list = (app) => records.filter((r) => r.app === app).map((r) => `${r.id.padEnd(38)}${r.name}`).join('\n');

  const commands = {
    help: ['list the commands', () => Object.entries(commands).map(([name, [about]]) => `${name.padEnd(12)}${about}`).join('\n')],
    whoami: ['who this is', () => document.querySelector('.words > p').textContent],
    ls: ['list the apps', () => os.apps.map((a) => a.id).join('  ')],
    open: ['open an app or entry, e.g. open farmwise', (name) => {
      const record = records.find((r) => r.id === name);
      if (record) os.open(record.app, record.id);
      else if (!os.open(name)) return `Nothing called "${name}". Try ls, experience or projects.`;
      return `Opened ${name}`;
    }],
    experience: ['list where I have worked', () => list('experience')],
    projects: ['list what I have built', () => list('projects')],
    grep: ['search my work, e.g. grep RAG', (term) => {
      if (!term) return 'Add a word to search for, e.g. grep Python';
      const hits = records.filter((r) => r.text.toLowerCase().includes(term.toLowerCase()) || r.tags.includes(term.toLowerCase()));
      return hits.map((r) => `${r.id.padEnd(38)}${r.name}`).join('\n') || `No matches for "${term}"`;
    }],
    email: ['show my email address', () => document.querySelector('.mail').textContent],
    clear: ['clear the screen', () => { output.replaceChildren(); }],
    exit: ['go back to the desk', () => { root.dispatchEvent(new CustomEvent('leave', { bubbles: true })); }],
  };

  const run = (line) => {
    print(`> ${line}`, 'typed');
    const [name, ...rest] = line.trim().split(/\s+/);
    if (!name) return;
    history.push(line);
    position = history.length;
    const command = Object.hasOwn(commands, name.toLowerCase()) && commands[name.toLowerCase()];
    const reply = command ? command[1](rest.join(' ')) : `Unknown command "${name}". Type help for the list.`;
    if (reply) print(reply);
  };

  // Browsers draw the native caret far too wide on the scaled 3D monitor, so the
  // input is invisible and this line shows its text with a block caret instead.
  const line = el('span', { className: 'term-line', ariaHidden: 'true' });
  const drawLine = () => {
    const { value, selectionStart: at } = input;
    line.replaceChildren(value.slice(0, at), el('i', {}, value[at] ?? ' '), value.slice(at + 1));
  };
  for (const event of ['input', 'keyup', 'click', 'focus']) input.addEventListener(event, drawLine);

  const form = el('form', {}, el('span', { ariaHidden: 'true' }, '>'), line, input);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    run(input.value);
    input.value = '';
    drawLine();
    root.scrollTop = root.scrollHeight;
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      position = Math.min(history.length, Math.max(0, position + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[position] ?? '';
    } else if (e.key === 'Tab' && input.value) {
      const [name, start] = input.value.split(' ');
      const options = start === undefined ? Object.keys(commands) : [...os.apps, ...records].map((x) => x.id);
      const match = options.find((o) => o.startsWith(start ?? name));
      if (match) {
        e.preventDefault();
        input.value = start === undefined ? `${match} ` : `${name} ${match}`;
      }
    }
  });

  const root = el('div', { className: 'term' }, output, form);
  root.addEventListener('click', () => { if (!getSelection().toString()) input.focus({ preventScroll: true }); });
  body.append(root);
  drawLine();
  print('Type help to see what you can do. Tab completes, up arrow repeats.');
  return { onOpen: () => input.focus({ preventScroll: true }) };
}
