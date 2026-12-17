// The repo's "suite": every page at 1280x900 and 390x844, through docs/measure-contrast.js.
// Run it from any page of the local site (preview "site" in .claude/launch.json), pasted into the
// page context or with the browser's JavaScript tool; top-level await must be allowed.
// Each page loads in a hidden iframe of the given size with a fresh query string, its animations
// are finished, and the result is one line per page and width. `ok` is true when there is no
// overflow, no poking element, no contrast fail and no missing row. Console errors are not seen
// from here: read the browser console after it runs.
(async () => {
  const pages = ['/', '/constellations/', '/missing.html'];
  const sizes = [[1280, 900], [390, 844]];
  const src = await fetch('/docs/measure-contrast.js?' + Date.now()).then((r) => r.text());
  const out = [];
  for (const [w, h] of sizes) {
    for (const p of pages) {
      const f = document.createElement('iframe');
      f.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;opacity:0;border:0;pointer-events:none`;
      document.body.appendChild(f);
      await new Promise((r) => { f.onload = r; f.src = p + '?check=' + Date.now(); });
      await new Promise((r) => setTimeout(r, 900));
      const win = f.contentWindow;
      win.document.getAnimations().forEach((a) => { try { a.finish(); } catch (e) { /* infinite loops */ } });
      const o = JSON.parse(win.eval(src));
      const missing = o.rows.filter((r) => r.missing).map((r) => r.label);
      out.push({
        page: p, size: o.viewport, rows: o.rows.length,
        ok: !o.overflow && !o.pokers.length && !o.fails.length && !missing.length,
        overflow: o.overflow, pokers: o.pokers, fails: o.fails, missing,
      });
      f.remove();
    }
  }
  return JSON.stringify(out);
})()
