const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { validateSemanticBundle } = require('../scripts/data/semantic-validation.cjs');

const root = path.join(__dirname, '..');

test('Viva canonical assets preserve the Shotguns contract and omit transaction data', () => {
  const shotguns = JSON.parse(fs.readFileSync(path.join(root, 'assets/Shotguns.json'), 'utf8'));
  assert.equal(shotguns.length, 174);
  assert.equal(shotguns.filter(row => row.completed).length, 164);
  assert.equal(shotguns.filter(row => !row.completed).length, 10);
  assert.deepEqual(shotguns.filter(row => !row.completed).map(row => row.owner).sort(),
    ['Leah', 'Leah', 'Leah', 'Marian', 'Mino', 'Wei', 'Will', 'Will', 'Will', 'Will']);
  assert.deepEqual(shotguns.filter(row => row.week === 9 && row.cause.startsWith('Started player:'))
    .map(row => [row.owner, row.cause, row.due_date]).sort(), [
    ['Leah', 'Started player: Patriots D/ST (-5 points)', '2026-11-12'],
    ['Marian', 'Started player: Ladd McConkey (0 points)', '2026-11-12'],
    ['Mino', 'Started player: George Pickens (0 points)', '2026-11-12'],
    ['Will', 'Started player: Adonai Mitchell (0 points)', '2026-11-12'],
  ]);
  assert.equal(shotguns.filter(row => row.week === 9 && row.cause.startsWith('Carryover:')).length, 0);
  assert.deepEqual(shotguns.filter(row => row.week === 10 && row.cause.startsWith('Started player:'))
    .map(row => [row.owner, row.cause, row.due_date, row.completed]).sort(), [
    ['Joe', 'Started player: Omar Cooper Jr. (0 points)', '2026-11-19', true],
    ['Leah', 'Started player: Patriots D/ST (-2 points)', '2026-11-19', false],
    ['Mino', 'Started player: David Montgomery (0 points)', '2026-11-19', true],
    ['Wei', 'Started player: Jordan Addison (0 points)', '2026-11-19', true],
  ]);
  for (const [id, mediaKey] of Object.entries({
    'shotgun-joe-2026-11-15-week-10-player-4723820': 'Joe/IMG_2650.mov',
    'shotgun-wei-2026-11-15-week-10-player-4429205': 'Wei/IMG_7856.mov',
    'shotgun-mino-2026-11-08-week-9-player-4426354': 'Mino/IMG_5320.mov',
    'shotgun-leah-2026-11-08-week-9-player-16017': 'Leah/IMG_5320.mov',
    'shotgun-mino-2026-11-15-week-10-player-4035538': 'Mino/IMG_5376.mov',
    'shotgun-marian-2026-11-08-week-9-player-4612826': 'Marian/IMG_6409.mov',
    'shotgun-will-2026-11-08-week-9-player-4597500': 'Will/IMG_7179.mov',
    'shotgun-will-2026-11-12-week-10-carryover': 'Will/IMG_7180.MOV',
    'shotgun-joe-2026-11-22-week-11-player-3128429': 'Joe/IMG_2657.mov',
    'shotgun-malcolm-2026-11-22-week-11-player-4697815': 'Malcolm/IMG_6504.mov',
    'shotgun-malcolm-2026-11-26-week-12-carryover-rachaad-white': 'Malcolm/IMG_6611.mov',
  })) assert.ok(shotguns.some(row => row.id === id && row.completed && row.media_key === mediaKey));
  assert.equal(shotguns.some(row => row.id === 'shotgun-mino-2026-11-12-week-10-carryover'), false);
  assert.deepEqual(shotguns.find(row => row.id === 'shotgun-kylie-2026-11-19-commissioner-redo'), {
    id: 'shotgun-kylie-2026-11-19-commissioner-redo', owner: 'Kylie', week: null,
    date: '2026-11-19', due_date: null,
    cause: 'Redo required by Malcolm: Previous shotgun deemed invalid',
    completed: true, media_key: 'Kylie/IMG_3186.mov',
  });
  assert.equal(shotguns.filter(row => row.media_key === 'Kylie/IMG_3186.mov').length, 1);
  assert.deepEqual(shotguns.find(row => row.id === 'shotgun-malcolm-2026-11-30-inferred-redo'), {
    id: 'shotgun-malcolm-2026-11-30-inferred-redo', owner: 'Malcolm', week: null,
    date: '2026-11-30', due_date: null,
    cause: 'Redo inferred: Follow-up to Week 12 Rachaad White carryover (cause unconfirmed)',
    completed: true, media_key: 'Malcolm/IMG_6613.mov',
  });
  assert.deepEqual(shotguns.filter(row => row.week === 12 && row.cause.startsWith('Started player:'))
    .map(row => [row.owner, row.cause, row.completed]).sort(), [
    ['Marian', 'Started player: Ryan Flournoy (0 points)', false],
    ['Mino', 'Started player: Colston Loveland (-0.5 points)', false],
    ['Wei', 'Started player: Lions D/ST (0 points)', false],
  ]);
  assert.deepEqual(shotguns.filter(row => row.week === 8 && !row.completed && row.cause.startsWith('Started player:'))
    .map(row => row.owner), []);
  for (const [id, mediaKey] of Object.entries({
    'shotgun-erin-2026-10-29-week-8-carryover': 'Erin/IMG_0340.mov',
    'shotgun-erin-2026-11-01-week-8-player-16033': 'Erin/IMG_0341.mov',
    'shotgun-leah-2026-11-01-week-8-player-4428718': 'Leah/IMG_8049.mov',
  })) assert.ok(shotguns.some(row => row.id === id && row.completed && row.media_key === mediaKey));
  assert.ok(shotguns.some(row => row.id === 'shotgun-erin-2026-10-29-week-8-carryover'
    && row.date === '2026-10-29' && row.due_date === '2026-11-05'));
  assert.deepEqual(shotguns.filter(row => row.date === '2026-10-25' && row.week === 7)
    .map(row => row.owner).sort(), ['Erin', 'Kylie', 'Leah', 'Mino', 'Seth', 'Wei']);
  assert.ok(shotguns.some(row => row.owner === 'Joe' && row.week === 1 && row.completed
    && row.cause === 'Started player: Rams D/ST (0 points)' && row.media_key === 'Joe/IMG_2573.mov'));
  assert.ok(shotguns.some(row => row.id === 'shotgun-kylie-2026-10-11-week-5-player-16003'
    && row.completed && row.media_key === 'Kylie/2026-10-15.mov'));
  assert.ok(shotguns.some(row => row.id === 'shotgun-mino-2026-10-11-week-5-player-16006'
    && row.completed && row.media_key === 'Mino/2026-10-15.mp4'));
  assert.ok(shotguns.some(row => row.id === 'shotgun-erin-2026-10-11-week-5-player-17427'
    && row.completed && row.media_key === 'Erin/2026-10-15.mp4'));
  assert.ok(shotguns.some(row => row.id === 'shotgun-erin-2026-10-11-week-5-player-4431492'
    && row.completed && row.media_key === 'Erin/2026-10-15-second.mp4'));
  assert.ok(shotguns.some(row => row.id === 'shotgun-dulberger-2026-10-11-week-5-player-16023'
    && row.completed && row.media_key === 'Dulberger/2026-10-15.mp4'));
  for (const [id, mediaKey] of Object.entries({
    'shotgun-joe-2026-10-18-week-6-player-16030': 'Joe/2026-10-22-week-6.mp4',
    'shotgun-leah-2026-10-18-week-6-player-4696981': 'Leah/2026-10-22-week-6.mp4',
    'shotgun-seth-2026-10-18-week-6-player-16021': 'Seth/2026-10-21-week-6.mp4',
    'shotgun-wei-2026-10-18-week-6-player-4685702': 'Wei/2026-10-21-week-6.mp4',
    'shotgun-will-2026-10-18-week-6-player-3929645': 'Will/2026-10-18-week-6.mp4',
    'shotgun-wei-2026-10-11-week-5-player-3916387': 'Wei/2026-10-16-week-5.mp4',
  })) assert.ok(shotguns.some(row => row.id === id && row.completed && row.media_key === mediaKey));
  for (const [id, mediaKey] of Object.entries({
    'shotgun-marian-2026-10-18-week-6-player-16034': 'Marian/IMG_6298.mov',
    'shotgun-wei-2026-10-25-week-7-player-16029': 'Wei/IMG_7752.mov',
    'shotgun-kylie-2026-10-25-week-7-player-16034': 'Kylie/IMG_3095.mov',
    'shotgun-leah-2026-10-25-week-7-player-16012': 'Leah/IMG_7881.mov',
    'shotgun-seth-2026-10-25-week-7-player-16021': 'Seth/IMG_1376.mov',
    'shotgun-mino-2026-10-25-week-7-player-16010': 'Mino/IMG_5081.mov',
    'shotgun-joe-2026-11-01-week-8-player-4429615': 'Joe/IMG_2624.mov',
    'shotgun-will-2026-11-01-week-8-player-4567104': 'Will/Calderwood.mov',
    'shotgun-will-2026-11-01-week-8-player-4723820': 'Will/IMG_7137.mov',
  })) assert.ok(shotguns.some(row => row.id === id && row.completed && row.media_key === mediaKey));
  for (const [id, mediaKey] of Object.entries({
    'shotgun-wei-2026-11-01-week-8-player-3916387': 'Wei/IMG_7795.mov',
    'shotgun-seth-2026-11-01-week-8-player-4608810': 'Seth/IMG_1416.mov',
    'shotgun-erin-2026-10-25-week-7-player-16033': 'Erin/IMG_0338.mov',
    'shotgun-marian-2026-10-22-week-7-carryover': 'Marian/IMG_6340.mov',
    'shotgun-marian-2026-10-29-week-8-carryover': 'Marian/IMG_6347.mov',
    'shotgun-malcolm-2026-11-01-week-8-player-16007': 'Malcolm/IMG_6226.mov',
  })) {
    assert.ok(shotguns.some(row => row.id === id && row.completed && row.media_key === mediaKey));
  }
  assert.equal(shotguns.filter(row => row.media_key === 'Marian/IMG_6298.mov').length, 1);
  assert.deepEqual(shotguns.filter(row => row.owner === 'Marian' && row.completed && row.cause.startsWith('Carryover:'))
    .map(row => [row.owner, row.week, row.date, row.due_date]), [
    ['Marian', 7, '2026-10-22', '2026-10-29'],
    ['Marian', 8, '2026-10-29', '2026-11-05'],
  ]);
  assert.deepEqual(
    [4, 5].map(week => shotguns.filter(row => row.week === week && row.cause.startsWith('Started player:')).length),
    [8, 9],
  );
  assert.ok(shotguns.some(row => row.owner === 'Taylor' && row.week === 5 && row.completed
    && row.cause.includes('Brian Thomas Jr.') && row.media_key === 'Taylor/2026-10-12-week-5-brian-thomas-jr.mov'));
  assert.ok(shotguns.some(row => row.owner === 'Taylor' && row.week === 5 && row.completed
    && row.cause.includes('Stefon Diggs') && row.media_key === 'Taylor/2026-10-12-week-5-second-shotgun.mov'));
  assert.ok(shotguns.some(row => row.owner === 'Malcolm' && row.week === 4 && row.completed
    && row.cause.includes('Broncos D/ST') && row.media_key === 'Malcolm/2026-10-11-week-4-broncos-dst.mov'));
  assert.ok(shotguns.some(row => row.owner === 'Malcolm' && row.week === 5 && row.completed
    && row.cause.includes('Week 4 Broncos D/ST missed Oct 8 deadline') && row.due_date === '2026-10-15'));
  assert.ok(shotguns.some(row => row.owner === 'Malcolm' && row.week === 5 && row.completed
    && row.cause.includes('Week 4 Rachaad White missed Oct 8 deadline') && row.due_date === '2026-10-15'));
  assert.ok(shotguns.some(row => row.owner === 'Will' && row.week === 5 && row.completed && row.cause.includes('Oronde Gadsden')));
  assert.ok(shotguns.filter(row => [4, 5].includes(row.week) && row.cause.startsWith('Started player:'))
    .every(row => row.date === (row.week === 4 ? '2026-10-04' : '2026-10-11')));
  assert.equal(new Set(shotguns.map(row => row.id)).size, shotguns.length);
  assert.ok(shotguns.every(row => Object.hasOwn(row, 'media_key')));
  assert.deepEqual(
    shotguns.filter(row => row.date.startsWith('2026-') && [2, 3].includes(row.week) && row.cause.startsWith('Started player:'))
      .map(row => `${row.week}:${row.owner}:${row.cause}`).sort(),
    [
      '2:Erin:Started player: Marvin Harrison Jr. (0 points)',
      '2:Joe:Started player: DJ Moore (-0.1 points)',
      '2:Mino:Started player: Puka Nacua (0 points)',
      '2:Wei:Started player: Lions D/ST (-4 points); completed Oct 1 as carryover',
      '3:Leah:Started player: 49ers D/ST (0 points)',
      '3:Seth:Started player: Eagles D/ST (-2 points)',
    ],
  );
  assert.deepEqual(
    shotguns.filter(row => row.owner === 'Wei' && row.completed && row.cause.startsWith('Carryover:'))
      .map(row => [row.week, row.date, row.due_date, row.media_key]),
    [[3, '2026-09-24', '2026-10-01', 'Wei/2026-10-02-week-3-carryover.mov'],
      [4, '2026-10-01', '2026-10-08', 'Wei/2026-10-03-week-4-carryover.mov']],
  );
  assert.equal(fs.existsSync(path.join(root, 'assets/TransactionHistory.json')), false);
  assert.equal(fs.existsSync(path.join(root, 'src/features/transactions')), false);
});
test('Viva navigation and runtime sources have no Transactions destination', () => {
  const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const navigation = fs.readFileSync(path.join(root, 'src/app/feature-navigation.ts'), 'utf8');
  const registry = fs.readFileSync(path.join(root, 'src/app/feature-registry.ts'), 'utf8');
  assert.match(index, /Shotguns/);
  assert.doesNotMatch(index, /Transactions/);
  assert.match(navigation, /shotguns/);
  assert.doesNotMatch(navigation, /transactions/i);
  assert.match(registry, /shotguns-controller/);
  assert.doesNotMatch(registry, /transactions/i);
});

test('semantic validation rejects owners outside the typed Viva owner contract', () => {
  const result = validateSemanticBundle({
    H2H: [{ season: 2025, date: '2025-01-01', teamA: 'Intruder', teamB: 'Joe', scoreA: 90, scoreB: 80, week: 1, round: '', type: 'Regular' }],
    SeasonSummary: [
      { season: 2025, owner: 'Intruder', wins: 1, losses: 0, ties: 0, finish: 1, points_for: 90, points_against: 80, champion: true, saunders: false },
      { season: 2025, owner: 'Joe', wins: 0, losses: 1, ties: 0, finish: 2, points_for: 80, points_against: 90, champion: false, saunders: true },
    ],
    Rivalries: [],
    CurrentSeason: null,
    Shotguns: [],
  }, { root });
  assert.match(result.errors.join('\n'), /OWNER_UNCONFIGURED/);
  assert.match(result.errors.join('\n'), /Intruder/);
});

test('Shotguns validation accepts an active current-season owner without historical results', () => {
  const result = validateSemanticBundle({
    H2H: [], SeasonSummary: [], Rivalries: [],
    CurrentSeason: {
      season: 2026,
      teams: [{ roster_id: 7, owner: 'Will' }],
      games: [],
      playoff_rules: { playoff_slots: 0, bye_slots: 0, saunders_slots: 0, regular_season_max_week: 14 },
      regular_season_max_week: 14,
    },
    Shotguns: [{ id: 'shotgun-will-2026-10-11-week-5-player-4595342', owner: 'Will', week: 5,
      date: '2026-10-11', due_date: null, cause: 'Started player: Oronde Gadsden (0 points)',
      completed: false, media_key: null }],
  }, { root });
  assert.deepEqual(result.errors, []);
});

test('Shotguns validation rejects a configured owner absent from both historical and current seasons', () => {
  const result = validateSemanticBundle({
    H2H: [], SeasonSummary: [], Rivalries: [], CurrentSeason: null,
    Shotguns: [{ id: 'shotgun-will-unmapped-season', owner: 'Will', week: 5,
      date: '2026-10-11', due_date: null, cause: 'Started player: Oronde Gadsden (0 points)',
      completed: false, media_key: null }],
  }, { root });
  assert.match(result.errors.join('\n'), /SHOTGUN_UNKNOWN_OWNER.*Will/);
  assert.doesNotMatch(result.errors.join('\n'), /OWNER_UNCONFIGURED/);
});
