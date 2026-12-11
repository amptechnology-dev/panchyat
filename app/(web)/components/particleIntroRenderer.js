const vertexSource = `#version 300 es
precision highp float;
precision highp int;

uniform sampler2D geography;
uniform vec2 fit;
uniform vec2 center;
uniform vec3 view;
uniform vec4 phase;
uniform float zoom;
uniform float pixelRatio;
uniform sampler2D stateMap;
uniform float density;
uniform float time;
uniform bool indiaPass;
uniform bool surfacePass;
uniform bool starPass;
out vec4 particle;

const float PI = 3.14159265;
const float RAD = PI / 180.0;

uint hash(uint n) {
  n = (n ^ (n >> 16u)) * 0x7feb352du;
  n = (n ^ (n >> 15u)) * 0x846ca68bu;
  return n ^ (n >> 16u);
}

float random(uint n) {
  return float(hash(n) >> 8u) / 16777216.0;
}

void main() {
  if (surfacePass) {
    vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
    gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
    gl_PointSize = 1.0;
    particle = vec4(0.0);
    return;
  }

  // Background stars: scattered over the whole screen, drawn behind the globe, gently twinkling.
  if (starPass) {
    uint s = uint(gl_VertexID) * 13u + 7u;
    vec2 pos = vec2(random(s), random(s + 1u));
    float tw = random(s + 2u);
    float big = random(s + 3u);
    float warm = random(s + 4u);
    float twinkle = 0.55 + 0.45 * sin(time * (0.8 + 2.2 * tw) + tw * 60.0);
    gl_Position = vec4(pos * 2.0 - 1.0, 0.0, 1.0);
    gl_PointSize = pixelRatio * (1.5 + 2.0 * pow(big, 7.0));
    vec3 tint = mix(vec3(0.74, 0.86, 1.0), vec3(1.0, 0.93, 0.78), warm);
    particle = vec4(tint, (0.30 + 0.70 * pow(big, 2.0)) * twinkle * (1.0 - phase.w));
    return;
  }

  uint seed = uint(gl_VertexID) * 7u;
  vec2 samplePoint = vec2(random(seed), random(seed + 1u));
  float grain = random(seed + 2u);
  float longitude = samplePoint.x * 360.0 - 180.0;
  float latitude = asin(samplePoint.y * 2.0 - 1.0) / RAD;
  if (indiaPass) {
    longitude = mix(85.5, 90.0, samplePoint.x);
    latitude = mix(21.2, 27.5, samplePoint.y);
  }

  vec3 mask = texture(geography, vec2(longitude / 360.0 + 0.5, latitude / 180.0 + 0.5)).rgb;
  gl_Position = vec4(2.0, 2.0, 0.0, 1.0);
  gl_PointSize = 1.0;
  particle = vec4(0.0);
  float inside = 1.0;
  if (indiaPass) inside = texture(stateMap, samplePoint).r;
  if (indiaPass && inside < 0.5) return;

  float lon = longitude * RAD - view.x;
  float lat = latitude * RAD;
  vec3 p = vec3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon));
  p.yz = mat2(cos(view.y), sin(view.y), -sin(view.y), cos(view.y)) * p.yz;
  p.xy = mat2(cos(view.z), sin(view.z), -sin(view.z), cos(view.z)) * p.xy;
  float depth = max(0.0, (p.z - 0.32) / 0.68);
  vec2 position = center + p.xy * zoom * (2.2 / (3.2 - p.z));
  float alpha;
  vec3 color;

  if (!indiaPass) {
    if (p.z < 0.32) return;
    float rim = pow(1.0 - depth, 5.0);
    vec2 oceanOffset = vec2((longitude - 86.0) * RAD * 0.82, lat + 0.115);
    float oceanDistance = length(oceanOffset);
    float current = sin(150.0 * oceanDistance + 2.0 * sin(14.0 * lat));
    float wave = pow(max(0.0, current), 15.0) * (1.0 - smoothstep(0.08, 0.52, oceanDistance));
    float light = step(0.993, grain);
    vec3 ocean = mix(vec3(0.07, 0.27, 0.63), vec3(0.30, 0.73, 1.0), rim);
    vec3 land = mix(vec3(0.31, 0.48, 0.42), vec3(1.0, 0.88, 0.52), light);
    color = mix(ocean, land, mask.r) + rim * vec3(0.03, 0.14, 0.24);
    alpha = density * mix(0.065 + wave * 0.075, 0.09 + light * 0.78, mask.r);
    alpha *= (0.62 + grain * 0.45 + rim * 0.7) * (1.0 - phase.x);
    gl_PointSize = pixelRatio * (1.15 + mask.r * light * 1.55);
  } else {
    vec2 mapPosition = vec2((longitude - 87.9) * 0.21, (latitude - 24.35) * 0.24);
    position = mix(position, mapPosition, phase.y);

    // Local pockets loosen first, then accelerate outward with depth and a slight curl.
    float angle = random(seed + 3u) * 2.0 * PI;
    float delay = 0.19 * random(seed + 4u) + 0.10 * sin(mapPosition.y * 7.0 + mapPosition.x * 3.0);
    float burst = max(0.0, (phase.z - max(delay, 0.0)) / 0.84);
    vec2 direction = normalize(mapPosition * 0.95 + 0.48 * vec2(cos(angle), sin(angle)) + vec2(0.0001));
    float reach = mix(0.35, 2.9, pow(random(seed + 5u), 1.45));
    position += (direction + 0.19 * vec2(-direction.y, direction.x)) * reach * pow(burst, 1.65);
    position *= 1.0 + 0.46 * random(seed + 6u) * burst;

    color = mix(vec3(0.30, 0.69, 1.0), vec3(0.81, 0.87, 0.94), phase.y);
    alpha = density * inside * phase.x * (0.12 + 0.65 * pow(grain, 4.0)) * (1.0 - phase.w);
    alpha *= 1.0 + 0.5 * mask.b * (1.0 - phase.z);
    gl_PointSize = pixelRatio * (1.35 + 0.90 * pow(grain, 10.0)) * (1.0 + burst * grain);
  }

  gl_Position = vec4(position * fit, 0.0, 1.0);
  particle = vec4(color, alpha);
}
`;

const fragmentSource = `#version 300 es
precision highp float;
uniform sampler2D geography;
uniform vec2 fit;
uniform vec2 center;
uniform vec2 resolution;
uniform vec3 view;
uniform vec4 phase;
uniform float zoom;
uniform bool surfacePass;
in vec4 particle;
out vec4 color;

vec4 earthSurface() {
  vec2 screen = (gl_FragCoord.xy / resolution * 2.0 - 1.0) / fit;
  vec2 rayXY = (screen - center) / (zoom * 2.2);
  float a = 1.0 + dot(rayXY, rayXY);
  float discriminant = 3.2 * 3.2 - a * (3.2 * 3.2 - 1.0);
  if (discriminant < 0.0) return vec4(0.0);

  float t = (3.2 - sqrt(discriminant)) / a;
  vec3 normal = vec3(rayXY * t, 3.2 - t);
  vec3 geographic = normal;
  geographic.xy = mat2(cos(view.z), -sin(view.z), sin(view.z), cos(view.z)) * geographic.xy;
  geographic.yz = mat2(cos(view.y), -sin(view.y), sin(view.y), cos(view.y)) * geographic.yz;
  float longitude = atan(geographic.x, geographic.z) + view.x;
  float latitude = asin(clamp(geographic.y, -1.0, 1.0));
  vec2 uv = vec2(fract(longitude / 6.2831853 + 0.5), latitude / 3.14159265 + 0.5);
  vec3 map = texture(geography, uv).rgb;

  float sunlight = clamp(dot(normal, normalize(vec3(-0.64, 0.56, 0.77))), 0.0, 1.0);
  float rim = pow(1.0 - sqrt(discriminant / a), 4.0);
  float terrain = sin(longitude * 23.0 + sin(latitude * 37.0)) * sin(latitude * 31.0 - longitude * 8.0);
  float arid = smoothstep(0.05, 0.8, sin(longitude * 2.0 + 0.6)) *
    exp(-pow((abs(latitude) - 0.44) / 0.20, 2.0));
  vec3 ocean = vec3(0.018, 0.071, 0.16) + vec3(0.025, 0.088, 0.14) * sunlight;
  vec3 land = mix(vec3(0.105, 0.25, 0.22), vec3(0.31, 0.25, 0.145), arid);
  land += terrain * vec3(0.025, 0.023, 0.017);
  land *= 0.47 + 0.63 * sunlight;
  land += map.b * vec3(0.055, 0.073, 0.058);
  vec3 surface = mix(ocean, land, map.r) + rim * vec3(0.03, 0.12, 0.21);
  return vec4(surface, (1.0 - phase.x) * smoothstep(0.0, 0.011, discriminant));
}

void main() {
  if (surfacePass) {
    color = earthSurface();
    return;
  }
  float radius = length(gl_PointCoord - 0.5);
  color = vec4(particle.rgb, particle.a * (1.0 - smoothstep(0.20, 0.54, radius)));
}
`;

function rasterizeGeography({ world, india }) {
  const canvas = document.createElement("canvas");
  canvas.width = 3072;
  canvas.height = 1536;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.fillStyle = "white";

  function draw(polygons, outline = false) {
    context.clearRect(0, 0, canvas.width, canvas.height);
    for (const polygon of polygons) {
      context.beginPath();
      for (const ring of polygon) {
        for (let i = 0; i < ring.length; i += 2) {
          const x = ((ring[i] + 180) / 360) * canvas.width;
          const y = ((ring[i + 1] + 90) / 180) * canvas.height;
          if (i === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.closePath();
      }
      if (outline) context.stroke();
      else context.fill("evenodd");
    }
    return context.getImageData(0, 0, canvas.width, canvas.height).data;
  }

  const land = draw(world);
  const country = draw(india);
  context.strokeStyle = "white";
  context.lineWidth = 1.35;
  const borders = draw(world, true);
  const pixels = new Uint8Array(canvas.width * canvas.height * 3);
  for (let i = 0, j = 3; i < pixels.length; i += 3, j += 4) {
    pixels[i] = land[j];
    pixels[i + 1] = country[j];
    pixels[i + 2] = borders[j];
  }
  return { pixels, width: canvas.width, height: canvas.height };
}

// Approximate West Bengal outline, flat list of longitude, latitude pairs (hand-made).
const WEST_BENGAL = [
  88.00, 26.45, 88.10, 26.80, 88.00, 27.05, 88.25, 27.20, 88.55, 27.10, 88.80, 26.90,
  89.15, 26.85, 89.55, 26.80, 89.85, 26.70, 89.80, 26.30, 89.50, 26.00, 89.15, 26.20,
  88.85, 26.30, 88.60, 26.45, 88.45, 26.30, 88.40, 25.95, 88.45, 25.55, 88.25, 25.25,
  88.15, 24.85, 88.30, 24.45, 88.60, 24.20, 88.70, 23.90, 88.75, 23.50, 88.95, 23.15,
  89.00, 22.70, 89.05, 22.20, 89.05, 21.80, 88.70, 21.55, 88.25, 21.60, 87.85, 21.65,
  87.55, 21.58, 87.15, 21.70, 86.90, 22.00, 86.65, 22.25, 86.45, 22.55, 86.50, 22.80,
  85.85, 23.10, 85.85, 23.55, 86.30, 23.85, 86.85, 23.80, 87.30, 24.05, 87.70, 24.55,
  87.85, 25.00, 87.85, 25.45, 88.00, 25.80, 88.10, 26.25,
];
const STATE_BOX = { west: 85.5, east: 90.0, south: 21.2, north: 27.5 };
const STATE_W = 720;
const STATE_H = 1008;

function rasterizeState() {
  const canvas = document.createElement("canvas");
  canvas.width = STATE_W;
  canvas.height = STATE_H;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.fillStyle = "white";
  context.beginPath();
  for (let i = 0; i < WEST_BENGAL.length; i += 2) {
    const x = ((WEST_BENGAL[i] - STATE_BOX.west) / (STATE_BOX.east - STATE_BOX.west)) * STATE_W;
    const y = ((WEST_BENGAL[i + 1] - STATE_BOX.south) / (STATE_BOX.north - STATE_BOX.south)) * STATE_H;
    if (i === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.closePath();
  context.fill();
  const data = context.getImageData(0, 0, STATE_W, STATE_H).data;
  const pixels = new Uint8Array(STATE_W * STATE_H);
  for (let i = 0; i < pixels.length; i++) pixels[i] = data[i * 4 + 3];
  return pixels;
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

const scatterStart = 5.9;
const scatterEnd = 7.6;
const radians = (degrees) => degrees * Math.PI / 180;
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x) => Math.max(0, Math.min(1, x));
function ease(start, end, time) {
  const t = clamp((time - start) / (end - start));
  return t * t * (3 - 2 * t);
}

export function siteRevealProgress(time) {
  return ease(scatterStart, scatterEnd, time);
}

export function createParticleIntro(canvas, geography) {
  const gl = canvas.getContext("webgl2", { antialias: false, depth: false, alpha: false });
  if (!gl) return null;

  const program = gl.createProgram();
  const texture = gl.createTexture();
  const stateTexture = gl.createTexture();
  const shaders = [];

  function dispose() {
    gl.deleteTexture(texture);
    gl.deleteTexture(stateTexture);
    gl.deleteProgram(program);
    for (const shader of shaders) gl.deleteShader(shader);
  }

  try {
    shaders.push(compile(gl, gl.VERTEX_SHADER, vertexSource));
    shaders.push(compile(gl, gl.FRAGMENT_SHADER, fragmentSource));
    for (const shader of shaders) gl.attachShader(program, shader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);

    const { pixels, width, height } = rasterizeGeography(geography);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, width, height, 0, gl.RGB, gl.UNSIGNED_BYTE, pixels);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, stateTexture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, STATE_W, STATE_H, 0, gl.RED, gl.UNSIGNED_BYTE, rasterizeState());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.activeTexture(gl.TEXTURE0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  } catch (error) {
    dispose();
    throw error;
  }

  const uniforms = Object.fromEntries(
    [
      "fit", "center", "resolution", "view", "phase", "zoom", "pixelRatio", "density", "time",
      "indiaPass", "surfacePass", "starPass", "geography", "stateMap",
    ].map((name) => [name, gl.getUniformLocation(program, name)])
  );
  gl.uniform1i(uniforms.geography, 0);
  gl.uniform1i(uniforms.stateMap, 1);

  const compact = matchMedia("(pointer: coarse)").matches || canvas.clientWidth < 700;
  let globeCount = compact ? 480000 : 2048000;
  let indiaCount = compact ? 70000 : 230000;
  const starCount = compact ? 700 : 1800; // star dots scattered across the dark space
  let slowFrames = 0;
  let lastTime = 0;

  function draw(time) {
    if (time >= scatterEnd || gl.isContextLost()) return false;
    if (lastTime && time - lastTime > 0.039) slowFrames += 1;
    else slowFrames = Math.max(0, slowFrames - 1);
    lastTime = time;
    if (slowFrames >= 5 && globeCount > 256000 && time < 4.3) {
      globeCount = Math.max(256000, globeCount / 2);
      indiaCount = Math.max(45000, Math.floor(indiaCount * 0.7));
      slowFrames = 0;
    }

    const ratio = Math.min(window.devicePixelRatio, 1.5);
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const shortSide = Math.min(width, height);
    gl.viewport(0, 0, width, height);

    // The globe sits low in the middle like a big planet over the bottom edge, turns toward
    // West Bengal, then dives in like a satellite until the state map takes over.
    const spin = 1 - Math.pow(1 - clamp(time / 3.6), 1.55);
    const rise = ease(1.5, 4.2, time);
    const dive = ease(1.9, 4.9, time);
    const isolate = ease(4.1, 5.05, time);
    const flatten = ease(4.3, 5.3, time);
    const scatter = clamp((time - scatterStart) / (scatterEnd - scatterStart));
    const fade = ease(scatterEnd - 0.87, scatterEnd, time);
    const aspectY = height / shortSide;
    const startZoom = compact ? 1.65 : 1.9;
    const endZoom = 8;
    gl.clearColor(mix(0.009, 0.0, flatten), mix(0.017, 0.0, flatten), mix(0.048, 0.0, flatten), 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uniforms.fit, shortSide / width, shortSide / height);
    gl.uniform2f(uniforms.resolution, width, height);
    gl.uniform2f(uniforms.center, 0, mix(0.07 - aspectY, 0, rise));
    gl.uniform3f(uniforms.view, radians(mix(46, 87.9, spin)), radians(mix(28, 24.35, rise)), radians(mix(-46, 0, rise)));
    gl.uniform4f(uniforms.phase, isolate, flatten, scatter, fade);
    gl.uniform1f(uniforms.zoom, startZoom * Math.pow(endZoom / startZoom, dive));
    gl.uniform1f(uniforms.pixelRatio, ratio);
    gl.uniform1f(uniforms.time, time);

    // Stars first, so the globe and the India map are drawn over them.
    gl.uniform1i(uniforms.surfacePass, 0);
    gl.uniform1i(uniforms.indiaPass, 0);
    gl.uniform1i(uniforms.starPass, 1);
    gl.drawArrays(gl.POINTS, 0, starCount);
    gl.uniform1i(uniforms.starPass, 0);

    if (isolate < 1) {
      gl.uniform1i(uniforms.surfacePass, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.uniform1i(uniforms.surfacePass, 0);
      gl.uniform1i(uniforms.indiaPass, 0);
      gl.uniform1f(uniforms.density, Math.min(2.55, Math.sqrt(2048000 / globeCount)));
      gl.drawArrays(gl.POINTS, 0, globeCount);
    }
    if (isolate > 0) {
      gl.uniform1i(uniforms.indiaPass, 1);
      gl.uniform1f(uniforms.density, Math.min(1.8, Math.sqrt(230000 / indiaCount)));
      gl.drawArrays(gl.POINTS, 0, indiaCount);
    }
    return true;
  }

  function sampleScatter() {
    const { width, height } = canvas;
    const pixels = new Uint8Array(width * height * 4);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    const points = [];
    const step = Math.max(3, Math.round(Math.min(width, height) / 170));
    for (let y = 0; y < height; y += step) {
      for (let x = (y * 7) % step; x < width; x += step) {
        if (pixels[(y * width + x) * 4 + 2] > 18) {
          points.push([x / width, 1 - y / height]);
        }
      }
    }
    return points;
  }

  return { draw, dispose, sampleScatter };
}