import { renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useModifier } from './useModifier';

const userAgent = (value: string) => vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(value);

afterEach(() => vi.restoreAllMocks());

describe('useModifier', () => {
  describe('Platform', () => {
    it('should be the Command glyph on a Mac', () => {
      userAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15');

      const { result } = renderHook(() => useModifier());

      expect(result.current).toBe('⌘');
    });

    it('should be the Command glyph on an iPad', () => {
      userAgent('Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15');

      const { result } = renderHook(() => useModifier());

      expect(result.current).toBe('⌘');
    });

    it('should be Ctrl on Windows', () => {
      userAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');

      const { result } = renderHook(() => useModifier());

      expect(result.current).toBe('Ctrl');
    });
  });

  describe('Server rendering', () => {
    it('should render Ctrl on the server, whatever the platform', () => {
      userAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15');
      function Key() {
        return <kbd>{useModifier()}</kbd>;
      }

      expect(renderToString(<Key />)).toBe('<kbd>Ctrl</kbd>');
    });
  });
});
