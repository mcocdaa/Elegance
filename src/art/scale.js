(() => {
  "use strict";

  const width = 1600, height = 900;
  const centerX = 800, centerY = 425;
  const tau = Math.PI * 2;
  const clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v));
  const smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const mix = (a, b, w) => a + (b - a) * w;

  function randomStream(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function normal(rng) {
    return Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(tau * rng());
  }

  const cachedLayers = new Map();
  function layer(name, w, h, draw) {
    if (!cachedLayers.has(name)) {
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      draw(canvas.getContext("2d"));
      cachedLayers.set(name, canvas);
    }
    return cachedLayers.get(name);
  }

  function glow(ctx, x, y, radius, rgb, alpha) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, `rgba(${rgb},${alpha})`);
    light.addColorStop(0.25, `rgba(${rgb},${alpha * 0.4})`);
    light.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = light;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function disk(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fill();
  }

  function spark(ctx, x, y, size, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x - size / 2, y - size / 2, size, size);
  }

  function starField() {
    return layer("stars", width, height, ctx => {
      const rng = randomStream(53);
      for (let i = 0; i < 900; i++) {
        const x = rng() * width, y = rng() * height;
        const bright = rng() ** 4;
        const hue = rng() < 0.24 ? "224,197,163" : "164,194,226";
        if (bright > 0.86) glow(ctx, x, y, 7, hue, (bright - 0.8) * 0.7);
        disk(ctx, x, y, 0.34 + 0.81 * bright, `rgba(${hue},${0.11 + bright * 0.63})`);
      }
    });
  }

  function stars(ctx, scale, opacity) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(centerX, centerY);
    ctx.scale(scale, scale);
    ctx.drawImage(starField(), -centerX, -centerY);
    ctx.restore();
  }

  const continents = [
    [[-17,15],[-17,22],[-10,29],[-5,35],[11,37],[24,31],[32,31],[34,26],[43,11],[51,11],[48,4],[40,-3],[39,-11],[35,-20],[32,-28],[18,-35],[13,-31],[12,-21],[13,-13],[9,-7],[8,4],[-1,5],[-8,4],[-15,10]],
    [[45,-13],[50,-16],[49,-21],[44,-26],[43,-20]],
    [[-10,43],[-9,36],[-1,37],[2,43],[8,44],[13,42],[16,38],[19,40],[22,37],[27,37],[31,41],[38,42],[42,42],[40,37],[36,36],[35,30],[43,14],[51,15],[57,21],[55,26],[50,29],[54,30],[57,24],[67,25],[72,21],[74,12],[78,8],[81,16],[86,21],[91,21],[95,15],[99,8],[104,2],[105,10],[109,13],[108,21],[121,24],[122,30],[121,35],[126,35],[128,42],[142,53],[156,57],[169,65],[177,66],[179,73],[158,71],[143,74],[122,76],[103,77],[83,72],[71,73],[59,69],[48,68],[41,67],[33,71],[24,71],[15,66],[9,59],[10,55],[7,54],[2,51],[-5,49]],
    [[-8,50],[-5,50],[1,52],[-2,58],[-5,58],[-6,54],[-10,52]],
    [[-53,62],[-42,59],[-37,63],[-24,70],[-17,77],[-27,83],[-48,83],[-67,78],[-74,73],[-55,68]],
    [[-165,60],[-145,61],[-142,59],[-133,53],[-130,51],[-124,48],[-124,37],[-117,32],[-111,23],[-108,23],[-110,30],[-103,25],[-97,20],[-92,18],[-89,21],[-86,21],[-88,15],[-84,11],[-80,9],[-80,13],[-84,18],[-92,21],[-97,27],[-91,30],[-85,29],[-81,25],[-79,32],[-75,36],[-72,43],[-64,45],[-57,51],[-52,53],[-57,58],[-68,60],[-77,63],[-80,53],[-90,57],[-94,65],[-116,69],[-127,70],[-145,70],[-161,68],[-166,66]],
    [[-81,9],[-73,12],[-66,10],[-60,8],[-53,4],[-48,0],[-36,-6],[-39,-14],[-46,-24],[-51,-29],[-56,-39],[-62,-43],[-67,-55],[-74,-52],[-74,-43],[-72,-35],[-70,-22],[-75,-14],[-80,-6]],
    [[113,-23],[114,-34],[119,-35],[125,-32],[131,-32],[138,-35],[147,-39],[151,-36],[153,-28],[150,-22],[146,-19],[143,-11],[141,-12],[139,-17],[136,-15],[138,-12],[131,-12],[126,-14],[122,-18],[118,-19]],
    [[96,5],[102,1],[106,-6],[113,-8],[119,-8],[116,-11],[107,-9],[100,-5]],
    [[109,1],[112,6],[119,7],[118,2],[117,-3],[112,-4]],
    [[131,-1],[140,-3],[150,-6],[151,-10],[143,-9],[137,-6]],
    [[130,32],[134,34],[137,37],[140,42],[143,44],[145,41],[142,39],[141,34],[136,33]],
    [[-180,-73],[-149,-75],[-121,-74],[-89,-72],[-65,-65],[-58,-69],[-40,-75],[-15,-72],[15,-71],[43,-67],[78,-69],[115,-67],[144,-65],[179,-72],[179,-90],[-180,-90]]
  ];

  function noiseGrid() {
    const rng = randomStream(811);
    const size = 256;
    const values = Float32Array.from({ length: size * size }, rng);
    return (x, y) => {
      const ix = Math.floor(x), iy = Math.floor(y);
      const u = smooth(x - ix), v = smooth(y - iy);
      const row = (iy & 255) * size, next = ((iy + 1) & 255) * size;
      const left = ix & 255, right = (ix + 1) & 255;
      return mix(mix(values[row + left], values[row + right], u), mix(values[next + left], values[next + right], u), v);
    };
  }
  const noise = noiseGrid();

  function earthMap() {
    return layer("continents", 720, 360, ctx => {
      ctx.fillStyle = "#fff";
      for (const shape of continents) {
        ctx.beginPath();
        shape.forEach(([longitude, latitude], index) => {
          ctx[index ? "lineTo" : "moveTo"]((longitude + 180) * 2, (90 - latitude) * 2);
        });
        ctx.closePath();
        ctx.fill();
      }
    });
  }

  function earthImage() {
    const side = 722;
    return layer("earth", side, side, ctx => {
      const map = earthMap().getContext("2d").getImageData(0, 0, 720, 360).data;
      const globe = ctx.createImageData(side, side);
      const px = globe.data, radius = (side - 3) / 2;
      const tilt = 12 * Math.PI / 180, lonOffset = 22;
      const sinTilt = Math.sin(tilt), cosTilt = Math.cos(tilt);
      for (let row = 1; row < side - 1; row++) {
        const ny = (radius - row + 1) / radius;
        for (let col = 1; col < side - 1; col++) {
          const nx = (col - radius - 1) / radius;
          const edge = 1 - nx * nx - ny * ny;
          if (edge < 0) continue;
          const z = Math.sqrt(edge);
          const latitude = Math.asin(clamp(ny * cosTilt + z * sinTilt, -1, 1)) * 180 / Math.PI;
          const longitude = Math.atan2(nx, z * cosTilt - ny * sinTilt) * 180 / Math.PI + lonOffset;
          const u = longitude + 180, v = 90 - latitude;
          const detail = noise(u * 0.48, v * 0.41);
          const roughness = noise(u * 1.63, v * 1.42);
          const mapX = (Math.round(2 * u + 5 * (detail - 0.5)) + 720) % 720;
          const mapY = clamp(Math.round(2 * v + 6 * (roughness - 0.5)), 0, 359);
          const land = map[(mapY * 720 + mapX) * 4 + 3] / 255;
          const desert = smooth(1 - Math.abs((latitude - 23) / 26) + 0.4 * (detail - 0.5));
          const ice = smooth((Math.abs(latitude) - 66 + detail * 10) / 21);
          const terrain = 0.66 + 0.62 * detail + 0.08 * roughness;
          const shadow = clamp(0.76 * z - 0.62 * nx + 0.28 * ny);
          const sun = 0.075 + 0.93 * Math.pow(shadow, 0.7);
          const cloudLine = v - 3 * Math.sin(u / 22) + 0.08 * u;
          const cloud = noise(u * 0.055, cloudLine * 0.165) * 0.61 +
            noise(u * 0.19, cloudLine * 0.29) * 0.27 + detail * 0.12;
          const vapour = smooth((cloud - 0.48) / 0.40) * 0.89;
          const air = (1 - z) ** 2.8 * sun;
          const index = (row * side + col) * 4;
          const red = mix(8 + 6 * detail, mix(31, 160, desert) * terrain, land);
          const green = mix(39 + 12 * detail, mix(76, 119, desert) * terrain, land);
          const blue = mix(82 + 27 * detail, mix(53, 71, desert) * terrain, land);
          px[index] = sun * mix(mix(red, 195, ice), 221, vapour) + air * 70;
          px[index + 1] = sun * mix(mix(green, 219, ice), 233, vapour) + air * 134;
          px[index + 2] = sun * mix(mix(blue, 231, ice), 248, vapour) + air * 195;
          px[index + 3] = clamp(edge * side / 2) * 255;
        }
      }
      ctx.putImageData(globe, 0, 0);
    });
  }

  function earth(ctx, progress) {
    const radius = mix(318, 244, progress);
    const gradient = ctx.createRadialGradient(-24, -16, radius * 0.76, -24, -16, radius * 1.23);
    gradient.addColorStop(0, "transparent");
    gradient.addColorStop(0.51, "rgba(57,143,227,0.36)");
    gradient.addColorStop(0.76, "rgba(40,105,156,0.12)");
    gradient.addColorStop(1, "transparent");
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(mix(-0.18, -0.105, progress));
    ctx.fillStyle = gradient;
    ctx.fillRect(-radius * 1.5, -radius * 1.5, radius * 3, radius * 3);
    ctx.drawImage(earthImage(), -radius, -radius, radius * 2, radius * 2);
    ctx.restore();
  }

  function galaxyImage() {
    return layer("galaxy", 1260, 900, ctx => {
      const rng = randomStream(547);
      ctx.translate(630, 450);
      ctx.rotate(-0.482);
      ctx.scale(1, 0.56);
      glow(ctx, 0, 0, 545, "116,139,207", 0.24);
      glow(ctx, 0, 0, 310, "177,140,149", 0.23);
      for (let i = 0; i < 170; i++) {
        const r = (rng() ** 1.7) * 465;
        const angle = Math.log(0.20 + r / 155) * 2.12 + (i % 4) * tau / 4 + normal(rng) * 0.09;
        glow(ctx, Math.cos(angle) * r, Math.sin(angle) * r, 18 + rng() * 58,
          i % 3 ? "81,125,198" : "176,109,124", 0.073 + rng() * 0.111);
      }
      for (let i = 0; i < 17500; i++) {
        const r = (rng() ** 1.73) * 520;
        const arm = Math.log(0.20 + r / 155) * 2.12 + (i % 4) * tau / 4;
        const spread = 0.12 + 24 / (r + 95);
        const angle = rng() < 0.18 ? rng() * tau : arm + normal(rng) * spread;
        const x = Math.cos(angle) * r, y = Math.sin(angle) * r;
        const intensity = rng() * (1 - r / 665);
        const rgb = r < 110 ? "246,213,171" : i % 6 ? "181,210,251" : "234,154,157";
        spark(ctx, x, y, 0.55 + 2.3 * (rng() ** 4), `rgba(${rgb},${0.048 + intensity * 0.76})`);
      }
      glow(ctx, -5, -5, 110, "255,201,141", 0.67);
      glow(ctx, 0, 0, 53, "255,230,191", 0.66);
    });
  }

  function galaxy(ctx, progress) {
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(mix(0.08, 0, progress));
    const scale = mix(1.73, 0.94, progress);
    ctx.scale(scale, scale);
    ctx.drawImage(galaxyImage(), -630, -450);
    ctx.restore();
  }

  function cosmicWebImage() {
    return layer("cosmic-web", width, height, ctx => {
      const rng = randomStream(293);
      const nodes = Array.from({ length: 55 }, () => [80 + rng() * 1440, 40 + rng() * 825, 0.3 + rng()]);
      const joined = new Set();
      nodes.forEach(([x, y, mass], index) => {
        const neighbors = nodes.map(([nx, ny], neighbor) => [Math.hypot(nx - x, ny - y), neighbor])
          .filter(([distance]) => distance > 0)
          .sort((a, b) => a[0] - b[0]).slice(0, 4);
        for (const [distance, neighbor] of neighbors) {
          const key = Math.min(index, neighbor) * nodes.length + Math.max(index, neighbor);
          if (joined.has(key) || distance > 355) continue;
          joined.add(key);
          const [nx, ny] = nodes[neighbor];
          const curve = 47 * (rng() - 0.5);
          for (let i = 1; i <= 4; i++) {
            const p = i / 5, drift = Math.sin(Math.PI * p) * curve;
            glow(ctx, mix(x, nx, p) + drift, mix(y, ny, p) - drift, 29 + 21 * mass, "87,100,162", 0.09);
          }
          for (let i = 0; i < distance * 2.45; i++) {
            const p = rng(), drift = Math.sin(Math.PI * p) * curve;
            const spread = 1.6 + Math.sin(Math.PI * p) * 5;
            const bx = mix(x, nx, p) + drift + normal(rng) * spread;
            const by = mix(y, ny, p) - drift + normal(rng) * spread;
            const a = rng() ** 2 * 0.47;
            spark(ctx, bx, by, 0.85 + rng() ** 4 * 1.9, `rgba(180,195,243,${a})`);
          }
        }
        glow(ctx, x, y, 20 + mass * 36, "126,151,201", 0.35 * mass);
        glow(ctx, x, y, mass * 8 + 4, "245,208,175", 0.62);
        for (let i = 0; i < mass * 200; i++) {
          const bx = x + normal(rng) * (3 + mass * 9), by = y + normal(rng) * (3 + mass * 7);
          spark(ctx, bx, by, 0.45 + rng() ** 3 * 1.7, `rgba(199,211,244,${rng() ** 2 * 0.63})`);
        }
      });
    });
  }

  function cosmicWeb(ctx, progress) {
    const scale = mix(1.7, 0.93, progress);
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.scale(scale, scale);
    ctx.globalAlpha = mix(0.72, 0.99, progress);
    ctx.drawImage(cosmicWebImage(), -centerX, -centerY);
    ctx.restore();
  }

  const sphereColors = {
    carbon: ["#b9dfef", "#5c8ca8", "#1a3954", "#071321", "134,205,246"],
    hydrogen: ["#feead2", "#d4a982", "#7c4e43", "#271e28", "246,191,142"],
    proton: ["#ffd7ac", "#d68558", "#813d32", "#352031", "239,158,106"],
    neutron: ["#cdf8fc", "#65a9bc", "#2a536e", "#102a42", "115,194,222"],
    red: ["#fff2e4", "#f28a74", "#783345", "#1c1325", "242,122,100"],
    teal: ["#efffff", "#69d8d2", "#246463", "#0c242e", "80,213,201"],
    gold: ["#fff9df", "#ecbb73", "#8b5a45", "#261c2f", "240,174,104"]
  };

  function sphere(ctx, x, y, r, color) {
    const [high, body, dark, edge, aura] = sphereColors[color];
    glow(ctx, x, y, r * 1.94, aura, 0.14);
    const skin = ctx.createRadialGradient(x - r * 0.37, y - r * 0.38, 0, x + r * 0.09, y + r * 0.16, r * 1.10);
    skin.addColorStop(0, high);
    skin.addColorStop(0.33, body);
    skin.addColorStop(0.74, dark);
    skin.addColorStop(1, edge);
    disk(ctx, x, y, r, skin);
    ctx.beginPath();
    ctx.arc(x, y, r - 0.6, 3.1, 5.3);
    ctx.strokeStyle = `rgba(${aura},0.34)`;
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }

  function rotation(yaw, pitch) {
    const yawCos = Math.cos(yaw), yawSin = Math.sin(yaw);
    const pitchCos = Math.cos(pitch), pitchSin = Math.sin(pitch);
    return ([x, y, z]) => {
      const xx = x * yawCos - z * yawSin;
      const zz = x * yawSin + z * yawCos;
      return [xx, y * pitchCos - zz * pitchSin, y * pitchSin + zz * pitchCos];
    };
  }

  function project([x, y, z], scale) {
    const perspective = 6 / (6 - z);
    return { x: centerX + x * scale * perspective, y: centerY + y * scale * perspective, z, perspective };
  }

  const tetrahedron = [[0, -1, 0], [0.9428, 1 / 3, 0], [-0.4714, 1 / 3, 0.8165], [-0.4714, 1 / 3, -0.8165]];

  function molecule(ctx, progress) {
    const scale = mix(147, 260, progress);
    const orient = rotation(mix(-0.35, 0.24, progress), mix(0.25, 0.56, progress));
    const atoms = tetrahedron.map(v => project(orient(v), scale))
      .sort((a, b) => a.z - b.z);
    const radius = mix(59, 88, progress);
    glow(ctx, centerX, centerY, 343, "53,91,116", 0.21);
    function drawAtom({ x, y, z, perspective }) {
      const bond = ctx.createLinearGradient(centerX, centerY, x, y);
      bond.addColorStop(0, "#3c627c");
      bond.addColorStop(0.48, "#b2bec5");
      bond.addColorStop(1, "#70574d");
      ctx.strokeStyle = bond;
      ctx.lineWidth = 12 * perspective;
      ctx.beginPath();
      const frontEdge = z >= 0 ? Math.min(0.87, radius * 0.9 / Math.hypot(x - centerX, y - centerY)) : 0;
      ctx.moveTo(mix(centerX, x, frontEdge), mix(centerY, y, frontEdge));
      ctx.lineTo(x, y);
      ctx.stroke();
      sphere(ctx, x, y, radius * 0.53 * perspective, "hydrogen");
    }
    atoms.filter(atom => atom.z < 0).forEach(drawAtom);
    sphere(ctx, centerX, centerY, radius, "carbon");
    atoms.filter(atom => atom.z >= 0).forEach(drawAtom);
  }

  const rngCloud = randomStream(261);
  const electronSamples = Array.from({ length: 3300 }, (_, index) => {
    const p = [normal(rngCloud), normal(rngCloud), normal(rngCloud)];
    if (index < 600) return p.map(x => x * 0.19);
    const axis = index % 3;
    p[axis] += (index % 2 ? 1 : -1) * 0.9;
    return p.map((x, i) => x * (i === axis ? 0.58 : 0.22));
  });

  function atom(ctx, progress) {
    const scale = mix(94, 224, progress);
    glow(ctx, centerX, centerY, scale * 1.9, "73,149,200", 0.24);
    const orient = rotation(mix(-0.75, -0.22, progress), mix(0.26, 0.54, progress));
    const sampleSize = mix(1.9, 2.9, progress);
    for (let i = 0; i < electronSamples.length; i++) {
      const p = project(orient(electronSamples[i]), scale);
      const dot = (0.43 + (i % 29) / 59) * sampleSize;
      spark(ctx, p.x, p.y, dot, p.z > 0 ? "rgba(155,219,249,0.20)" : "rgba(120,172,222,0.115)");
    }
    const radius = mix(4, 14, progress);
    glow(ctx, centerX, centerY, radius * 4.8, "255,176,116", 0.76);
    sphere(ctx, centerX, centerY, radius, "proton");
  }

  const golden = (1 + Math.sqrt(5)) / 2;
  const nucleons = [1, -1].flatMap(a => [1, -1].flatMap(b =>
    [[0, a, b * golden], [b * golden, 0, a], [a, b * golden, 0]]))
    .map((v, i) => ({ position: v.map(x => x * 0.60), color: i % 2 ? "proton" : "neutron" }));

  function nucleus(ctx, progress) {
    const scale = mix(76, 160, progress);
    const radius = mix(54, 105, progress);
    const orient = rotation(mix(-0.07, 0.69, progress), mix(0.27, 0.47, progress));
    glow(ctx, centerX, centerY, 356, "120,151,188", 0.26);
    nucleons.map(({ position, color }) => ({ ...project(orient(position), scale), color }))
      .sort((a, b) => a.z - b.z)
      .forEach(({ x, y, perspective, color }) => sphere(ctx, x, y, radius * perspective, color));
  }

  const rngProton = randomStream(18);
  const protonSamples = Array.from({ length: 2350 }, () => {
    const angle = tau * rngProton(), z = 2 * rngProton() - 1;
    const r = rngProton() ** 0.43, ring = Math.sqrt(1 - z * z);
    return [Math.cos(angle) * r * ring, Math.sin(angle) * r * ring, z * r];
  });

  function proton(ctx, progress, t) {
    const radius = mix(157, 278, progress);
    glow(ctx, centerX, centerY, radius * 1.52, "195,112,104", 0.30);
    const gradient = ctx.createRadialGradient(centerX - radius * 0.26, centerY - radius * 0.32, 0, centerX, centerY, radius);
    gradient.addColorStop(0, "rgba(211,124,115,0.14)");
    gradient.addColorStop(0.80, "rgba(188,109,115,0.08)");
    gradient.addColorStop(1, "rgba(188,109,115,0)");
    disk(ctx, centerX, centerY, radius, gradient);
    const orient = rotation(progress * 0.53, progress * 0.25);
    const opacities = [0.05, 0.097, 0.144, 0.191, 0.238].map(a => `rgba(237,161,151,${a})`);
    for (let i = 0; i < protonSamples.length; i++) {
      const [x, y, z] = orient(protonSamples[i]);
      const depth = Math.floor(clamp(2.35 + 1.82 * z + 0.36 * Math.sin(i * 1.28 + t * 2), 0, 4));
      const dot = 0.83 + i % 15 * 0.07;
      spark(ctx, centerX + x * radius, centerY + y * radius, dot, opacities[depth]);
    }
    const quarks = ["red", "teal", "gold"].map((color, index) => {
      const angle = index * tau / 3 - 1.45 + progress * 0.68;
      return { x: centerX + Math.cos(angle) * radius * 0.51, y: centerY + Math.sin(angle) * radius * 0.45, color };
    });
    ctx.lineWidth = 1;
    for (let i = 0; i < quarks.length; i++) {
      const a = quarks[i], b = quarks[(i + 1) % quarks.length];
      for (let strand = -2; strand <= 2; strand++) {
        ctx.strokeStyle = `rgba(239,172,151,${0.17 - Math.abs(strand) * 0.036})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(centerX + strand * 14, centerY + strand * 21, b.x, b.y);
        ctx.stroke();
      }
    }
    for (const { x, y, color } of quarks) {
      glow(ctx, x, y, radius * 0.57, sphereColors[color][4], 0.66);
      glow(ctx, x, y, radius * 0.15, "255,232,220", 0.78);
      disk(ctx, x, y, radius * 0.028, sphereColors[color][0]);
    }
  }

  const scenes = [earth, galaxy, cosmicWeb, null, molecule, atom, nucleus, proton];
  window.drawScale = (ctx, step, time) => {
    const draw = scenes[step];
    if (!draw) return;
    const t = clamp(time, 0, 3.8);
    const progress = 0.78 * smooth(t / 2.35) + 0.22 * smooth((t - 2.0) / 1.8);
    ctx.save();
    ctx.fillStyle = "#0b1014";
    ctx.fillRect(0, 0, width, height);
    if (step <= 2) stars(ctx, mix(1.3, 1, progress), step === 2 ? 0.6 : 0.94);
    draw(ctx, progress, t);
    const captionShade = ctx.createLinearGradient(0, 697, 0, 900);
    captionShade.addColorStop(0, "rgba(11,16,20,0)");
    captionShade.addColorStop(1, "#0b1014");
    ctx.fillStyle = captionShade;
    ctx.fillRect(0, 697, width, 203);
    ctx.restore();
  };
})();
