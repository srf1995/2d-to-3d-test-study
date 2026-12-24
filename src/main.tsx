import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDown,
  ArrowUp,
  Maximize,
  Minimize,
  Volume2,
  VolumeX,
} from "lucide-react";
import { createScene } from "./scene";
import "./style.css";
function music() {
  const ctx = new AudioContext(),
    gain = ctx.createGain();
  gain.gain.value = 0.047;
  gain.connect(ctx.destination);
  for (const [i, f] of [
    110, 164.81, 220, 277.18, 329.63, 493.88, 554.36,
  ].entries()) {
    const osc = ctx.createOscillator(),
      vol = ctx.createGain(),
      pulse = ctx.createOscillator(),
      depth = ctx.createGain();
    osc.frequency.value = f;
    vol.gain.value = 0.21;
    depth.gain.value = 0.2;
    pulse.frequency.value = (i + 1) / 24;
    pulse.connect(depth).connect(vol.gain);
    osc.connect(vol).connect(gain);
    osc.start();
    pulse.start();
  }
  return ctx;
}
function App() {
  const canvas = useRef<HTMLCanvasElement>(null),
    audio = useRef<AudioContext | null>(null);
  const [sound, setSound] = useState(false),
    [full, setFull] = useState(false),
    [error, setError] = useState("");
  const [edge, setEdge] = useState(0);
  useEffect(() => {
    try {
      window.scrollTo(0, 0);
      const scene = createScene(canvas.current!);
      const reduced = matchMedia("(prefers-reduced-motion: reduce)");
      let id = 0,
        last = -Infinity,
        previous = -1,
        renderProgress = 0,
        previousFrame = performance.now();
      function frame(now: number) {
        const limit = Math.max(
          1,
          document.documentElement.scrollHeight - innerHeight,
        );
        const progress = Math.min(1, Math.max(0, scrollY / limit));
        const delta = Math.min(0.05, Math.max(0, (now - previousFrame) / 1000));
        previousFrame = now;
        const follow = reduced.matches ? 1 : 1 - Math.exp(-delta * 14);
        const moving = renderProgress !== progress;
        renderProgress += (progress - renderProgress) * follow;
        if (Math.abs(progress - renderProgress) < 0.00001)
          renderProgress = progress;
        if (
          progress !== previous ||
          moving ||
          (!reduced.matches && now - last >= 1000 / 30)
        ) {
          if (progress !== previous)
            setEdge(progress === 0 ? 0 : progress === 1 ? 1 : -1);
          scene.explore(renderProgress, reduced.matches ? 0 : now / 1000);
          previous = progress;
          last = now;
        }
        id = requestAnimationFrame(frame);
      }
      function resize() {
        scene.resize();
        previous = -1;
      }
      function change() {
        setFull(!!document.fullscreenElement);
      }
      frame(performance.now());
      window.addEventListener("resize", resize);
      document.addEventListener("fullscreenchange", change);
      return () => {
        cancelAnimationFrame(id);
        scene.dispose();
        audio.current?.close();
        window.removeEventListener("resize", resize);
        document.removeEventListener("fullscreenchange", change);
      };
    } catch (e) {
      console.error(e);
      setError("场景加载失败，请检查浏览器的 WebGL 2 支持。");
    }
  }, []);
  return (
    <main>
      <canvas
        ref={canvas}
        id="frame"
        aria-label="上海外滩从落日到华灯初上的三维动画"
      />
      <header>
        <div>
          <h1>
            上海外滩<span>沪</span>
          </h1>
          <small>THE BUND · SHANGHAI</small>
        </div>
        <nav>
          <button
            aria-label={sound ? "关闭音乐" : "开启音乐"}
            onClick={async () => {
              const ctx = (audio.current ??= music());
              await (sound ? ctx.suspend() : ctx.resume());
              setSound(!sound);
            }}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            aria-label={full ? "退出全屏" : "全屏"}
            onClick={() =>
              full
                ? document.exitFullscreen()
                : document.documentElement.requestFullscreen()
            }
          >
            {full ? <Minimize /> : <Maximize />}
          </button>
        </nav>
      </header>
      {error ? (
        <p>{error}</p>
      ) : (
        <footer hidden={edge < 0}>
          {edge === 1 ? (
            <>
              <ArrowUp size={18} />
              向上滚动后退
            </>
          ) : (
            <>
              <ArrowDown size={18} />
              向下滚动前进
            </>
          )}
        </footer>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
