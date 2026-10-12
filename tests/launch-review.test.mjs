import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ledger } from './fixtures.mjs';
import { plan, advise } from '../src/analysis.mjs';
import { validateWorkspace, workspaceWarnings } from '../src/schema.mjs';
import { channelGuide } from '../src/stages.mjs';

test('covered capacity retains effort and product blockers without workload warnings', () => {
  const w = ledger();
  w.projects[0] = { ...w.projects[0], capacityMode: 'covered', releaseRoute: 'steam-first' };
  w.initiatives[0] = { ...w.initiatives[0], status: 'planned', hours: 100 };
  validateWorkspace(w);
  assert.deepEqual(workspaceWarnings(w), []);
  const p = plan(w, 'game');
  assert.equal(p.load.totalHours, 100);
  assert.equal(p.load.capacityMode, 'covered');
  assert.equal(p.summary.overCapWeeks, 0);
  assert.ok(p.load.weeks.some(x => x.hours > 3));
  assert.ok(!advise(w, 'game').some(x => /over.*cap/i.test(x.title)));
  const advice = advise(w, 'game').map(x => x.next).join(' ');
  assert.doesNotMatch(advice, /free.*before.*paid|Prefer a venue that is free|Start on a venue that is free/);
  assert.match(advice, /Steam/);
});

test('launch review keeps project documents and candidate choices reachable and escapes content', async () => {
  const mod = await import('../ui/views/launch-review.js').catch(() => ({}));
  assert.equal(typeof mod.reviewCards, 'function', 'a reusable review view must exist');
  const w = ledger();
  w.reports = [{ id: 'analysis', projectId: 'game', title: '<Market>', kind: 'research', markdown: '# Checked analysis', updatedAt: '2026-10-12T12:00:00Z' }];
  w.decisions = [{ id: 'name', projectId: 'game', title: 'Name choice', status: 'open' }];
  w.assetSlots = [{ id: 'capsule', projectId: 'game', name: 'Capsule', status: 'open' }];
  w.assets = [{ id: 'candidate', projectId: 'game', slotId: 'capsule', status: 'candidate' }];
  const html = mod.reviewCards(w, { projectId: 'game' }, { game: plan(w, 'game') });
  assert.match(html, /Checked analysis/);
  assert.match(html, /&lt;Market&gt;/);
  assert.match(html, /data-goto="decision:name"/);
  assert.match(html, /data-goto="slot:capsule"/);
  assert.match(html, /1 candidate/);
  assert.equal(mod.reviewCards(w, { projectId: 'missing' }, {} ).includes('Orbit Garden'), false);
  const page = readFileSync('ui/index.html', 'utf8');
  assert.match(page, /data-tab="launch-review"/);
});

test('initiative review includes the selected initiative campaign brief', async () => {
  const { reviewCards } = await import('../ui/views/launch-review.js');
  const w = ledger();
  w.initiatives[0].brief = { markdown: '# Selected campaign proof', updatedAt: '2026-10-12T12:00:00Z' };
  w.gates = [{ id: 'proof', projectId: 'game', initiativeId: 'video', name: 'Check proof', status: 'open' }];
  w.reports = [{ id: 'via-proof', projectId: 'game', gateId: 'proof', title: 'Linked proof report', markdown: '# Inherited proof', updatedAt: '2026-10-12T12:00:00Z' }];
  assert.match(reviewCards(w, { projectId: 'game', initiativeId: 'video' }), /Selected campaign proof/);
  assert.match(reviewCards(w, { projectId: 'game', initiativeId: 'video' }), /Inherited proof/);
});

test('Steam route never tells a launched game to remain unreleased', () => {
  const p = { ...ledger().projects[0], releaseRoute: 'steam-first', stage: 'launched' };
  assert.doesNotMatch(JSON.stringify(channelGuide(p)), /unreleased|Coming Soon/);
});

test('workspace research remains readable without creating a project', async () => {
  const { reviewCards } = await import('../ui/views/launch-review.js');
  const w = ledger();
  w.projects = [];
  w.reports = [{ id: 'studio-research', title: 'Service market study', markdown: '# Customer task evidence', updatedAt: '2026-10-12T12:00:00Z' }];
  assert.match(reviewCards(w), /Customer task evidence/);
});
