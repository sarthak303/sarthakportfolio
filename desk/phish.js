// Quick phishing quiz. All senders and addresses are made up.
import { el } from './dom.js';

const messages = [
  { from: 'IT Support <help@examp1e-corp.com>', subject: 'Password expires in 1 hour', text: 'Sign in at the link below now or lose access to your account.', phish: true, why: 'The domain swaps the letter l for the number 1, and the deadline is there to rush you.' },
  { from: 'Library <notices@library.example.edu>', subject: 'Your book is due Friday', text: 'You can renew from your account page. Go to the library site as you usually do.', phish: false, why: 'No link to click and no pressure. It sends you to a site you already know.' },
  { from: 'Payroll <payroll@example.com>', subject: 'Updated salary sheet', text: 'Please open salary_2026.xlsx.exe and confirm your details.', phish: true, why: 'The file ends in .exe. It’s a program dressed up as a spreadsheet.' },
  { from: 'Build bot <ci@builds.example.com>', subject: 'Build 482 failed', text: '3 tests failed on the branch you pushed 5 minutes ago. See the build page for logs.', phish: false, why: 'It matches something you just did and asks for nothing sensitive.' },
  { from: 'The CEO <ceo.office@freemail.example>', subject: 'Quick favour', text: 'I’m in a meeting. Buy 5 gift cards and send me the codes. Keep this between us.', phish: true, why: 'A personal address, gift cards and a request for secrecy are three classic signs.' },
  { from: 'Bank <alerts@bank.example.com.verify-login.example>', subject: 'Unusual sign-in', text: 'Verify your identity at bank.example.com.verify-login.example', phish: true, why: 'Read a domain from the right. The real owner is verify-login.example, not the bank.' },
];

export function buildPhish(body) {
  const root = el('div', { className: 'phish' });
  body.append(root);
  let index = 0;
  let score = 0;

  const button = (label, onclick) => el('button', { type: 'button', className: 'btn', onclick }, label);

  function ask() {
    const m = messages[index];
    const verdict = el('div', { className: 'verdict', ariaLive: 'polite' });
    const answer = (guess) => {
      const right = guess === m.phish;
      score += right;
      index += 1;
      choices.replaceChildren(button(index < messages.length ? 'Next message' : 'See my score', index < messages.length ? ask : finish));
      verdict.append(el('b', {}, right ? 'Correct. ' : `Not quite, this one is ${m.phish ? 'a phish' : 'safe'}. `), m.why);
      choices.firstChild.focus({ preventScroll: true });
    };
    const choices = el('div', { className: 'choices' }, button('Phish', () => answer(true)), button('Safe', () => answer(false)));
    root.replaceChildren(
      el('p', { className: 'meta' }, `Message ${index + 1} of ${messages.length}`),
      el('div', { className: 'mail-card' }, el('p', { className: 'meta' }, m.from), el('h3', {}, m.subject), el('p', {}, m.text)),
      choices, verdict);
  }

  function finish() {
    root.replaceChildren(
      el('h3', { className: 'score' }, `You got ${score} of ${messages.length}`),
      el('p', {}, 'CyberSentinel, my cybersecurity RPG, teaches this kind of thinking through a full game. This is just a quick taste.'),
      el('div', { className: 'choices' }, button('Play again', () => {
        index = score = 0;
        ask();
      })));
  }
  ask();
}
