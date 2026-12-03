const test = require('node:test');
const assert = require('node:assert/strict');
const { formatPrice, addItem, changeQuantity, totals, orderEmail } = require('../../public/e/cart.js');

const item = (name = 'Huile d\'olive · 50 cl', p = 20) => ({ name, img: '/e/img/bouteille-50.webp', p });

test('formatPrice formats euros without changing the numeric value', () => {
  assert.equal(formatPrice(20), '20 €');
  assert.equal(formatPrice(1234), '1 234 €');
  assert.throws(() => formatPrice(Number.NaN), TypeError);
});

test('addItem adds a product and accumulates repeated additions', () => {
  const cart = {};
  addItem(cart, item(), 2);
  addItem(cart, item(), 3);
  assert.equal(cart[item().name].q, 5);
  assert.deepEqual(totals(cart), { count: 5, total: 100 });
});

test('addItem rejects invalid products and quantities', () => {
  assert.throws(() => addItem({}, item(), 0), RangeError);
  assert.throws(() => addItem({}, item(), 1.5), RangeError);
  assert.throws(() => addItem({}, { ...item(), p: -1 }, 1), RangeError);
  assert.throws(() => addItem({}, { ...item(), name: '' }, 1), TypeError);
});

test('totals handles several products independently', () => {
  const cart = {};
  addItem(cart, item(), 1);
  addItem(cart, item('Huile d\'olive · 25 cl', 11), 2);
  assert.deepEqual(totals(cart), { count: 3, total: 42 });
});

test('changeQuantity decrements and removes an item at zero, never below zero', () => {
  const cart = {};
  const name = item().name;
  addItem(cart, item(), 2);
  assert.equal(changeQuantity(cart, name, -1), 1);
  assert.equal(changeQuantity(cart, name, -1), 0);
  assert.equal(cart[name], undefined);
  assert.equal(changeQuantity(cart, name, -1), 0);
  assert.deepEqual(totals(cart), { count: 0, total: 0 });
});

/* ---------- Commande par e-mail (P0.4) : récapitulatif pur, sans envoi ---------- */

test('orderEmail builds a mailto with recap, total and gift message', () => {
  const cart = {};
  addItem(cart, item('Huile d\'olive · 25 cl', 11), 3);
  addItem(cart, item('Bidon d\'huile d\'olive · 2 L', 69), 1);
  const url = orderEmail(cart, { gift: true, giftMessage: 'Joyeux anniversaire' });
  assert.ok(url.startsWith('mailto:contact@ledomainedessens.fr?'), url);
  const u = new URL(url);
  assert.equal(u.searchParams.get('subject'), 'Commande — Le Domaine des Sens');
  const body = u.searchParams.get('body');
  assert.match(body, /3\s×\sHuile d'olive · 25\scl\s—\s33\s€/);
  assert.match(body, /1\s×\sBidon d'huile d'olive · 2\sL\s—\s69\s€/);
  assert.match(body, /Total\s:\s102\s€/);
  assert.match(body, /C'est un cadeau/);
  assert.match(body, /Joyeux anniversaire/);
});

test('orderEmail handles an empty cart and omits gift when not requested', () => {
  const url = orderEmail({});
  assert.ok(url.startsWith('mailto:contact@ledomainedessens.fr?'));
  const body = new URL(url).searchParams.get('body');
  assert.match(body, /aucun article/);
  assert.match(body, /Total\s:\s0\s€/);
  assert.doesNotMatch(body, /cadeau/);
});

test('orderEmail includes a gift note without a message when gift is checked but empty', () => {
  const cart = {};
  addItem(cart, item(), 1);
  const body = new URL(orderEmail(cart, { gift: true, giftMessage: '   ' })).searchParams.get('body');
  assert.match(body, /C'est un cadeau/);
  assert.doesNotMatch(body, /Message\s:/);
});
