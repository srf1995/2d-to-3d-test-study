import * as T from "three";
import { city, nearBankZ } from "./city";
import { film } from "./film";
const start = { distance: 3200, span: 215, eye: 46, horizon: 0.43 };
const end = { distance: nearBankZ - 10, span: 160, eye: 14, horizon: 0.42 };

function pose(progress: number, aspect: number) {
  const { lerp, smoothstep } = T.MathUtils;
  const wide = Math.min(1, (16 / 9) / aspect);
  const startHeight = start.span * wide * Math.max(1, 0.49 / aspect);
  const endHeight = end.span * wide * Math.max(1, 1.22 / aspect);
  // Interpolate the projected riverbank directly so zoom cannot introduce a dip.
  const height = 1 / lerp(1 / startHeight, 1 / endHeight, progress);
  const eye = height * lerp(start.eye / startHeight, end.eye / endHeight, progress);
  const horizon = lerp(start.horizon, end.horizon, progress);
  const travel = progress * (1 + 0.55 * (1 - progress));
  const distance = lerp(start.distance, end.distance, travel);
  const dusk = 0.24 * smoothstep(progress, 0, 0.12)
    + 0.42 * smoothstep(progress, 0.12, 0.25)
    + 0.34 * smoothstep(progress, 0.25, 0.42);
  return { distance, height, eye, horizon, dusk };
}
export function createScene(canvas: HTMLCanvasElement) {
  const r = new T.WebGLRenderer({ canvas, antialias: false }),
    world = new T.Scene();
  const { root, night, ship } = city();
  world.add(root);
  const camera = new T.PerspectiveCamera(30, 1, 1, 10000);
  const main = new T.WebGLRenderTarget(1, 1, { samples: 2 }),
    mirror = new T.WebGLRenderTarget();
  const uniforms = {
    city: { value: main.texture },
    mirror: { value: mirror.texture },
    night,
    t: { value: 0 },
    aspect: { value: 1 },
    horizon: { value: 0.28 },
    sunX: { value: 0.3 },
    px: { value: new T.Vector2() },
  };
  const plane = new T.PlaneGeometry(2, 2);
  const vertexShader =
    "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
  const post = new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader: film,
  });
  const quad = new T.Mesh(plane, post),
    flat = new T.Camera();
  quad.frustumCulled = false;
  r.setClearColor(0, 0);
  function resize() {
    const ratio = Math.min(
      devicePixelRatio,
      1920 / innerWidth,
      1280 / innerHeight,
    );
    const w = Math.round(innerWidth * ratio),
      h = Math.round(innerHeight * ratio);
    r.setSize(w, h, false);
    main.setSize(w, h);
    mirror.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
    uniforms.px.value.set(1 / w, 1 / h);
    uniforms.aspect.value = camera.aspect = w / h;
  }
  resize();
  let jx = 0,
    jy = 0;
  function place(progress: number, t: number) {
    const { distance, height, eye, horizon, dusk } = pose(progress, camera.aspect);
    camera.position.set(0, eye, distance);
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(height / (2 * distance)));
    camera.near = 1;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[9] =
      1 - 2 * horizon + (2 * jy) / main.height;
    camera.projectionMatrix.elements[8] = (2 * jx) / main.width;
    camera.updateMatrixWorld();
    night.value = dusk;
    uniforms.horizon.value = horizon;
    uniforms.t.value = t;
    uniforms.sunX.value =
      T.MathUtils.lerp(0.47, 0.27, T.MathUtils.smoothstep(progress, 0, 0.28));
    // Keep the ferry clear of the tower's foot in the final sightline.
    ship.position.set(25 + 30 * Math.cos((t * Math.PI) / 12), 0, 62);
  }
  // Export hooks retain millisecond inputs but clamp at the waterfront.
  function draw(ms: number, target: T.WebGLRenderTarget | null = null) {
    explore(T.MathUtils.clamp(ms / 17000, 0, 1), ms / 1000, target);
  }
  function explore(
    progress: number,
    seconds: number,
    target: T.WebGLRenderTarget | null = null,
  ) {
    place(progress, seconds);
    root.scale.y = -1;
    r.setRenderTarget(mirror);
    r.render(world, camera);
    root.scale.y = 1;
    r.setRenderTarget(main);
    r.render(world, camera);
    r.setRenderTarget(target);
    r.render(quad, flat);
  }
  const sample = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType }),
    sum = sample.clone();
  const mix = new T.ShaderMaterial({
    vertexShader,
    fragmentShader:
      "varying vec2 v;uniform sampler2D tex;uniform float weight;void main(){gl_FragColor=texture2D(tex,v)*weight;}",
    uniforms: { tex: { value: sample.texture }, weight: { value: 1 } },
    transparent: true,
    blending: T.AdditiveBlending,
    depthTest: false,
  });
  const blend = new T.Mesh(plane, mix);
  blend.frustumCulled = false;
  function renderMany(list: number[][]) {
    sample.setSize(main.width, main.height);
    sum.setSize(main.width, main.height);
    r.setRenderTarget(sum);
    r.clear();
    mix.uniforms.tex.value = sample.texture;
    mix.uniforms.weight.value = 1 / list.length;
    for (const [ms, x, y] of list) {
      jx = x;
      jy = y;
      draw(ms, sample);
      r.setRenderTarget(sum);
      r.autoClear = false;
      r.render(blend, flat);
      r.autoClear = true;
    }
    jx = jy = 0;
    mix.uniforms.weight.value = 1;
    mix.uniforms.tex.value = sum.texture;
    r.setRenderTarget(null);
    r.render(blend, flat);
  }
  function probe(ms: number) {
    place(T.MathUtils.clamp(ms / 17000, 0, 1), ms / 1000);
    return [
      [-39, 99, 9],
      [108, 145, -73],
      [88, 20, 195],
      [ship.position.x, 6, 62],
    ].map((p) => {
      const v = new T.Vector3(...p).project(camera);
      return [((v.x + 1) * main.width) / 2, ((1 - v.y) * main.height) / 2];
    });
  }
  Object.assign(window, {
    READY: true,
    render: draw,
    probe,
    renderMany,
    setJitter: (x: number, y: number) => {
      jx = x;
      jy = y;
    },
  });
  function dispose() {
    root.traverse((o) => {
      if (o instanceof T.Mesh && o.material instanceof T.MeshBasicMaterial) {
        o.material.map?.dispose();
        o.material.dispose();
        o.geometry.dispose();
      }
      if (o instanceof T.InstancedMesh) {
        o.geometry.dispose();
        o.material.dispose();
        o.dispose();
      }
    });
    for (const item of [sample, sum, main, mirror, mix, post, plane, r])
      item.dispose();
    Object.assign(window, {
      READY: false,
      render: undefined,
      probe: undefined,
      renderMany: undefined,
      setJitter: undefined,
    });
  }
  return { explore, resize, dispose };
}
