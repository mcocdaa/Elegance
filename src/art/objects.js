(() => {
  'use strict';

  const clamp = (value) => Math.max(0, Math.min(1, value));
  const ease = (value) => {
    const p = clamp(value);
    return p * p * (3 - 2 * p);
  };
  const mix = (from, to, progress) => from + (to - from) * progress;
  const tones = [
    ['#55736e', '#88a19a', '#2c4b48', '#1a3837'],
    ['#c8644e', '#e29a81', '#a2402e', '#74372b'],
    ['#535358', '#88898c', '#35373a', '#25272c'],
  ];

  function linear(ctx, x0, y0, x1, y1, stops) {
    const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([at, color]) => gradient.addColorStop(at, color));
    return gradient;
  }

  function rounded(ctx, x, y, width, height, radius, color) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function oval(ctx, x, y, width, height, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, width, height, 0, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function polygon(ctx, points, color) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach((point) => ctx.lineTo(...point));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function ground(ctx, x, y, width, height, strength) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(width, height);
    const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    shade.addColorStop(0, `rgba(45,35,26,${strength})`);
    shade.addColorStop(0.54, `rgba(45,35,26,${strength * 0.45})`);
    shade.addColorStop(1, 'rgba(45,35,26,0)');
    oval(ctx, 0, 0, 1, 1, shade);
    ctx.restore();
  }

  function cable(ctx, bend, color, light) {
    const cord = () => {
      ctx.beginPath();
      ctx.moveTo(0, 70);
      ctx.bezierCurveTo(-1, 117, 8, 144, bend * 67, 149);
      ctx.bezierCurveTo(bend * 132, 154, bend * 105, 203, bend * 30, 198);
      ctx.bezierCurveTo(-bend * 19, 195, -bend * 61, 170, -bend * 116, 190);
    };
    ctx.save();
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(40,33,26,0.26)';
    ctx.shadowBlur = 15;
    ctx.shadowOffsetY = 12;
    ctx.shadowOffsetX = 8;
    cord();
    ctx.lineWidth = 15;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.translate(-2, -2);
    cord();
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = light;
    ctx.stroke();
    ctx.restore();
  }

  function metal(ctx, type) {
    const chrome = linear(ctx, -50, 0, 50, 0, [
      [0, '#7f8688'], [0.08, '#e7e9e7'], [0.28, '#c5c9c8'],
      [0.6, '#f9f8f1'], [0.79, '#b3babb'], [1, '#5c6366'],
    ]);
    const face = linear(ctx, 0, -125, 0, -79, [
      [0, '#fafaf4'], [0.4, '#b6bdbc'], [0.74, '#747d80'], [1, '#d4d6d0'],
    ]);
    if (type === 'lightning') {
      rounded(ctx, -29, -119, 58, 91, 7, chrome);
      rounded(ctx, -24, -114, 48, 53, 5, '#e2dfd3');
      rounded(ctx, -21, -110, 42, 29, 4, '#333735');
      for (let i = 0; i < 8; i += 1) {
        const contact = linear(ctx, 0, -110, 0, -82, [
          [0, '#f5e8b6'], [0.25, '#c8a362'], [0.61, '#92703c'], [1, '#e3c78e'],
        ]);
        rounded(ctx, -18.6 + i * 4.75, -106, 3.1, 21, 1.4, contact);
      }
      rounded(ctx, -21, -76, 42, 1.5, 0.7, '#fff9e4');
      return;
    }
    if (type === 'micro') {
      polygon(ctx, [[-45, -42], [-41, -113], [-32, -121], [32, -121], [41, -113], [45, -42]], chrome);
      polygon(ctx, [[-42, -111], [-33, -123], [33, -123], [42, -111], [33, -94], [-33, -94]], face);
      polygon(ctx, [[-36, -111], [-30, -118], [30, -118], [36, -111], [29, -99], [-29, -99]], '#32373a');
      rounded(ctx, -25, -108, 50, 4.2, 1, '#858d8b');
      rounded(ctx, -28, -81, 11, 12, 2.8, '#777e7f');
      rounded(ctx, 16, -81, 11, 12, 2.8, '#777e7f');
      rounded(ctx, -25, -82, 6, 8, 1.8, '#c8ceca');
      rounded(ctx, 18, -82, 6, 8, 1.8, '#c8ceca');
      return;
    }
    rounded(ctx, -47, -118, 94, 88, 16, chrome);
    rounded(ctx, -47, -123, 94, 39, 19.5, face);
    rounded(ctx, -41.5, -117, 83, 27, 13.5, '#24292a');
    rounded(ctx, -33, -107, 66, 6.3, 3.1, '#858d88');
    rounded(ctx, -30, -106.5, 60, 1.1, 0.5, '#fff0c1');
    rounded(ctx, -32, -90, 64, 1.5, 0.7, '#f9f8f0');
  }

  function plug(ctx, x, y, angle, bend, type, tone) {
    const [base, light, shade, dark] = tone;
    ground(ctx, x + 12, y + 128, 156, 153, 0.14);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(1.42, 1.42);
    cable(ctx, bend, dark, base);

    for (let index = 0; index < 4; index += 1) {
      const width = 32 - index * 4;
      rounded(ctx, -width / 2, 62 + index * 7, width, 15, 4, index % 2 ? shade : dark);
    }

    ctx.save();
    if (type === 'micro') ctx.scale(0.86, 1);
    metal(ctx, type);
    ctx.restore();
    const resin = linear(ctx, -62, -16, 67, 28, [
      [0, shade], [0.15, base], [0.37, light], [0.62, base], [1, dark],
    ]);
    ctx.save();
    ctx.shadowColor = 'rgba(39,28,21,0.27)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetX = 12;
    ctx.shadowOffsetY = 15;
    rounded(ctx, -64, -53, 128, 124, 21, resin);
    ctx.restore();
    rounded(ctx, -62, -49, 124, 12, 6, base);
    rounded(ctx, -55, -48, 109, 2, 1, 'rgba(255,255,255,0.52)');
    rounded(ctx, -52, 57, 104, 1.2, 0.6, 'rgba(255,255,255,0.23)');
    rounded(ctx, -44, 63, 88, 3, 1.5, 'rgba(14,22,20,0.21)');
    ctx.restore();
  }

  window.drawPlugs = (ctx, step, time) => {
    const change = ease((time - 0.15) / 1.15);
    const positions = [368, 800, 1230];
    const types = ['micro', 'lightning', 'type-c'];
    const angles = [-0.11, 0.055, 0.14];
    const bends = [-1, 1, 1];

    ctx.save();
    positions.forEach((x, index) => {
      if (step === 1 && index < 2) {
        const outgoing = change < 0.5;
        const depth = 4 * change * (1 - change);
        const type = outgoing ? types[index] : 'type-c';
        const twist = (index === 0 ? -1 : 1) * depth * 0.11;
        plug(ctx, x, 468 + 42 * depth, mix(angles[index], 0, change) + twist, bends[index], type, tones[index]);
      } else {
        const angle = step === 0 ? angles[index] : mix(angles[index], 0, change);
        plug(ctx, x, 468, angle, bends[index], step === 0 ? types[index] : 'type-c', tones[index]);
      }
    });
    ctx.restore();
  };

  function vesselPath(ctx, profile) {
    ctx.beginPath();
    if (profile === 'round') {
      ctx.moveTo(-127, -213);
      ctx.bezierCurveTo(-120, -253, 120, -253, 127, -213);
      ctx.bezierCurveTo(138, -148, 130, -72, 103, -47);
      ctx.bezierCurveTo(87, -32, 40, -30, 32, -16);
      ctx.lineTo(-32, -16);
      ctx.bezierCurveTo(-40, -30, -87, -32, -103, -47);
      ctx.bezierCurveTo(-130, -72, -138, -148, -127, -213);
    } else {
      ctx.moveTo(-102, -234);
      ctx.quadraticCurveTo(0, -254, 102, -234);
      ctx.lineTo(132, -210);
      ctx.lineTo(125, -79);
      ctx.quadraticCurveTo(124, -59, 102, -49);
      ctx.lineTo(47, -28);
      ctx.quadraticCurveTo(35, -23, 32, -16);
      ctx.lineTo(-32, -16);
      ctx.quadraticCurveTo(-35, -23, -47, -28);
      ctx.lineTo(-102, -49);
      ctx.quadraticCurveTo(-124, -59, -125, -79);
      ctx.lineTo(-132, -210);
    }
    ctx.closePath();
  }

  function bottle(ctx, x, y, profile, opacity) {
    const round = profile === 'round';
    const tint = round ? '97,161,185' : '103,159,104';
    const deep = round ? '44,105,140' : '43,107,66';
    ctx.save();
    ctx.globalAlpha *= opacity;
    ctx.translate(x, y);
    rounded(ctx, -30, -25, 60, 30, 8, '#7c8d83');
    rounded(ctx, -34, -13, 68, 17, 6, linear(ctx, -35, 0, 35, 0, [
      [0, '#264744'], [0.27, '#5b8171'], [0.63, '#315d56'], [1, '#253c3d'],
    ]));
    vesselPath(ctx, profile);
    ctx.fillStyle = linear(ctx, -132, 0, 132, 0, [
      [0, `rgba(${deep},0.62)`], [0.07, `rgba(${tint},0.45)`],
      [0.17, 'rgba(255,255,255,0.61)'], [0.3, `rgba(${tint},0.14)`],
      [0.64, `rgba(${tint},0.26)`], [0.87, `rgba(${tint},0.56)`],
      [1, `rgba(${deep},0.66)`],
    ]);
    ctx.fill();
    ctx.save();
    ctx.clip();
    const waterLine = round ? -194 : -182;
    ctx.fillStyle = linear(ctx, 0, waterLine, 0, -12, [
      [0, `rgba(${tint},0.22)`], [0.32, `rgba(${tint},0.3)`],
      [0.82, `rgba(${deep},0.47)`], [1, `rgba(${deep},0.74)`],
    ]);
    ctx.fillRect(-140, waterLine, 280, 210);
    oval(ctx, 0, waterLine, 131, 13, `rgba(${tint},0.42)`);
    oval(ctx, -25, waterLine - 2, 87, 2.1, 'rgba(255,255,255,0.72)');
    oval(ctx, 3, -223, 125, 22, 'rgba(255,255,255,0.37)');
    if (!round) {
      polygon(ctx, [[-132, -210], [-102, -234], [-97, -92], [-81, -41], [-102, -49], [-125, -79]], 'rgba(255,255,255,0.19)');
      polygon(ctx, [[132, -210], [102, -234], [97, -92], [81, -41], [102, -49], [125, -79]], 'rgba(32,72,52,0.23)');
    }

    for (const yRib of round ? [-214, -171, -108, -69] : [-218, -202, -93, -81]) {
      ctx.beginPath();
      ctx.moveTo(-131, yRib);
      ctx.bezierCurveTo(-76, yRib + 18, 76, yRib + 18, 131, yRib);
      ctx.lineWidth = 5;
      ctx.strokeStyle = `rgba(${deep},0.16)`;
      ctx.stroke();
      ctx.translate(0, -2.5);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.49)';
      ctx.stroke();
      ctx.translate(0, 2.5);
    }
    rounded(ctx, -101, -194, 9, 105, 4, 'rgba(255,255,255,0.43)');
    rounded(ctx, -82, -200, 3, 94, 1.5, 'rgba(255,255,255,0.43)');
    rounded(ctx, 102, -201, 5, 107, 2.5, 'rgba(255,255,255,0.29)');
    for (const [dx, dy, radius] of [[-53, -133, 7], [-45, -152, 3], [76, -152, 5], [67, -163, 2.5], [53, -51, 3]]) {
      oval(ctx, dx, dy, radius, radius, 'rgba(255,255,255,0.32)');
      oval(ctx, dx - 1.8, dy - 2, radius * 0.47, radius * 0.47, 'rgba(255,255,255,0.75)');
    }
    ctx.restore();
    vesselPath(ctx, profile);
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = `rgba(${deep},0.52)`;
    ctx.stroke();
    ctx.restore();
  }

  function glass(ctx, level) {
    const material = linear(ctx, -57, 0, 57, 0, [
      [0, 'rgba(129,181,178,0.43)'], [0.1, 'rgba(255,255,254,0.91)'],
      [0.23, 'rgba(241,255,252,0.32)'], [0.7, 'rgba(224,242,239,0.15)'],
      [0.88, 'rgba(251,255,253,0.83)'], [1, 'rgba(140,177,176,0.61)'],
    ]);
    const outline = new Path2D();
    outline.moveTo(-49, 190);
    outline.lineTo(-37, 259);
    outline.bezierCurveTo(-32, 271, 32, 271, 37, 259);
    outline.lineTo(49, 190);
    outline.closePath();
    ctx.save();
    ctx.clip(outline);
    if (level > 0) {
      const waterY = mix(264, 198, level);
      ctx.fillStyle = linear(ctx, 0, waterY, 0, 271, [
        [0, '#8bb9b7'], [1, '#366663'],
      ]);
      ctx.fillRect(-50, waterY, 100, 274 - waterY);
      oval(ctx, 0, waterY, 49, 6.5, '#bedbd3');
    }
    ctx.fillStyle = material;
    ctx.fill(outline);
    ctx.restore();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#d4dfd7';
    ctx.stroke(outline);
    oval(ctx, 0, 189, 48.2, 7.9, 'rgba(244,255,251,0.22)');
    ctx.strokeStyle = 'rgba(255,255,251,0.74)';
    ctx.stroke();
    rounded(ctx, -31, 202, 3.7, 43, 1.8, 'rgba(255,255,253,0.63)');
  }

  function dispenser(ctx, x, y, level, flowing, time) {
    ground(ctx, x + 14, y + 327, 308, 61, 0.29);
    ground(ctx, x + 14, y + 325, 178, 26, 0.53);
    ctx.save();
    ctx.translate(x, y);
    const enamel = linear(ctx, -164, -4, 170, 289, [
      [0, '#fffaf1'], [0.37, '#e4e1d7'], [0.71, '#e9e3d6'], [1, '#b3b0a5'],
    ]);
    const side = linear(ctx, 137, 0, 195, 0, [
      [0, '#b7b2a8'], [0.16, '#d7d2c6'], [1, '#99968a'],
    ]);
    polygon(ctx, [[139, 8], [188, 34], [188, 304], [157, 328], [130, 322]], side);
    rounded(ctx, -159, 10, 318, 323, 25, enamel);
    rounded(ctx, -144, 321, 286, 14, 5, '#aca99d');
    rounded(ctx, -153, 16, 305, 2, 1, '#fffdf6');
    oval(ctx, 0, 11, 141, 24, '#d7d8cd');
    oval(ctx, 0, 8, 60, 16, '#a7ada4');
    oval(ctx, 0, 8, 50, 10, '#5d7570');
    rounded(ctx, -52, 4, 104, 13, 6, 'rgba(30,61,48,0.25)');

    const cavity = linear(ctx, -120, 108, 122, 296, [
      [0, '#253c3b'], [0.58, '#375957'], [1, '#54716b'],
    ]);
    rounded(ctx, -121, 121, 242, 185, [22, 22, 13, 13], '#f0eee4');
    rounded(ctx, -117, 123, 234, 179, [18, 18, 10, 10], cavity);
    rounded(ctx, -114, 126, 228, 19, [15, 15, 0, 0], '#203c38');
    rounded(ctx, -109, 273, 218, 24, [0, 0, 8, 8], '#465654');
    rounded(ctx, -101, 276, 202, 2.5, 1, '#8c9890');
    for (let line = -90; line <= 90; line += 16) {
      rounded(ctx, line, 281, 8, 3, 1, '#30403f');
    }
    rounded(ctx, -18, 122, 36, 30, [0, 0, 5, 5], '#879694');
    rounded(ctx, -12, 149, 24, 9, 3, '#ccd0c7');
    if (flowing > 0) {
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(197,242,232,0.89)';
      ctx.beginPath();
      ctx.moveTo(0, 157);
      ctx.quadraticCurveTo(Math.sin(time * 28) * 3.6, 189, -1, mix(262, 203, level));
      ctx.stroke();
    }
    glass(ctx, level);
    const button = linear(ctx, 0, 62, 0, 104, [[0, '#7c9991'], [0.35, '#466a63'], [1, '#274945']]);
    rounded(ctx, -41, 62, 82, flowing ? 34 : 38, 11, button);
    rounded(ctx, -28, 66, 56, 1.7, 0.8, '#aabdac');
    oval(ctx, 0, 81, 3.3, 3.3, '#d4dfbf');
    ctx.restore();
  }

  window.drawWater = (ctx, step, time) => {
    const x = 800;
    const y = 430;
    const lifted = step === 1 ? ease(time / 0.75) : 0;
    const seated = ease((time - 0.48) / 1.02);
    const level = step === 1 ? mix(0.16, 0.84, ease((time - 1.55) / 1.22)) : 0.16;
    const flowing = step === 1 && time > 1.5 && time < 2.7;
    dispenser(ctx, x, y, level, flowing, time);
    if (lifted < 1) {
      bottle(ctx, x - 299 * lifted, y - Math.sin(lifted * Math.PI * 0.62) * 107, 'round', 1 - lifted);
    }
    if (step === 1 && seated > 0) {
      bottle(ctx, x + 278 * (1 - seated), y - 94 * (1 - seated), 'square', seated);
    }
  };
})();
