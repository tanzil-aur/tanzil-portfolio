/**
 * Kocoro-Inspired 2D Shallow-Water Wave & Optical Liquid Surface (WebGL1 + Canvas 2D).
 * Uses an isotropic 8-neighbor wave-equation simulation with continuous line-segment
 * cursor wakes, concentric click ripples, and glass-like specular/Fresnel shading.
 * Strictly cursor-driven: 100% still and transparent when the pointer is idle.
 */
(function () {
  "use strict";

  var MAX_GRID_AXIS = 200;
  var FIXED_DT = 1 / 48;
  var BASE_DAMPING = 0.976;
  var SLEEP_THRESHOLD = 0.00035;

  function clamp(val, min, max) {
    return val < min ? min : val > max ? max : val;
  }

  function createLiquidBackground(canvasId) {
    var canvas = document.getElementById(canvasId);
    if (!canvas) return null;

    var reducedMotionQuery = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
    var prefersReducedMotion = reducedMotionQuery
      ? reducedMotionQuery.matches
      : false;

    var toneTarget = 0.0; // 0 = light ground, 1 = dark/tinted ground
    var toneMix = 0.0;

    var cols = 160;
    var rows = 100;
    var bufA = new Float32Array(cols * rows);
    var bufB = new Float32Array(cols * rows);
    var bufNext = new Float32Array(cols * rows);
    var texData = new Uint8Array(cols * rows * 4);

    var width = window.innerWidth;
    var height = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    var pointer = {
      initialized: false,
      x: 0.5,
      y: 0.5,
      targetX: 0.5,
      targetY: 0.5
    };

    var rafId = null;
    var lastFrameTime = performance.now();
    var accumulator = 0;

    // WebGL1 Transparent Context (no float textures needed; NPOT LINEAR + CLAMP_TO_EDGE)
    var gl = null;
    try {
      gl =
        canvas.getContext("webgl", {
          alpha: true,
          premultipliedAlpha: true,
          antialias: true,
          depth: false,
          stencil: false,
          powerPreference: "high-performance",
          preserveDrawingBuffer: false
        }) ||
        canvas.getContext("experimental-webgl", {
          alpha: true,
          premultipliedAlpha: true,
          antialias: true,
          depth: false,
          stencil: false
        });
    } catch (err) {
      gl = null;
    }

    var renderer = gl ? initWebGL(gl) : null;
    var ctx2d = !renderer ? canvas.getContext("2d") : null;
    var img2d = null;

    function rebuildGrid() {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";

      var aspect = width / height;
      if (aspect >= 1) {
        cols = MAX_GRID_AXIS;
        rows = Math.max(64, Math.round(MAX_GRID_AXIS / aspect));
      } else {
        rows = MAX_GRID_AXIS;
        cols = Math.max(64, Math.round(MAX_GRID_AXIS * aspect));
      }

      var count = cols * rows;
      bufA = new Float32Array(count);
      bufB = new Float32Array(count);
      bufNext = new Float32Array(count);
      texData = new Uint8Array(count * 4);

      if (gl && renderer) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.bindTexture(gl.TEXTURE_2D, renderer.texture);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          cols,
          rows,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          texData
        );
      } else if (ctx2d) {
        img2d = ctx2d.createImageData(cols, rows);
      }

      clearCanvas();
    }

    function clearCanvas() {
      if (gl) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      } else if (ctx2d) {
        ctx2d.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    function initWebGL(glCtx) {
      var vertexSrc = [
        "attribute vec2 aPosition;",
        "varying vec2 vUv;",
        "void main() {",
        "  vUv = aPosition * 0.5 + 0.5;",
        "  gl_Position = vec4(aPosition, 0.0, 1.0);",
        "}"
      ].join("\n");

      var fragmentSrc = [
        "#ifdef GL_FRAGMENT_PRECISION_HIGH",
        "precision highp float;",
        "#else",
        "precision mediump float;",
        "#endif",
        "",
        "varying vec2 vUv;",
        "uniform sampler2D uField;",
        "uniform vec2 uTexel;",
        "uniform float uTone;",
        "",
        "void main() {",
        "  // Smooth 5-tap optical reconstruction over the wave field",
        "  vec4 c = texture2D(uField, vUv);",
        "  vec4 l = texture2D(uField, vUv - vec2(uTexel.x, 0.0));",
        "  vec4 r = texture2D(uField, vUv + vec2(uTexel.x, 0.0));",
        "  vec4 d = texture2D(uField, vUv - vec2(0.0, uTexel.y));",
        "  vec4 u = texture2D(uField, vUv + vec2(0.0, uTexel.y));",
        "  vec4 s = c * 0.5 + (l + r + d + u) * 0.125;",
        "",
        "  vec2 grad = (s.rg - 0.5) * 2.0;",
        "  float h = (s.b - 0.5) * 2.0;",
        "  float slope = length(grad);",
        "",
        "  if (slope < 0.008 && abs(h) < 0.006) {",
        "    gl_FragColor = vec4(0.0);",
        "    return;",
        "  }",
        "",
        "  vec3 normal = normalize(vec3(-grad.x * 1.12, -grad.y * 1.12, 1.0));",
        "  vec3 lightA = normalize(vec3(0.42, 0.72, 0.9));",
        "  vec3 lightB = normalize(vec3(-0.55, -0.35, 0.85));",
        "  vec3 viewDir = vec3(0.0, 0.0, 1.0);",
        "",
        "  vec3 halfA = normalize(lightA + viewDir);",
        "  vec3 halfB = normalize(lightB + viewDir);",
        "  float specA = pow(max(dot(normal, halfA), 0.0), 34.0);",
        "  float specB = pow(max(dot(normal, halfB), 0.0), 16.0);",
        "  float fresnel = pow(1.0 - max(normal.z, 0.0), 1.75);",
        "",
        "  // Optical tinting: subtle sunlit sage/ivory water over light ground,",
        "  // crisp icy silver-sage glints over dark or colored panels",
        "  vec3 rimLight = vec3(0.985, 0.975, 0.945);",
        "  vec3 tintLight = vec3(0.24, 0.34, 0.27);",
        "  vec3 rimDark = vec3(0.92, 0.96, 1.0);",
        "  vec3 tintDark = vec3(0.56, 0.72, 0.68);",
        "",
        "  vec3 rimCol = mix(rimLight, rimDark, uTone);",
        "  vec3 bodyCol = mix(tintLight, tintDark, uTone);",
        "",
        "  float crestLift = smoothstep(0.01, 0.35, h);",
        "  float troughShade = smoothstep(-0.01, -0.35, h);",
        "",
        "  vec3 color = mix(bodyCol, rimCol, clamp(specA * 1.45 + specB * 0.65 + fresnel * 0.7 + crestLift * 0.3, 0.0, 1.0));",
        "  float alpha = specA * 0.30 + specB * 0.11 + fresnel * 0.18 + troughShade * 0.06 + crestLift * 0.04;",
        "  alpha = clamp(alpha * smoothstep(0.008, 0.045, slope + abs(h) * 0.5), 0.0, 0.28);",
        "",
        "  gl_FragColor = vec4(color * alpha, alpha);",
        "}"
      ].join("\n");

      function compileShader(type, source) {
        var shader = glCtx.createShader(type);
        glCtx.shaderSource(shader, source);
        glCtx.compileShader(shader);
        if (!glCtx.getShaderParameter(shader, glCtx.COMPILE_STATUS)) {
          glCtx.deleteShader(shader);
          return null;
        }
        return shader;
      }

      var vs = compileShader(glCtx.VERTEX_SHADER, vertexSrc);
      var fs = compileShader(glCtx.FRAGMENT_SHADER, fragmentSrc);
      if (!vs || !fs) return null;

      var program = glCtx.createProgram();
      glCtx.attachShader(program, vs);
      glCtx.attachShader(program, fs);
      glCtx.linkProgram(program);
      if (!glCtx.getProgramParameter(program, glCtx.LINK_STATUS)) {
        return null;
      }

      glCtx.useProgram(program);
      glCtx.enable(glCtx.BLEND);
      glCtx.blendFunc(glCtx.ONE, glCtx.ONE_MINUS_SRC_ALPHA);

      var buffer = glCtx.createBuffer();
      glCtx.bindBuffer(glCtx.ARRAY_BUFFER, buffer);
      glCtx.bufferData(
        glCtx.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        glCtx.STATIC_DRAW
      );

      var posLoc = glCtx.getAttribLocation(program, "aPosition");
      glCtx.enableVertexAttribArray(posLoc);
      glCtx.vertexAttribPointer(posLoc, 2, glCtx.FLOAT, false, 0, 0);

      var texture = glCtx.createTexture();
      glCtx.bindTexture(glCtx.TEXTURE_2D, texture);
      glCtx.texParameteri(glCtx.TEXTURE_2D, glCtx.TEXTURE_WRAP_S, glCtx.CLAMP_TO_EDGE);
      glCtx.texParameteri(glCtx.TEXTURE_2D, glCtx.TEXTURE_WRAP_T, glCtx.CLAMP_TO_EDGE);
      glCtx.texParameteri(glCtx.TEXTURE_2D, glCtx.TEXTURE_MIN_FILTER, glCtx.LINEAR);
      glCtx.texParameteri(glCtx.TEXTURE_2D, glCtx.TEXTURE_MAG_FILTER, glCtx.LINEAR);

      return {
        program: program,
        texture: texture,
        uField: glCtx.getUniformLocation(program, "uField"),
        uTexel: glCtx.getUniformLocation(program, "uTexel"),
        uTone: glCtx.getUniformLocation(program, "uTone")
      };
    }

    function splatGaussian(nx, ny, radiusPx, strength) {
      var cx = nx * (cols - 1);
      var cy = ny * (rows - 1);
      var radiusCells = Math.max(2.4, (radiusPx / Math.max(1, width)) * cols);
      var rInt = Math.ceil(radiusCells * 2.1);
      var invR2 = 1.0 / (radiusCells * radiusCells);

      var minX = Math.max(2, Math.floor(cx - rInt));
      var maxX = Math.min(cols - 3, Math.ceil(cx + rInt));
      var minY = Math.max(2, Math.floor(cy - rInt));
      var maxY = Math.min(rows - 3, Math.ceil(cy + rInt));

      for (var y = minY; y <= maxY; y++) {
        var dy = y - cy;
        var rowOffset = y * cols;
        for (var x = minX; x <= maxX; x++) {
          var dx = x - cx;
          var d2 = dx * dx + dy * dy;
          var falloff = Math.exp(-d2 * invR2);
          if (falloff > 0.005) {
            var idx = rowOffset + x;
            bufB[idx] = clamp(bufB[idx] + strength * falloff, -1.25, 1.25);
          }
        }
      }
    }

    function splatSmoothStroke(x0, y0, x1, y1, stepDist) {
      var dx = (x1 - x0) * cols;
      var dy = (y1 - y0) * rows;
      var distCells = Math.sqrt(dx * dx + dy * dy);
      var steps = Math.max(1, Math.min(8, Math.ceil(distCells / 2.2)));
      var speedNorm = clamp(stepDist * 28.0, 0.0, 1.0);
      var radiusPx = 34 + speedNorm * 14;
      var totalStrength = -(0.04 + speedNorm * 0.13);
      var perStepStrength = totalStrength / Math.sqrt(steps);

      for (var s = 1; s <= steps; s++) {
        var t = s / steps;
        splatGaussian(
          x0 + (x1 - x0) * t,
          y0 + (y1 - y0) * t,
          radiusPx,
          perStepStrength
        );
      }
    }

    function advanceSmoothedCursor() {
      if (!pointer.initialized) return;
      var nextX = pointer.x + (pointer.targetX - pointer.x) * 0.24;
      var nextY = pointer.y + (pointer.targetY - pointer.y) * 0.24;
      var stepDist = Math.hypot(nextX - pointer.x, nextY - pointer.y);

      if (stepDist > 0.0005) {
        splatSmoothStroke(pointer.x, pointer.y, nextX, nextY, stepDist);
        pointer.x = nextX;
        pointer.y = nextY;
      } else {
        pointer.x = pointer.targetX;
        pointer.y = pointer.targetY;
      }
    }

    function wakeLoop() {
      if (prefersReducedMotion || document.hidden) return;
      if (rafId === null) {
        lastFrameTime = performance.now();
        // Seed one full step so the very first hover frame runs immediately
        accumulator = FIXED_DT;
        rafId = requestAnimationFrame(tick);
      }
    }

    var lastEventStamp = -1;

    function handlePointer(clientX, clientY, isClick, timeStamp) {
      if (prefersReducedMotion) return;
      if (!isClick && typeof timeStamp === "number" && timeStamp === lastEventStamp) {
        return;
      }
      if (!isClick && typeof timeStamp === "number") {
        lastEventStamp = timeStamp;
      }

      var nx = clamp(clientX / Math.max(1, width), 0.01, 0.99);
      var ny = clamp(1.0 - clientY / Math.max(1, height), 0.01, 0.99);

      if (!pointer.initialized) {
        pointer.x = nx;
        pointer.y = ny;
        pointer.initialized = true;
        if (!isClick) {
          splatGaussian(nx, ny, 36, -0.07);
        }
      }

      pointer.targetX = nx;
      pointer.targetY = ny;

      if (isClick) {
        pointer.x = nx;
        pointer.y = ny;
        splatGaussian(nx, ny, 38, -0.42);
      }

      wakeLoop();
    }

    window.addEventListener(
      "pointermove",
      function (e) {
        handlePointer(e.clientX, e.clientY, false, e.timeStamp);
      },
      { passive: true }
    );

    window.addEventListener(
      "mousemove",
      function (e) {
        handlePointer(e.clientX, e.clientY, false, e.timeStamp);
      },
      { passive: true }
    );

    window.addEventListener(
      "pointerdown",
      function (e) {
        handlePointer(e.clientX, e.clientY, true, e.timeStamp);
      },
      { passive: true }
    );

    window.addEventListener(
      "touchmove",
      function (e) {
        if (e.touches && e.touches.length > 0) {
          handlePointer(
            e.touches[0].clientX,
            e.touches[0].clientY,
            false,
            e.timeStamp
          );
        }
      },
      { passive: true }
    );

    function stepWaveEquation() {
      var maxAbs = 0.0;
      var spongeWidth = 6;

      for (var y = 1; y < rows - 1; y++) {
        var row = y * cols;
        var edgeY = Math.min(y, rows - 1 - y);
        var dampY =
          edgeY < spongeWidth
            ? 0.91 + (edgeY / spongeWidth) * (BASE_DAMPING - 0.91)
            : BASE_DAMPING;

        for (var x = 1; x < cols - 1; x++) {
          var idx = row + x;

          // Isotropic 8-neighbor Laplacian (cardinal 0.2 + diagonal 0.05)
          var avg =
            (bufB[idx - 1] +
              bufB[idx + 1] +
              bufB[idx - cols] +
              bufB[idx + cols]) *
              0.2 +
            (bufB[idx - cols - 1] +
              bufB[idx - cols + 1] +
              bufB[idx + cols - 1] +
              bufB[idx + cols + 1]) *
              0.05;

          var edgeX = Math.min(x, cols - 1 - x);
          var localDamp =
            edgeX < spongeWidth
              ? Math.min(
                  dampY,
                  0.91 + (edgeX / spongeWidth) * (BASE_DAMPING - 0.91)
                )
              : dampY;

          var wave = (avg * 2.0 - bufA[idx]) * localDamp;
          // Balanced viscous smoothing for calm, silky wave crests
          var val = clamp(wave * 0.955 + avg * 0.045, -1.0, 1.0);
          bufNext[idx] = val;

          var absV = val < 0 ? -val : val;
          if (absV > maxAbs) maxAbs = absV;
        }
      }

      // Rotate double buffers without allocation
      var tmp = bufA;
      bufA = bufB;
      bufB = bufNext;
      bufNext = tmp;

      return maxAbs;
    }

    function uploadAndRenderWebGL() {
      var p = 0;
      for (var y = 0; y < rows; y++) {
        var yPrev = y > 0 ? y - 1 : 0;
        var yNext = y < rows - 1 ? y + 1 : rows - 1;
        var row = y * cols;
        var rowPrev = yPrev * cols;
        var rowNext = yNext * cols;

        for (var x = 0; x < cols; x++) {
          var xPrev = x > 0 ? x - 1 : 0;
          var xNext = x < cols - 1 ? x + 1 : cols - 1;

          var gx = (bufB[row + xNext] - bufB[row + xPrev]) * 1.4;
          var gy = (bufB[rowNext + x] - bufB[rowPrev + x]) * 1.4;
          var h = bufB[row + x];

          texData[p] = clamp(Math.round((gx * 0.5 + 0.5) * 255), 0, 255);
          texData[p + 1] = clamp(Math.round((gy * 0.5 + 0.5) * 255), 0, 255);
          texData[p + 2] = clamp(Math.round((h * 0.5 + 0.5) * 255), 0, 255);
          texData[p + 3] = 255;
          p += 4;
        }
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(renderer.program);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, renderer.texture);
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        0,
        cols,
        rows,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        texData
      );

      gl.uniform1i(renderer.uField, 0);
      gl.uniform2f(renderer.uTexel, 1.0 / cols, 1.0 / rows);
      gl.uniform1f(renderer.uTone, toneMix);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    function renderCanvas2DFallback() {
      if (!ctx2d || !img2d) return;
      var data = img2d.data;
      var p = 0;
      var isDark = toneMix > 0.5;

      for (var y = 0; y < rows; y++) {
        var yPrev = y > 0 ? y - 1 : 0;
        var yNext = y < rows - 1 ? y + 1 : rows - 1;
        var row = y * cols;
        for (var x = 0; x < cols; x++) {
          var xPrev = x > 0 ? x - 1 : 0;
          var xNext = x < cols - 1 ? x + 1 : cols - 1;
          var gx = bufB[row + xNext] - bufB[row + xPrev];
          var gy = bufB[yNext * cols + x] - bufB[yPrev * cols + x];
          var light = clamp(gx * 0.45 + gy * 0.65, -1, 1);
          var alpha = clamp(Math.abs(light) * 140, 0, 90);

          if (light >= 0) {
            data[p] = isDark ? 235 : 252;
            data[p + 1] = isDark ? 245 : 249;
            data[p + 2] = isDark ? 255 : 240;
          } else {
            data[p] = isDark ? 140 : 67;
            data[p + 1] = isDark ? 185 : 90;
            data[p + 2] = isDark ? 175 : 71;
          }
          data[p + 3] = Math.round(alpha);
          p += 4;
        }
      }

      var offCanvas = document.createElement("canvas");
      offCanvas.width = cols;
      offCanvas.height = rows;
      offCanvas.getContext("2d").putImageData(img2d, 0, 0);

      ctx2d.clearRect(0, 0, canvas.width, canvas.height);
      ctx2d.imageSmoothingEnabled = true;
      ctx2d.drawImage(offCanvas, 0, 0, canvas.width, canvas.height);
    }

    function tick(now) {
      if (document.hidden || prefersReducedMotion) {
        rafId = null;
        return;
      }

      var dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
      lastFrameTime = now;
      accumulator += dt;

      var maxAbs = 0.0;
      var substeps = 0;
      while (accumulator >= FIXED_DT && substeps < 2) {
        advanceSmoothedCursor();
        maxAbs = stepWaveEquation();
        accumulator -= FIXED_DT;
        substeps++;
      }

      if (substeps === 0) {
        // Frame arrived faster than 60Hz; keep rendering smoothly
        for (var i = 0; i < bufB.length; i++) {
          var a = bufB[i] < 0 ? -bufB[i] : bufB[i];
          if (a > maxAbs) maxAbs = a;
        }
      }

      toneMix += (toneTarget - toneMix) * Math.min(1.0, dt * 6.0);

      var cursorPending =
        pointer.initialized &&
        Math.hypot(pointer.targetX - pointer.x, pointer.targetY - pointer.y) >
          0.0005;

      if (substeps > 0 && !cursorPending && maxAbs < SLEEP_THRESHOLD) {
        bufA.fill(0);
        bufB.fill(0);
        clearCanvas();
        rafId = null;
        return;
      }

      if (gl && renderer) {
        uploadAndRenderWebGL();
      } else {
        renderCanvas2DFallback();
      }

      rafId = requestAnimationFrame(tick);
    }

    rebuildGrid();
    window.addEventListener("resize", rebuildGrid, { passive: true });

    if (reducedMotionQuery && reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener("change", function (e) {
        prefersReducedMotion = e.matches;
        if (prefersReducedMotion) {
          if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
          bufA.fill(0);
          bufB.fill(0);
          clearCanvas();
        }
      });
    }

    return {
      mode: gl && renderer ? "webgl-wave-surface" : "canvas2d-wave-surface",
      isIdle: function () {
        return rafId === null;
      },
      setTone: function (tone) {
        toneTarget = tone === "dark" ? 1.0 : 0.0;
      },
      pulse: function (normX, normY) {
        if (prefersReducedMotion) return;
        var nx = typeof normX === "number" ? clamp(normX, 0.05, 0.95) : 0.5;
        var ny = typeof normY === "number" ? clamp(normY, 0.05, 0.95) : 0.5;
        splatGaussian(nx, ny, 38, -0.42);
        wakeLoop();
      },
      destroy: function () {
        if (rafId !== null) cancelAnimationFrame(rafId);
        rafId = null;
      }
    };
  }

  window.addEventListener("DOMContentLoaded", function () {
    window.LiquidBackground = createLiquidBackground("liquid-canvas");
  });
})();
