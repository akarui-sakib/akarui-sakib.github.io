import * as T from "three";
import { sun } from "./SolarFlareSystem";
const vertexShader =
  "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
function pass(fragmentShader: string, uniforms: Record<string, T.IUniform>) {
  return new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      depthTest: false,
      depthWrite: false,
    }),
  );
}
export function sky(
  renderer: T.WebGLRenderer,
  scene: T.Scene,
  software: boolean,
) {
  const rt = new T.WebGLRenderTarget(
    software ? 1536 : 3072,
    software ? 768 : 1536,
    { wrapS: T.RepeatWrapping, depthBuffer: false },
  );
  const quad = pass(
    `varying vec2 v;
 uniform vec3 sun;
 float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float n(vec3 p){
 vec3 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),u.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),u.x),u.y),
 mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),u.x),mix(h(i+vec3(0,1,1)),h(i+1.),u.x),u.y),u.z);}
 float f(vec3 p){float a=.53,b=0.;for(int i=0;i<7;i++){b+=a*n(p);p=p*2.07+3.7;a*=.51;}return b;}
 void main(){
 vec2 a=(v-.5)*vec2(6.283185,3.141593);
 vec3 d=vec3(cos(a.x)*cos(a.y),sin(a.y),sin(a.x)*cos(a.y));
 vec3 col=vec3(.002,.004,.013);
 float dust=0.;
 for(int i=0;i<5;i++){
 vec3 p=d*(2.8+float(i)*.28);
 float m=f(p+f(p*1.8));
 dust+=max(0.,m-.34)*exp(-abs(d.y-.32*d.x+.04+m*.18)*4.);
 }
 col+=mix(vec3(.018,.082,.22),vec3(.16,.036,.22),smoothstep(.28,.7,f(d*4.)))*pow(dust,2.);
 float s=length(d-sun);
 col+=vec3(1.,.55,.25)*(.009/(s*s+.005)+exp(-s*6.)) + vec3(1.)*(1.-smoothstep(.02,.047,s));
 vec3 center=normalize(vec3(.02,-1.13,-.86));
 float dist=length(d-center), edge=dist-.69;
 col+=vec3(.06,.36,1.)*exp(-abs(edge)*46.);
 if(edge<0.){
 float b=dot(center,d);
 vec3 norm=normalize(d*(b-sqrt(max(0.,b*b-.58057)))-center);
 float light=max(0.,dot(norm,normalize(vec3(.65,.9,-.3))));
 float clouds=f(norm*8.+f(norm*5.)*2.);
 col=vec3(.003,.009,.03)+light*(vec3(.018,.075,.19)+smoothstep(.5,.74,clouds)*vec3(.35,.52,.74));
 col+=vec3(.14,.5,1.)*pow(1.-max(0.,dot(norm,-d)),3.);
 }
 gl_FragColor=vec4(col,1.);}`,
    { sun: { value: sun } },
  );
  renderer.setRenderTarget(rt);
  renderer.render(quad, new T.Camera());
  renderer.setRenderTarget(null);
  const dome = new T.Mesh(
    new T.SphereGeometry(1100, 64, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { map: { value: rt.texture } },
      vertexShader: `varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 dir;uniform sampler2D map;void main(){vec3 d=normalize(dir);gl_FragColor=texture2D(map,vec2(atan(d.z,d.x)/6.283185,asin(d.y)/3.141593)+.5);}`,
    }),
  );
  scene.add(dome);
  const positions = [],
    colors = [];
  for (let i = 0; i < 15000; i++) {
    const p = new T.Vector3().randomDirection();
    if (p.distanceTo(new T.Vector3(0.02, -1.13, -0.86).normalize()) < 0.69)
      continue;
    positions.push(...p.multiplyScalar(920).toArray());
    const l = 0.14 + Math.random() ** 5 * 2;
    colors.push(l * 0.82, l, l * 1.3);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  dome.add(
    new T.Points(
      geo,
      new T.PointsMaterial({
        size: 1.25,
        sizeAttenuation: false,
        vertexColors: true,
        depthWrite: false,
      }),
    ),
  );
  return dome;
}
// Extract highlights into a quarter-resolution buffer, then sample two bloom radii.
export function post(r: T.WebGLRenderer) {
  const full = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType }),
    low = new T.WebGLRenderTarget(1, 1, {
      type: T.HalfFloatType,
      depthBuffer: false,
    });
  const cores = Array.from({ length: 3 }, () => new T.Vector3()),
    clock = { value: 0 };
  const uniforms = {
    clock,
    cores: { value: cores },
    pic: { value: full.texture },
    bright: { value: low.texture },
    px: { value: new T.Vector2() },
    wave: { value: -1 },
    hit: { value: 0 },
  };
  const extract = pass(
    `uniform sampler2D pic;varying vec2 v;void main(){gl_FragColor=vec4(max(vec3(0.),texture2D(pic,v).rgb-.81),1.);}`,
    { pic: uniforms.pic },
  );
  const finish = pass(
    `uniform sampler2D bright,pic;uniform vec2 px;uniform float wave,hit;varying vec2 v;
 uniform vec3 cores[3];uniform float clock;
 void main(){
 vec2 uv=v;
 for(int j=0;j<3;j++){
 vec3 core=cores[j];if(core.z>0.){
 vec2 delta=v-core.xy;float d=length(delta*vec2(px.y/px.x,1.))/core.z;
 if(d<1.)uv+=delta*.054*sin(38.*d-clock*8.)*(1.-d);
 }}
 vec3 c=texture2D(pic,uv).rgb;
 for(int i=0;i<12;i++){float a=float(i)*2.4;vec2 u=vec2(cos(a),sin(a))*px*(2.+float(i)*1.8);
 c+=texture2D(bright,v+u).rgb*.066;}
 float edge=dot(v-.5,v-.5);
 c*=1.-edge*.78;
 if(wave>=0.) c+=vec3(1.,.26,.05)*(.18+1.6*exp(-abs(v.x+v.y*.23-1.5+wave*1.9)*9.));
 c+=hit*edge*vec3(1.,.07,.02);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    uniforms,
  );
  const cam = new T.Camera();
  const render = (
    scene: T.Scene,
    camera: T.Camera,
    wave: number,
    hit: number,
  ) => {
    const { width: w, height: h } = r.domElement;
    full.setSize(w, h);
    low.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
    uniforms.px.value.set(1 / w, 1 / h);
    uniforms.wave.value = wave;
    uniforms.hit.value = hit;
    r.setRenderTarget(full);
    r.render(scene, camera);
    r.setRenderTarget(low);
    r.render(extract, cam);
    r.setRenderTarget(null);
    r.render(finish, cam);
  };
  return Object.assign(render, { clock, cores });
}
export function halo(color: number, size: number) {
  const mat = new T.SpriteMaterial({
    color,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  mat.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      "diffuseColor.a*=pow(max(0.,1.-length(vMapUv-.5)*2.),3.);\n#include <opaque_fragment>",
    );
  };
  mat.map = white;
  const sprite = new T.Sprite(mat);
  sprite.scale.setScalar(size);
  return sprite;
}
const white = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
white.needsUpdate = true;
