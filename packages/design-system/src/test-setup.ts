import '@testing-library/jest-dom';

import { configure } from '@testing-library/react';
import { expect, vi } from 'vitest';

import { stableIdSerializer } from './__tests__/helpers/stable-id-serializer';

expect.addSnapshotSerializer(stableIdSerializer);

configure({ reactStrictMode: true });

// Keep: jsdom has no scrollIntoView or pointer capture, which Radix primitives call.
Element.prototype.scrollIntoView = vi.fn();

if (!Element.prototype.hasPointerCapture) {
  Element.prototype.hasPointerCapture = vi.fn().mockReturnValue(false);
}
if (!Element.prototype.setPointerCapture) {
  Element.prototype.setPointerCapture = vi.fn();
}
if (!Element.prototype.releasePointerCapture) {
  Element.prototype.releasePointerCapture = vi.fn();
}

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

if (!globalThis.ResizeObserver) {
  globalThis.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;
}
