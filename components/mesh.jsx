"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
export default function Mesh() {
  const ref = useRef(null);
  const [active, setActive] = useState(false);
  useEffect(() => {
    setActive(!matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  useEffect(() => {
    const mesh = ref.current,
      ctx = mesh.getContext("2d"),
      { sin, cos } = Math,
      tau = Math.PI * 2;
    let phase = 0,
      id,
      last = 0;
    function draw() {
      let w = mesh.clientWidth,
        h = mesh.clientHeight,
        d = Math.min(2, devicePixelRatio);
      if (
        mesh.width !== Math.round(w * d) ||
        mesh.height !== Math.round(h * d)
      ) {
        mesh.width = Math.round(w * d);
        mesh.height = Math.round(h * d);
      }
      ctx.setTransform(d, 0, 0, d, (w * d) / 2, (h * d) / 2);
      ctx.clearRect(-w / 2, -h / 2, w, h);
      ctx.fillStyle = "#b9baba";
      for (let x of [-1, 1])
        for (let y of [-1, 1]) {
          if (x > 0 && y > 0) continue;
          let a = w * 0.435 * x,
            b = h * 0.39 * y;
          ctx.fillRect(a - 5, b, 11, 1);
          ctx.fillRect(a, b - 5, 1, 11);
        }
      let scale = Math.min(w * 0.121, h * 0.135);
      ctx.scale(scale, scale);
      ctx.rotate(0.28 + sin(phase) * 0.17);
      const f = (t) => [
        sin(t) + 2 * sin(2 * t),
        cos(t) - 2 * cos(2 * t),
        -sin(3 * t),
      ];
      let rows = [];
      for (let j = 0; j < 410; j++) {
        let t = (j * tau) / 410,
          p = f(t),
          q = f(t + 0.001),
          [a, b, c] = q.map((v, i) => v - p[i]),
          m = Math.hypot(a, b),
          l = Math.hypot(a, b, c);
        rows.push([
          p,
          t,
          b / m,
          -a / m,
          (-a * c) / m / l,
          (-b * c) / m / l,
          m / l,
        ]);
      }
      rows.sort((r, s) => r[0][2] - s[0][2]);
      for (let [[x, y, z], t, u, v, a, b, c] of rows) {
        let r = 0.73 + 0.16 * cos(3 * t + phase);
        ctx.fillStyle =
          sin(t + 0.35 + sin(phase) * 0.18) > 0.34 ? "#f33e19" : "#171923";
        for (let j = 0; j < 76; j++) {
          let s = (j * tau) / 76 + phase * 0.4 + t * 2,
            cs = cos(s),
            sn = sin(s);
          let size = (0.028 + 0.007 * (z + c * sn)) * (1 + 0.24 * sin(s * 3));
          ctx.fillRect(
            x + r * (u * cs + a * sn),
            y + 0.18 + r * (v * cs + b * sn),
            size,
            size,
          );
        }
      }
    }
    function tick(t) {
      if (t - last > 50) {
        last = t;
        phase += 0.015;
        draw();
      }
      id = requestAnimationFrame(tick);
    }
    let observer = new ResizeObserver(draw);
    observer.observe(mesh);
    draw();
    if (active) tick(0);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(id);
    };
  }, [active]);
  return (
    <div className="art">
      <canvas ref={ref} aria-hidden="true" className="w-full h-full absolute" />
      <button
        aria-label={active ? "Pause animation" : "Play animation"}
        className="absolute bottom-5 right-5 rounded-full border border-neutral-300 p-2 bg-white"
        onClick={() => setActive(!active)}
      >
        {active ? <Pause size={16} /> : <Play size={16} />}
      </button>
    </div>
  );
}
