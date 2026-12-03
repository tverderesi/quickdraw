const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const vm = require('node:vm');

const workflow = readFileSync(resolve(__dirname, '../.github/workflows/dependabot-patch.yml'), 'utf8');
const prefix = '          script: |\n';
assert.equal(workflow.split(prefix).length, 2);
const source = workflow.split(prefix)[1].split('\n').map((line) => line.slice(12)).join('\n');
const { singlePatch, manifestsProvePatch, gatedMerge } = vm.runInNewContext(
  source.replace(/\nawait gatedMerge\([^\n]+\);\s*$/, '') +
    '\n({ singlePatch, manifestsProvePatch, gatedMerge });',
  { URL, Buffer, setTimeout }
);
const BO = { login: 'dependabot[bot]', id: 49699333, type: 'Bot' };
const VF = { login: 'vercel[bot]', id: 35613825, type: 'Bot' };
const base = 'a'.repeat(40), head = 'b'.repeat(40);
const path = '.github/workflows/ci.yml';
const project = { id: 28, default_branch: 'master' };
const title = 'Bump sass from 1.62.1 to 1.62.2';
const meta = singlePatch(title);

function metadata() {
  const oldManifest = { name: 'quickdraw', version: '1.0.0', dependencies: { sass: '^1.62.1' }, scripts: { test: 'react-scripts test' } };
  const newManifest = structuredClone(oldManifest);
  const { scripts, ...root } = oldManifest;
  const pack = (version, letter) => ({
    version, resolved: 'https://registry.npmjs.org/sass/-/sass-' + version + '.tgz',
    integrity: 'sha512-' + letter.repeat(86) + '==', license: 'MIT'
  });
  const oldLock = { name: 'quickdraw', version: '1.0.0', lockfileVersion: 3, requires: true,
    packages: { '': structuredClone(root), 'node_modules/sass': pack('1.62.1', 'a'), 'node_modules/react': { version: '17.0.2' } }
  };
  const newLock = structuredClone(oldLock);
  newLock.packages['node_modules/sass'] = pack('1.62.2', 'b');
  return [oldManifest, newManifest, oldLock, newLock];
}

test('allows one direct locked patch while rejecting grouped, major, minor or prerelease titles', () => {
  assert.ok(meta);
  for (const v of ['Bump sass and react', 'Bump sass from 1.62.1 to 1.63.0', 'Bump sass from 1.62.1 to 2.0.0',
    'Bump sass from 1.62.1 to 1.62.2-beta', 'Bump sass from 1.62.1 to 1.62.0', 'Bump the minor-updates group with 1 update']) {
    assert.equal(singlePatch(v), null);
  }
  assert.equal(manifestsProvePatch(...metadata(), meta), true);
});

test('rejects manifest scripts, unrelated lock entries, moved declarations, and alternate registry', () => {
  const alterations = [
    ([, m]) => { m.scripts.test = 'true'; },
    ([,,, lock]) => { lock.packages['node_modules/react'].version = '17.0.3'; },
    ([,m]) => { m.dependencies = {}; m.devDependencies = { sass: '^1.62.2' }; },
    ([,,, lock]) => { lock.packages['node_modules/sass'].resolved = 'https://example.com/sass.tgz'; },
    ([,,, lock]) => { lock.packages['node_modules/sass'].dependencies = { react: '*' }; },
    ([,,, lock]) => { lock.lockfileVersion = 2; },
  ];
  for (const mutate of alterations) {
    const docs = metadata();
    mutate(docs);
    assert.equal(manifestsProvePatch(...docs, meta), false);
  }
});

test('can update a pinned direct range only to the exact evidenced patch', () => {
  const docs = metadata();
  docs[1].dependencies.sass = '^1.62.2';
  docs[3].packages[''].dependencies.sass = '^1.62.2';
  assert.equal(manifestsProvePatch(...docs, meta), true);
  docs[1].dependencies.sass = '^1.62.0';
  docs[3].packages[''].dependencies.sass = '^1.62.0';
  assert.equal(manifestsProvePatch(...docs, meta), false);
});

function fixture() {
  const branch = 'dependabot/npm_and_yarn/sass-1.62.2';
  const run = { id: 61, run_attempt: 1, head_sha: head, head_branch: branch, name: 'CI',
    event: 'pull_request', status: 'completed', conclusion: 'success', path, display_title: 'CI ' + base,
    workflow_id: 73, repository: project, head_repository: project, actor: BO, triggering_actor: BO, pull_requests: [] };
  const pr = { number: 42, state: 'open', draft: false, merged: false, mergeable: true, user: BO,
    base: { repo: project, ref: 'master', sha: base }, head: { repo: project, ref: branch, sha: head }, title, changed_files: 1 };
  const jobs = { total_count: 1, jobs: [{ name: 'validate', head_sha: head, run_id: 61, run_attempt: 1,
    status: 'completed', conclusion: 'success', steps: ['Validate the dependency merge policy', 'Install locked npm dependencies',
      'Run QuickDraw tests', 'Build QuickDraw'].map((name) => ({ name, status: 'completed', conclusion: 'success' })) }] };
  const commits = [{ sha: head, author: BO, committer: { login: 'web-flow', id: 19864447, type: 'User' },
    commit: { verification: { verified: true, reason: 'valid' } } }];
  const files = [{ filename: 'package-lock.json', status: 'modified' }];
  const v = { id: 71, state: 'success', context: 'Vercel', target_url: 'https://vercel.com/tverderesis-projects/quickdraw/Abc1Safe', creator: VF };
  const state = { run, latestRun: run, pr, commits, files, jobs, v, baseHead: base, mode: '100644', mergeRequests: [], notices: [],
    currentPR: pr, combined: { sha: head, state: 'success', statuses: [v] } };
  const docs = metadata();
  const wrap = (f) => async (p) => ({ data: f(p) });
  let reads = 0;
  const github = { rest: {
    actions: { getWorkflow: wrap(() => ({ id: 73, path, state: 'active' })), listJobsForWorkflowRunAttempt: wrap(() => state.jobs), getWorkflowRun: wrap(() => state.latestRun) },
    git: {
      getTree: wrap(({ tree_sha }) => ({ tree: ['package.json', 'package-lock.json'].map((path) => ({
        path, mode: state.mode, type: 'blob', sha: tree_sha + path
      })) })),
      getRef: wrap(() => ({ object: { sha: state.baseHead } })),
    },
    pulls: {
      list: wrap(() => [pr]),
      get: wrap(() => reads++ ? state.currentPR : pr),
      listCommits: wrap(() => state.commits),
      listFiles: wrap(() => state.files),
      merge: wrap((args) => { state.mergeRequests.push(args); return { merged: true }; }),
    },
    repos: {
      getContent: wrap(({ ref, path }) => {
        const d = path === 'package.json' ? (ref === base ? docs[0] : docs[1]) : (ref === base ? docs[2] : docs[3]);
        const bytes = Buffer.from(JSON.stringify(d));
        return { type: 'file', encoding: 'base64', size: bytes.length, sha: ref + path, content: bytes.toString('base64') };
      }),
      getCombinedStatusForRef: wrap(() => state.combined),
      listCommitStatusesForRef: wrap(() => [state.v]),
    },
  }};
  state.act = (live = true) => gatedMerge({ github, context: { eventName: 'workflow_run',
    repo: { owner: 'tverderesi', repo: 'quickdraw' },
    payload: { action: 'completed', repository: project, workflow_run: run } },
    core: { notice: (line) => state.notices.push(line) }, live, sleep: async () => {} });
  return state;
}

test('requests one squash merge only with the exact successful head', async () => {
  const f = fixture();
  await f.act();
  assert.equal(f.mergeRequests.length, 1);
  assert.equal(f.mergeRequests[0].sha, head);
  assert.equal(f.mergeRequests[0].pull_number, 42);
  assert.equal(f.mergeRequests[0].merge_method, 'squash');
});

test('a genuine eligible run stays dry when the repository has not opted in', async () => {
  const f = fixture();
  await f.act(false);
  assert.equal(f.mergeRequests.length, 0);
  assert.ok(f.notices.some((line) => line.startsWith('Dry run:')));
});

test('rejects wrong actor, fork, branch, unauthenticated commit, or non-dependency edits', async () => {
  const changes = [
    (f) => { f.run.actor = { ...BO, id: 1 }; },
    (f) => { f.run.head_repository = { id: 1 }; },
    (f) => { f.run.head_branch = 'not-dependabot'; },
    (f) => { f.commits[0].commit.verification.verified = false; },
    (f) => { f.files.push({ filename: '.github/workflows/ci.yml', status: 'modified' }); f.pr.changed_files = 2; },
  ];
  for (const mutate of changes) { const f = fixture(); mutate(f); await f.act(); assert.equal(f.mergeRequests.length, 0); }
});

test('rejects fake, skipped, failed, or stale externally verified checks', async () => {
  const changes = [
    (f) => { f.jobs.jobs[0].steps[2].conclusion = 'skipped'; },
    (f) => { f.jobs.jobs[0].run_attempt = 2; },
    (f) => { f.latestRun = { ...f.run, run_attempt: 2, status: 'in_progress' }; },
    (f) => { f.jobs.jobs[0].head_sha = base; },
    (f) => { f.v = { ...f.v, creator: { ...VF, id: 1 } }; },
    (f) => { f.combined = { sha: head, state: 'failure', statuses: [{ context: 'Vercel', state: 'failure' }] }; },
    (f) => { f.combined.sha = base; },
  ];
  for (const mutate of changes) { const f = fixture(); mutate(f); await f.act(); assert.equal(f.mergeRequests.length, 0); }
});

test('fails closed if PR head/base moves, the tested base is missing, or file is a symlink', async () => {
  for (const mutate of [
    (f) => { f.currentPR = { ...f.pr, head: { ...f.pr.head, sha: base } }; },
    (f) => { f.baseHead = head; },
    (f) => { f.run.display_title = 'CI'; },
  ]) { const f = fixture(); mutate(f); await f.act(); assert.equal(f.mergeRequests.length, 0); }
  const f = fixture();
  f.mode = '120000';
  await assert.rejects(f.act(), /not a regular tracked file/);
  assert.equal(f.mergeRequests.length, 0);
});
