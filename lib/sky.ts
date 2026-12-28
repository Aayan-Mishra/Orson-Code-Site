// The sky on this site is painted by this program, on the visitor's graphics chip. The still versions come from it too.
export const VERTEX = "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";
export const FRAGMENT = `
precision highp float;
uniform vec2 size; uniform float time, seed, low, warm, sink;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = mat2(1.62, 1.18, -1.18, 1.62) * p + 7.3; a *= 0.5; } return v; }
vec3 ramp(float h) {
  vec3 c = mix(vec3(0.996, 0.855, 0.682), vec3(0.960, 0.640, 0.470), smoothstep(-0.10, 0.12, h));
  c = mix(c, vec3(0.760, 0.440, 0.500), smoothstep(0.08, 0.27, h));
  c = mix(c, vec3(0.420, 0.365, 0.655), smoothstep(0.22, 0.42, h));
  c = mix(c, vec3(0.160, 0.262, 0.590), smoothstep(0.36, 0.60, h));
  c = mix(c, vec3(0.051, 0.106, 0.306), smoothstep(0.54, 0.82, h));
  return mix(c, vec3(0.018, 0.032, 0.100), smoothstep(0.76, 1.08, h));
}
void main() {
  vec2 uv = gl_FragCoord.xy / size, p = vec2(uv.x * size.x / size.y, uv.y);
  float t = time * 0.012;
  // Bend the air, then bend it again. That's what makes it look brushed on.
  vec2 q = vec2(fbm(p * vec2(0.8, 1.7) + vec2(t, seed)), fbm(p * vec2(0.8, 1.7) + vec2(seed + 5.2, 1.3 - t)));
  vec2 r = vec2(fbm(p * vec2(1.0, 2.6) + 2.4 * q + vec2(1.7 + seed, 9.2 + t * 1.4)), fbm(p * vec2(1.0, 2.6) + 2.4 * q + vec2(8.3, 2.8 + seed - t)));
  float cloud = fbm(p * vec2(1.1, 3.4) + 2.8 * r);
  float h = (uv.y - low) / (1.0 - low) + (cloud - 0.5) * 0.62 + (r.x - 0.5) * 0.34 - warm;
  vec3 c = ramp(clamp(h, -0.2, 1.1));
  // Under the horizon the light sinks into the dark, so nothing turns muddy where the page goes black.
  float k = sink * -(h + warm);
  c = mix(c, vec3(0.800, 0.400, 0.400), smoothstep(0.02, 0.20, k));
  c = mix(c, vec3(0.330, 0.150, 0.330), smoothstep(0.14, 0.36, k));
  c = mix(c, vec3(0.060, 0.034, 0.110), smoothstep(0.30, 0.58, k));
  c = mix(c, vec3(0.0), smoothstep(0.48, 0.80, k));
  // Light catches the edges of the clouds, more so near the horizon.
  float lit = smoothstep(0.42, 0.78, cloud) * smoothstep(0.95, 0.25, h) * smoothstep(-0.30, 0.0, h);
  c += lit * vec3(0.17, 0.115, 0.085);
  c *= 0.90 + 0.22 * r.y;
  c += (hash(gl_FragCoord.xy + fract(time)) - 0.5) * 0.022;
  gl_FragColor = vec4(c, 1.0);
}`;
export interface Look { seed: number; low: number; warm: number; /** Whether it gets dark again below the horizon. */ sink?: number }
/** The one behind the headline, and the ones behind the close-ups. */
export const SKIES = { hero: { seed: 3.1, low: 0.35, warm: -0.1, sink: 1 }, one: { seed: 11.4, low: 0, warm: -0.04 }, two: { seed: 21.7, low: 0, warm: -0.2 }, three: { seed: 34.2, low: 0, warm: -0.14 }, four: { seed: 47.9, low: 0, warm: 0.06 }, end: { seed: 58.3, low: 0.3, warm: -0.14, sink: 1 } } satisfies Record<string, Look>;

/** Gets the sky ready to be drawn, or gives nothing back if this browser can't. */
export function paint(canvas: HTMLCanvasElement, look: Look) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power", preserveDrawingBuffer: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.warn(gl.getShaderInfoLog(s)); gl.attachShader(program, s); }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
  const at = (n: string) => gl.getUniformLocation(program, n);
  const size = at("size"), time = at("time");
  gl.uniform1f(at("seed"), look.seed); gl.uniform1f(at("low"), look.low); gl.uniform1f(at("warm"), look.warm); gl.uniform1f(at("sink"), look.sink ?? 0);
  return (seconds: number) => { gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(size, canvas.width, canvas.height); gl.uniform1f(time, seconds); gl.drawArrays(gl.TRIANGLES, 0, 3); };
}
