import * as T from "three";
export const nearBankZ = 190;
export function city() {
  let seed = 173;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const root = new T.Group(),
    night = { value: 0 };
  const mat = new T.ShaderMaterial({
    uniforms: { night },
    vertexShader: `
attribute vec3 dark;
uniform float night;
varying vec3 col;
void main(){
vec3 n=normalize(normalMatrix*mat3(instanceMatrix)*normal);
float light=.79+.24*max(0.,dot(n,normalize(vec3(-.8,.55,.48))))+.07*n.y;
// The street lamps and shop windows light up ahead of the river skyline.
float street=smoothstep(180.,350.,instanceMatrix[3].z);
float lighting=mix(night,smoothstep(.025,.58,night),street);
vec3 c=mix(instanceColor*light,dark,lighting);
vec4 p=instanceMatrix*vec4(position,1.);
float haze=1.-smoothstep(-175.,45.,p.z);
col=mix(c,mix(vec3(.95,.55,.50),vec3(.20,.24,.46),night),haze*.33);
gl_Position=projectionMatrix*modelViewMatrix*p;
}`,
    fragmentShader: `varying vec3 col;void main(){gl_FragColor=vec4(col,1.);}`,
  });
  const shapes = [
    new T.BoxGeometry(),
    new T.CylinderGeometry(1, 1, 1, 32),
    new T.SphereGeometry(1, 32, 22),
    new T.TorusGeometry(1, 0.009, 5, 50),
    new T.CylinderGeometry(1, 1, 1, 8),
    new T.CylinderGeometry(0, 1, 1, 4),
  ];
  const batches = shapes.map(() => [] as [T.Matrix4, string, string][]);
  const gold = "ffba68",
    cream = "ffdfa3",
    ink = "302b44",
    blue = "516284",
    pink = "ff68c7";
  function b(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    l: number,
    c: string,
    d = "19233f",
    kind = 0,
    ry = 0,
    rz = 0,
    rx = 0,
  ) {
    const m = new T.Matrix4()
      .makeRotationFromEuler(new T.Euler(rx, ry, rz, "ZXY"))
      .scale(new T.Vector3(w, h, l))
      .setPosition(x, y, z);
    batches[kind].push([m, c, d]);
  }
  function flush() {
    const group = new T.Group();
    batches.forEach((list, k) => {
      if (!list.length) return;
      const g = shapes[k].clone(),
        mesh = new T.InstancedMesh(g, mat, list.length);
      const a = new Float32Array(list.length * 3);
      list.forEach(([m, c, d], i) => {
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, new T.Color("#" + c).convertLinearToSRGB());
        new T.Color("#" + d).convertLinearToSRGB().toArray(a, i * 3);
      });
      g.setAttribute("dark", new T.InstancedBufferAttribute(a, 3));
      group.add(mesh);
      list.length = 0;
    });
    root.add(group);
    return group;
  }
  function tower(x: number, z: number, w: number, h: number, i: number) {
    const face = z + w * 0.4;
    b(
      x,
      h / 2,
      z,
      w,
      h,
      w * 0.8,
      ["565279", "74607b", "455778", "776082", "424263"][i % 5],
      "121c39",
    );
    b(x - w * 0.45, h / 2, face, w * 0.1, h, 0.2, "fdb087", "396a9c");
    b(x, h, z, w + 0.2, 0.55, w * 0.81, gold, i % 2 ? gold : "60ceff");
    const n = Math.floor(w / 1.65);
    for (let y = 2; y < h - 1; y += 2.25)
      for (let j = 0; j < n; j++) {
        const hot = rand();
        b(
          x + w * ((j + 0.5) / n - 0.5),
          y,
          face + 0.16,
          (w / n) * 0.74,
          1.14,
          0.14,
          hot > 0.8 ? "ffbf8d" : i % 2 ? "99829b" : "7882a0",
          hot > 0.74
            ? i % 3
              ? cream
              : "74dfff"
            : hot > 0.45
              ? "345480"
              : "202b51",
        );
      }
    if (i % 3 === 0) b(x, h + 1, z, w * 0.72, 2, w * 0.6, ink, "275582");
    if (i % 4 === 0) b(x, h + 3, z, 0.23, 7, 0.23, ink, gold);
  }
  function skyline() {
    // Keep the same three depth bands, but double the actual building count
    // across each band so the skyline feels dense rather than merely layered.
    for (let row = 0; row < 3; row++)
      for (let x = -500; x < 500;) {
        const w = 6 + rand() * 10;
        tower(
          x + w / 2,
          -row * 58 - 10 - rand() * 13,
          w,
          (row === 0 ? 16 : row === 1 ? 42 : 61) * (0.4 + rand() * 0.84),
          Math.floor(rand() * 20),
        );
        x += w + rand() * 3;
      }
    // Continuous far bank and the projecting terrace under the Pearl's legs.
    b(0, 0, -98, 1040, 3, 201, ink);
    b(-39, 0, 7, 29, 3, 12, ink, "263551");
    b(-39, 1.5, 13, 29, 0.32, 0.4, cream, gold);
    for (let i = -200; i < 200; i++) {
      b(i * 1.5, 2, 3, 1, 0.46, 0.4, cream, gold);
      b(i * 1.5, 3 + rand(), 2, 1 + rand(), 1.6, 1, "323349", "12213a", 2);
    }
  }
  function pearl(x: number, z: number) {
    const pearlScale = 0.52;
    const baseB = b;
    const pb = (
      px: number,
      py: number,
      pz: number,
      w: number,
      h: number,
      l: number,
      c: string,
      d = "19233f",
      kind = 0,
      ry = 0,
      rz = 0,
      rx = 0,
    ) =>
      baseB(
        x + (px - x) * pearlScale,
        py * pearlScale,
        z + (pz - z) * pearlScale,
        w * pearlScale,
        h * pearlScale,
        l * pearlScale,
        c,
        d,
        kind,
        ry,
        rz,
        rx,
      );
    for (const s of [-1, 1])
      pb(x + s * 9, 15, z, 1.4, 35, 1.4, "d6ac99", "f995cc", 1, 0, s * 0.5);
    for (const dx of [-3, 0, 3]) {
      pb(x + dx, 57, z, 1.18, 105, 1.18, "dec0ae", "aba1da", 1);
      pb(x + dx - 0.78, 57, z + 0.85, 0.21, 101, 0.21, cream, "ffb3f7", 1);
    }
    for (let y = 45; y < 88; y += 12)
      pb(x, y, z, 4.45, 2, 4.45, "a66578", pink, 1);
    pb(x, 120, z, 1.45, 41, 1.45, "dfadb3", "fb8dd4", 1);
    pb(x, 149, z, 0.45, 30, 0.45, "793e60", "ffd2ce", 1);
    for (const [y, r] of [
      [31, 13],
      [99, 10],
      [134, 3.7],
    ]) {
      pb(x, y, z, r, r, r, "d65162", "fa398d", 2);
      for (let i = -5; i <= 5; i++) {
        const a = i * 0.16,
          s = Math.sqrt(1 - a * a) * r + 0.08;
        pb(
          x,
          y + a * r,
          z,
          s,
          i === -3 ? 1.25 : 0.22,
          s,
          i < 0 ? ink : cream,
          i < 0 ? "8e56ca" : "ffddf1",
          1,
        );
      }
      for (let i = 0; i < 16; i++)
        pb(
          x,
          y,
          z,
          r + 0.1,
          r + 0.1,
          r + 0.1,
          "ffc7a6",
          "ffbedd",
          3,
          (i * Math.PI) / 16,
          0.55,
        );
      pb(
        x,
        y - r * 0.68,
        z,
        r * 0.82,
        r * 0.18,
        r * 0.82,
        "59405d",
        "ab439c",
        1,
      );
      pb(x, y - r * 0.79, z, r * 0.73, 0.7, r * 0.73, cream, "fff2bb", 1);
    }
  }
  function giants() {
    pearl(-39, 9);
    for (let j = 0; j < 11; j++) {
      const w = 20 - j * 1.38,
        y = 6 + j * 10;
      b(54, y, -32, w, 10, 14, "594968");
      for (let i = 0; i < 5; i++)
        b(54, y - 4 + i * 2, -24.8, w + 0.4, 0.54, 0.4, "df9d8c", cream);
    }
    b(54, 116, -32, 0.66, 15, 0.66, ink, cream);
    tower(77, -58, 21, 111, 2);
    for (const dx of [-1, 1])
      b(77 + dx * 9.4, 117, -58, 2.3, 16, 13, blue, "6bcfff");
    b(77, 125, -58, 21, 2.4, 13, blue, "76eaff");
    for (let j = 0; j < 90; j++) {
      const r = 14 - j * 0.054,
        y = j * 1.61,
        x = 108 + Math.sin(j * 0.03) * 3;
      b(
        x,
        y,
        -73,
        r,
        1.62,
        r,
        j % 8 ? "5d688c" : "c3929a",
        j % 8 ? "203b60" : "61b6fb",
        4,
        j * 0.021,
      );
      b(
        x,
        y + 0.7,
        -73,
        r + 0.08,
        0.23,
        r + 0.08,
        "ffbe95",
        j > 83 ? "ffd094" : "5088aa",
        4,
        j * 0.021,
      );
    }
  }
  function palace(x: number, z: number, clock: boolean) {
    const stone = "d69875",
      lit = "dc833f";
    b(x, 24, z, 67, 44, 40, stone, "995332");
    for (const y of [4, 6, 14, 39, 41, 45, 47])
      b(x, y, z, 69, y === 41 ? 2 : 0.9, 42, cream, gold);
    for (let i = -7; i <= 7; i++) {
      for (let y = 9; y < 40; y += 6) {
        b(
          x + i * 4.3,
          y,
          z + 20.2,
          2.6,
          4,
          0.4,
          ink,
          rand() < 0.52 ? "382540" : cream,
        );
        b(x + i * 4.3, y, z + 20.6, 0.22, 4, 0.25, stone, lit);
        b(x + i * 4.3, y - 2, z + 20.6, 3, 0.42, 0.8, cream, gold);
      }
      if (Math.abs(i) < 5) {
        b(x + i * 4.3 + 2, 26, z + 21, 0.85, 23, 0.85, cream, lit, 1);
        for (const y of [15, 37, 38])
          b(x + i * 4.3 + 2, y, z + 21, 2.3, 0.9, 2.3, cream, cream);
      }
    }
    for (const side of [-1, 1])
      for (let i = -4; i <= 4; i++)
        for (let y = 9; y < 40; y += 6)
          b(x + side * 33.6, y, z + i * 4, 0.5, 4, 2.5, ink, lit);
    if (x < -190) {
      b(x, 56, z, 37, 20, 31, "ac765f", "974729");
      b(x, 76, z, 24, 29, 24, "396463", "35767a", 5, Math.PI / 4);
      b(x, 91, z, 1.7, 5, 1.7, gold, gold, 1);
      for (let i = -4; i <= 4; i++)
        b(x + i * 4, 55, z + 15.6, 2, 13, 0.45, ink, cream);
    } else if (clock) {
      for (const [y, w, h] of [
        [50, 30, 7],
        [58, 19, 12],
        [70, 16, 14],
        [79, 11, 5],
        [84, 6, 5],
      ]) {
        b(x, y, z, w, h, w, stone, lit);
        b(x, y + h / 2, z, w + 2, 1, w + 2, cream, gold);
      }
      b(x, 70, z + 8.2, 6, 1, 6, ink, ink, 1, 0, 0, Math.PI / 2);
      b(x, 70, z + 8.6, 5.5, 1, 5.5, cream, "fffada", 1, 0, 0, Math.PI / 2);
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        b(
          x + 4.65 * Math.sin(a),
          70 + 4.65 * Math.cos(a),
          z + 9.2,
          0.34,
          1,
          0.2,
          ink,
          ink,
          0,
          0,
          -a,
        );
      }
      b(x - 1, 71.5, z + 9.5, 0.54, 4, 0.3, ink, ink, 0, 0, 0.61);
      b(x + 1.4, 70.7, z + 9.5, 0.54, 3.5, 0.3, ink, ink, 0, 0, -1.1);
      b(x, 90, z, 0.32, 12, 0.32, ink, gold);
    } else {
      b(x, 52, z, 15, 11, 15, stone, lit, 1);
      b(x, 57, z, 14, 14, 14, "856879", gold, 2);
      for (let i = 0; i < 10; i++)
        b(x, 57, z, 14.2, 14.2, 14.2, cream, cream, 3, i * 0.314);
      for (const y of [48, 55, 58]) b(x, y, z, 16, 1.5, 16, cream, gold, 1);
      b(x, 72, z, 2, 5, 2, ink, gold, 1);
    }
  }
  function storefront(side: number, z: number, i: number) {
    const x = side * (52 + rand() * 14);
    const bays = 12,
      width = 98,
      depth = 62;
    const stone = ["af6356", "d7a07a", "956169", "bc8567", "e0ad83"][i % 5];
    const h =
      54 + Math.floor(rand() * 5) * 11 + (i > 8 ? (side > 0 ? 21 : 13) : 0);
    const mid = x + (side * width) / 2;
    b(mid, h / 2, z, width, h, depth, stone, "543447");
    for (let j = 0; j < bays; j++) {
      const wx = x + side * (4 + j * 8);
      b(wx, 11, z + 31, 6.5, 13, 1, ink, cream);
      b(wx, 11, z + 31.7, 0.55, 13, 0.5, stone, ink);
      b(wx, 14, z + 31.7, 7, 0.5, 0.5, cream, ink);
      for (const dx of [-2, 2])
        b(
          wx + dx,
          18,
          z + 33,
          4,
          1,
          6,
          dx < 0 ? cream : i % 2 ? "a6372b" : "286059",
          dx < 0 ? cream : ink,
          0,
          0,
          0,
          0.24,
        );
    }
    for (const y of [5, 21, 23, h - 4, h, h + 2])
      b(mid, y, z, width + 2, 1.15, depth + 2, cream, gold);
    for (let y = 29; y < h - 4; y += 10) {
      for (let j = -3; j <= 3; j++) {
        const wz = z + j * 8;
        b(x, y, wz, 1, 7, 4.4, ink, rand() > 0.4 ? gold : ink);
        b(x - side * 0.6, y - 3.6, wz, 2, 0.7, 5.6, cream, "d88150");
        b(x - side * 0.6, y, wz, 0.6, 7, 0.4, stone, ink);
      }
      for (let j = 0; j < bays; j++) {
        const wx = x + side * (4 + j * 8);
        b(wx, y, z + 31, 4.8, 7, 0.6, "48374a", rand() > 0.56 ? cream : ink);
        b(wx, y - 3.6, z + 31.5, 5.9, 0.7, 1.5, cream, "d88150");
        b(wx, y, z + 31.5, 0.35, 7, 0.4, stone, ink);
        b(wx, y + 1, z + 31.5, 5, 0.36, 0.4, stone, ink);
      }
    }
    for (let j = -3; j <= 3; j++) {
      b(x, 12, z + j * 8, 1, 15, 7, "493549", cream);
      b(x - side, 12, z + j * 8 + 4, 2, 18, 1.5, cream, "bc6c41");
    }
    for (let j = 0; j < 24; j++)
      b(
        x - side * 3,
        18,
        z - 29 + j * 2.5,
        7,
        0.75,
        2.5,
        j % 2 ? cream : "a33132",
        j % 2 ? gold : "ba3232",
        0,
        0,
        side * 0.27,
      );
    if (i % 3 === 0) {
      for (let j = 0; j < 4; j++)
        b(mid, h + j * 4, z, 60 - j * 10, 5, 34 - j * 4, stone, "804353");
      b(mid, h + 21, z, 0.46, 21, 0.46, ink, gold);
    } else
      for (let j = 0; j < bays; j++)
        b(x + side * (4 + j * 8), h + 4, z + 30, 2, 5, 2, cream, gold);
    if (i % 2 === 0) signboard(x, side, z + 27, i);
  }
  function signboard(x: number, s: number, z: number, i: number) {
    const labels = [
      "江畔茶楼",
      "沪光影城",
      "春申饭店",
      "海派书局",
      "金陵百货",
      "云锦绸庄",
      "浦江旅社",
      "星辰钟表",
      "申城照相",
      "红棉剧场",
      "南风茶室",
      "海上画报",
      "东海戏院",
      "明珠酒店",
      "霞光歌厅",
      "新月商行",
    ];
    const index = (i + (s === 1 ? 3 : 0)) % labels.length;
    const board = document.createElement("canvas");
    board.width = 192;
    board.height = 768;
    const ctx = board.getContext("2d")!;
    ctx.fillStyle = ["#922132", "#135451", "#a73828", "#28364f"][index % 4];
    ctx.fillRect(0, 0, 192, 768);
    ctx.strokeStyle = "#ffce75";
    ctx.lineWidth = 5;
    ctx.strokeRect(7, 7, 178, 754);
    ctx.lineWidth = 2;
    ctx.strokeRect(15, 15, 162, 738);
    ctx.font = "bold 145px KaiTi,serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffefba";
    ctx.shadowBlur = 13;
    ctx.shadowColor = "#ffb239";
    Array.from(labels[index]).forEach((v, j) =>
      ctx.fillText(v, 96, 135 + j * 170),
    );
    const tex = new T.CanvasTexture(board);
    const panel = new T.Mesh(
      new T.PlaneGeometry(11, 44),
      new T.MeshBasicMaterial({ map: tex }),
    );
    const y = 39 + (index % 3) * 8,
      cx = x - s * (10 + (i % 3) * 4);
    panel.position.set(cx, y, z + 1.3);
    root.add(panel);
    b(cx, y, z, 11.7, 45, 2, ink, ink);
    for (const dy of [-18, 18])
      b(x - s * 8, y + dy, z, 18, 0.55, 0.6, ink, gold);
  }
  function plaza() {
    for (const s of [-1, 1]) {
      for (let j = 0; j < 7; j++) {
        const x = s * (48 + j * 23),
          z = 1340 + (j % 3) * 49;
        b(x, 5, z, 19, 3, 11, "905951", "433042");
        b(x, 6.6, z, 20, 0.8, 12, cream, gold);
        b(x, 16, z, 1.1, 22, 1.1, "523543", ink, 1);
        for (let k = 0; k < 24; k++) {
          const a = k * 2.4,
            r = rand() * 10;
          b(
            x + r * Math.cos(a),
            25 + rand() * 9 - r * 0.5,
            z + r * Math.sin(a),
            4 + rand() * 3,
            5,
            5,
            ["893e37", "be5836", "e48b40", "873542"][k % 4],
            ink,
            2,
          );
        }
        for (let k = 0; k < 12; k++)
          b(
            x + rand() * 17 - 8,
            7.6,
            z + 4,
            1.55,
            1.4,
            1.35,
            k % 2 ? "d44d43" : "ffad53",
            gold,
            2,
          );
      }
      for (let j = 0; j < 8; j++)
        b(s * (2 + j * 4), 3.2, 1770, 2.5, 0.18, 104, cream, "856b6a");
      for (let j = 0; j < 6; j++) {
        const z = 1350 + j * 175;
        b(s * 25, 3.2, z, 0.7, 0.18, 76, cream, gold);
        b(s * 33, 3.6, z, 1, 0.22, 173, "fed19d", gold);
      }
    }
  }
  function avenue() {
    plaza();
    const landEnd = 4200;
    const length = landEnd - nearBankZ;
    const center = nearBankZ + length / 2;
    b(0, 1, center, 2500, 4, length, "594454", "232337");
    for (const s of [-1, 1]) {
      for (let i = 0; i < 14; i++)
        storefront(s, 385 + i * 74 + (s === 1 ? 15 : 0), i);
      b(s * 162, 3, center, 258, 1, length, "ba8577", "69414d");
      b(s * 32, 3.1, center, 0.56, 0.18, length, "e6b899", "b58e76");
      for (let j = 0; j < 40; j++) {
        const z = 350 + j * 30,
          x = s * 35;
        b(s * 25, 3.15, z, 0.56, 0.22, 13, cream, gold);
        if (j % 2 === 0 && z < 1080) {
          b(x, 17, z, 0.43, 28, 0.43, ink, ink, 1);
          b(x, 31, z, 1.12, 2.35, 1.12, cream, "fff1b2", 2);
          b(x, 33, z, 2, 1.4, 2, ink, gold, 5);
        }
        if (j % 5 === 0)
          for (let k = 0; k < 8; k++)
            b(s * (2 + k * 4), 3.15, z - 6, 2.3, 0.18, 6, "e1b998", "876967");
      }
    }
  }
  function quay() {
    avenue();
    // A raised promenade closes the street before the water.
    const railZ = nearBankZ + 6;
    b(0, 3.35, nearBankZ + 15, 104, 0.9, 30, "c28f78", "624352");
    for (const y of [4.2, 6, 7])
      b(0, y, railZ, 102, 0.24, 0.38, ink, y === 7 ? gold : ink);
    for (let x = -45; x <= 45; x += 6)
      b(x, 5.45, railZ, 0.56, 3.4, 0.56, ink, "392d46");
    for (const sign of [-1, 1]) {
      palace(sign * 101, 272, sign === 1);
      palace(sign * 175, 269, sign !== 1);
      for (let j = 0; j < 21; j++) {
        const z = railZ + j * 7,
          x = sign * 51;
        b(x, 5, z, 0.55, 4, 0.6, "443343");
        for (const y of [4, 6, 7]) b(x, y, z, 0.32, 0.23, 7.1, ink, gold);
        for (let k = 0; k < 7; k++)
          b(
            x + sign * (8 + rand() * 10),
            5 + rand() * 7,
            z + rand() * 5,
            3 + rand() * 3,
            4,
            4,
            rand() > 0.5 ? "433450" : "654154",
            "0e1930",
            2,
          );
      }
    }
  }
  function ferry() {
    for (const [y, w, h, c] of [
      [1, 35, 2, ink],
      [2, 37, 0.6, gold],
      [3.5, 30, 2.6, "bb764d"],
      [6, 25, 2.3, "ffd287"],
      [8, 12, 1.8, ink],
    ] as const)
      b(0, y, 0, w, h, 7, c, c);
    for (let i = -7; i <= 7; i++)
      for (let j = 0; j < 2; j++)
        if (Math.abs(i) < 7 - j)
          b(i * 2, 3.6 + j * 2.4, 3.55, 1.52, 1.45, 0.25, ink, ink);
    for (const y of [5, 7.3])
      b(0, y, 0, y === 5 ? 31 : 27, 0.42, 8, ink, "fff1bb");
    for (const side of [-1, 1])
      b(side * 17, 1.55, 0, 3, 1.3, 7, ink, ink, 0, 0, side * 0.35);
    b(0, 10, 0, 0.25, 6, 0.25, ink, cream);
    return flush();
  }
  skyline();
  giants();
  quay();
  flush();
  const ship = ferry();
  return { root, night, ship };
}
