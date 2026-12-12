"use client";

import { useEffect, useRef } from "react";

const vertexSource = `
  attribute vec2 position;

  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const fragmentSource = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif

  uniform vec2 resolution;
  uniform float phase;

  float falloff(float distance, float width) {
    float scaled = distance / width;
    return exp(-scaled * scaled);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / resolution;
    float x = uv.x * 2.0 - 1.0;
    float y = uv.y + 0.035 * sin(phase + x * 3.0) + 0.018 * cos(2.0 * phase + x * 7.0);

    // The warm center bends left as it rises, with color spilling out on either side.
    float center = 0.09 - 0.29 * smoothstep(0.04, 0.77, uv.y) + 0.05 * sin(phase + uv.y * 4.6);
    float distance = (x - center) / (0.45 - 0.12 * uv.y);
    float squared = distance * distance;
    float heat = exp(-mix(squared * squared, squared, smoothstep(0.08, 0.57, uv.y)));
    heat *= 1.0 - smoothstep(0.24, 0.91, y);
    vec3 amber = mix(vec3(0.92, 0.62, 0.34), vec3(0.96, 0.36, 0.16), smoothstep(0.35, 0.74, y));
    vec3 color = amber * min(1.0, heat * 1.18);

    float left = falloff(x + 0.28 + 0.04 * cos(phase + y * 6.0), 0.19);
    left *= 1.0 - smoothstep(0.33, 0.76, y);
    vec3 leftColor = mix(vec3(0.89, 0.36, 0.32), vec3(0.43, 0.055, 0.46), smoothstep(0.04, 0.48, y));
    color = mix(color, leftColor, left * 0.68);

    float right = falloff(x - center - 0.36 - 0.05 * sin(phase - y * 5.0), 0.19);
    right *= 1.0 - smoothstep(-0.04, 0.49, y);
    color += vec3(0.24, 0.024, 0.29) * right;

    float pink = falloff(x - center - 0.055 - 0.03 * cos(phase), 0.23);
    pink *= 1.0 - smoothstep(-0.08, 0.29, y);
    color = mix(color, vec3(0.94, 0.68, 0.81), pink * 0.8);

    // A fixed grain softens the color transitions as the light moves through it.
    float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
    float fade = (1.0 - smoothstep(0.68, 0.98, abs(x))) * (1.0 - smoothstep(0.84, 0.98, uv.y));
    color = clamp(color * fade * (1.0 + grain * 0.24), 0.0, 1.0);
    float alpha = max(max(color.r, color.g), color.b);
    gl_FragColor = vec4(color, alpha);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
  });
  if (!gl || gl.isContextLost()) return null;

  const program = gl.createProgram();
  const vertices = gl.createBuffer();
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);

  function dispose() {
    gl?.deleteBuffer(vertices);
    gl?.deleteProgram(program);
  }

  if (program && vertex && fragment) {
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
  }
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);

  if (!program || !vertices || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose();
    return null;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const resolution = gl.getUniformLocation(program, "resolution");
  const phase = gl.getUniformLocation(program, "phase");

  return {
    draw(width: number, height: number, time: number) {
      gl.viewport(0, 0, width, height);
      gl.uniform2f(resolution, width, height);
      gl.uniform1f(phase, (time % 7200) / 7200 * Math.PI * 2);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose,
  };
}

export default function FooterGlow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !("IntersectionObserver" in window) || !("ResizeObserver" in window)) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let renderer: ReturnType<typeof createRenderer> | undefined;
    let visible = false;
    let width = 0;
    let height = 0;
    let frame = 0;

    function paint(time: number) {
      frame = 0;
      if (!canvas || !renderer || !visible || document.hidden || !width || !height) return;

      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      renderer.draw(width, height, motion.matches ? 0 : time);
      if (!canvas.hasAttribute("data-ready")) canvas.dataset.ready = "";

      if (!motion.matches) frame = requestAnimationFrame(paint);
    }

    function sync() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (canvas && visible && !document.hidden) {
        if (renderer === undefined) renderer = createRenderer(canvas);
        if (renderer) frame = requestAnimationFrame(paint);
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const resize = new ResizeObserver(([{ contentRect }]) => {
      // Keep the grain fine on desktop and cap the drawing cost on larger displays.
      width = Math.min(1152, Math.round(contentRect.width));
      height = Math.min(420, Math.round(contentRect.height));
      sync();
    });
    const onContextLost = (event: Event) => {
      event.preventDefault();
      renderer = null;
      delete canvas.dataset.ready;
      sync();
    };
    const onContextRestored = () => {
      renderer = undefined;
      sync();
    };

    observer.observe(canvas);
    resize.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      renderer?.dispose();
      delete canvas.dataset.ready;
    };
  }, []);

  return (
    <div className="footer-glow-track" aria-hidden="true">
      <div className="footer-glow">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}
