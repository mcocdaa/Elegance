(() => {
  const ink = "#cf492e";
  const ivory = ["#efce9f", "#ce9b65", "#a46e46"];
  const walnut = ["#b58460", "#936240", "#69452f"];
  const teak = ["#c8a078", "#af8056", "#805232"];
  const enamel = ["#548484", "#285f61", "#194245"];
  const levels = [186, 314, 442];
  const tau = Math.PI * 2;
  const ease = (n) => {
    const x = Math.min(1, Math.max(0, n));
    return x * x * (3 - 2 * x);
  };
  const mix = (a, b, p) => a.map((value, i) => value + (b[i] - value) * p);
  const wave = (n) => (Math.sin(n * 12.9898 + 8.5) * 43758.5453) % 1;

  function drawModel(ctx, origin, modular, visible, completed, building, time) {
    function project([x, y, z]) {
      return [origin + 1.08 * (.88 * x - .475 * y), 706 + 1.08 * (.228 * x + .423 * y - z)];
    }

    function path(points, close = true) {
      ctx.beginPath();
      points.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
      if (close) ctx.closePath();
    }

    function shape(vertices, fill, outline, width = 1) {
      path(vertices.map(project));
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (outline) {
        ctx.strokeStyle = outline;
        ctx.lineWidth = width;
        ctx.stroke();
      }
    }

    function line(vertices, color, width) {
      path(vertices.map(project), false);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }

    function radial(x, y, rx, ry, rotation, strength) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.scale(rx, ry);
      const shade = ctx.createRadialGradient(-.09, -.08, .08, 0, 0, 1);
      shade.addColorStop(0, `rgba(44,32,23,${strength})`);
      shade.addColorStop(.48, `rgba(61,46,32,${strength * .56})`);
      shade.addColorStop(1, "rgba(61,46,32,0)");
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, tau);
      ctx.fill();
      ctx.restore();
    }

    function floorShadow() {
      radial(origin + 66, 735, 230, 52, .05, .19);
      radial(origin + 21, 719, 147, 62, .09, .34);
      radial(origin + 147, 742, 145, 34, -.06, .095);
    }

    function cylinder(radius, bottom, top, color, grain = false) {
      const [cx, cy] = project([0, 0, top]);
      const rx = radius * 1.08;
      const ry = rx * .48;
      const h = (top - bottom) * 1.08;
      const side = ctx.createLinearGradient(cx - rx, cy, cx + rx, cy);
      side.addColorStop(0, color[2]);
      side.addColorStop(.18, color[1]);
      side.addColorStop(.36, color[0]);
      side.addColorStop(.61, color[1]);
      side.addColorStop(1, color[2]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI);
      ctx.lineTo(cx - rx, cy + h);
      ctx.ellipse(cx, cy + h, rx, ry, 0, Math.PI, 0, true);
      ctx.closePath();
      ctx.fillStyle = side;
      ctx.fill();
      ctx.save();
      ctx.clip();
      if (grain) {
        for (let i = 0; i < Math.floor(h / 1.35); i++) {
          const depth = i * 1.4 + .85;
          ctx.beginPath();
          for (let j = 0; j <= 44; j++) {
            const u = j / 44;
            const x = cx + (u * 2 - 1) * rx;
            const y = cy + depth + ry * Math.sqrt(1 - (u * 2 - 1) ** 2)
              + 1.35 * Math.sin(u * (7 + 1.2 * wave(i)) + i * .71)
              + .65 * Math.sin(u * 38 + i * .38);
            if (j === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = i % 3 === 0 ? "rgba(73,41,22,.10)" : "rgba(255,239,209,.13)";
          ctx.lineWidth = i % 4 === 0 ? .85 : .52;
          ctx.stroke();
        }
      }
      ctx.restore();
      const face = ctx.createLinearGradient(cx - rx * .6, cy - ry, cx + rx, cy + ry);
      face.addColorStop(0, color[0]);
      face.addColorStop(1, color[1]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, tau);
      ctx.fillStyle = face;
      ctx.fill();
      ctx.strokeStyle = "rgba(255,242,223,.33)";
      ctx.lineWidth = .9;
      ctx.stroke();
      if (grain) {
        for (let i = 0; i < 12; i++) {
          const r = .27 + i * .057;
          ctx.beginPath();
          ctx.ellipse(cx - rx * .08 * (1 - r), cy - ry * .06 * (1 - r), rx * r, ry * r * (.964 + .033 * wave(i)), .006, 0, tau);
          ctx.strokeStyle = i % 3 === 1 ? "rgba(90,53,31,.13)" : "rgba(255,238,207,.24)";
          ctx.lineWidth = i % 3 === 1 ? .7 : .55;
          ctx.stroke();
        }
      }
    }

    function beam(a, b, width, height, color, grain = true) {
      const [ax, ay, az] = a;
      const [bx, by, bz] = b;
      const half = width / 2;
      const s = [ax, ay - half, az];
      const u = [ax, ay + half, az];
      const v = [bx, by + half, bz];
      const w = [bx, by - half, bz];
      const lower = ([x, y, z]) => [x, y, z - height];
      const [lx, ly] = project(u);
      const [rx, ry] = project(lower(v));
      if (lx === rx && ly === ry) return;
      const shade = ctx.createLinearGradient(lx, ly, rx, ry);
      shade.addColorStop(0, color[1]);
      shade.addColorStop(1, color[2]);
      shape([u, v, lower(v), lower(u)], shade, "rgba(63,44,29,.19)", .65);
      shape([v, w, lower(w), lower(v)], color[2], "rgba(63,44,29,.18)", .65);
      shape([s, w, v, u], color[0], "rgba(77,55,37,.19)", .65);
      line([u, v, w], "rgba(255,244,226,.48)", .9);
      if (!grain) return;
      for (let i = 1; i <= 5; i++) {
        const offset = width * (i / 6 - .5);
        const grainPoints = [];
        for (let j = 0; j <= 10; j++) {
          const p = j / 10;
          grainPoints.push([ax + (bx - ax) * p, ay + (by - ay) * p + offset + Math.sin(p * 9 + i) * .9, az + (bz - az) * p]);
        }
        line(grainPoints, i % 2 ? "rgba(98,62,34,.16)" : "rgba(255,244,217,.28)", .6);
      }
    }

    function socket(level) {
      beam([61, 0, level - 8], [101, 0, level - 8], 72, 38, enamel, false);
      shape([[101.2, -21, level - 14], [101.2, 21, level - 14],
        [101.2, 21, level - 36], [101.2, -21, level - 36]], "#182e2f");
      line([[101.3, -20, level - 35], [101.3, 20, level - 35]], "rgba(217,231,214,.42)", 1.1);
      for (const s of [-1, 1]) {
        const [x, y] = project([101.5, s * 28, level - 25]);
        ctx.beginPath();
        ctx.arc(x, y, 2.3, 0, tau);
        ctx.fillStyle = "#d0a776";
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - 1.1, y + .7);
        ctx.lineTo(x + 1.1, y - .7);
        ctx.lineWidth = .75;
        ctx.strokeStyle = "#81623e";
        ctx.stroke();
      }
    }

    function tower() {
      cylinder(120, 0, 9, walnut);
      cylinder(123, 9, 29, teak, true);
      cylinder(112, 29, 41, ivory, true);
      cylinder(88, 41, 54, walnut);
      const collars = [90, ...levels.map((z) => z - 26)];
      let top = 54;
      for (const seam of collars) {
        cylinder(79, top, seam - 13, ivory, true);
        cylinder(81, seam - 13, seam - 10, teak);
        cylinder(84, seam - 10, seam + 11, walnut, true);
        cylinder(83, seam + 11, seam + 14, teak);
        top = seam + 14;
      }
      cylinder(79, top, 443, ivory, true);
      cylinder(86, 443, 455, teak, true);
      cylinder(83, 455, 460, ivory, true);
    }

    const supports = [
      [[[68, 17, 40], [202, 17, 174], 37, 21, walnut]],
      [[[52, 59, 141], [168, 59, 229], 26, 19, walnut],
        [[166, 59, 224], [173, 59, 302], 27, 17, teak],
        [[172, 59, 286], [226, 18, 302], 22, 12, walnut]],
      [[[54, -58, 245], [153, -62, 322], 31, 25, walnut],
        [[151, -62, 320], [197, -62, 382], 25, 21, teak],
        [[194, -62, 368], [197, -62, 430], 27, 20, walnut],
        [[194, -62, 412], [197, -11, 430], 22, 14, teak]],
    ];

    function bracedArm(index, progress) {
      const level = levels[index];
      for (const [n, part] of supports[index].entries()) {
        const [a, b, width, height, color] = part;
        const share = ease((progress - n * .115) / .40);
        if (share > .005) beam(a, mix(a, b, share), width, height, color);
      }
      const slide = ease((progress - .59) / .39);
      if (slide > .005) {
        const y = 49 * (1 - slide);
        const z = 78 * (1 - slide);
        beam([118, y, level + z], [261, y, level + z], 79, 13, ivory);
      }
    }

    function slotArm(index, progress) {
      const level = levels[index];
      const slide = ease(progress);
      if (slide < .01) return;
      const x = 87 * (1 - slide);
      const z = 37 * (1 - slide);
      ctx.save();
      ctx.globalAlpha *= Math.min(1, slide * 5);
      beam([76 + x, 0, level - 13 + z], [231 + x, 0, level - 13 + z], 39, 22, enamel, false);
      beam([119 + x, 0, level + z], [261 + x, 0, level + z], 79, 13, ivory);
      ctx.restore();
    }

    function target(level, arrived, intensity) {
      const vertices = [[208, -43, level], [265, -43, level],
        [265, 43, level], [208, 43, level]];
      ctx.save();
      ctx.globalAlpha *= intensity;
      ctx.setLineDash(arrived ? [] : [5, 5]);
      shape(vertices, arrived ? "rgba(207,73,46,.23)" : "rgba(207,73,46,.10)", ink, arrived ? 1.8 : 2);
      ctx.setLineDash([]);
      if (!arrived) {
        for (let i = 0; i < vertices.length; i++) {
          const point = vertices[i];
          line([mix(point, vertices[(i + 3) % 4], .17), point,
            mix(point, vertices[(i + 1) % 4], .17)], ink, 2.6);
        }
      }
      ctx.restore();
    }

    floorShadow();
    tower();
    for (const [index, level] of levels.entries()) {
      if (modular) socket(level);
      if (index < completed || index === building) {
        const progress = index < completed ? 1 : time;
        if (modular) slotArm(index, progress);
        else bracedArm(index, progress);
      }
      if (index < visible) {
        const arrived = index < completed || (index === building && time >= .993);
        const fade = index === visible - 1 && building < 0 && visible > completed
          ? .57 + .43 * ease(time * 5)
          : arrived && index < visible - 1 ? .65 : 1;
        target(level, arrived, fade);
      }
    }
  }

  window.drawTowers = (ctx, step, t) => {
    const index = Math.min(4, Math.max(0, Math.trunc(step || 0)));
    const time = Math.min(1, Math.max(0, (t || 0) / 2.45));
    const visible = 1 + Math.ceil(index / 2);
    const completed = 1 + Math.max(0, Math.floor((index - 1) / 2));
    const building = index > 0 && index % 2 === 0 ? visible - 1 : -1;
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    drawModel(ctx, 398, false, visible, completed, building, time);
    drawModel(ctx, 1068, true, visible, completed, building, time);
    ctx.restore();
  };
})();
