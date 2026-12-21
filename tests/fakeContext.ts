/** A 2D context that accepts every call and counts them, so the draw code runs without a browser. */
export function fakeContext(width: number, height: number) {
  let calls = 0;
  const canvas = { width, height };
  const target: Record<string | symbol, unknown> = { canvas };
  const ctx = new Proxy(target, {
    get(t, key) {
      if (key in t) return t[key];
      if (key === 'measureText') return (s: string) => ({ width: s.length * 10 });
      if (key === 'createRadialGradient' || key === 'createLinearGradient') return () => ({ addColorStop: () => undefined });
      return () => {
        calls++;
      };
    },
    set(t, key, value) {
      t[key] = value;
      return true;
    },
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls: () => calls };
}
