// Emberfall Accord — floating numbers, ambient embers and celebration bursts.

const ELEMENT_COLORS = {
  ember: "#ff9a3c", tide: "#5ec2ff", grove: "#7df0a8", storm: "#c4a8ff",
};

export class Effects {
  constructor(stage, canvas, floaters) {
    this.stage = stage;
    this.ctx = canvas.getContext("2d");
    this.floaters = floaters;
    this.particles = [];
    this.ambient = Array.from({ length: 46 }, () => this.#mote(true));
    this.last = performance.now();
    requestAnimationFrame((t) => this.#tick(t));
  }

  #mote(anywhere = false) {
    return {
      x: Math.random() * 1280,
      y: anywhere ? Math.random() * 800 : 810,
      r: 1 + Math.random() * 2.6,
      vy: -(9 + Math.random() * 22),
      vx: (Math.random() - 0.5) * 12,
      hue: Math.random() < 0.72 ? "255,170,80" : "140,220,255",
      alpha: 0.25 + Math.random() * 0.55,
    };
  }

  #tick(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, 1280, 800);
    for (const mote of this.ambient) {
      mote.x += mote.vx * dt + Math.sin(now / 900 + mote.y / 60) * 0.25;
      mote.y += mote.vy * dt;
      if (mote.y < -8) Object.assign(mote, this.#mote());
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${mote.hue},${mote.alpha})`;
      ctx.fill();
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame((t) => this.#tick(t));
  }

  burst(x, y, element = "ember", count = 26) {
    const color = ELEMENT_COLORS[element] ?? "#ffd98a";
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 260;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 90,
        gravity: 340,
        r: 2 + Math.random() * 3.6,
        color: Math.random() < 0.3 ? "#fff3cf" : color,
        life: 0.55 + Math.random() * 0.7,
        maxLife: 1.1,
      });
    }
  }

  confetti() {
    const colors = ["#ff9a3c", "#5ec2ff", "#7df0a8", "#c4a8ff", "#ffd98a"];
    for (let i = 0; i < 150; i++) {
      this.particles.push({
        x: 300 + Math.random() * 900,
        y: -20 - Math.random() * 240,
        vx: (Math.random() - 0.5) * 90,
        vy: 60 + Math.random() * 150,
        gravity: 60,
        r: 2.4 + Math.random() * 3.4,
        color: colors[i % colors.length],
        life: 2.4 + Math.random() * 1.6,
        maxLife: 3.4,
      });
    }
  }

  ashFall() {
    for (let i = 0; i < 110; i++) {
      this.particles.push({
        x: 280 + Math.random() * 980,
        y: -16 - Math.random() * 300,
        vx: (Math.random() - 0.5) * 36,
        vy: 26 + Math.random() * 60,
        gravity: 12,
        r: 1.8 + Math.random() * 3,
        color: Math.random() < 0.5 ? "#8d93ad" : "#5b6076",
        life: 3 + Math.random() * 2,
        maxLife: 4,
      });
    }
  }

  floatText(x, y, text, kind = "damage") {
    const el = document.createElement("div");
    el.className = `floater ${kind}`;
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    this.floaters.append(el);
    setTimeout(() => el.remove(), 1100);
  }

  shake() {
    this.stage.classList.remove("shake");
    void this.stage.offsetWidth;
    this.stage.classList.add("shake");
  }
}
