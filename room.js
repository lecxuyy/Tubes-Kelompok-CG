// satuan dalam meter, sumbu Y ke atas
function buildRoom(scene) {
  const T = THREE;
  const PI = Math.PI;
  let seed = 263;

  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }

  // bikin tekstur di canvas biar tetep jalan waktu dibuka langsung via file://
  function texture(w, h, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext('2d'), w, h);

    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }

  function gradient(c, w, h, colors) {
    const g = c.createLinearGradient(0, 0, 0, h);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }

  function disc(c, x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, PI * 2);
    c.fill();
  }

  function stars(c, w, h) {
    for (let i = 0; i < 340; i++) {
      disc(c, random() * w, random() * h, random() * 1.6, '#ffffffaa');
    }
  }

  function city(day) {
    return texture(1400, 680, (c, w, h) => {
      gradient(
        c,
        w,
        h,
        day
          ? ['#529ee0', '#9ed9ff', '#ffe8d5', '#fff3dc']
          : ['#151344', '#4335a1', '#ab64ed', '#fe81b2', '#5341a3']
      );
      if (!day) stars(c, w, h * 0.53);

      c.shadowColor = day ? '#fff4dc' : '#efe2ff';
      c.shadowBlur = 45;
      disc(c, 782, 224, day ? 53 : 40, day ? '#ffface' : '#fff6fc');
      c.shadowBlur = 0;

      for (let i = 0; i < 40; i++) {
        c.fillStyle = day ? '#ffffff42' : '#f9b0ef1a';
        c.fillRect(random() * w, random() * h * 0.57, 40 + random() * 280, random() * 5 + 1);
      }

      const layers = day
        ? ['#a1b8ce', '#859fc4', '#587197', '#43577a']
        : ['#8148bb', '#502b92', '#302466', '#191a45'];
      const windowColors = ['#ffe4ad', '#ff8cbc', '#7993ff', '#ccd4ff'];

      for (let j = 0; j < 4; j++) {
        let x = -30;
        while (x < w) {
          const bw = 25 + Math.floor(random() * 55) + j * 12;
          const y = 310 + random() * 150 + j * 64 - (random() < 0.16 ? 115 : 0);

          c.fillStyle = layers[j];
          c.fillRect(x, y, bw, h);
          c.fillRect(x + bw * 0.24, y - 16, bw * 0.5, 19);

          if (random() > 0.55) {
            c.fillRect(x + bw * 0.5, y - 52, 3, 45);
            disc(c, x + bw * 0.5 + 1, y - 52, 2.5, '#ff678f');
          }

          for (let a = x + 6; a < x + bw - 6; a += 10) {
            for (let b = y + 8; b < h; b += 14) {
              if (random() > 0.52) continue;
              c.fillStyle = day ? '#fffadd55' : windowColors[Math.floor(random() * 4)];
              c.globalAlpha = 0.35 + random() * 0.62;
              c.fillRect(a, b, 5, 7);
            }
          }

          c.globalAlpha = 1;
          x += bw + random() * 6;
        }
      }
    });
  }

  function landscape(poster = false) {
    return texture(1024, poster ? 1360 : 480, (c, w, h) => {
      gradient(
        c,
        w,
        h,
        poster
          ? ['#191830', '#393465', '#e682a9']
          : ['#160c47', '#7131b6', '#ff62c4', '#ff9270']
      );
      stars(c, w, h * 0.6);

      const radius = poster ? 217 : 116;
      const x = poster ? 510 : 610;
      const y = poster ? 530 : 238;

      c.shadowColor = '#ff70ae';
      c.shadowBlur = 50;
      disc(c, x, y, radius, '#ffae85');
      c.shadowBlur = 0;

      c.save();
      c.beginPath();
      c.arc(x, y, radius, 0, PI * 2);
      c.clip();
      gradient(c, w, h, ['#fffbab', '#ff997b', '#ff0084']);
      for (let j = 0; j < 10; j++) {
        c.fillStyle = '#bd4197';
        c.fillRect(0, y + j * radius * 0.11, w, 1 + j * 0.6);
      }
      c.restore();

      const ridgeColors = ['#973c9a', '#4a2186', '#281855', '#110d35'];
      for (let k = 0; k < 4; k++) {
        c.beginPath();
        c.moveTo(0, h);
        for (let i = 0; i <= w; i += 4) {
          const v =
            0.7 +
            0.063 * k -
            Math.abs(i / w - 0.59) * 0.55 +
            0.058 * Math.sin(i / 72 + 4 * k) +
            0.02 * Math.sin(i / 26 + k) +
            0.015 * random();
          c.lineTo(i, h * v);
        }
        c.lineTo(w, h);
        c.closePath();
        c.fillStyle = ridgeColors[k];
        c.fill();
      }

      if (!poster) {
        for (let i = 0; i < 115; i++) {
          c.fillStyle = ['#f7aeff', '#895bff'][i % 2];
          c.fillRect(random() * w, h * (0.9 + random() * 0.1), random() * 6 + 1, 1.6);
        }
      } else {
        c.fillStyle = '#fff0f2';
        c.font = 'bold 64px sans-serif';
        c.fillText('N° 03', 65, 122);
        c.font = '30px sans-serif';
        c.fillText('N I G H T F A L L', 70, 1285);
      }
    });
  }

  function wood() {
    return texture(1024, 1024, (c, w, h) => {
      const plankColors = ['#776872', '#6a606c', '#726674', '#736775', '#857782'];
      for (let j = 0; j < 20; j++) {
        let x = -random() * 460;
        while (x < w) {
          const l = 285 + random() * 300;
          const y = (j * h) / 20;
          c.fillStyle = plankColors[Math.floor(random() * 5)];
          c.fillRect(x, y, l, 53);

          for (let n = 0; n < 160; n++) {
            c.fillStyle = random() > 0.5 ? '#ffe1c50c' : '#0e072015';
            c.fillRect(x + random() * l, y + random() * 51, random() * 95, 0.4 + random() * 1.4);
          }

          c.fillStyle = '#201a2bb0';
          c.fillRect(x, y, l, 2);
          c.fillRect(x, y, 2, 51);
          x += l;
        }
      }
    });
  }

  function fabric(color) {
    return texture(512, 512, (c, w, h) => {
      c.fillStyle = color;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 52000; i++) {
        c.fillStyle = random() > 0.5 ? '#00001622' : '#fffaff1a';
        c.fillRect(random() * w, random() * h, 2, 1);
      }
    });
  }

  function radial(color, strength) {
    return texture(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      for (const [t, a] of [[0, 1], [0.24, 0.68], [0.6, 0.23], [1, 0]]) {
        g.addColorStop(t, 'rgba(' + color + ',' + strength * a + ')');
      }
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    });
  }

  const materials = new Map();
  function matte(color) {
    if (typeof color !== 'string') return color;
    if (!materials.has(color)) {
      materials.set(color, new T.MeshStandardMaterial({ color, roughness: 0.79 }));
    }
    return materials.get(color);
  }

  const basic = (color) => new T.MeshBasicMaterial({ color });
  const print = (map) => new T.MeshBasicMaterial({ map });
  const cloth = (color) => new T.MeshStandardMaterial({ map: fabric(color), roughness: 1 });

  const metal = '#232433';
  const black = '#10111b';
  const trim = '#383748';
  const ivory = '#e2dbef';

  const violet = basic('#bc85ff');
  const blue = basic('#74ddff');
  const pink = basic('#ff73dd');
  const warm = basic('#ffda99');

  const shadowMat = new T.MeshBasicMaterial({
    map: radial('0,0,10', 0.89),
    transparent: true,
    depthWrite: false,
  });
  const haloMap = radial('255,255,255', 1);

  const objects = [];
  const glows = [];

  function group(parent, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }

  function object(name, x, y, z, angle = 0) {
    const o = group(scene, x, y, z);
    o.name = name;
    o.rotation.y = angle;
    o.userData = { origin: o.position.clone(), angle };
    objects.push(o);
    return o;
  }

  function mesh(p, geometry, material, x, y, z) {
    const m = new T.Mesh(geometry, matte(material));
    m.position.set(x, y, z);
    m.receiveShadow = true;
    m.castShadow = !m.material.isMeshBasicMaterial;
    p.add(m);
    return m;
  }

  function box(p, m, x, y, z, w, h, d, r = 0) {
    return mesh(p, r ? new T.RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d), m, x, y, z);
  }

  function plane(p, m, x, y, z, w, h, rx = 0, ry = 0) {
    const q = mesh(p, new T.PlaneGeometry(w, h), m, x, y, z);
    q.rotation.set(rx, ry, 0);
    q.castShadow = false;
    return q;
  }

  function cylinder(p, m, x, y, z, r, h, rb = r, n = 24) {
    return mesh(p, new T.CylinderGeometry(r, rb, h, n), m, x, y, z);
  }

  function ball(p, m, x, y, z, w, h = w, d = w) {
    const b = mesh(p, new T.SphereGeometry(1, 16, 12), m, x, y, z);
    b.scale.set(w, h, d);
    return b;
  }

  function ring(p, m, x, y, z, r, t) {
    return mesh(p, new T.TorusGeometry(r, t, 8, 40), m, x, y, z);
  }

  function shadow(p, x, z, w, d, y = 0.009) {
    plane(p, shadowMat, x, y, z, w, d, -PI / 2);
  }

  function halo(p, x, y, z, color, w, h, opacity = 0.55, rx = 0, ry = 0) {
    const m = new T.MeshBasicMaterial({
      map: haloMap,
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: T.AdditiveBlending,
    });
    glows.push({ m, opacity });
    return plane(p, m, x, y, z, w, h, rx, ry);
  }

  function point(parent, color, x, y, z, power, distance) {
    const l = new T.PointLight(color, power, distance, 1.65);
    l.position.set(x, y, z);
    parent.add(l);
    return l;
  }

  function plant(p, x, y, z, size, pot = ivory) {
    const g = group(p, x, y, z);
    g.scale.setScalar(size);
    cylinder(g, pot, 0, 0.185, 0, 0.228, 0.37, 0.173, 32);
    cylinder(g, black, 0, 0.373, 0, 0.208, 0.018);
    cylinder(g, pot, 0, 0.353, 0, 0.239, 0.046);

    const leafColors = ['#499667', '#327955', '#62b086', '#357c72'];
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4;
      const l = 0.22 + random() * 0.26;
      const spread = 0.13 + random() * 0.22;
      const branch = group(g, 0, 0.34, 0);
      branch.rotation.y = a;
      branch.rotation.z = spread * 3.5;

      const leaf = ball(branch, leafColors[i % 4], 0, l * 0.85, 0, 0.069, l, 0.034);
      leaf.rotation.y = a * 0.85;
    }
  }

  function books(p, x, y, z, n) {
    const bookColors = [ivory, '#ae7287', '#7969ac', '#414964', '#dbab75'];
    for (let i = 0; i < n; i++) {
      const h = 0.27 + random() * 0.16;
      box(p, bookColors[i % 5], x + i * 0.082, y + h / 2, z, 0.078, h, 0.24, 0.007);
      box(p, i % 2 ? ivory : trim, x + i * 0.082, y + 0.084, z + 0.12, 0.061, 0.014, 0.004);
    }
  }

  // dinding depan & kanan dibiarin kebuka biar kelihatan kayak maket
  const base = group(scene);
  const back = group(scene, 0, 0, -3);
  const left = group(scene, -3.6, 0, 0);
  left.rotation.y = PI / 2;

  shadow(base, 0, 0, 11.2, 10, -0.418);
  const ledWash = texture(16, 128, (c, w, h) => {
    gradient(c, w, h, ['#ffffffff', '#ffffff75', '#ffffff30', '#ffffff0d', '#ffffff00']);
  });

  box(base, '#252338', 0, -0.21, 0, 7.52, 0.36, 6.32, 0.074);
  box(base, '#433d59', 0, -0.07, 0, 7.48, 0.11, 6.28, 0.042);
  plane(base, new T.MeshStandardMaterial({ map: wood() }), 0, 0, 0, 7.44, 6.24, -PI / 2);

  for (const [wall, length] of [[back, 7.5], [left, 6.28]]) {
    box(wall, '#515165', 0, 1.92, -0.083, length, 3.84, 0.165);
    box(wall, trim, 0, 3.85, -0.077, length + 0.025, 0.085, 0.2, 0.014);
    box(wall, metal, 0, 0.094, 0.026, length, 0.185, 0.064);
    box(wall, violet, 0, 0.185, 0.055, length - 0.25, 0.025, 0.019);

    box(wall, metal, 0, 3.69, 0.046, length - 0.2, 0.115, 0.125, 0.018);
    box(wall, violet, 0, 3.635, 0.105, length - 0.23, 0.029, 0.026);

    const m = new T.MeshBasicMaterial({
      map: ledWash,
      color: '#8936ff',
      transparent: true,
      opacity: 0.87,
      depthWrite: false,
      blending: T.AdditiveBlending,
    });
    glows.push({ m, opacity: 0.87 });

    plane(wall, m, 0, 3.222, 0.117, length - 0.23, 0.8);
    plane(wall, m, 0, 0.416, 0.065, length - 0.25, 0.44).rotation.z = PI;
    plane(wall, m, 0, 0.006, 0.41, length - 0.26, 0.69, -PI / 2);
    plane(wall, shadowMat, 0, 0.08, 0.015, length - 0.2, 0.82);
  }

  box(back, trim, 3.7, 1.9, -0.04, 0.099, 3.8, 0.24);
  box(left, trim, -3.103, 1.9, -0.04, 0.11, 3.8, 0.28);
  for (let i = 0; i < 13; i++) {
    box(back, '#312f45', 2.066 + i * 0.121, 1.908, 0.045, 0.08, 3.33, 0.1, 0.009);
  }

  const sky = print(city(false));
  const nightSky = sky.map;
  const daySky = city(true);
  const win = group(left, -0.42, 2.365, 0.06);

  box(win, black, 0, 0, 0, 4.08, 2.19, 0.095, 0.035);
  plane(win, sky, 0, 0, 0.054, 3.93, 2.033);
  for (const x of [-1.91, -0.68, 0.68, 1.91]) {
    box(win, metal, x, 0, 0.087, 0.052, 2.08, 0.081);
  }
  box(win, metal, 0, 0.546, 0.087, 3.93, 0.048, 0.077);
  box(win, trim, 0, -1.086, 0.092, 4.19, 0.12, 0.31, 0.026);

  for (let i = 0; i < 5; i++) {
    for (const side of [-1, 1]) {
      box(
        win,
        i % 2 ? '#393752' : '#4b486d',
        side * (1.824 + i * 0.105),
        -0.006,
        0.18 + 0.051 * (i % 2),
        0.169,
        2.39,
        0.132,
        0.062
      );
    }
  }

  // kasur, dipan, sama selimut
  const bed = object('Tempat tidur', -1.864, 0, 1.605);
  shadow(bed, 0, 0, 4.81, 3.26);
  box(bed, metal, 0, 0.21, 0, 3.27, 0.38, 2.11, 0.07);
  box(bed, trim, 0, 0.39, 0, 3.36, 0.16, 2.16, 0.065);
  box(bed, '#393848', -1.61, 0.629, 0, 0.17, 1.25, 2.18, 0.075);
  box(bed, cloth('#c9c7e4'), 0, 0.57, 0, 3.19, 0.33, 2.039, 0.151);

  const blanket = cloth('#656589');
  box(bed, blanket, 0.388, 0.699, 0, 2.534, 0.345, 2.159, 0.156);
  box(bed, cloth('#a6a4c6'), -0.728, 0.84, 0, 0.414, 0.135, 2.128, 0.065);

  const throwMat = cloth('#34344b');
  box(bed, throwMat, 1.031, 0.843, 0, 0.699, 0.128, 2.185, 0.062);

  for (const side of [-1, 1]) {
    box(bed, throwMat, 1.031, 0.615, side * 1.062, 0.693, 0.46, 0.064, 0.031);
    for (let i = 0; i < 2; i++) {
      const x = 1.031 + side * (0.243 + i * 0.045);
      box(bed, '#8981b1', x, 0.91, 0, 0.016, 0.006, 2.13);
      for (const k of [-1, 1]) {
        box(bed, '#8981b1', x, 0.609, k * 1.096, 0.016, 0.44, 0.005);
      }
    }
    const pillow = box(bed, cloth('#e5e1f3'), -1.206, 0.872, side * 0.505, 0.631, 0.31, 0.897, 0.153);
    pillow.rotation.z = -0.23;
    pillow.rotation.y = side * 0.072;
  }

  // karpet
  const mat = object('Karpet', 1.13, 0, 0.377);
  box(mat, cloth('#35334c'), 0, 0.022, 0, 3.68, 0.041, 4.14, 0.018);
  for (const s of [-1, 1]) {
    box(mat, '#777298', 1.725 * s, 0.044, 0, 0.018, 0.003, 3.9);
    box(mat, '#777298', 0, 0.044, s * 1.945, 3.465, 0.003, 0.018);
  }

  // rak buku sudut + bingkai foto
  const shelf = object('Rak buku', -2.58, 0, -2.559);
  shadow(shelf, 0, 0, 2.71, 1.62);
  box(shelf, metal, 0, 1.365, -0.29, 1.45, 2.723, 0.058);
  for (const s of [-1, 1]) {
    box(shelf, '#393749', s * 0.703, 1.37, 0, 0.079, 2.74, 0.649, 0.014);
  }
  for (let i = 0; i < 5; i++) {
    box(shelf, trim, 0, 0.1 + i * 0.657, 0, 1.42, 0.081, 0.643, 0.014);
  }
  for (let i = 0; i < 3; i++) {
    box(shelf, warm, 0, 1.357 + i * 0.657, 0.161, 1.29, 0.012, 0.026);
    halo(shelf, 0, 1.23 + i * 0.657, -0.254, '#ffa371', 2.11, 1.39, 0.41);
  }

  books(shelf, -0.553, 0.8, 0.069, 8);
  books(shelf, 0.142, 1.453, 0.08, 6);
  plant(shelf, -0.315, 1.453, 0.077, 0.56);

  box(shelf, '#64617f', 0, 0.34, 0.042, 1.18, 0.39, 0.49, 0.037);
  box(shelf, black, 0, 0.414, 0.293, 0.27, 0.053, 0.021, 0.01);
  plant(shelf, -0.28, 2.77, 0.025, 0.823);

  for (let i = 0; i < 3; i++) {
    box(shelf, [ivory, trim, '#ba897c'][i], 0.365, 2.8 + i * 0.071, 0.073, 0.43, 0.068, 0.32, 0.008);
  }

  const photoMap = print(
    texture(500, 350, (c, w, h) => {
      gradient(c, w, h, ['#ffc495', '#dd80c2', '#8072c7']);
      for (let i = 0; i < 3; i++) {
        const x = 112 + 138 * i;
        const y = i === 1 ? 116 : 161;
        disc(c, x, y, 52, '#ffebcf');
        disc(c, x, y + 165, 105, '#413a78');
      }
    })
  );

  const frame = object('Bingkai foto', -2.58, 2.114, -2.459);
  box(frame, ivory, 0, 0.266, 0, 0.738, 0.532, 0.049, 0.01);
  plane(frame, photoMap, 0, 0.269, 0.026, 0.652, 0.452);

  const bedside = object('Nakas dan lampu', -3.035, 0, -0.28);
  shadow(bedside, 0, 0, 1.69, 1.73);
  box(bedside, metal, 0, 0.403, 0, 0.904, 0.79, 0.929, 0.038);
  box(bedside, trim, 0, 0.821, 0, 0.96, 0.084, 0.961, 0.029);

  for (let i = 0; i < 2; i++) {
    box(bedside, '#494357', 0.455, 0.217 + 0.38 * i, 0, 0.036, 0.331, 0.85, 0.016);
    box(bedside, black, 0.483, 0.275 + 0.38 * i, 0, 0.025, 0.034, 0.283, 0.008);
  }

  cylinder(bedside, '#ab8069', -0.01, 0.917, -0.042, 0.16, 0.109);
  ball(bedside, warm, -0.01, 1.123, -0.042, 0.192);
  halo(bedside, 0, 1.144, 0.154, '#ff8756', 1.24, 1.253, 0.59);
  point(bedside, '#ff9959', 0.038, 1.26, -0.043, 1.08, 2.5);

  // meja, monitor, PC, sama aksesorisnya
  const desk = object('Meja komputer', 0.541, 0, -2.238);
  shadow(desk, 0, 0, 5.43, 2.73);
  box(desk, '#464355', 0, 1.006, 0, 4.324, 0.123, 1.329, 0.043);
  box(desk, metal, 0, 0.941, 0, 4.232, 0.047, 1.291, 0.019);
  box(desk, violet, 0, 0.934, 0.647, 4.19, 0.014, 0.013);

  for (const z of [-0.489, 0.489]) {
    box(desk, metal, -1.971, 0.477, z, 0.096, 0.95, 0.097, 0.012);
  }
  box(desk, metal, -1.971, 0.085, 0, 0.094, 0.083, 1.069);
  box(desk, '#2f2d3c', 1.658, 0.465, 0, 0.861, 0.93, 1.15, 0.033);

  for (let i = 0; i < 3; i++) {
    box(desk, trim, 1.658, 0.203 + i * 0.289, 0.578, 0.788, 0.265, 0.046, 0.011);
    box(desk, metal, 1.658, 0.294 + i * 0.289, 0.606, 0.294, 0.031, 0.032, 0.008);
  }

  const screen = print(landscape());
  const monitors = object('Monitor ganda', 0.253, 1.069, -2.537);
  for (const i of [-1, 1]) {
    const monitor = group(monitors, i * 0.729, 0, 0);
    monitor.rotation.y = -i * 0.178;
    box(monitor, black, 0, 0.028, 0.04, 0.591, 0.052, 0.376, 0.023);
    box(monitor, metal, 0, 0.308, -0.033, 0.089, 0.58, 0.073);
    box(monitor, black, 0, 0.68, 0.034, 1.455, 0.756, 0.077, 0.028);
    plane(monitor, screen, 0, 0.689, 0.074, 1.393, 0.677);
    box(monitor, blue, 0.57, 0.328, 0.074, 0.043, 0.006, 0.005);
    halo(monitor, 0, 0.73, -0.261, '#bb3cff', 2.22, 1.785, 0.69);
  }

  const pc = object('PC gaming', 2.285, 1.07, -2.284);
  box(pc, black, 0, 0.547, 0, 0.622, 1.094, 0.995, 0.049);
  box(pc, metal, 0, 0.54, 0.483, 0.559, 1.034, 0.05, 0.021);

  for (let i = 0; i < 3; i++) {
    const y = 0.222 + 0.324 * i;
    cylinder(pc, black, 0, y, 0.517, 0.151, 0.012).rotation.x = PI / 2;
    ring(pc, [blue, violet, pink][i], 0, y, 0.533, 0.131, 0.016);
    ring(pc, violet, 0, y, 0.538, 0.096, 0.005);

    for (let k = 0; k < 7; k++) {
      const a = (PI * 2 * k) / 7;
      ball(
        pc,
        '#373450',
        Math.sin(a) * 0.059,
        y + Math.cos(a) * 0.059,
        0.532,
        0.026,
        0.057,
        0.008
      ).rotation.z = -a + 0.48;
    }

    halo(pc, 0, y, 0.551, i ? '#bf48ff' : '#26d9ff', 0.51, 0.51, 0.77);
  }

  box(pc, '#242337', 0.312, 0.551, 0, 0.009, 0.916, 0.883);
  for (let i = 0; i < 2; i++) {
    box(pc, i ? pink : blue, 0.321, 0.707, 0.064 + i * 0.074, 0.012, 0.362, 0.036);
    box(pc, violet, 0.321, 0.356, 0, 0.011, 0.045, 0.712);
    ring(pc, i ? blue : pink, 0.325, 0.71, -0.204, 0.132 - i * 0.047, 0.012).rotation.y = PI / 2;
  }
  halo(pc, 0.333, 0.55, 0, '#8d3eff', 1.16, 1.25, 0.6, 0, PI / 2);

  const input = object('Keyboard dan mouse', 0.281, 1.07, -1.942);
  box(input, black, 0, 0.009, 0, 1.886, 0.015, 0.581, 0.007);
  box(input, violet, -0.174, 0.044, 0, 1.071, 0.041, 0.345, 0.017);

  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 15; col++) {
      if (row === 4 && col > 3 && col < 10) continue;
      const space = row === 4 && col === 3;
      box(
        input,
        metal,
        -0.664 + 0.07 * col + (space ? 0.212 : 0),
        0.081,
        (row - 2) * 0.066,
        space ? 0.483 : 0.064,
        0.04,
        0.06,
        0.006
      );
    }
  }

  ball(input, trim, 0.651, 0.065, 0.009, 0.096, 0.062, 0.148);
  box(input, blue, 0.65, 0.123, 0, 0.01, 0.01, 0.093);

  // hiasan dinding, panel akustik, lampu segitiga, rak gantung
  const wallArt = object('Poster', -1.153, 2.847, -2.904);
  box(wallArt, black, 0, 0, 0, 0.927, 1.235, 0.07, 0.013);
  plane(wallArt, print(landscape(true)), 0, 0, 0.039, 0.835, 1.129);

  const leds = object('Lampu dinding', 0.568, 2.804, -2.892);
  const triangle = new T.Shape();
  triangle.moveTo(0, 0.223);
  triangle.lineTo(-0.193, -0.1115);
  triangle.lineTo(0.193, -0.1115);
  triangle.closePath();

  const pattern = [
    [0, 0, 1],
    [1, 0, -1],
    [2, 0, 1],
    [3, 0, -1],
    [3, 1, 1],
    [4, 1, -1],
    [5, 1, 1],
    [5, 0, -1],
    [6, 0, 1],
    [7, 0, -1],
    [8, 0, 1],
  ];

  pattern.forEach(([col, row, dir], i) => {
    const x = (col - 4) * 0.209;
    const y = row * 0.362 - dir * 0.06 - 0.167;
    const geo = new T.ExtrudeGeometry(triangle, { depth: 0.044, bevelEnabled: false });
    const panel = mesh(leds, geo, [blue, violet, pink, violet, blue][i % 5], x, y, 0);
    if (dir < 0) panel.rotation.z = PI;
    halo(leds, x, y, -0.046, i % 2 ? '#a34bff' : '#5f8bff', 1.29, 1.238, 0.45);
  });

  const floating = object('Rak dinding', 2.532, 2.855, -2.667);
  box(floating, trim, 0, 0, 0, 1.481, 0.079, 0.466, 0.013);
  books(floating, 0.043, 0.04, 0, 6);
  plant(floating, -0.388, 0.041, 0, 0.566);

  const pot = object('Tanaman', 3.055, 0, -0.978);
  shadow(pot, 0, 0, 1.5, 1.48);
  plant(pot, 0, 0, 0, 1.408, '#b7b6cf');

  // kursi gaming
  const chair = object('Kursi gaming', 0.708, 0.048, -0.201, -0.436);
  shadow(chair, 0, 0, 1.92, 1.803);

  for (let i = 0; i < 5; i++) {
    const leg = group(chair);
    leg.rotation.y = i * PI * 0.4;
    box(leg, metal, 0, 0.174, 0.272, 0.094, 0.071, 0.54, 0.025).rotation.x = 0.16;
    cylinder(leg, black, 0, 0.078, 0.513, 0.078, 0.103).rotation.z = PI / 2;
    box(leg, '#8171ac', 0, 0.17, 0.439, 0.063, 0.018, 0.11).rotation.x = 0.16;
  }

  cylinder(chair, black, 0, 0.361, 0, 0.082, 0.431);
  cylinder(chair, '#827e9d', 0, 0.405, 0, 0.059, 0.364);
  box(chair, metal, 0, 0.646, 0, 0.902, 0.222, 0.871, 0.103);
  box(chair, '#5c526f', 0, 0.748, 0.036, 0.714, 0.096, 0.778, 0.047);

  const rest = group(chair, 0, 0.658, -0.326);
  rest.rotation.x = -0.148;
  box(rest, metal, 0, 0.589, 0, 0.783, 1.351, 0.232, 0.112);
  box(rest, '#49435e', 0, 0.552, 0.084, 0.482, 0.999, 0.122, 0.058);
  box(rest, '#252333', 0, 0.274, 0.162, 0.634, 0.229, 0.148, 0.074);
  box(rest, '#59516f', 0, 1.078, 0.128, 0.545, 0.239, 0.179, 0.087);

  for (const s of [-1, 1]) {
    box(rest, '#6445a3', s * 0.356, 0.623, 0.074, 0.127, 1.079, 0.205, 0.062).rotation.z = -s * 0.052;
    box(rest, metal, s * 0.298, 1.053, 0.025, 0.161, 0.403, 0.207, 0.078).rotation.z = s * 0.46;
    box(rest, '#9d77ff', s * 0.291, 0.682, 0.179, 0.034, 0.732, 0.021, 0.009).rotation.z = -s * 0.052;
    box(chair, metal, s * 0.476, 0.819, 0.005, 0.061, 0.39, 0.093, 0.024);
    box(chair, '#343042', s * 0.476, 1.012, 0.05, 0.136, 0.082, 0.497, 0.04);
    box(chair, '#7752c8', s * 0.365, 0.756, 0.025, 0.094, 0.093, 0.721, 0.044);
    box(rest, ivory, s * 0.046, 1.095, 0.218, 0.029, 0.117, 0.009).rotation.z = -s * 0.85;
  }

  // setup lampu ruangan & LED
  const ambient = new T.HemisphereLight('#ece7ff', '#bea9ff', 1.35);
  scene.add(ambient);

  const key = new T.DirectionalLight('#eedcff', 1.55);
  key.position.set(2, 7, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1536, 1536);
  Object.assign(key.shadow.camera, {
    left: -5.8,
    right: 5.8,
    top: 5.8,
    bottom: -5.8,
    near: 0.1,
    far: 18,
  });
  key.shadow.normalBias = 0.013;
  key.shadow.bias = -0.00025;
  scene.add(key);

  const accents = [
    point(scene, '#8b51ff', -2.75, 2.84, 0.58, 6.2, 5),
    point(scene, '#565aff', 1.42, 3.15, -2.16, 5.6, 4),
    point(scene, '#fa64dc', -0.686, 1.732, -1.994, 2.17, 3.72),
    point(scene, '#9648ff', 0.085, 0.655, -2.316, 3, 3.96),
    point(scene, '#58aaff', 2.95, 1.992, -1.748, 1.41, 2.8),
  ];
  accents.forEach((l) => {
    l.userData.power = l.intensity;
  });

  // gabungin geometry yang materialnya sama biar ringan, tapi tiap objek tetep dipisah grupnya
  function batch(root) {
    const bins = new Map();
    root.updateWorldMatrix(true, true);
    const inverse = root.matrixWorld.clone().invert();

    root.traverse((m) => {
      if (!m.isMesh || m.material.transparent || m.material.map) return;
      if (!bins.has(m.material)) bins.set(m.material, []);
      bins.get(m.material).push(m);
    });

    for (const [material, parts] of bins) {
      if (parts.length < 2) continue;
      const pieces = parts.map((m) => {
        const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
        geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, m.matrixWorld));
        m.removeFromParent();
        m.geometry.dispose();
        return geo;
      });

      const merged = mesh(root, T.mergeGeometries(pieces), material, 0, 0, 0);
      merged.castShadow = parts[0].castShadow;
      pieces.forEach((g) => g.dispose());
    }
  }

  [back, left, base, ...objects].forEach(batch);

  function lighting(day, intensity, color, led) {
    sky.map = day ? daySky : nightSky;
    const hue = new T.Color(color);
    key.color.copy(hue);
    key.intensity = (day ? 2.23 : 1.23) * intensity;

    ambient.color.set(day ? '#fffbef' : '#dfdeff').lerp(hue, 0.28);
    ambient.groundColor.set(day ? '#dfd9ee' : '#ac99ff');
    ambient.intensity = (day ? 2.04 : 1.37) * (0.18 + 0.82 * intensity);

    accents.forEach((l) => {
      l.intensity = l.userData.power * (day ? 0.17 : 1) * intensity * led;
    });
    glows.forEach(({ m, opacity }) => {
      m.opacity = Math.min(1, opacity * (day ? 0.23 : 1) * intensity * led);
    });
  }

  const placeholder = photoMap.map;
  function resetPhoto() {
    if (photoMap.map !== placeholder) photoMap.map.dispose();
    photoMap.map = placeholder;
  }

  function setPhoto(canvas) {
    resetPhoto();
    photoMap.map = new T.CanvasTexture(canvas);
    photoMap.map.colorSpace = T.SRGBColorSpace;
    photoMap.map.anisotropy = 4;
  }

  return { objects, chair, frame, back, left, lighting, setPhoto, resetPhoto };
}
