import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const { fromMock, rpcMock } = vi.hoisted(() => ({ fromMock: vi.fn(), rpcMock: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: fromMock, rpc: rpcMock } }));
import { listBills } from './bills';
import { observeDefaultBillDirectoryRead } from './bill-directory-diagnostics';
import { clearPublicBillCache } from './public-bill-cache';

function query(result: unknown) {
  const builder: Record<string, any> = {};
  for (const method of ['select','eq','order','range','in','retry','abortSignal']) {
    builder[method] = vi.fn(() => builder);
  }
  builder.then = (resolve: (value: unknown) => unknown, reject: (error: unknown) => unknown) =>
    Promise.resolve(result).then(resolve, reject);
  return builder;
}
const defaultPage = {kind:'substantive' as const,sort:'latest' as const,limit:24,offset:0};

describe('mandatory default bills identity read observations', () => {
  beforeEach(() => {
    fromMock.mockReset();
    rpcMock.mockReset();
    clearPublicBillCache();
  });
  afterEach(() => vi.restoreAllMocks());

  it('one actual failed default read logs one category for concurrent readers, same original error, no replay', async () => {
    const error = {code:'57014',message:'secret query',details:'Bearer private'};
    const b = query({data:null,count:null,error});
    fromMock.mockReturnValueOnce(b);
    const log = vi.spyOn(console,'error').mockImplementation(()=>{});
    const a = listBills(defaultPage), c = listBills(defaultPage);
    const result = await Promise.allSettled([a,c]);
    expect(result).toEqual([{status:'rejected',reason:error},{status:'rejected',reason:error}]);
    expect(fromMock).toHaveBeenCalledTimes(1);
    expect(rpcMock).not.toHaveBeenCalled();
    expect(b.retry).toHaveBeenCalledWith(false);
    expect(b.range).toHaveBeenCalledWith(0,23);
    expect(b.select).toHaveBeenCalledWith(expect.stringContaining('legislature_number'),{count:'exact'});
    expect(log).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledWith('bill_directory_mandatory_read_failed',{
      stage:'default_first_page_exact_count_wide',category:'provider-code',code:'57014',durationMs:expect.any(Number)
    });
    expect(JSON.stringify(log.mock.calls)).not.toContain('secret');
    expect(JSON.stringify(log.mock.calls)).not.toContain('Bearer');
    // Next independent natural cache miss is not suppressed by a failure.
    const good = query({data:[{id:'b1'}],count:1,error:null});fromMock.mockReturnValueOnce(good);
    expect(await listBills(defaultPage)).toEqual({bills:[{id:'b1'}],count:1});
    expect(await listBills(defaultPage)).toEqual({bills:[{id:'b1'}],count:1});
    expect(fromMock).toHaveBeenCalledTimes(2);
    expect(log).toHaveBeenCalledTimes(1);
  });
  it('unprofiled query path is unchanged and not misclassified as the exact default', async () => {
    const error = {code:'57014'};
    fromMock.mockReturnValueOnce(query({data:null,error}));
    const log = vi.spyOn(console,'error').mockImplementation(()=>{});
    await expect(listBills({kind:'all'})).rejects.toBe(error);
    expect(log).not.toHaveBeenCalled();
    expect(fromMock).toHaveBeenCalledTimes(1);
  });
  it('recognizes actual timeout and abort types without leaking names or details', async () => {
    const log = vi.spyOn(console,'error').mockImplementation(()=>{});
    for(const [name,category] of [['TimeoutError','transport-timeout'],['AbortError','transport-aborted'],['TypeError','transport-or-runtime'],['arbitrary-private','unclassified']]){
      const error=Object.assign(new Error('private URL or query'),{name,code:'private-code'});
      await expect(observeDefaultBillDirectoryRead(async()=>{throw error})).rejects.toBe(error);
      const [label,payload]=log.mock.calls.at(-1)!;
      expect(label).toBe('bill_directory_mandatory_read_failed');
      expect(payload).toEqual({stage:'default_first_page_exact_count_wide',category,code:'unclassified',durationMs:expect.any(Number)});
      expect(JSON.stringify(payload)).not.toContain('private');
    }
  });
  it('diagnostics never replace original rejection even if logger throws or provider properties throw', async () => {
    const log = vi.spyOn(console,'error').mockImplementation(()=>{throw new Error('logger failed')});
    const error = {code:'57014'};
    await expect(observeDefaultBillDirectoryRead(async()=>{throw error})).rejects.toBe(error);
    const getter = {get code(){throw new Error('private')}};
    await expect(observeDefaultBillDirectoryRead(async()=>{throw getter})).rejects.toBe(getter);
    expect(log).toHaveBeenCalledTimes(1);
    expect(await observeDefaultBillDirectoryRead(async()=>({ok:true}))).toEqual({ok:true});
    expect(log).toHaveBeenCalledTimes(1);
  });
});
