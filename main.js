// Runs INSIDE the Teams page (MAIN world) at document_start.
// Wraps getUserMedia so Teams receives a canvas stream that can swap you for an empty-room photo.
(() => {
  if (window.__poofInstalled || !navigator.mediaDevices) return;
  window.__poofInstalled = true;

  const origGUM = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  const shared = { room: null };   // empty-room photo (kept in memory only)
  let active = null;               // current pipeline

  function toast(text, ms = 2500) {
    let el = document.getElementById("__poof_toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "__poof_toast";
      el.style.cssText = "position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:2147483647;background:#201f3a;color:#fff;font:600 14px system-ui;padding:10px 16px;border-radius:10px;box-shadow:0 4px 16px #0006;pointer-events:none";
      document.documentElement.appendChild(el);
    }
    el.textContent = text;
    el.style.display = "block";
    clearTimeout(el._t);
    if (ms) el._t = setTimeout(() => (el.style.display = "none"), ms);
  }

  navigator.mediaDevices.getUserMedia = async function (constraints) {
    const stream = await origGUM(constraints);
    const vt = stream.getVideoTracks()[0];
    if (!constraints || !constraints.video || !vt) return stream;
    try { return buildPipeline(stream, vt); } catch (e) { console.error("[Poof]", e); return stream; }
  };

  function buildPipeline(stream, vt) {
    const s = vt.getSettings();
    const w = s.width || 640, h = s.height || 480, k = w / 640;
    const video = document.createElement("video");
    video.muted = true; video.playsInline = true;
    video.srcObject = new MediaStream([vt]);
    video.play().catch(() => {});

    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    const pipe = { video, w, h, p: 0, target: 0, particles: [] };

    function spawnSmoke() {
      for (let i = 0; i < 70; i++) {
        pipe.particles.push({
          x: w * (0.5 + (Math.random() - 0.5) * 0.4), y: h * (0.3 + Math.random() * 0.55),
          r: (18 + Math.random() * 36) * k, vx: (Math.random() - 0.5) * 2.2 * k, vy: -(0.3 + Math.random() * 1.3) * k,
          life: 0, max: 28 + Math.random() * 32, g: 190 + Math.random() * 60
        });
      }
    }
    pipe.toggle = () => {
      if (!shared.room && pipe.target === 0) { toast("Take the empty-room photo first (extension popup)"); return; }
      pipe.target = pipe.target ? 0 : 1;
      spawnSmoke();
    };
    pipe.capture = () => {
      let n = 5;
      toast(`Step out of frame… ${n}`, 0);
      const iv = setInterval(() => {
        n--;
        if (n > 0) { toast(`Step out of frame… ${n}`, 0); return; }
        clearInterval(iv);
        const c = document.createElement("canvas");
        c.width = w; c.height = h;
        c.getContext("2d").drawImage(video, 0, 0, w, h);
        shared.room = c;
        toast("Empty-room photo saved. You can step back in!", 3000);
      }, 1000);
    };

    function draw() {
      ctx.drawImage(video, 0, 0, w, h);
      pipe.p += Math.sign(pipe.target - pipe.p) * Math.min(Math.abs(pipe.target - pipe.p), 1 / 24);
      if (shared.room && pipe.p > 0) {
        const e = pipe.p * pipe.p * (3 - 2 * pipe.p);
        ctx.globalAlpha = e;
        ctx.drawImage(shared.room, 0, 0, w, h);
        ctx.globalAlpha = 1;
      }
      pipe.particles = pipe.particles.filter((q) => q.life < q.max);
      for (const q of pipe.particles) {
        q.life++; q.x += q.vx; q.y += q.vy; q.r += 1.1 * k;
        const a = Math.sin(Math.PI * q.life / q.max) * 0.5;
        const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r);
        g.addColorStop(0, `rgba(${q.g},${q.g},${q.g},${a})`);
        g.addColorStop(1, `rgba(${q.g},${q.g},${q.g},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(q.x - q.r, q.y - q.r, q.r * 2, q.r * 2);
      }
    }
    // setInterval (not rAF) so the stream keeps updating when the tab is in the background
    pipe.timer = setInterval(draw, 1000 / 30);

    const out = canvas.captureStream(30);
    const outTrack = out.getVideoTracks()[0];
    const origStop = outTrack.stop.bind(outTrack);
    outTrack.stop = () => {            // Teams "camera off" -> release the real webcam too
      origStop();
      clearInterval(pipe.timer);
      stream.getTracks().forEach((t) => t.stop());
      if (active === pipe) active = null;
    };
    stream.getAudioTracks().forEach((t) => out.addTrack(t));
    active = pipe;
    return out;
  }

  window.addEventListener("message", (ev) => {
    if (ev.source !== window || !ev.data || ev.data.src !== "poof-ext") return;
    if (!active) return;
    if (ev.data.cmd === "toggle") active.toggle();
    if (ev.data.cmd === "capture") active.capture();
  });
})();
