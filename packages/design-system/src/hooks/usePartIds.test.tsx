import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { usePartIds } from './usePartIds';

describe('usePartIds', () => {
  it('lists registered ids in mount order', () => {
    const { result } = renderHook(() => usePartIds());
    act(() => {
      result.current[1]('label');
      result.current[1]('description');
    });
    expect(result.current[0]).toEqual(['label', 'description']);
  });

  it('removes only the cleaned-up registration of a repeated id', () => {
    const { result } = renderHook(() => usePartIds());
    let cleanupSecond = () => {};
    act(() => {
      result.current[1]('a');
      result.current[1]('b');
      cleanupSecond = result.current[1]('a');
    });
    act(() => cleanupSecond());
    expect(result.current[0]).toEqual(['a', 'b']);
  });
});
