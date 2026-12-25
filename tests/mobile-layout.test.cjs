const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const html = fs.readFileSync('src/index.template.html', 'utf8');
const helpStart = html.lastIndexOf('<dialog', html.indexOf('id="helpDialog"'));
const help = html.slice(helpStart, html.indexOf('</dialog>', helpStart));
test('desktop footer contains the version, MIT notice and repository, not editor controls', () => {
  const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)[1];
  assert.match(footer, /id="footerVersion"/);
  assert.match(footer, /(?:MIT License|<!--BK:LICENSE-->)/);
  assert.match(footer, /href="https:\/\/github\.com\/ttomohisa\/htmlapps-pixel-animation-studio"/);
  assert.doesNotMatch(footer, /data-mobile-page-button/);
});
test('the final About section has a single version, UTC timestamp and full app license', () => {
  for (const id of ['buildVersion', 'builtAt', 'appLicenseText']) {
    assert.equal(html.split('id="' + id + '"').length - 1, 1, id + ' unique');
    assert.ok(help.includes('id="' + id + '"'), id + ' in Help');
  }
  assert.match(help, /<details data-bk-about class="[^"]*help-build[^"]*"[\s\S]*<\/details>\s*<!-- APP:HELP:END -->\s*<\/div>\s*<\/div>\s*$/);
  const license = fs.readFileSync('LICENSE', 'utf8').replace(/\r\n/g, '\n').trim();
  const shown = help.match(/<pre\b[^>]*id="appLicenseText"[^>]*>([\s\S]*?)<\/pre>/);
  assert.ok(shown, 'MIT terms are embedded offline');
  assert.equal(shown[1].replace(/\r\n/g, '\n').trim(), license);
});
test('keyboard activation inside Help cannot trigger backdrop dismissal', () => {
  assert.match(html, /helpDialog\.addEventListener\('click',\s*event\s*=>\s*\{\s*if\s*\(event\.target\s*!==\s*helpDialog\)\s*return;/);
});
test('the existing Japanese and English privacy badge remains canonical', () => {
  assert.match(html, /localBadge:\s*'完全ローカル処理'/);
  assert.match(html, /localBadge:\s*'Fully local processing'/);
});

test('the footer identifies the main license', () => {
  const dir = require('node:path').join(__dirname, '..');
  const read = f => require('node:fs').readFileSync(require('node:path').join(dir,f), 'utf8');
  assert.equal(JSON.parse(read('src/app-info.json')).license, 'MIT License');
  const footer = read('src/index.template.html').match(/<footer\b[\s\S]*?<\/footer>/)[0];
  assert.ok(footer.includes('<!--BK:LICENSE-->') || footer.includes('MIT License'));
  assert.ok(read('LICENSE').includes('MIT License'));
});
