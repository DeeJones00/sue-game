// Fotografa modelos 3D com a mesma câmera isométrica, luz e traço dos móveis (roda dentro da página; precisa de THREE).
// Eixos iguais aos de rooms.js: x corre para baixo/direita, y para baixo/esquerda, z para cima. 1 unidade = 1 medida do cenário.
// eslint-disable-next-line no-unused-vars
function studio(THREE) {
  const VIEW = 128, U = 5, SS = 2, N = VIEW * U, M = N * SS, INK = '#4a2550'; // folha de 128x128 unidades; a origem do modelo fica no centro
  const V = THREE, C = c => new V.Color().setStyle(c, V.LinearSRGBColorSpace); // cores passam direto, sem conversão
  const gl = new V.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true }); gl.outputColorSpace = V.LinearSRGBColorSpace; gl.setSize(M, M, false); gl.setClearColor(0, 0);
  const cam = new V.Camera(), PROJ = `vec4 iso(vec3 p){return vec4(.866*(p.x-p.y)/${VIEW / 2}.,(p.z-.5*(p.x+p.y))/${VIEW / 2}.,-(p.x+p.y+p.z)/900.,1.);}`;
  const VERT = `varying vec3 n,w;varying vec2 v;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(transpose(inverse(mat3(modelMatrix)))*normal);gl_Position=iso(p.xyz);}`;
  const mat = (col, o) => new V.ShaderMaterial({
    side: V.DoubleSide, uniforms: { col: { value: C(col) }, map: { value: o.map || null }, has: { value: o.map ? 1 : 0 }, gloss: { value: o.gloss ?? .5 }, id: { value: 0 }, pass: { value: 0 }, line: { value: o.line ?? 1 } },
    vertexShader: PROJ + VERT,
    fragmentShader: `uniform vec3 col;uniform sampler2D map;uniform float has,gloss,id,line;uniform int pass;varying vec3 n,w;varying vec2 v;
    const vec3 I=vec3(.29,.145,.314),L=vec3(1.,.984,.91);
    void main(){vec3 m=normalize(n);if(dot(m,vec3(1.))<-.02)m=-m;vec4 t=has>.5?texture2D(map,v):vec4(col,1.);if(t.a<.5)discard;vec3 c=t.rgb/max(t.a,.001);
    if(pass==1){gl_FragColor=vec4(id,line,(w.x+w.y+w.z)/400.+.5,1.);return;}
    if(pass==2){gl_FragColor=vec4(m*.5+.5,1.);return;}
    vec3 q=m*m;vec3 up=m.z>0.?mix(c,L,.28):mix(c,I,.3),le=m.y>0.?c:mix(c,I,.1),ri=m.x>0.?mix(c,I,.17):mix(c,L,.12);
    vec3 o=up*q.z+le*q.y+ri*q.x;
    vec3 h=normalize(normalize(vec3(-.1,.62,.95))+vec3(.577));float s=max(dot(m,h),0.);
    o=mix(o,vec3(1.,.99,.94),gloss*(smoothstep(.955,.985,s)*.62+pow(s,9.)*.16));
    gl_FragColor=vec4(o,1.);}` });
  // ---- peças. Todas com base em z=0 e centradas em x,y; mova com .at(x,y,z), gire com .rx/.ry/.rz (graus)
  class P extends V.Group {
    at(x = 0, y = 0, z = 0) { this.position.set(x, y, z); return this; }
    rx(a) { return this.turn('x', a); } ry(a) { return this.turn('y', a); } rz(a) { return this.turn('z', a); }
    turn(k, a) { const g = new P(); g.add(this); g.rotation[k] = a * Math.PI / 180; return g; } // gira em torno da origem, depois do que já foi feito
    size(x, y = x, z = x) { const g = new P(); g.add(this); g.scale.set(x, y, z); return g; }
  }
  const group = (...a) => { const g = new P(); for (const x of a.flat(9)) if (x) g.add(x); return g; };
  const mesh = (geo, col, o = {}) => { const g = new P(), m = new V.Mesh(geo, mat(col, o)); m.frustumCulled = false; g.add(m); return g; };
  const round = (w, d, r) => { const s = new V.Shape(), x = -w / 2, y = -d / 2; r = Math.min(r, w / 2 - .01, d / 2 - .01); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + d - r); s.absarc(x + w - r, y + d - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + d); s.absarc(x + r, y + d - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const solid = (shape, h, col, b = 0, o) => { b = Math.min(b, h / 2 - .01); const g = new V.ExtrudeGeometry(shape, { depth: h - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 5, curveSegments: 20 }); g.translate(0, 0, b); return mesh(b > 0 ? smooth(g) : g, col, o); };
  const smooth = (g, max = 40) => { // normais suaves entre faces parecidas, quina viva nas demais
    g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, f = [], at = {}, a = new V.Vector3(), b = new V.Vector3(), c = new V.Vector3(), k = i => [p.getX(i), p.getY(i), p.getZ(i)].map(n => Math.round(n * 200)).join();
    for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); const n = b.clone().sub(a).cross(c.clone().sub(a)); f.push([n, n.clone().normalize()]); for (let j = 0; j < 3; j++) (at[k(i + j)] ||= []).push(i / 3); }
    const out = new Float32Array(p.count * 3), lim = Math.cos(max * Math.PI / 180);
    for (let i = 0; i < p.count; i++) { const me = f[i / 3 | 0][1], n = new V.Vector3(); for (const j of at[k(i)]) if (f[j][1].dot(me) > lim) n.add(f[j][0]); n.normalize(); out.set([n.x, n.y, n.z], i * 3); }
    g.setAttribute('normal', new V.BufferAttribute(out, 3)); return g;
  };
  let ones = 0; const one = g => { const k = 'g' + ++ones; g.traverse(x => x.isMesh && (x.userData.one = k)); return g; }; // várias peças, um contorno só
  const kit = {
    one,
    THREE: V, group, mesh, smooth, round,
    swap: g => { const q = new P(); q.add(g); q.matrixAutoUpdate = false; q.matrix.set(0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); return q; }, // troca x por y: da quina esquerda para a direita
    // caixa w(x) d(y) h(z); r: quinas arredondadas na vertical, b: chanfro macio em volta de tudo
    box: (w, d, h, col, { r = 0, b = 0, ...o } = {}) => solid(round(w, d, r || b || .01), h, col, b, o),
    // cilindro ou cone: raio de baixo, raio de cima, altura; b: borda macia
    cyl: (r0, r1, h, col, { b = 0, ...o } = {}) => kit.lathe(b ? [[0, 0], ...[0, 30, 60, 90].map(a => [r0 - b + b * Math.sin(a / 57.3), b - b * Math.cos(a / 57.3)]), ...[0, 30, 60, 90].map(a => [r1 - b + b * Math.cos(a / 57.3), h - b + b * Math.sin(a / 57.3)]), [0, h]] : [[0, 0], [r0, 0], [r1, h], [0, h]], col, o),
    // torneado: lista de [raio, altura] de baixo para cima; soft: passa uma curva pelos pontos
    lathe: (ps, col, { soft, seg = 48, crease = 40, ...o } = {}) => { let q = ps.map(p => new V.Vector2(Math.max(p[0], .001), p[1])); if (soft) q = new V.SplineCurve(q).getPoints(ps.length * 8).map(p => p.setX(Math.max(p.x, .001))); const g = new V.LatheGeometry(q, seg); g.rotateX(Math.PI / 2); return mesh(smooth(g, crease), col, o); },
    // bola com base em z=0; raios em x, y, z
    ball: (a, b = a, c = a, col = '#fff', o) => { if (typeof b === 'string') { o = c === a ? undefined : c; col = b; b = c = a; } const g = new V.SphereGeometry(1, 40, 28); g.rotateX(Math.PI / 2); g.scale(a, b, c); g.translate(0, 0, c); const n = g.attributes.normal, p = g.attributes.position; for (let i = 0; i < n.count; i++) { const q = new V.Vector3(p.getX(i) / a / a, p.getY(i) / b / b, (p.getZ(i) - c) / c / c).normalize(); n.setXYZ(i, q.x, q.y, q.z); } return mesh(g, col, o); },
    ring: (R, r, col, o) => { const g = new V.TorusGeometry(R, r, 18, 56); g.translate(0, 0, r); return mesh(g, col, o); }, // argola deitada
    tube: (ps, r, col, { closed, ...o } = {}) => { const k = new V.CatmullRomCurve3(ps.map(p => new V.Vector3(...p)), closed), g = new V.TubeGeometry(k, ps.length * 12, r, 14, !!closed), a = ps[0], z = ps[ps.length - 1], cap = p => { const s = new V.SphereGeometry(r, 14, 10); s.translate(...p); return mesh(s, col, o); }; return one(group(mesh(g, col, o), !closed && cap(a), !closed && cap(z))); }, // fio, alça, cabo
    // silhueta SVG (path com coordenadas em unidades, y para baixo) deitada e com espessura; use .rx(90) para ficar em pé
    cut: (d, h, col, { b = 0, ...o } = {}) => group(paths(d).map(s => solid(s, h, col, b, o))),
    // superfície livre: f(u,v) → [x,y,z], u e v de 0 a 1 (tecidos, pétalas, folhas)
    surf: (f, col, { nu = 40, nv = 40, ...o } = {}) => { const g = new V.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...f(uv.getX(i), 1 - uv.getY(i))); g.computeVertexNormals(); return mesh(g, col, o); },
    // estampas: SVG w×h (u para a direita, v para baixo, como quem olha a face). Coloque em superfícies com art()
    art: (svg, w, h) => { const t = new V.Texture(); t.colorSpace = V.NoColorSpace; t.generateMipmaps = false; t.minFilter = V.LinearFilter; const im = new Image(); im.src = 'data:image/svg+xml;charset=utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 14}" height="${h * 14}">${svg}</svg>`); waits.push(im.decode().then(() => { t.image = im; t.needsUpdate = true; })); return t; },
    // adesivo na face de cima ('t'), na da frente-esquerda ('l', olha para +y) ou na da frente-direita ('r', olha para +x), centrado em x,y,z
    sticker: (face, svg, w, h, x, y, z, o) => { const g = new V.PlaneGeometry(1, 1), e = .12, q = face === 't' ? [[1, 0, 0], [0, 1, 0]] : face === 'l' ? [[1, 0, 0], [0, 0, -1]] : [[0, -1, 0], [0, 0, -1]], n = face === 't' ? [0, 0, 1] : face === 'l' ? [0, 1, 0] : [1, 0, 0], p = g.attributes.position, uv = g.attributes.uv, nn = g.attributes.normal; for (let i = 0; i < 4; i++) { const a = (uv.getX(i) - .5) * w, b = (.5 - uv.getY(i)) * h; p.setXYZ(i, ...[0, 1, 2].map(k => [x, y, z][k] + q[0][k] * a + q[1][k] * b + n[k] * e)); nn.setXYZ(i, ...n); } const m = mesh(g, '#fff', { map: kit.art(svg, w, h), gloss: .25, line: 0, ...o }); return m; },
  };
  let waits = [];
  function paths(d) { // lê M L H V C Q Z absolutos e relativos
    const out = [], t = d.match(/[a-zA-Z]|-?\d*\.?\d+/g); let s, x = 0, y = 0, k = 0, c = ''; const n = () => +t[k++];
    while (k < t.length) { if (/[a-zA-Z]/.test(t[k])) c = t[k++]; const r = c !== c.toUpperCase(), X = r ? x : 0, Y = r ? y : 0; switch (c.toUpperCase()) {
      case 'M': s = new V.Shape(); out.push(s); x = X + n(); y = Y + n(); s.moveTo(x, y); c = r ? 'l' : 'L'; break;
      case 'L': x = X + n(); y = Y + n(); s.lineTo(x, y); break; case 'H': x = X + n(); s.lineTo(x, y); break; case 'V': y = Y + n(); s.lineTo(x, y); break;
      case 'C': { const a = [X + n(), Y + n(), X + n(), Y + n(), X + n(), Y + n()]; s.bezierCurveTo(...a); x = a[4]; y = a[5]; break; }
      case 'Q': { const a = [X + n(), Y + n(), X + n(), Y + n()]; s.quadraticCurveTo(...a); x = a[2]; y = a[3]; break; }
      case 'Z': s.closePath(); break; default: throw 'path: ' + c; } }
    return out;
  }
  // ---- fotografia
  const target = f => new V.WebGLRenderTarget(M, M, { type: f, minFilter: V.NearestFilter, magFilter: V.NearestFilter, generateMipmaps: false }), T = [target(V.UnsignedByteType), target(V.HalfFloatType), target(V.HalfFloatType)];
  const quad = new V.Scene(), post = new V.ShaderMaterial({ uniforms: { a: { value: T[0].texture }, b: { value: T[1].texture }, c: { value: T[2].texture }, pen: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D a,b,c;uniform float pen;varying vec2 v;const vec3 I=vec3(.29,.145,.314);
    void main(){vec4 p=texture2D(a,v),q=texture2D(b,v);vec3 m=texture2D(c,v).rgb*2.-1.;float px=1./${M}.,e=0.;vec4 near=p;
    for(int i=0;i<24;i++){float t=float(i)*.2618;vec2 d=vec2(cos(t),sin(t));
      for(int j=0;j<2;j++){float R=(j==0?.62:.31)*pen;vec2 o=v+d*R*${U * SS}.*px;vec4 P=texture2D(a,o),Q=texture2D(b,o);
        if(p.a<.5){if(P.a>.5){near=P;e=1.;}}
        else if(P.a<.5)e=max(e,1.);
        else if(q.g>.5&&Q.g>.5){float same=abs(Q.r-q.r)<.5?1.:0.;vec3 k=texture2D(c,o).rgb*2.-1.;if(same<.5&&Q.b<q.b+.002)e=max(e,1.);else if(same>.5&&(dot(k,m)<.62||q.b-Q.b>.02))e=max(e,j==1?.55:0.);}}}
    gl_FragColor=p.a<.5?(e>.5?vec4(mix(near.rgb,I,.5),1.):vec4(0.)):vec4(mix(p.rgb,mix(p.rgb,I,.5),e),1.);}` });
  quad.add(new V.Mesh(new V.PlaneGeometry(2, 2), post));
  const flatten = new V.ShaderMaterial({ side: V.DoubleSide, uniforms: { hang: { value: 0 } }, vertexShader: PROJ + 'uniform float hang;void main(){vec4 p=modelMatrix*vec4(position,1.);float z=max(p.z,0.);if(hang>.5){vec4 q=iso(p.xyz+vec3(0.,0.,-2.4));gl_Position=q+vec4(.028,0.,0.,0.);}else gl_Position=iso(vec3(p.x+min(z,26.)*.34+z*.05,p.y+min(z,26.)*.02,0.));}', fragmentShader: 'void main(){gl_FragColor=vec4(.29,.145,.314,1.);}' });
  const cv = () => { const c = document.createElement('canvas'); c.width = c.height = N; return [c, c.getContext('2d', { willReadFrequently: true })]; };
  // make(kit) devolve a peça pronta, com a base em z=0 (pendurados: a quina do móvel passa por x=y=z=0)
  async function shoot(make, { hang = false, wall = false, shade = .3, pen = 1 } = {}) { // pen: grossura do traço
    post.uniforms.pen.value = pen;
    waits = []; let g = make(kit); await Promise.all(waits); g.updateMatrixWorld(true);
    if (!hang && !wall) { // desce o que ficou acima do móvel
      let low = 1e3; const q = new V.Vector3(); g.traverse(m => { if (m.isMesh) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (q.z < low) low = q.z; } } });
      const up = new P(); up.add(g); up.position.z = Math.min(0, -low); g = up; g.updateMatrixWorld(true);
    }
    const scene = new V.Scene(); scene.add(g); let id = 0; const ids = new Map(), all = []; g.traverse(m => { if (m.isMesh) { const k = m.userData.one || m; if (!ids.has(k)) ids.set(k, ++id); m.material.uniforms.id.value = ids.get(k); all.push(m); } });
    const box = new V.Box3(), v = new V.Vector3(), R = [1e4, 1e4, -1e4, -1e4], tri = [0, 1, 2].map(() => new V.Vector3()); all.forEach(m => { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (isNaN(v.x + v.y + v.z)) continue; box.expandByPoint(v); const a = .866 * (v.x - v.y), b = v.z - .5 * (v.x + v.y); R[0] = Math.min(R[0], a); R[1] = Math.min(R[1], b); R[2] = Math.max(R[2], a); R[3] = Math.max(R[3], b); } });
    const px = u => (u + VIEW / 2) * U * SS, area = [px(R[0] - 2), px(R[1] - 2), (R[2] - R[0] + 4) * U * SS, (R[3] - R[1] + 4) * U * SS].map(Math.round); // só a parte da folha onde há objeto
    for (let k = 0; k < 3; k++) { all.forEach(m => m.material.uniforms.pass.value = k); gl.setRenderTarget(T[k ? k : 0]); gl.clear(); gl.render(scene, cam); }
    gl.setRenderTarget(null); gl.clear(); gl.setScissor(...area); gl.setScissorTest(true); gl.render(quad, cam); gl.setScissorTest(false); const [body, B] = cv(); B.imageSmoothingQuality = 'high'; B.drawImage(gl.domElement, 0, 0, N, N);
    flatten.uniforms.hang.value = hang || wall ? 1 : 0; scene.overrideMaterial = flatten; gl.clear(); gl.render(scene, cam); const [sh, Q] = cv(); Q.filter = `blur(${U * .7}px)`; Q.globalAlpha = shade; Q.drawImage(gl.domElement, 0, 0, N, N);
    let flat = 0; const L = [1e3, 1e3, -1e3, -1e3]; // topo plano, onde outro objeto pode ficar
    all.forEach(m => { const p = m.geometry.attributes.position, x = m.geometry.index, n = x ? x.count : p.count; for (let i = 0; i < n; i += 3) { tri.forEach((t, j) => t.fromBufferAttribute(p, x ? x.getX(i + j) : i + j).applyMatrix4(m.matrixWorld)); if (tri.some(t => t.z < box.max.z - 1.2)) continue; flat += Math.abs((tri[1].x - tri[0].x) * (tri[2].y - tri[0].y) - (tri[2].x - tri[0].x) * (tri[1].y - tri[0].y)) / 2; tri.forEach(t => { L[0] = Math.min(L[0], t.x); L[1] = Math.min(L[1], t.y); L[2] = Math.max(L[2], t.x); L[3] = Math.max(L[3], t.y); }); } });
    const lid = !hang && !wall && Math.min(L[2] - L[0], L[3] - L[1]) > 13 && flat > (L[2] - L[0]) * (L[3] - L[1]) * .55 ? L : null; all.forEach(m => { m.geometry.dispose(); m.material.uniforms.map.value?.dispose(); m.material.dispose(); });
    const size = (() => { const d = B.getImageData(0, 0, N, N).data; let a = N, b = N, c = 0, e = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 128) { a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); e = Math.max(e, y); } return [(c - a) / U, (e - b) / U]; })();
    return { body, shadow: sh, size, lid, foot: [box.min.x, box.min.y, hang || wall ? box.min.z : 0, box.max.x, box.max.y, box.max.z] };
  }
  return { shoot, kit, N, U };
}
if (typeof module !== 'undefined') module.exports = studio;
