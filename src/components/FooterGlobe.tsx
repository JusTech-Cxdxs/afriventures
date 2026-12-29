"use client";
import { useEffect, useRef } from "react";

// The map's shapes are plain longitude and latitude, scaled: these turn a point on it back into degrees.
const SCALE = 6.49;
const lonLat = (x: number, y: number): [number, number] => [8.1 + (x - 195) / SCALE, 9.6 - (y - 315) / SCALE];
// A simple outline of Africa, so that it can shine brighter than the land around it.
const AFRICA: [number, number][] = [[-18, 21], [-17, 14], [-13, 8], [-8, 4], [4, 6], [9, 4], [9, -1], [12, -6], [12, -18], [18, -35], [28, -34], [35, -25], [41, -15], [39, -5], [43, 0], [52, 11], [43, 12], [37, 19], [34, 28], [32, 31], [20, 32], [10, 37], [-6, 36], [-10, 30]];
const RAD = Math.PI / 180;

const inside = (lon: number, lat: number, ring: [number, number][]) =>
  ring.reduce((odd, [x1, y1], i) => {
    const [x2, y2] = ring[(i + 1) % ring.length];
    return y1 > lat !== y2 > lat && lon < x1 + ((lat - y1) / (y2 - y1)) * (x2 - x1) ? !odd : odd;
  }, false);

/** A place on the globe as a direction from its centre: longitude, latitude. */
type Vector = [number, number, number];
const vector = (lon: number, lat: number): Vector => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];

/** The route between two places, lifted off the surface in the middle. */
function arc(a: Vector, b: Vector): Vector[] {
  const angle = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);
  return Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const lift = 1 + Math.sin(Math.PI * t) * angle * 0.13;
    const [p, q] = [Math.sin((1 - t) * angle) / Math.sin(angle), Math.sin(t * angle) / Math.sin(angle)];
    return [0, 1, 2].map((k) => (a[k] * p + b[k] * q) * lift) as Vector;
  });
}

/** A globe drawn in light, rising from the lower edge of the band it stands in and facing Africa. */
export function FooterGlobe({ className }: { className: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const band = el.parentElement!;
    const ink = el.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let land: { at: Vector; africa: boolean }[] = [];
    let places: Vector[] = [];
    let routes: Vector[][] = [];
    let frame = 0;
    let last = 0;
    let time = 0;
    let [width, height] = [0, 0];

    const draw = () => {
      const radius = height * 1.45;
      const [cx, cy] = [width / 2, radius + height * 0.06];
      // It turns slowly to and fro, so that Africa is always in front.
      const turn = (20 + 24 * Math.sin(time / 7)) * RAD;
      const tilt = -38 * RAD;
      const [sin, cos, sinT, cosT] = [Math.sin(turn), Math.cos(turn), Math.sin(tilt), Math.cos(tilt)];
      // Where a direction lands on the screen, and how near the front it is.
      const see = ([x, y, z]: Vector): [number, number, number] => {
        const east = x * cos - z * sin;
        const front = z * cos + x * sin;
        return [cx + east * radius, cy - (y * cosT - front * sinT) * radius, y * sinT + front * cosT];
      };

      ink.clearRect(0, 0, width, height);
      const glow = ink.createRadialGradient(cx, cy, radius * 0.6, cx, cy, radius * 1.08);
      glow.addColorStop(0, "rgba(34,152,63,0.04)");
      glow.addColorStop(0.86, "rgba(47,191,91,0.2)");
      glow.addColorStop(0.925, "rgba(126,226,160,0.3)");
      glow.addColorStop(1, "rgba(126,226,160,0)");
      ink.fillStyle = glow;
      ink.fillRect(0, 0, width, height);

      const dot = Math.max(1.1, radius / 150);
      for (const { at, africa } of land) {
        const [x, y, near] = see(at);
        if (near <= 0 || y > height || x < 0 || x > width) continue;
        ink.globalAlpha = 0.25 + near * (africa ? 0.75 : 0.35);
        ink.fillStyle = africa ? "#8fe8b2" : "#3f9e66";
        ink.beginPath();
        ink.arc(x, y, africa ? dot : dot * 0.85, 0, 7);
        ink.fill();
      }

      ink.lineCap = "round";
      routes.forEach((route, n) => {
        const points = route.map(see);
        const trace = (from: number, to: number, alpha: number, size: number) => {
          ink.globalAlpha = alpha;
          ink.lineWidth = size;
          ink.beginPath();
          let drawing = false;
          for (let i = Math.max(0, from); i <= Math.min(points.length - 1, to); i++) {
            const [x, y, near] = points[i];
            if (near > 0) ink[drawing ? "lineTo" : "moveTo"](x, y);
            drawing = near > 0;
          }
          ink.stroke();
        };
        ink.strokeStyle = "#c4ffdc";
        trace(0, points.length, 0.22, 1);
        // A light travelling along the route.
        const head = Math.floor(((time * 0.28 + n * 0.37) % 1.4) * points.length);
        trace(head - 9, head, 0.9, 1.8);
      });

      ink.fillStyle = "#e8fff1";
      for (const [x, y, near] of places.map(see)) {
        if (near <= 0 || y > height) continue;
        ink.globalAlpha = 0.25;
        ink.beginPath();
        ink.arc(x, y, dot * 3, 0, 7);
        ink.fill();
        ink.globalAlpha = 1;
        ink.beginPath();
        ink.arc(x, y, dot * 1.3, 0, 7);
        ink.fill();
      }

      // A few specks drifting across.
      for (let i = 0; i < 16; i++) {
        ink.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(time * 0.6 + i));
        ink.fillRect((i * 97.3 + time * (3 + (i % 4))) % width, (i * 53.7 + Math.sin(time / 3 + i) * 6) % height, 1.5, 1.5);
      }
      ink.globalAlpha = 1;
    };

    const size = () => {
      const ratio = Math.min(2, devicePixelRatio);
      [width, height] = [el.clientWidth, el.clientHeight];
      el.width = width * ratio;
      el.height = height * ratio;
      ink.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    };

    const run = (now: number) => {
      frame = requestAnimationFrame(run);
      // Thirty pictures a second are plenty for something this slow.
      if (now - last < 32) return;
      time += Math.min(now - (last || now), 100) / 1000;
      last = now;
      draw();
    };

    // The shapes are fetched only when the foot of the page comes near.
    const load = async () => {
      const map = await import("@/components/home/map-shapes");
      const paths = new Path2D(map.land + Object.values(map.shapes).join(""));
      for (let lat = -35; lat <= 58; lat += 1.7)
        for (let lon = -18; lon <= 133; lon += 1.7 / Math.cos(lat * RAD)) {
          if (ink.isPointInPath(paths, (195 + (lon - 8.1) * SCALE) * el.width / width, (315 - (lat - 9.6) * SCALE) * el.width / width)) land.push({ at: vector(lon, lat), africa: inside(lon, lat, AFRICA) });
        }
      places = Object.values(map.points).map(([x, y]) => vector(...lonLat(x, y)));
      const home = vector(...lonLat(...map.points.NG));
      routes = ["KE", "ZA", "AE", "IN", "CN", "IM"].map((c) => arc(home, vector(...lonLat(...map.points[c]))));
      draw();
    };

    let loaded: Promise<void> | undefined;
    const near = new IntersectionObserver(([e]) => e.isIntersecting && (loaded ??= load()), { rootMargin: "400px" });
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      last = 0;
      band.toggleAttribute("data-on", e.isIntersecting);
      if (e.isIntersecting && !still) frame = requestAnimationFrame(run);
    });
    const resize = new ResizeObserver(size);
    resize.observe(el);
    near.observe(el);
    seen.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      near.disconnect();
      seen.disconnect();
      resize.disconnect();
    };
  }, []);

  return <canvas ref={canvas} className={className} aria-hidden />;
}
