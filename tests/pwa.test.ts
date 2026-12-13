import { existsSync, readFileSync } from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';

describe('PWA', () => {
  it('fournit un manifeste installable', () => {
    const manifest = JSON.parse(
      readFileSync(path.join(process.cwd(), 'public/manifest.webmanifest'), 'utf8')
    );

    expect(manifest.display).toBe('standalone');
    expect(manifest.theme_color).toBe('#B0125B');
    expect(manifest.icons.length).toBeGreaterThan(0);
    expect(existsSync(path.join(process.cwd(), 'app/icon.svg'))).toBe(true);
  });

  it('n’intercepte pas les API dans le service worker', () => {
    const sw = readFileSync(path.join(process.cwd(), 'public/sw.js'), 'utf8');
    expect(sw).toContain("url.pathname.startsWith('/api/')");
    expect(sw).toContain("request.method !== 'GET'");
  });
});
