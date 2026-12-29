// Hero illustration: nine drawn faces, each showing one of the seven FER emotions.
{
  const INK = '#1d1a26';
  const stroke = (d, w = 2.6) =>
    `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // Pupils sit in a group so they can follow the cursor.
  const dots = (r) => `<g class="pupils"><circle cx="41" cy="46" r="${r}" fill="${INK}"/><circle cx="59" cy="46" r="${r}" fill="${INK}"/></g>`;
  const wide = `<circle cx="41" cy="46" r="5" fill="#fff"/><circle cx="59" cy="46" r="5" fill="#fff"/>${dots(2.2)}`;
  const open = (rx, ry, y) => `<ellipse cx="50" cy="${y}" rx="${rx}" ry="${ry}" fill="${INK}"/>`;

  const emotions = {
    Happy: stroke('M37 47q4-5 8 0M55 47q4-5 8 0') + stroke('M36 38q5-4 9-1M55 37q4-3 9 1') +
      `<path d="M39 57h22q-2 12-11 12t-11-12z" fill="${INK}"/><path d="M41 57h18l-1 4H42z" fill="#fff"/>`,
    Sad: dots(2.5) + stroke('M36 41l9-4M55 37l9 4') + stroke('M42 65q8-8 16 0'),
    Angry: dots(2.5) + stroke('M35 36l10 5M55 41l10-5', 3.4) + stroke('M42 64q8-5 16 0', 3),
    Surprise: wide + stroke('M36 35q5-5 9-1M55 34q4-4 9 1') + open(5, 7, 63),
    Fear: wide + stroke('M36 38l9-5M55 33l9 5') + stroke('M40 63l4-3 4 3 4-3 4 3 4-3'),
    Disgust: stroke('M37 46h8M55 46h8', 3) + stroke('M35 38l10 3M55 37q5-3 9 0') + stroke('M42 64q5-5 9-2t8-3'),
    Neutral: dots(2.5) + stroke('M36 39h9M55 39h9') + stroke('M43 62h14'),
  };
  const names = Object.keys(emotions);

  const cap = 'M27 45Q24 17 50 17T73 45Q68 31 50 31T27 45z';
  const hair = {
    short: [cap, ''],
    long: [cap, 'M25 80Q22 15 50 15T75 80z'],
    bun: [cap, 'M39 14a11 11 0 1 0 22 0a11 11 0 1 0-22 0z'],
    curls: ['M27 44q-7-5-2-12q-2-9 8-11q4-8 13-5q9-5 15 2q10 0 10 9q8 6 2 17q-4-12-23-12T27 44z', ''],
    side: ['M27 46Q22 17 50 16T73 45Q69 34 60 28Q46 37 32 34Q28 39 27 46z', ''],
    bald: ['', ''],
  };

  // [background, skin, shaded skin, hair colour, shirt, hairstyle, emotion]
  const people = [
    ['#2447d8', '#c98a5e', '#ad7048', '#1d1a26', '#ffb3c7', 'side', 'Happy'],
    ['#ffb3c7', '#f0c3a0', '#dba580', '#8a3b22', '#2447d8', 'long', 'Surprise'],
    ['#12775c', '#8a5638', '#714329', '#1d1a26', '#ffc22e', 'curls', 'Neutral'],
    ['#a9e0c8', '#a86b45', '#8d5534', '#1d1a26', '#ef4b3a', 'bun', 'Sad'],
    ['#ef4b3a', '#f3cdb0', '#deae8c', '#d99a2b', '#1d1a26', 'short', 'Angry'],
    ['#ffffff', '#6e4329', '#58331d', '#1d1a26', '#2447d8', 'long', 'Happy'],
    ['#ffc22e', '#e0aa80', '#c68d62', '#e9e6ee', '#a9e0c8', 'bald', 'Disgust'],
    ['#7fa8ff', '#f0c3a0', '#dba580', '#1d1a26', '#12775c', 'bun', 'Fear'],
    ['#ffb3c7', '#c98a5e', '#ad7048', '#4a2a1c', '#ef4b3a', 'curls', 'Surprise'],
  ];

  const portrait = ([bg, skin, shade, hairColour, shirt, style], mood) => `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <rect width="100" height="100" fill="${bg}"/>
      <path d="${hair[style][1]}" fill="${hairColour}"/>
      <path d="M10 100Q12 82 42 80h16q30 2 32 20z" fill="${shirt}"/>
      <path d="M42 68h16v13q-8 9-16 0z" fill="${shade}"/>
      <circle cx="27" cy="50" r="5" fill="${shade}"/><circle cx="73" cy="50" r="5" fill="${shade}"/>
      <path d="M28 40Q28 20 50 20T72 40v12Q72 77 50 77T28 52z" fill="${skin}"/>
      <path d="M64 24Q72 29 72 40v12Q72 77 50 77Q66 70 66 50z" fill="${shade}"/>
      <path d="${hair[style][0]}" fill="${hairColour}"/>
      ${stroke('M50 48l-2 6h3', 1.8)}${emotions[mood]}
    </svg><span><i>${mood}</i></span>`;

  const wall = document.getElementById('faces');
  const tiles = people.map((person) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    let mood = person[6];
    const render = () => {
      tile.innerHTML = portrait(person, mood);
      tile.setAttribute('aria-label', `${mood} face. Change expression`);
    };
    tile.setMood = (next) => {
      mood = next;
      render();
    };
    tile.addEventListener('click', () => {
      tile.setMood(names[(names.indexOf(mood) + 1) % names.length]);
      press(null);
      select(tile);
    });
    tile.addEventListener('pointerenter', () => select(tile));
    tile.addEventListener('focus', () => select(tile));
    render();
    wall.append(tile);
    return tile;
  });

  const moods = document.getElementById('moods');
  const press = (name) => {
    for (const b of moods.children) b.setAttribute('aria-pressed', b.textContent === name);
  };
  moods.append(...names.map((name) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name;
    b.addEventListener('click', () => {
      tiles.forEach((tile) => tile.setMood(name));
      press(name);
    });
    return b;
  }));
  press(null);

  let queued = false;
  addEventListener('pointermove', ({ clientX, clientY }) => {
    if (queued || scrollY > innerHeight * 1.5) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const boxes = tiles.map((tile) => tile.getBoundingClientRect());
      tiles.forEach((tile, i) => {
        const dx = clientX - (boxes[i].left + boxes[i].width / 2);
        const dy = clientY - (boxes[i].top + boxes[i].height * 0.46);
        const reach = 2.6 / Math.max(60, Math.hypot(dx, dy));
        tile.querySelector('.pupils')?.setAttribute('transform', `translate(${dx * reach} ${dy * reach})`);
      });
    });
  }, { passive: true });

  let current = 0;
  const select = (tile) => {
    current = tiles.indexOf(tile);
    tiles.forEach((t) => t.classList.toggle('on', t === tile));
  };
  select(tiles[0]);

  // Move the detection box around until the visitor takes over.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const order = [0, 4, 7, 2, 3, 8, 1, 6, 5];
    const timer = setInterval(() => {
      if (document.hidden) return;
      select(tiles[order[(order.indexOf(current) + 1) % order.length]]);
    }, 1800);
    for (const event of ['pointerenter', 'focusin']) wall.addEventListener(event, () => clearInterval(timer), { once: true });
  }
}

// Topic filter: highlights matching experience and projects. Skills use the same filter.
{
  const bar = document.getElementById('filter');
  const matches = document.getElementById('matches');
  const articles = [...document.querySelectorAll('article[data-tags]')];
  const buttons = [...document.querySelectorAll('button[data-f]')];
  bar.hidden = false;

  const apply = (key) => {
    const all = key === 'all';
    const hits = articles.filter((a) => all || a.dataset.tags.split(' ').includes(key));
    for (const a of articles) {
      a.classList.toggle('dim', !hits.includes(a));
      a.classList.toggle('hit', !all && hits.includes(a));
    }
    for (const b of buttons) b.setAttribute('aria-pressed', b.dataset.f === key);
    matches.replaceChildren();
    if (all) return;
    const label = buttons.find((b) => b.dataset.f === key).textContent;
    matches.append(`${label}: `, ...hits.map((a) => {
      const link = document.createElement('a');
      link.href = `#${a.id}`;
      link.textContent = a.querySelector('h3').textContent;
      return link;
    }));
  };

  for (const b of buttons) {
    b.addEventListener('click', () => {
      const key = b.getAttribute('aria-pressed') === 'true' ? 'all' : b.dataset.f;
      apply(key);
      if (!bar.contains(b) && key !== 'all') document.querySelector('article.hit').scrollIntoView();
    });
  }
  apply('all');
}

// Light that follows the cursor on project cards.
for (const card of document.querySelectorAll('.grid article')) {
  card.addEventListener('pointermove', (e) => {
    const box = card.getBoundingClientRect();
    card.style.setProperty('--x', `${e.clientX - box.left}px`);
    card.style.setProperty('--y', `${e.clientY - box.top}px`);
  });
}

// Mark the section being read in the navigation.
{
  const links = [...document.querySelectorAll('nav div a')];
  const spy = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      const link = links.find((a) => a.hash === `#${target.id}`);
      if (isIntersecting) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }, { rootMargin: '-40% 0px -59% 0px' });
  // The footer is too short to reach the reading line, so check for the page end.
  const contact = links.find((a) => a.hash === '#contact');
  addEventListener('scroll', () => {
    const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    document.querySelector('nav').classList.toggle('end', end);
    contact.classList.toggle('here', end);
  }, { passive: true });
  links.forEach((a) => spy.observe(document.querySelector(a.hash)));
}

{
  const copy = document.getElementById('copy');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('sarthak.agrawal@columbia.edu');
      copy.textContent = 'Copied';
    } catch {
      copy.textContent = 'Couldn’t copy';
    }
    setTimeout(() => { copy.textContent = 'Copy email'; }, 2000);
  });
}
