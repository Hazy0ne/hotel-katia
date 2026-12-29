/* La veduta: quattro ore del giorno fuse in WebGL, con il mare che si muove. Senza WebGL restano le immagini. */
window.Scena = (host, ORE) => {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let t = 0, goal = 0, mx = 0, gx = 0, zoom = still ? 1 : 1.16, zg = zoom, live = true, raf = 0, ok = true;
  const imgs = [...ORE, 'mare'].map((n, i) => { const e = new Image(); e.src = `assets/img/${n}.webp`; e.alt = ''; if (i < 4) { e.style.opacity = i ? 0 : 1; host.append(e); } return e; });
  const pronta = Promise.all(imgs.map(e => e.decode().catch(() => 0)));
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  const flat = () => imgs.slice(0, 4).forEach((e, i) => { e.style.opacity = i <= t ? 1 : Math.max(0, 1 - (i - t)); });
  let U = {};
  const FS = `precision highp float;varying vec2 v;uniform sampler2D a,b,m;uniform float f,s,z,mx,ar,h;
  void main(){float I=1920./1088.;vec2 p=v-.5;if(ar<I)p.x*=ar/I;else p.y*=I/ar;p/=z;vec2 c=vec2(.4999,.5);if(ar<I)c.x=mix(.462,.4999,smoothstep(.5,I,ar));c.x+=mx*.012*(z-1.)*12.;vec2 u=clamp(p+c,.001,.999);
  float q=texture2D(m,u).r;float d=max(u.y-.482,0.);float k=1./(d+.018);
  vec2 w=vec2(sin(u.y*520.*(.35+.02*k)-s*1.5+sin(u.x*26.+s*.5)*1.6),sin(u.x*60.+u.y*300.+s*1.1))*vec2(.0028,.0016)*(.25+d*5.);
  vec2 n=u+w*q;n=mix(u,n,step(.35,texture2D(m,n).r));
  vec3 g=mix(texture2D(a,n).rgb,texture2D(b,n).rgb,f);
  float r=sin(u.x*340.+sin(u.y*900.+s*1.7)*2.+s*.8)*sin(u.y*760.-s*2.1+u.x*50.);
  float path=exp(-pow((u.x-.462)/(.018+d*.22),2.));
  g+=q*smoothstep(.72,1.,r)*(.05+path*.32)*mix(vec3(1.),g*1.6+.1,.6);
  float st=step(.9975,fract(sin(dot(floor(u*vec2(480.,272.)),vec2(12.9898,78.233)))*43758.5453));
  g+=st*h*smoothstep(.42,.1,u.y)*(.35+.35*sin(s*2.+u.x*900.));
  gl_FragColor=vec4(g,1.);}`;
  function setup() {
    if (!gl) return false;
    const mk = (ty, src) => { const o = gl.createShader(ty); gl.shaderSource(o, src); gl.compileShader(o); return o; }, P = gl.createProgram();
    gl.attachShader(P, mk(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(P, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P);
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(P)); return false; }
    gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'p'); gl.linkProgram(P); gl.useProgram(P); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const k of ['a', 'b', 'm', 'f', 's', 'z', 'mx', 'ar', 'h']) U[k] = gl.getUniformLocation(P, k);
    imgs.forEach((e, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, e); for (const [x, y] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, x, y); });
    gl.uniform1i(U.m, 4); host.append(cv); return true;
  }
  const size = () => { const k = Math.min(devicePixelRatio || 1, 1.5, 1920 / host.clientWidth || 1), w = Math.max(1, host.clientWidth * k | 0), h = Math.max(1, host.clientHeight * k | 0); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } };
  function frame(ms) {
    raf = 0; if (!host.isConnected) { ok = false; gl && gl.getExtension('WEBGL_lose_context')?.loseContext(); return; }
    t += (goal - t) * (still ? 1 : .2); if (Math.abs(goal - t) < .001) t = goal; mx += (gx - mx) * .05; zoom += (zg - zoom) * .022;
    if (U.a) { size(); const i = Math.min(2, Math.floor(t)); gl.uniform1i(U.a, i); gl.uniform1i(U.b, i + 1); gl.uniform1f(U.f, t - i); gl.uniform1f(U.s, still ? 0 : ms / 1000 % 600); gl.uniform1f(U.z, zoom); gl.uniform1f(U.mx, mx); gl.uniform1f(U.ar, cv.width / cv.height); gl.uniform1f(U.h, Math.max(0, t - 2)); gl.drawArrays(gl.TRIANGLES, 0, 3); } else flat();
    if (live && (!still || t !== goal)) go();
  }
  const go = () => { if (!raf && ok) raf = requestAnimationFrame(frame); };
  new IntersectionObserver(([e]) => { live = e.isIntersecting; if (live) go(); }).observe(host);
  host.parentElement.addEventListener('pointermove', e => { if (!still && e.pointerType === 'mouse') gx = e.clientX / innerWidth * 2 - 1; });
  return { pronta: pronta.then(() => { try { setup(); } catch (e) { console.warn(e); } go(); }), ora: n => { goal = n; go(); }, entra: () => { zg = 1.04; go(); } };
};
