// Decentní zářící stopa za kurzorem v barvách západu slunce.
// Jen pro myš (na dotykových zařízeních a při omezení animací se nespustí).
(() => {
  if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = document.createElement("canvas");
  c.setAttribute("aria-hidden", "true");
  c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:8;mix-blend-mode:screen";
  document.body.appendChild(c);
  const ctx = c.getContext("2d");
  const colors = ["251,191,36", "251,146,60", "244,63,94", "192,38,211"];
  let dpr = 1, pts = [], last = null, running = false, hue = 0;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * dpr; c.height = innerHeight * dpr; };
  size(); addEventListener("resize", size);
  addEventListener("mousemove", e => {
    const p = { x: e.clientX, y: e.clientY };
    if (last) {
      const dx = p.x - last.x, dy = p.y - last.y, steps = Math.min(8, Math.ceil(Math.hypot(dx, dy) / 12));
      for (let i = 1; i <= steps; i++) pts.push({ x: last.x + dx * i / steps, y: last.y + dy * i / steps, life: 1, c: colors[(hue++ >> 2) % colors.length] });
    }
    last = p;
    if (pts.length > 90) pts.splice(0, pts.length - 90);
    if (!running) { running = true; requestAnimationFrame(tick); }
  }, { passive: true });
  document.addEventListener("mouseleave", () => { last = null; });
  function tick() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of pts) {
      p.life -= 0.035;
      if (p.life <= 0) continue;
      const r = 3 + 14 * p.life;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      g.addColorStop(0, `rgba(${p.c},${0.55 * p.life})`);
      g.addColorStop(1, `rgba(${p.c},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
    }
    pts = pts.filter(p => p.life > 0);
    if (pts.length) requestAnimationFrame(tick); else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }
})();
