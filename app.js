const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const icons = {
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5 M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0',
  moon: 'M21 13a9 9 0 0 1-10-10A9.1 9.1 0 1 0 21 13Z',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9.3 9a2.8 2.8 0 1 1 4 2.6c-1.1.66-1.3 1.3-1.3 2.4 M12 17v.1',
  full: 'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5',
  cube: 'm12 2 9 5v10l-9 5-9-5V7Z M3 7l9 5 9-5m-9 5v10',
  front: 'M3 4h18v16H3z M3 9h18M8 9v11',
  top: 'M3 3h18v18H3z M9 3v7h12M3 15h6v6',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  focus: 'M3 8V4h5m8 0h5v4m0 8v4h-5m-8 0H3v-4 M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  orbit: 'M6 9c-7 2.6-4.6 8 6 8S25 12 18 9M9 14l3 3-3 3 M15 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  mouse: 'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0z M12 6v4',
  pointer: 'm4 3 6 17 3-7 7-3Z M14 14l7 7',
  down: 'm6 9 6 6 6-6',
  move: 'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3',
  rotate: 'M3 11a9 9 0 1 1 4 8M3 4v7h7',
  scale: 'M3 10V3h7M3 3l7 7m11 4v7h-7m7 0-7-7M3 15v6h6m6-18h6v6',
  reset: 'M3 10a9 9 0 1 1 1.7 7M3 4v6h6',
  image: 'M3 4h18v16H3Z M3 17l5-5 4 4 4-5 5 5M11 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
  upload: 'M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5',
  close: 'M6 6l12 12M18 6 6 18',
  hue: 'M3 16h18M3 8h18M9 5v6M15 13v6',
  chair: 'M7 13V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v8M4 10v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4 M7 13h10M12 16v5M7 21h10',
};

function icon(name) {
  return (
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="' + icons[name] + '"/></svg>'
  );
}

$$('[data-icon]').forEach((el) => {
  el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon));
});

function active(key, value) {
  $$('[data-' + key + ']').forEach((b) => {
    b.setAttribute('aria-pressed', b.dataset[key] === value);
  });
}

function tab(name) {
  active('tab', name);
  $('#objects').hidden = name !== 'objects';
  $('#light').hidden = name !== 'light';
}

$$('[data-tab]').forEach((b) => {
  b.onclick = () => tab(b.dataset.tab);
});

$('#help').onclick = () => $('dialog').showModal();
$('#close').onclick = () => $('dialog').close();

if (!document.fullscreenEnabled) {
  $('#full').hidden = true;
}

$('#full').onclick = () => {
  if (document.fullscreenElement) {
    document.exitFullscreen();
  } else {
    document.documentElement.requestFullscreen();
  }
};

let timer;
function notify(msg) {
  clearTimeout(timer);
  $('#message').textContent = msg;
  $('#message').hidden = false;
  timer = setTimeout(() => {
    $('#message').hidden = true;
  }, 2900);
}

function start() {
  const T = THREE;
  const canvas = $('#world');
  const context = canvas.getContext('webgl2', { antialias: true, alpha: true });

  if (!context) {
    $('#error').hidden = false;
    return;
  }

  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;

  const scene = new T.Scene();
  const room = buildRoom(scene);
  const camera = new T.PerspectiveCamera(27, 1, 0.05, 120);
  const controls = new T.OrbitControls(camera, canvas);

  controls.enablePan = false;
  controls.maxPolarAngle = Math.PI * 0.494;
  controls.minDistance = 2.4;
  controls.maxDistance = 65;
  controls.rotateSpeed = 0.72;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // loop render buat gerak manual sama transisi kamera
  let pending = false;
  let motion = null;

  function redraw() {
    if (pending) return;
    pending = true;
    requestAnimationFrame((now) => {
      if (motion) stepCamera(now);
      pending = false;
      room.back.visible = camera.position.z > -3;
      room.left.visible = camera.position.x > -3.6;
      renderer.render(scene, camera);
      if (motion) redraw();
    });
  }

  let view = 'orbit';
  const previousAxis = new T.Vector3();

  function setView(name) {
    view = name;
    active('view', name);
  }

  controls.addEventListener('change', () => {
    const direction = camera.position.clone().sub(controls.target).normalize();
    if (!motion && view !== 'orbit' && previousAxis.distanceTo(direction) > 0.0001) {
      setView('orbit');
    }
    previousAxis.copy(direction);
    redraw();
  });

  function interrupt() {
    if (motion && !motion.zoom) setView('orbit');
    motion = null;
  }

  controls.addEventListener('start', interrupt);

  // animasi pindah kamera lewat sudut terdekat
  function moveCamera(target, distance, polar, azimuth, duration, zoom = false) {
    const phi = controls.getPolarAngle();
    const theta = controls.getAzimuthalAngle();
    const delta = azimuth - theta;

    motion = {
      start: performance.now(),
      duration,
      zoom,
      from: controls.target.clone(),
      target,
      radius: controls.getDistance(),
      distance,
      phi,
      theta,
      dPhi: polar - phi,
      dTheta: Math.atan2(Math.sin(delta), Math.cos(delta)),
    };

    if (!duration || reducedMotion.matches) {
      stepCamera(motion.start + duration);
    }
    redraw();
  }

  function stepCamera(now) {
    const m = motion;
    const t = m.duration && !reducedMotion.matches
      ? T.MathUtils.clamp((now - m.start) / m.duration, 0, 1)
      : 1;
    const ease = t * t * (3 - 2 * t);
    const arc = Math.min(1, Math.hypot(m.dPhi, m.dTheta));
    const radius = T.MathUtils.lerp(m.radius, m.distance, ease) * (1 + 0.09 * arc * Math.sin(Math.PI * ease));

    controls.target.lerpVectors(m.from, m.target, ease);
    camera.position
      .setFromSphericalCoords(radius, m.phi + m.dPhi * ease, m.theta + m.dTheta * ease)
      .add(controls.target);
    controls.update();

    if (t === 1) motion = null;
  }

  // atur jarak kamera biar seluruh ruangan pas di layar
  function fit(name, duration = 740) {
    setView(name);
    const axes = {
      orbit: [0.79, 0.725, 1],
      front: [0, 0.001, 1],
      top: [0, 1, 0.00001],
    };
    const axis = new T.Vector3(...axes[name]).normalize();
    const target = new T.Vector3(0, 1.62, 0);
    const polar = Math.min(controls.maxPolarAngle, Math.acos(axis.y));
    const azimuth = Math.atan2(axis.x, axis.z);

    axis.setFromSphericalCoords(1, polar, azimuth);
    const rotation = new T.Quaternion().setFromRotationMatrix(
      new T.Matrix4().lookAt(axis, new T.Vector3(), camera.up)
    );
    const inv = rotation.clone().invert();
    const tan = Math.tan(T.MathUtils.degToRad(camera.fov / 2));

    const corners = [];
    for (const x of [-3.77, 3.77]) {
      for (const z of [-3.17, 3.17]) {
        for (const y of [-0.4, 3.91]) {
          if (y > 0 && x > 0 && z > 0) continue;
          corners.push(new T.Vector3(x, y, z).sub(target).applyQuaternion(inv));
        }
      }
    }

    let distance = 0;
    let offset = 0;
    const padding = canvas.clientWidth < 650 ? 1.06 : 1.085;

    for (let k = 0; k < 4; k++) {
      distance = Math.max(
        ...corners.map(
          (p) => p.z + (padding * Math.max(Math.abs(p.x) / camera.aspect, Math.abs(p.y - offset))) / tan
        )
      );
      const ys = corners.map((p) => (p.y - offset) / (distance - p.z));
      offset += ((Math.max(...ys) + Math.min(...ys)) * distance) * 0.5;
    }

    target.add(new T.Vector3(0, offset, 0).applyQuaternion(rotation));
    moveCamera(target, distance, polar, azimuth, duration);
  }

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;

    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    fit(view, 0);
  }

  new ResizeObserver(resize).observe(canvas);
  $$('[data-view]').forEach((b) => {
    b.onclick = () => fit(b.dataset.view);
  });
  $('#home').onclick = () => fit('orbit');

  function zoom(factor) {
    const radius = motion?.zoom ? motion.distance : controls.getDistance();
    interrupt();
    const distance = T.MathUtils.clamp(radius * factor, controls.minDistance, controls.maxDistance);
    moveCamera(controls.target.clone(), distance, controls.getPolarAngle(), controls.getAzimuthalAngle(), 230, true);
  }

  $('#plus').onclick = () => zoom(0.86);
  $('#minus').onclick = () => zoom(1 / 0.86);

  // slider buat atur posisi, rotasi, dan skala objek yang lagi dipilih
  const fields = {};
  function slider(parent, id, title, symbol, min, max, step, unit, onInput) {
    const axis = parent === '#position';
    const el = document.createElement('div');
    el.className = axis ? 'axis' : 'field';

    const output = '<output for="' + id + '"></output>';
    const input =
      '<input type="range" id="' + id + '" aria-label="' + (axis ? 'Posisi ' : '') + title +
      '" min="' + min + '" max="' + max + '" step="' + step + '">';

    el.innerHTML = axis
      ? '<label for="' + id + '">' + title + '</label>' + input + output
      : '<h2>' + icon(symbol) + title + output + '</h2>' + input;

    $(parent).append(el);
    const range = el.querySelector('input');

    function update(n) {
      range.value = n;
      const value = Number(range.value);
      range.style.setProperty('--fill', ((value - min) / (max - min)) * 100 + '%');
      el.querySelector('output').value = value.toFixed(axis ? 2 : 0) + unit;
    }

    fields[id] = update;
    range.oninput = () => {
      update(range.value);
      onInput(Number(range.value));
      redraw();
    };
  }

  let selected = room.chair;
  for (const axis of ['x', 'y', 'z']) {
    slider('#position', axis, axis.toUpperCase(), '', axis === 'y' ? -3 : -6, axis === 'y' ? 3 : 6, 0.01, '', (n) => {
      selected.position[axis] = selected.userData.origin[axis] + n;
    });
  }

  slider('#transform', 'angle', 'Rotasi', 'rotate', -180, 180, 1, '°', (degrees) => {
    selected.rotation.y = selected.userData.angle + T.MathUtils.degToRad(degrees);
  });

  slider('#transform', 'size', 'Skala', 'scale', 25, 200, 1, '%', (percent) => {
    selected.scale.setScalar(percent / 100);
  });

  const list = $('#object');
  for (const item of room.objects) {
    list.add(new Option(item.name, item.name));
  }

  function select(item) {
    selected = item;
    list.value = item.name;
    $('.select span').innerHTML = icon(item === room.chair ? 'chair' : item === room.frame ? 'image' : 'cube');

    for (const axis of ['x', 'y', 'z']) {
      fields[axis](item.position[axis] - item.userData.origin[axis]);
    }
    fields.angle(T.MathUtils.radToDeg(item.rotation.y - item.userData.angle));
    fields.size(item.scale.x * 100);
    tab('objects');
  }

  select(selected);
  list.onchange = () => select(room.objects[list.selectedIndex]);

  $('#resetObject').onclick = () => {
    selected.position.copy(selected.userData.origin);
    selected.rotation.y = selected.userData.angle;
    selected.scale.setScalar(1);
    select(selected);
    redraw();
  };

  // raycaster buat bedain klik objek sama geser kamera
  const ray = new T.Raycaster();
  const pointer = new T.Vector2();

  function pick(e) {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(pointer, camera);

    const hit = ray.intersectObjects(room.objects, true).find((h) => !h.object.material.transparent);
    if (!hit) return;

    let item = hit.object;
    while (item.parent !== scene) {
      item = item.parent;
    }
    return item;
  }

  let down = null;
  canvas.addEventListener('pointerdown', (e) => {
    down = e.isPrimary ? { x: e.clientX, y: e.clientY } : null;
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!e.buttons && e.pointerType === 'mouse') {
      canvas.classList.toggle('pick', !!pick(e));
    }
  });

  canvas.addEventListener('pointercancel', () => {
    down = null;
  });

  canvas.addEventListener('pointerup', (e) => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 5) {
      const item = pick(e);
      if (item) {
        select(item);
        notify(item.name + ' dipilih');
      }
    }
    down = null;
  });

  let day = false;
  function light() {
    room.lighting(day, Number($('#intensity').value) / 100, $('#color').value, Number($('#led').value) / 100);
    redraw();
  }

  slider('#lighting', 'intensity', 'Intensitas', 'sun', 0, 200, 1, '%', light);
  slider('#lighting', 'led', 'Pendar LED', 'hue', 0, 200, 1, '%', light);
  slider('#lighting', 'hue', 'Rona warna', 'hue', 0, 360, 1, '°', (n) => {
    $('#color').value = '#' + new T.Color('hsl(' + n + ',78%,68%)').getHexString();
    light();
  });

  $('#color').oninput = () => {
    fields.hue(new T.Color($('#color').value).getHSL({}, T.SRGBColorSpace).h * 360);
    light();
  };

  $$('[data-color]').forEach((b) => {
    b.style.backgroundColor = b.dataset.color;
    b.onclick = () => {
      $('#color').value = b.dataset.color;
      $('#color').oninput();
    };
  });

  function mode(isDay) {
    day = isDay;
    active('mode', day ? 'day' : 'night');
    document.body.classList.toggle('day', day);
    fields.intensity(100);
    fields.led(100);
    $('#color').value = day ? '#ffe5bb' : '#d8cbff';
    $('#color').oninput();
  }

  $$('[data-mode]').forEach((b) => {
    b.onclick = () => mode(b.dataset.mode === 'day');
  });
  $('#resetLight').onclick = () => mode(day);

  mode(false);
  resize();

  // simpan foto di localStorage, defaultnya ngambil dari assets/foto.js
  const photoKey = 'ruang3d-foto';

  function enableExport(url) {
    const link = $('#exportPhoto');
    if (link.href) URL.revokeObjectURL(link.href);
    const script = 'window.fotoKelompok = ' + JSON.stringify(url) + ';\n';
    link.href = URL.createObjectURL(new Blob([script], { type: 'text/javascript' }));
    $('#photoActions').hidden = false;
  }

  $('#clearPhoto').onclick = () => {
    try {
      localStorage.removeItem(photoKey);
    } catch {}
    $('#photoActions').hidden = true;
    room.resetPhoto();
    redraw();
    loadNumber++;
    if (window.fotoKelompok) showPhoto(window.fotoKelompok, false);
  };

  let loadNumber = 0;
  function showPhoto(src, save) {
    const img = new Image();
    const number = ++loadNumber;

    img.onload = () => {
      if (number !== loadNumber) return;
      const c = document.createElement('canvas');
      c.width = 900;
      c.height = 624;
      const ctx = c.getContext('2d');
      const k = Math.min(c.width / img.width, c.height / img.height);

      ctx.fillStyle = '#2d273f';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(
        img,
        (c.width - img.width * k) / 2,
        (c.height - img.height * k) / 2,
        img.width * k,
        img.height * k
      );

      room.setPhoto(c);
      redraw();

      if (save) {
        select(room.frame);
        const data = c.toDataURL('image/jpeg', 0.9);
        enableExport(data);
        try {
          localStorage.setItem(photoKey, data);
          notify('Foto dipasang di bingkai pada rak buku.');
        } catch {
          notify('Foto terpasang untuk sesi ini.');
        }
        URL.revokeObjectURL(src);
      }
    };

    img.onerror = () => {
      if (save) {
        URL.revokeObjectURL(src);
        notify('Gambar tidak terbaca. Pilih JPG, PNG, atau WebP.');
      }
    };

    img.src = src;
  }

  let saved;
  try {
    saved = localStorage.getItem(photoKey);
  } catch {}

  if (saved) enableExport(saved);
  if (saved || window.fotoKelompok) showPhoto(saved || window.fotoKelompok, false);

  $('#photo').onclick = () => $('#file').click();
  $('#file').onchange = (e) => {
    const file = e.target.files[0];
    if (file) showPhoto(URL.createObjectURL(file), true);
    e.target.value = '';
  };
}

start();
