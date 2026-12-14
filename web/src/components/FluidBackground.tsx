"use client";

import { useEffect, useRef } from "react";

/**
 * A slow, light, liquid gradient drawn by a single fragment shader.
 * Domain-warped noise mixes five pastel inks over paper; the field leans gently
 * toward the pointer. Freezes on prefers-reduced-motion and when the tab is hidden.
 */
const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
uniform float uIntensity;

vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec2 mod289(vec2 x){return x-floor(x*(1./289.))*289.;}
vec3 permute(vec3 x){return mod289(((x*34.)+1.)*x);}
float snoise(vec2 v){
  const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);
  vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);
  vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);
  vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;i=mod289(i);
  vec3 p=permute(permute(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));
  vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.);
  m=m*m;m=m*m;vec3 x=2.*fract(p*C.www)-1.;vec3 h=abs(x)-.5;vec3 ox=floor(x+.5);vec3 a0=x-ox;
  m*=1.79284291400159-.85373472095314*(a0*a0+h*h);
  vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;return 130.*dot(m,g);
}

void main(){
  vec2 uv=gl_FragCoord.xy/uRes.xy;
  vec2 p=uv; p.x*=uRes.x/uRes.y;
  float t=uTime*.035;
  vec2 pull=(uPointer-uv)*.06;
  vec2 q=vec2(snoise(p*.9+vec2(t,-t)), snoise(p*.9+vec2(-t*.7,t*1.1)+3.1));
  vec2 r=vec2(snoise(p*1.2+q*1.4+vec2(1.7,9.2)+t*.6), snoise(p*1.2+q*1.4+vec2(8.3,2.8)-t*.5));
  vec2 w=p+r*.55+pull;

  vec3 paper=vec3(.965,.969,.984);
  vec3 sky=vec3(.616,.722,1.);
  vec3 lilac=vec3(.776,.71,1.);
  vec3 peach=vec3(1.,.827,.722);
  vec3 sun=vec3(1.,.89,.631);
  vec3 mint=vec3(.659,.902,.855);

  float a=smoothstep(-.3,.9,snoise(w*.8+t));
  float b=smoothstep(-.2,1.,snoise(w*.7-t*.8+4.));
  float c=smoothstep(-.1,1.,snoise(w*.6+t*.5+8.));
  float d=smoothstep(.1,1.,snoise(w*.9-t*.3+12.));

  vec3 col=mix(sky,lilac,a);
  col=mix(col,peach,b*.75);
  col=mix(col,sun,c*.55);
  col=mix(col,mint,d*.45);

  // keep it airy: paper wins toward the top-left and the reading column
  float veil=smoothstep(.0,1.,uv.y*.7+.25) * .55 + .25;
  col=mix(col,paper,clamp(veil*uIntensity,0.,.92));
  gl_FragColor=vec4(col,1.);
}`;

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

export default function FluidBackground({
  intensity = 1,
  className = "",
}: {
  intensity?: number;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!gl) return;

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uPointer = gl.getUniformLocation(prog, "uPointer");
    const uIntensity = gl.getUniformLocation(prog, "uIntensity");

    // Render at reduced resolution — the field is soft, nobody can tell, the GPU can.
    const scale = 0.35;
    const resize = () => {
      const w = Math.max(1, Math.floor(canvas.clientWidth * scale));
      const h = Math.max(1, Math.floor(canvas.clientHeight * scale));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const target = { x: 0.5, y: 0.5 };
    const pointer = { x: 0.5, y: 0.5 };
    const onMove = (e: PointerEvent) => {
      target.x = e.clientX / window.innerWidth;
      target.y = 1 - e.clientY / window.innerHeight;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gl.uniform1f(uIntensity, intensity);
    let raf = 0;
    const start = performance.now() - 20000;
    const frame = (now: number) => {
      pointer.x += (target.x - pointer.x) * 0.03;
      pointer.y += (target.y - pointer.y) * 0.03;
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.uniform2f(uPointer, pointer.x, pointer.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduce && !document.hidden) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const onVis = () => {
      if (!document.hidden && !reduce) raf = requestAnimationFrame(frame);
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [intensity]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`pointer-events-none h-full w-full ${className}`}
      style={{ filter: "blur(18px) saturate(115%)", transform: "scale(1.08)" }}
    />
  );
}
