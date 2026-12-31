import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useSpaceEvents } from '@/lib/use-space-events';

const sources: FakeSource[] = [];

class FakeSource extends EventTarget {
  static CLOSED = 2;
  readyState = 1;
  onopen: unknown = null;
  onerror: unknown = null;
  constructor() {
    super();
    sources.push(this);
  }
  close() {}
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('space rename event', () => {
  it('passes a space_renamed event on to the open space page', () => {
    vi.stubGlobal('EventSource', FakeSource);
    const onEvent = vi.fn();
    renderHook(() => useSpaceEvents('s1', { onEvent, onResync: vi.fn() }));

    sources[0].dispatchEvent(new MessageEvent('space_renamed', { data: '{}' }));

    expect(onEvent).toHaveBeenCalledWith({ type: 'space_renamed', data: {} });
  });
});
