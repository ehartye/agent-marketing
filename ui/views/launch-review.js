import { $, esc, empty } from '../shared.js';
import { renderMarkdown } from '../markdown.js';
import { gotoButton, openAttr } from '../hub-shared.js';
import { subtreeIds } from './hierarchy.js';
import { reportParent } from './reports.js';

const reading = (title, markdown, download) => `<details class="saved-document review-reading" data-key="review:${esc(download)}" ${openAttr('review:' + download)}><summary>${esc(title)}</summary><div class="document-actions"><a class="button" href="${esc(download)}" download>Download (.md)</a></div><div class="report-body" tabindex="0" aria-label="${esc(title)}">${renderMarkdown(markdown)}</div></details>`;

// A reading surface for any project: it derives from existing documents and records,
// without deciding, selecting an asset, or interpreting a source as demand evidence.
export function reviewCards(workspace, selection = {}, plans = {}) {
  const projects = workspace.projects.filter(p => !selection.projectId || p.id === selection.projectId);
  const within = selection.initiativeId ? subtreeIds(workspace.initiatives, selection.initiativeId) : null;
  const shared = (workspace.reports ?? []).filter(r => !r.projectId);
  const sharedHtml = shared.length ? `<section class="review-project"><h2>Workspace research</h2>${shared.map(r => reading(r.title, r.markdown, '/api/document?' + new URLSearchParams({ kind: 'report', id: r.id }))).join('')}</section>` : '';
  const projectHtml = projects.map(p => {
    const own = rows => (rows ?? []).filter(r => r.projectId === p.id && (!within || within.has(r.initiativeId))),
      reports = (workspace.reports ?? []).filter(r => r.projectId === p.id && (!within || within.has(reportParent(r, workspace).initiativeId))), decisions = own(workspace.decisions).filter(d => ['open', 'deferred'].includes(d.status)),
      slots = own(workspace.assetSlots), initiatives = workspace.initiatives.filter(i => i.projectId === p.id && (!within || within.has(i.id))),
      gates = own(workspace.gates).toSorted((a, b) => (a.due ?? '9999').localeCompare(b.due ?? '9999')),
      candidates = (workspace.assets ?? []).filter(a => a.projectId === p.id && a.status === 'candidate' && slots.some(s => s.id === a.slotId)),
      load = plans[p.id]?.load;
    return `<article class="review-project" data-review-project="${esc(p.id)}">
      <div class="review-project-head"><div><p class="eyebrow">${esc(p.category)} · ${esc(p.stage)}</p><h2>${esc(p.name)}</h2><p>${esc(p.promise)}</p></div><button type="button" class="button" data-review-select="${esc(p.id)}">Focus this project</button></div>
      <p class="caption">${reports.length} reports · ${decisions.length} decisions open · ${candidates.length} candidate${candidates.length === 1 ? '' : 's'}${load ? ` · ${esc(load.totalHours)} h recorded${load.capacityMode === 'covered' ? ' · capacity covered' : ''}` : ''}</p>
      <div class="review-columns"><section><h3>Read the analysis and plan</h3>
        ${p.strategy ? reading('Project strategy', p.strategy.markdown, '/api/document?' + new URLSearchParams({ kind: 'strategy', id: p.id })) : '<p class="caption">No strategy saved.</p>'}
        ${reports.map(r => reading(r.title, r.markdown, '/api/document?' + new URLSearchParams({ kind: 'report', id: r.id }))).join('')}
        ${initiatives.filter(i => i.brief).map(i => reading(i.name, i.brief.markdown, '/api/document?' + new URLSearchParams({ kind: 'campaign', id: i.id }))).join('')}
      </section><section><h3>Review the choices</h3>${decisions.length ? decisions.map(d => `<p>${gotoButton('decision', d.id, d.title)} <span class="meta">${esc(d.needBy ?? 'No date')} · ${esc(d.status)}</span></p>`).join('') : '<p class="caption">No open choices recorded.</p>'}
        <h3>Compare collateral</h3>${slots.length ? slots.map(s => `<p>${gotoButton('slot', s.id, s.name)} <span class="meta">${esc(s.status)} · ${candidates.filter(a => a.slotId === s.id).length} candidates</span></p>`).join('') : '<p class="caption">No collateral slots recorded.</p>'}
        <details class="review-checks" data-key="review-checks:${esc(p.id)}" ${openAttr('review-checks:' + p.id)}><summary>Milestones and checks · ${gates.length}</summary>${gates.length ? `<ol class="review-milestones">${gates.map(g => `<li><span class="meta">${esc(g.due ?? 'Undated')} · ${esc(g.status)}</span>${gotoButton('gate', g.id, g.name)}</li>`).join('')}</ol>` : '<p class="caption">No gates recorded.</p>'}</details>
      </section></div></article>`;
  }).join('');
  return sharedHtml + projectHtml || empty('Choose a project with saved research, a plan or collateral to review.');
}

export function renderLaunchReview({ workspace, selection, plans, plan }) {
  const el = $('launch-review-body');
  if (el) el.innerHTML = reviewCards(workspace, selection, plans ?? (plan ? { [plan.projectId]: plan } : {}));
}
