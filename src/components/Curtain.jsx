import { useEffect, useRef, useState } from 'react';

// A stage curtain drawn on the graphics card. Each pixel works out which fold of
// cloth it belongs to, so the curtain can gather, sway and react to a touch.
const VERTEX = `attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }`;

const FRAGMENT = `
precision highp float;
uniform vec2 uSize;      // size in CSS pixels
uniform float uRatio;    // device pixels per CSS pixel
uniform float uTime;
uniform float uOpen;     // 0 closed, 1 open
uniform vec3 uTouch;     // x, y, strength
const float TAU = 6.28318;

float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }

vec3 cloth(float phase, vec3 dark, vec3 light) {
  float h = .5 + .5 * cos(phase);
  float lit = .1 + .72 * h - .2 * sin(phase);
  return mix(dark, light, clamp(lit, 0., 1.)) + pow(h, 7.) * .09;
}

// Colour and coverage of one side. x is the distance from that side's outer edge.
vec4 panel(float x, float y, float flip) {
  float W = uSize.x, H = uSize.y;
  float v = y / H;
  // The hem trails behind the top, as heavy cloth does.
  float e = smoothstep(0., 1., clamp(uOpen * 1.3 - .3 * v, 0., 1.));
  float gathered = clamp(W * .12, 24., 210.);
  float tie = .6;
  float shape = v < tie ? 1. + 1.25 * pow(1. - v / tie, 1.7) : 1. + .45 * smoothstep(tie, 1., v);
  float w = mix(W * .5 + 5., gathered * shape, e);
  w += sin(v * 5. + uTime * .8 + flip * 2.) * 4. * e * (1. - e * .5);
  float u = x / w;
  float shadow = .5 * exp(-max(x - w, 0.) / 26.) * smoothstep(0., .04, e);
  if (u > 1.) return vec4(0., 0., 0., shadow);

  float folds = clamp(W / 92., 5., 15.);
  float phase = u * folds * TAU + .8 * sin(u * 9. + flip * 3.) + .35 * sin(v * 4. + uTime * .9 + u * 5.);
  float px = flip > 0. ? W - x : x;
  vec2 d = vec2(px, y) - uTouch.xy;
  phase += uTouch.z * 1.7 * exp(-dot(d, d) / 26000.) * sin(uTime * 7. - length(d) * .03);

  vec3 c = cloth(phase, vec3(.2, .012, .045), vec3(.74, .075, .165));
  c *= .94 + .1 * hash(floor(vec2(px, y) * 1.5));
  c *= mix(1.08, .66, v);

  float edge = w - x;
  float trim = smoothstep(11., 9., edge) * smoothstep(2., 3.5, edge);
  vec3 gold = mix(vec3(.5, .3, .08), vec3(1., .82, .45), .5 + .5 * sin(y * .9 + phase));
  c = mix(c, gold, trim * .9 * smoothstep(.01, .12, e));
  return vec4(c, 1.);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uRatio - gl_FragCoord.y) / uRatio;
  float W = uSize.x, H = uSize.y;
  vec4 c = p.x < W * .5 ? panel(p.x, p.y, 0.) : panel(W - p.x, p.y, 1.);
  vec3 rgb = c.rgb;
  float alpha = c.a;

  // Swags along the top, red and ivory like the ones in the living room.
  float count = max(4., floor(W / 210. + .5));
  if (mod(count, 2.) < .5) count += 1.;
  float cell = W / count;
  float i = floor(p.x / cell);
  float q = fract(p.x / cell) * 2. - 1.;
  float tall = clamp(min(H * .15, W * .2), 58., 135.);
  float depth = tall * (.3 + .7 * sqrt(max(0., 1. - q * q))) + sin(uTime * .9 + i) * 1.5;
  if (p.y < depth) {
    float s = p.y / depth;
    bool ivory = mod(i, 2.) > .5;
    float phase = s * 4.2 * TAU * (.72 + .28 * abs(q)) + q * 1.2 + .2 * sin(uTime * .7 + i);
    rgb = ivory ? cloth(phase, vec3(.62, .55, .45), vec3(1., .975, .92)) : cloth(phase, vec3(.27, .015, .06), vec3(.78, .09, .18));
    float fringe = smoothstep(11., 9., depth - p.y);
    vec3 gold = mix(vec3(.55, .33, .09), vec3(1., .84, .48), .5 + .5 * sin(p.x * 1.7));
    rgb = mix(rgb, gold, fringe);
    rgb *= .78 + .22 * smoothstep(0., .25, s);
    alpha = 1.;
  } else {
    float drop = .5 * exp(-(p.y - depth) / 16.);
    rgb *= 1. - drop;
    alpha = alpha + drop * (1. - alpha);
  }
  gl_FragColor = vec4(rgb, alpha);
}`;

function createScene(canvas) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader));
      return null;
    }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = name => gl.getUniformLocation(program, name);
  return { gl, size: at('uSize'), ratio: at('uRatio'), time: at('uTime'), open: at('uOpen'), touch: at('uTouch') };
}

/** getOpen(seconds) is called every frame and returns 0 (closed) to 1 (open). */
export default function Curtain({ getOpen }) {
  const canvasRef = useRef(null);
  const getOpenRef = useRef(getOpen);
  getOpenRef.current = getOpen;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const scene = canvas && createScene(canvas);
    if (!scene) {
      setFailed(true);
      return undefined;
    }
    const { gl } = scene;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const touch = { x: -999, y: -999, strength: 0 };
    let frame = 0;
    let began = 0;
    let width = 1;
    let height = 1;
    let ratio = 1;

    const draw = now => {
      began ||= now;
      const seconds = (now - began) / 1000;
      touch.strength *= 0.965;
      gl.uniform2f(scene.size, width, height);
      gl.uniform1f(scene.ratio, ratio);
      gl.uniform1f(scene.time, still ? 0 : seconds);
      gl.uniform1f(scene.open, getOpenRef.current(still ? 99 : seconds));
      gl.uniform3f(scene.touch, touch.x, touch.y, still ? 0 : touch.strength);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frame = requestAnimationFrame(draw);
    };
    const resize = () => {
      width = canvas.clientWidth || 1;
      height = canvas.clientHeight || 1;
      ratio = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const move = event => {
      const box = canvas.getBoundingClientRect();
      touch.x = event.clientX - box.left;
      touch.y = event.clientY - box.top;
      touch.strength = Math.min(1, touch.strength + 0.12);
    };
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    resize();
    // Only draw while the curtain is on screen.
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    seen.observe(canvas);
    const lost = event => {
      event.preventDefault();
      cancelAnimationFrame(frame);
      setFailed(true);
    };
    canvas.addEventListener('webglcontextlost', lost);
    addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      seen.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      removeEventListener('pointermove', move);
    };
  }, []);

  if (failed) {
    return (
      <div className="curtain curtain-plain" aria-hidden="true">
        <i />
        <i />
      </div>
    );
  }
  return <canvas ref={canvasRef} className="curtain" aria-hidden="true" />;
}
