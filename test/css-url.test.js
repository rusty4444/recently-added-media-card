'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const cardSource = fs.readFileSync(
  path.join(__dirname, '..', 'dist', 'recently-added-media-card.js'),
  'utf8'
);

test('background art uses a quoted CSS url()', () => {
  // Unquoted url(...) breaks on Kodi art paths such as "Movie (2020)".
  assert.doesNotMatch(cardSource, /backgroundImage\s*=\s*`url\(\$\{/);
});

test('cssUrl quotes and escapes the URL', () => {
  const context = {
    HTMLElement: class HTMLElement {},
    customElements: { define() {} },
    console,
    window: { customCards: [] },
  };
  vm.createContext(context);
  vm.runInContext(`${cardSource}\nglobalThis.cssUrlForTest = cssUrl;`, context);
  const cssUrl = context.cssUrlForTest;
  assert.equal(
    cssUrl('http://kodi/image/Movie%20(2020)%2Ffanart.jpg'),
    'url("http://kodi/image/Movie%20(2020)%2Ffanart.jpg")'
  );
  assert.equal(cssUrl('a"b\\c'), 'url("a\\"b\\\\c")');
  assert.equal(cssUrl('a\nb'), 'url("ab")');
});
