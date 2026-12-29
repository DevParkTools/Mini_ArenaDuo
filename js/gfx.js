const GFX = (function () {
  const key = 'dp_fx:' + location.pathname;
  const touch = 'ontouchstart' in window;
  let on = !touch;
  try { const v = localStorage.getItem(key); if (v !== null) on = v === '1'; } catch (e) {}
  const AO_LAYER = 3;
  const depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, blending: THREE.NoBlending });
  const optD = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
  const rtD = new THREE.WebGLRenderTarget(4, 4, optD);
  const rtA = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const vs = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}';
  const aoMat = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, extensions: { derivatives: true },
    uniforms: { tD: { value: rtD.texture }, px: { value: new THREE.Vector2() }, pj: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2(1, 220) } },
    vertexShader: vs,
    fragmentShader: '#include <packing>\n' +
      'uniform sampler2D tD;uniform vec2 px,pj,nf;varying vec2 vUv;' +
      'vec3 P(vec2 u){float z=-perspectiveDepthToViewZ(unpackRGBAToDepth(texture2D(tD,u)),nf.x,nf.y);return vec3((u*2.0-1.0)*pj*z,-z);}' +
      'void main(){vec3 p=P(vUv);if(-p.z>nf.y*0.9){gl_FragColor=vec4(1.0);return;}' +
      'vec3 r=P(vUv+vec2(px.x,0.0))-p,l=p-P(vUv-vec2(px.x,0.0)),t=P(vUv+vec2(0.0,px.y))-p,b=p-P(vUv-vec2(0.0,px.y));' +
      'vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));' +
      'vec2 f=mod(floor(gl_FragCoord.xy),4.0);float a=(f.x*4.0+f.y)*0.3927+f.y*1.1,o=0.0;vec2 rad=vec2(0.95)/(pj*-p.z)*0.5;' +
      'for(int i=0;i<10;i++){float k=(float(i)+0.5)/10.0,g=a+float(i)*2.4;vec3 v=P(vUv+vec2(cos(g),sin(g))*rad*k)-p;float d=length(v);' +
      'o+=max(0.0,dot(v,n)/(d+0.001)-0.12)*smoothstep(1.5,0.5,d);}' +
      'gl_FragColor=vec4(vec3(clamp(1.0-o/10.0*1.9,0.0,1.0)),1.0);}'
  });
  const mixMat = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, transparent: true, blending: THREE.MultiplyBlending,
    uniforms: { tA: { value: rtA.texture }, px: { value: new THREE.Vector2() } },
    vertexShader: vs,
    fragmentShader: 'uniform sampler2D tA;uniform vec2 px;varying vec2 vUv;void main(){float s=0.0;for(int y=0;y<4;y++)for(int x=0;x<4;x++)s+=texture2D(tA,vUv+(vec2(float(x),float(y))-1.5)*px).r;s/=16.0;gl_FragColor=vec4(mix(vec3(0.16,0.14,0.3),vec3(1.0),s),1.0);}'
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), aoMat);
  quad.frustumCulled = false;
  const quadScene = new THREE.Scene();
  quadScene.add(quad);
  const size = new THREE.Vector2();
  const oldClear = new THREE.Color();
  let scan = 0;
  function mark(o) {
    if (!o.isMesh) return;
    const m = o.material;
    if (m.transparent || m.side === THREE.BackSide || m.depthWrite === false) o.layers.disable(AO_LAYER);
    else o.layers.enable(AO_LAYER);
  }
  function occlusion() {
    renderer.getDrawingBufferSize(size);
    const k = Math.min(0.5, 720 / Math.max(size.x, size.y));
    const w = Math.max(4, Math.round(size.x * k));
    const h = Math.max(4, Math.round(size.y * k));
    if (rtD.width !== w || rtD.height !== h) { rtD.setSize(w, h); rtA.setSize(w, h); }
    if (--scan <= 0) { scan = 45; scene.traverse(mark); }
    const bg = scene.background;
    const alpha = renderer.getClearAlpha();
    const mask = camera.layers.mask;
    const auto = renderer.autoClear;
    const sh = renderer.shadowMap.autoUpdate;
    renderer.getClearColor(oldClear);
    renderer.setClearColor(0xffffff, 1);
    renderer.shadowMap.autoUpdate = false;
    scene.background = null;
    scene.overrideMaterial = depthMat;
    camera.layers.set(AO_LAYER);
    renderer.setRenderTarget(rtD);
    renderer.clear();
    renderer.render(scene, camera);
    scene.overrideMaterial = null;
    scene.background = bg;
    camera.layers.mask = mask;
    const u = aoMat.uniforms;
    u.px.value.set(1 / w, 1 / h);
    u.pj.value.set(1 / camera.projectionMatrix.elements[0], 1 / camera.projectionMatrix.elements[5]);
    u.nf.value.set(camera.near, camera.far);
    mixMat.uniforms.px.value.set(1 / w, 1 / h);
    quad.material = aoMat;
    renderer.setRenderTarget(rtA);
    renderer.render(quadScene, quadCam);
    renderer.setRenderTarget(null);
    renderer.autoClear = false;
    quad.material = mixMat;
    renderer.render(quadScene, quadCam);
    renderer.autoClear = auto;
    renderer.shadowMap.autoUpdate = sh;
    renderer.setClearColor(oldClear, alpha);
  }
  const N = 18;
  const trails = [];
  function trail(i) {
    if (trails[i]) return trails[i];
    const pos = new Float32Array(N * 6);
    const col = new Float32Array(N * 6);
    const idx = [];
    for (let k = 0; k < N - 1; k++) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setIndex(idx);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    mesh.frustumCulled = false;
    mesh.visible = false;
    scene.add(mesh);
    return trails[i] = { mesh: mesh, pos: pos, col: col, geo: geo, x: new Float32Array(N), z: new Float32Array(N), a: new Float32Array(N), live: 0 };
  }
  const tint = new THREE.Color();
  function ribbons() {
    for (let i = 0; i < champs.length; i++) {
      const u = champs[i];
      const t = trail(i);
      const act = on && u.alive && u.mesh.visible && (u.dashT > 0 || u.forceT > 0);
      if (act) t.live = N;
      else if (t.live > 0) t.live--;
      t.mesh.visible = t.live > 0;
      if (!t.live) { t.x.fill(u.x); t.z.fill(u.z); t.a.fill(0); continue; }
      t.x.copyWithin(0, 1); t.z.copyWithin(0, 1); t.a.copyWithin(0, 1);
      t.x[N - 1] = u.x; t.z[N - 1] = u.z; t.a[N - 1] = act ? 1 : 0;
      tint.setHex(TEAM_HEX[u.team]);
      const y = 0.75 + (u.airY || 0);
      for (let k = 0; k < N; k++) {
        const p = k ? k - 1 : 0;
        const q = k < N - 1 ? k + 1 : k;
        const dx = t.x[q] - t.x[p];
        const dz = t.z[q] - t.z[p];
        const l = Math.sqrt(dx * dx + dz * dz) || 1;
        const f = k / (N - 1);
        const w = 0.5 * f;
        const c = f * t.a[k] * 0.85;
        const o = k * 6;
        t.pos[o] = t.x[k] - dz / l * w; t.pos[o + 1] = y; t.pos[o + 2] = t.z[k] + dx / l * w;
        t.pos[o + 3] = t.x[k] + dz / l * w; t.pos[o + 4] = y; t.pos[o + 5] = t.z[k] - dx / l * w;
        for (let e = 0; e < 6; e += 3) { t.col[o + e] = tint.r * c; t.col[o + e + 1] = tint.g * c; t.col[o + e + 2] = tint.b * c; }
      }
      t.geo.attributes.position.needsUpdate = true;
      t.geo.attributes.color.needsUpdate = true;
    }
  }
  return {
    row: { tab: 'screen', type: 'toggle', label: '특수 효과', hint: '구석 그림자와 돌진 궤적입니다. 끄면 더 가볍습니다', get: () => on, set: v => { on = v; try { localStorage.setItem(key, v ? '1' : '0'); } catch (e) {} } },
    render: function () {
      ribbons();
      renderer.render(scene, camera);
      if (on && DPQuality.mode !== 'low') occlusion();
    }
  };
})();
