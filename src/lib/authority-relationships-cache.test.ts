import assert from 'node:assert/strict';
import { beforeEach, afterEach, describe, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  rpcCalls: [] as any[],
  hydrated: [] as string[],
  rpc: async (_args: any): Promise<any> => ({ data: [], error: null }),
  billCaption: 'Initial bill caption',
  articleReady: true,
}));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: (name: string, args: any) => {
      state.rpcCalls.push([name, args]);
      return state.rpc(args);
    },
    from: (table: string) => {
      state.hydrated.push(table);
      return { select: () => ({ in: async () => ({
        data: table === 'bills'
          ? [{ id: 'bill-id', bill_identifier: 'HB 8', caption: state.billCaption, current_status_label: 'Filed' }]
          : [{ id: 'article-id', title: 'Reader story', slug: 'reader-story', ready: state.articleReady }],
        error: null,
      }) }) };
    },
  },
}));
vi.mock('@/lib/bill-public-path', () => ({ billSearchPath: () => '/bills#bill=89-r-hb-8' }));
vi.mock('@/lib/authority-entity', () => ({ isAuthorityEntityType: () => false }));
vi.mock('@/lib/authority-entity-paths', () => ({ authorityEntityPath: () => '/unused' }));
vi.mock('@/lib/public-article-readiness', () => ({ isPublicArticleReady: (row: any) => row.ready }));
vi.mock('@/lib/ktr-search-ownership', () => ({ isKeepTxRedSearchOwnedStory: () => true }));

let getRelatedAuthorityContent: typeof import('./authority-relationships').getRelatedAuthorityContent;
const edges = [
  { target_type: 'bill', target_key: 'bill-id', relationship_type: 'author', score: 40 },
  { target_type: 'article', target_key: 'article-id', relationship_type: 'related', score: 30 },
  { target_type: 'subject', target_key: 'water-policy', relationship_type: 'related', score: 20 },
];
beforeEach(async () => {
  vi.resetModules();
  vi.useFakeTimers();
  vi.setSystemTime(100_000);
  state.rpcCalls = [];
  state.hydrated = [];
  state.rpc = async () => ({ data: edges, error: null });
  state.billCaption = 'Initial bill caption';
  state.articleReady = true;
  ({ getRelatedAuthorityContent } = await import('./authority-relationships'));
});
afterEach(() => vi.useRealTimers());

describe('public authority graph edge cache', () => {
  it('coalesces identical graph reads but rehydrates current reader data every time', async () => {
    const [a, b] = await Promise.all([
      getRelatedAuthorityContent('government', 'state-comptroller'),
      getRelatedAuthorityContent('government', 'state-comptroller'),
    ]);
    assert.deepEqual(a, b);
    assert.deepEqual(a.map((item) => item.type), ['bill','article','subject']);
    assert.deepEqual(state.rpcCalls, [['related_authority_content', {p_source_type:'government',p_source_key:'state-comptroller',p_limit:12}]]);
    assert.equal(state.hydrated.length, 4);
    state.billCaption = 'Fresh bill caption';
    state.articleReady = false;
    const c = await getRelatedAuthorityContent('government', 'state-comptroller');
    assert.equal(state.rpcCalls.length, 1);
    assert.equal(state.hydrated.length, 6);
    assert.deepEqual(c.map((item) => item.type), ['bill','subject']);
    assert.equal(c[0].title, 'HB 8: Fresh bill caption');
  });
  it('expires exactly at 60 seconds and keeps type, key and limit separate', async () => {
    await getRelatedAuthorityContent('committee', 'same-key', 12);
    vi.setSystemTime(159_999);
    await getRelatedAuthorityContent('committee', 'same-key', 12);
    assert.equal(state.rpcCalls.length, 1);
    await getRelatedAuthorityContent('committee', 'same-key', 13);
    await getRelatedAuthorityContent('government', 'same-key', 12);
    await getRelatedAuthorityContent('committee', 'other-key', 12);
    assert.equal(state.rpcCalls.length, 4);
    vi.setSystemTime(160_000);
    state.rpc = async () => ({ data: [edges[2]], error: null });
    const changed = await getRelatedAuthorityContent('committee', 'same-key', 12);
    assert.equal(state.rpcCalls.length, 5);
    assert.deepEqual(changed.map((item) => item.type), ['subject']);
  });
  it('evicts failures and ambiguous null responses without inventing an empty graph', async () => {
    state.rpc = async () => ({ data: null, error: new Error('temporary outage') });
    await Promise.all([
      assert.rejects(getRelatedAuthorityContent('district', 'texas-house-district-1'), /temporary outage/),
      assert.rejects(getRelatedAuthorityContent('district', 'texas-house-district-1'), /temporary outage/),
    ]);
    assert.equal(state.rpcCalls.length, 1);
    state.rpc = async () => ({ data: null, error: null });
    assert.deepEqual(await getRelatedAuthorityContent('district', 'texas-house-district-1'), []);
    state.rpc = async () => ({ data: [], error: null });
    assert.deepEqual(await getRelatedAuthorityContent('district', 'texas-house-district-1'), []);
    assert.deepEqual(await getRelatedAuthorityContent('district', 'texas-house-district-1'), []);
    assert.equal(state.rpcCalls.length, 3);
  });
  it('preserves unusual direct reads and bounds its own cache to 128 identities', async () => {
    state.rpc = async () => ({ data: [], error: null });
    await getRelatedAuthorityContent('government','bad key');
    await getRelatedAuthorityContent('government','bad key');
    await getRelatedAuthorityContent('article','safe-key');
    await getRelatedAuthorityContent('article','safe-key');
    await getRelatedAuthorityContent('government','safe-key',51);
    await getRelatedAuthorityContent('government','safe-key',51);
    assert.equal(state.rpcCalls.length, 6);
    for (let i=0; i<129; i++) await getRelatedAuthorityContent('representative', 'key-'+i);
    await getRelatedAuthorityContent('representative','key-0');
    assert.equal(state.rpcCalls.length,136);
    await getRelatedAuthorityContent('representative','key-128');
    assert.equal(state.rpcCalls.length,136);
  });
  it('does not let an expired pending failure remove a newer successful entry', async () => {
    let reject!: (reason: Error) => void;
    state.rpc = () => new Promise((_resolve, fail) => {reject = fail;});
    const pending = getRelatedAuthorityContent('government','late-key');
    const handled = assert.rejects(pending, /late failure/);
    await Promise.resolve();
    vi.setSystemTime(160_000);
    state.rpc = async () => ({data: [], error: null});
    assert.deepEqual(await getRelatedAuthorityContent('government','late-key'), []);
    reject(new Error('late failure'));
    await handled;
    assert.deepEqual(await getRelatedAuthorityContent('government','late-key'), []);
    assert.equal(state.rpcCalls.length,2);
  });
});
