/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef } from "react";
import { PORTRAIT_AVIF, PORTRAIT_SIZES } from "../utils/portrait";
import styles from "../styles/Hero.module.scss";

const VERTEX_SHADER = `
attribute vec2 p;
varying vec2 v;
void main() {
  v = vec2(p.x * .5 + .5, .5 - p.y * .5);
  gl_Position = vec4(p, 0., 1.);
}`;

// Shifts each pixel by its depth, so the head moves more than the shoulders
const FRAGMENT_SHADER = `
precision mediump float;
varying vec2 v;
uniform sampler2D portrait, depthMap;
uniform vec2 tilt;
void main() {
  float d = texture2D(depthMap, v).r;
  vec2 offset = tilt * (d - .18);
  float d2 = texture2D(depthMap, v - offset).r;
  gl_FragColor = texture2D(portrait, v - tilt * (d2 - .18));
}`;

// Runs while the page is still loading, before React: on slow connections it
// holds the entrance animation until there is a portrait to show
const HOLD_UNTIL_LOADED = `(function () {
  var root = document.documentElement;
  var image = document.querySelector("#hero-portrait img");
  if (!image || image.complete) return;
  root.dataset.portrait = "loading";
  image.onload = image.onerror = function () {
    delete root.dataset.portrait;
  };
})()`;

const DEPTH_MAP = "/hero/jishnu-3d-depth.png";
const IDLE_AFTER_MS = 2500;

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

/** Compiles the tilt shader. Returns null when WebGL is unavailable. */
const createRenderer = (
  canvas: HTMLCanvasElement,
  portrait: HTMLImageElement,
  depthMap: HTMLImageElement
) => {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
  });
  const program = gl?.createProgram();
  if (!gl || !program) return null;

  const sources: [number, string][] = [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ];
  for (const [type, source] of sources) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const textures = [portrait, depthMap].map((image, unit) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      image
    );
    return texture;
  });
  gl.uniform1i(gl.getUniformLocation(program, "portrait"), 0);
  gl.uniform1i(gl.getUniformLocation(program, "depthMap"), 1);
  const tilt = gl.getUniformLocation(program, "tilt");
  gl.clearColor(0, 0, 0, 0);

  return {
    resize: (width: number, height: number) => {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    },
    draw: (x: number, y: number) => {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(tilt, x * 0.05, y * 0.03);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    destroy: () => {
      textures.forEach((texture) => gl.deleteTexture(texture));
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
};

/**
 * 3D portrait for the hero: follows the cursor, and sways gently on touch
 * screens or when the cursor rests. Falls back to the still image when WebGL
 * is missing or the visitor prefers reduced motion.
 */
const HeroPortrait = () => {
  const figureRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const figure = figureRef.current;
    const image = imageRef.current;
    const canvas = canvasRef.current;
    if (!figure || !image || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const hasCursor = window.matchMedia("(pointer: fine)").matches;
    const pointer = { x: 0, y: 0, movedAt: -Infinity };
    const current = { x: 0, y: 0 };
    let renderer: ReturnType<typeof createRenderer> = null;
    let frameId = 0;
    let isVisible = true;
    let isDisposed = false;

    const handlePointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX / window.innerWidth - 0.5;
      pointer.y = e.clientY / window.innerHeight - 0.5;
      pointer.movedAt = performance.now();
    };

    const render = (time: number) => {
      frameId = 0;
      if (!renderer || !isVisible) return;

      const isIdle =
        !hasCursor || performance.now() - pointer.movedAt > IDLE_AFTER_MS;
      const targetX = isIdle ? Math.sin(time / 2400) * 0.35 : pointer.x;
      const targetY = isIdle ? Math.cos(time / 3100) * 0.18 : pointer.y;
      current.x += (targetX - current.x) * 0.07;
      current.y += (targetY - current.y) * 0.07;

      renderer.draw(current.x, current.y);
      if (hasCursor) {
        figure.style.transform = `translate3d(${current.x * -18}px, ${
          current.y * -10
        }px, 0) rotate(${current.x * -2}deg)`;
      }
      frameId = requestAnimationFrame(render);
    };
    const start = () => {
      if (!frameId && renderer && isVisible) {
        frameId = requestAnimationFrame(render);
      }
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      renderer?.resize(
        Math.round(figure.offsetWidth * ratio),
        Math.round(figure.offsetHeight * ratio)
      );
    };
    const resizeObserver = new ResizeObserver(resize);

    // No need to animate once the hero has been scrolled away
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      start();
    });

    const showStillImage = (e: Event) => {
      e.preventDefault();
      delete figure.dataset.live;
      renderer = null;
    };

    const init = async () => {
      try {
        await image.decode();
        const [portrait, depthMap] = await Promise.all([
          loadImage(image.currentSrc || image.src),
          loadImage(DEPTH_MAP),
        ]);
        if (isDisposed) return;
        renderer = createRenderer(canvas, portrait, depthMap);
        if (!renderer) return;
        resize();
        renderer.draw(0, 0);
        figure.dataset.live = "true";
        resizeObserver.observe(figure);
        visibilityObserver.observe(figure);
        start();
      } catch {
        // Keep the still image
      }
    };

    canvas.addEventListener("webglcontextlost", showStillImage);
    if (hasCursor) {
      window.addEventListener("pointermove", handlePointerMove, {
        passive: true,
      });
    }
    init();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", showStillImage);
      window.removeEventListener("pointermove", handlePointerMove);
      delete figure.dataset.live;
      renderer?.destroy();
      renderer = null;
    };
  }, []);

  return (
    <>
      <div className={styles.portrait} id="hero-portrait">
        <div className={styles.portrait__figure} ref={figureRef}>
          <picture>
            <source
              type="image/avif"
              srcSet={PORTRAIT_AVIF}
              sizes={PORTRAIT_SIZES}
            />
            <img
              ref={imageRef}
              src="/hero/jishnu-3d.webp"
              srcSet="/hero/jishnu-3d-640.webp 640w, /hero/jishnu-3d-820.webp 820w, /hero/jishnu-3d.webp 1025w"
              sizes={PORTRAIT_SIZES}
              width={1025}
              height={1612}
              alt="3D portrait of Jishnu Pavithran: curly hair, thin silver glasses and a beige checked shirt, arms crossed and smiling"
            />
          </picture>
          <canvas ref={canvasRef} aria-hidden="true" />
        </div>
        <script dangerouslySetInnerHTML={{ __html: HOLD_UNTIL_LOADED }} />
      </div>
      <div className={styles.note} id="hero-note" aria-hidden="true">
        <div className={styles.note__inner}>
          yep, that’s{"\u00a0"}me!
          <svg viewBox="0 0 130 60">
            <path pathLength={1} d="M4 8C34 6 70 14 96 40" />
            <path pathLength={1} d="M82 40l15 1 1-15" />
          </svg>
        </div>
      </div>
    </>
  );
};

export default HeroPortrait;
