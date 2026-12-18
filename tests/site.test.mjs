import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access, stat } from 'node:fs/promises';
import { buildConsultationEmail } from '../src/consultation-email.ts';

const content = JSON.parse(await readFile(new URL('../src/site-content.json', import.meta.url), 'utf8'));

test('consultation draft targets the approved address and preserves encoded visitor content', () => {
  const request = {
    name: ' Preview & Visitor ',
    email: 'visitor@example.com',
    topic: 'Asset Management',
    message: ' Goals & priorities?\nRetirement + business = one plan. ',
  };
  const href = buildConsultationEmail(content.brand.email, request);
  assert.equal(href.split('?')[0], 'mailto:george.case@prudential.com');
  const parameters = new URLSearchParams(href.split('?')[1]);
  assert.equal(parameters.get('subject'), 'Consultation Request - Provident Legacy Partners');
  assert.equal(parameters.get('body'), `Name: Preview & Visitor\nEmail: visitor@example.com\nArea of interest: Asset Management\n\nGoals & priorities?\nRetirement + business = one plan.`);
  assert.equal([...parameters].length, 2);
});

test('incomplete requests and malformed recipient configuration fail explicitly', () => {
  const request = { name: 'Visitor', email: 'visitor@example.com', topic: 'Business Planning', message: '' };
  assert.throws(() => buildConsultationEmail('bad?bcc=other@example.com', request), /recipient/);
  for (const field of ['name', 'email', 'topic']) {
    assert.throws(() => buildConsultationEmail(content.brand.email, { ...request, [field]: ' ' }), /required/);
  }
});

test('four planning categories, three videos, and local fallback assets are configured', async () => {
  assert.deepEqual(content.categories.map(category => category.name), [
    'Risk Management', 'Financial Planning', 'Business Planning', 'Asset Management',
  ]);
  assert.equal(new Set(content.categories.map(category => category.id)).size, content.categories.length);
  for (const category of content.categories) assert.match(category.id, /^[a-z]+(?:-[a-z]+)*$/);
  assert.equal(content.strategy.videos.length, 3);
  assert.equal(content.strategy.videos[0].src, '/assets/video1.mp4');
  assert.ok((await stat(new URL('../public/assets/video1.mp4', import.meta.url))).size < 25 * 1024 * 1024);
  assert.deepEqual(content.strategy.videos.slice(1).map(video => video.src), ['', '']);
  const assets = [
    content.hero.poster, content.hero.video, content.principles.image,
    content.closing.image, ...content.strategy.videos.flatMap(video => [video.src, video.poster]).filter(Boolean),
    ...content.team.members.flatMap(member => [member.image, member.certificate]).filter(Boolean),
    ...content.footer.socialLinks.map(link => link.icon),
  ];
  for (const asset of assets) {
    assert.match(asset, /^\/assets\/[\w.-]+$/);
    await access(new URL(`../public${asset}`, import.meta.url));
  }
});

test('planning categories provide characteristics, review frequency, and cost disclosures', () => {
  for (const category of content.categories) {
    assert.ok(category.characteristics.length > 0, `${category.name} needs characteristics`);
    assert.ok(category.characteristics.every(item => item.trim()), `${category.name} has an empty characteristic`);
    assert.ok(category.frequency.trim(), `${category.name} needs a review frequency`);
    assert.ok(category.cost.trim(), `${category.name} needs a cost disclosure`);
  }
  assert.match(content.categories.find(category => category.name === 'Risk Management').cost, /commissions.*sales/i);
});

test('team profiles show George’s approved credentials and Andrew’s staff role', () => {
  const [george, andrew] = content.team.members;
  assert.equal(`${george.name} ${george.credentials}`, 'George Case CFP® ChFC®');
  assert.equal(george.cfpId, '620726');
  assert.equal(george.certificate, '/assets/cfpcert.png');
  assert.equal(content.principles.image, george.image);
  assert.equal(andrew.name, 'Andrew Di Pardo');
  assert.equal(andrew.role, 'Client Support Specialist');
});

test('bonded theme pairs satisfy WCAG AA for normal text', async () => {
  const css = await readFile(new URL('../src/style.css', import.meta.url), 'utf8');
  const token = name => {
    const match = css.match(new RegExp(`--color-${name}:\\s*(#[a-f0-9]{6});`, 'i'));
    assert.ok(match, `Missing ${name} token`);
    return match[1];
  };
  const luminance = hex => {
    const values = hex.slice(1).match(/../g).map(value => parseInt(value, 16) / 255)
      .map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
  };
  const ratio = (a, b) => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05);
  for (const [fg, bg] of [
    ['#ffffff', token('navy')], [token('navy'), token('carolina')],
    [token('gold'), token('navy')], [token('navy'), token('gold')],
    [token('navy'), token('paper')], [token('navy'), token('mist')],
    [token('navy'), token('planning-card')],
  ]) assert.ok(ratio(fg, bg) >= 4.5, `${fg}/${bg} must reach 4.5:1`);
});

test('pale blue is universal across theme surfaces and replaces the original brand blue', async () => {
  const css = await readFile(new URL('../src/style.css', import.meta.url), 'utf8');
  for (const token of ['carolina', 'mist', 'base-200', 'secondary']) {
    assert.match(css, new RegExp(`--color-${token}:\\s*#edf5fb;`));
  }
  const files = ['src/style.css', 'public/assets/ocean.svg', 'public/assets/portrait.svg',
    'public/assets/whiteboard.svg', 'public/assets/mountains.svg'];
  for (const file of files) {
    const source = await readFile(new URL(`../${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /#4b9cd3/i, `${file} retains the old brand blue`);
  }
});

test('meeting draft preserves approved audiences, process structure and consultation reassurance', () => {
  assert.equal(content.hero.title, 'Your financial life. One connected plan.');
  assert.ok(content.hero.supporting.length > 0);
  assert.deepEqual(content.audiences.items.map(item => item.title), [
    'Business Owners', 'Successful Professionals & Families', 'People Nearing Retirement',
  ]);
  assert.deepEqual(content.principles.items.map(item => item.title), [
    'Understand Your Priorities', 'Map Your Financial Picture',
    'Build a Coordinated Strategy', 'Review and Adapt',
  ]);
  assert.match(content.consultation.reassurance, /no fee and zero obligation/);
  assert.equal(content.consultation.expectations.length, 5);
  assert.match(content.consultation.placeholderNote, /George’s current guidance/);
});

test('first consultation points use visitor-focused language and retain George’s key details', () => {
  const copy = content.consultation.expectations.join(' ');
  assert.doesNotMatch(copy, /\bI\b|\bmy\b/i);
  for (const detail of ['90 minutes', 'both spouses', 'income, debt, cash on hand', 'whiteboard concepts', 'one or two practical ideas']) {
    assert.ok(copy.includes(detail), `Consultation copy should retain “${detail}”.`);
  }
});

test('footer disclaimer includes supplied disclosure paragraphs and secure reference links', () => {
  const paragraphs = content.footer.disclaimer;
  const links = paragraphs.flatMap(paragraph => paragraph.filter(part => 'href' in part).map(part => part.href));
  assert.equal(paragraphs.length, 7);
  assert.deepEqual(links, [
    'https://www.lpl.com/lpl-enterprise.html',
    'https://brokercheck.finra.org/',
    'https://www.finra.org/',
    'https://www.sipc.org/',
  ]);
  assert.ok(paragraphs.flat().some(part => part.text.includes('The Million Dollar Round Table')));
});
