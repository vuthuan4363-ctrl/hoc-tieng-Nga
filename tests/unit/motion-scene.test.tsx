// @vitest-environment happy-dom
import { render } from 'preact';
import { describe, expect, it } from 'vitest';
import { MOTION_MODES, MOTION_ROUTES } from '../../content/schema';
import { MODE_LABEL, MotionScene, ROUTE_LABEL } from '../../src/features/games/MotionScene';

describe('MotionScene — hình đường đi', () => {
  for (const route of MOTION_ROUTES)
    for (const mode of MOTION_MODES)
      it(`${route} · ${mode}: vẽ được hình có mũi tên`, () => {
        const host = document.createElement('div');
        render(<MotionScene route={route} mode={mode} />, host);
        const svg = host.querySelector('svg');
        expect(svg).not.toBeNull();
        expect(svg!.getAttribute('aria-hidden')).toBe('true');
        expect(host.querySelectorAll('path, line, rect, circle, polygon').length).toBeGreaterThan(
          3,
        );
        expect(host.querySelector('marker')).not.toBeNull();
        render(null, host);
      });

  it('mỗi kiểu đường đi, mỗi cách đi có chú thích tiếng Việt riêng', () => {
    const labels = MOTION_ROUTES.map((r) => ROUTE_LABEL[r]);
    expect(labels.every((l) => l.length > 10)).toBe(true);
    expect(new Set(labels).size).toBe(labels.length);
    expect(MOTION_MODES.every((m) => MODE_LABEL[m].length > 2)).toBe(true);
  });

  it('các hình của mọi kiểu đường đi khác nhau', () => {
    const shapes = MOTION_ROUTES.map((route) => {
      const host = document.createElement('div');
      render(<MotionScene route={route} mode="foot" />, host);
      return host.innerHTML.replace(/motion-arrow-[\w-]+/g, '');
    });
    expect(new Set(shapes).size).toBe(MOTION_ROUTES.length);
  });
});
