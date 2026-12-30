import * as T from "three";
import { texture } from "./studio.js";
export function solar(s) {
  const sun = s.group(0, 5.8, -2.2);
  const plasma = new T.ShaderMaterial({
    vertexShader: `
 varying vec3 pos; varying float edge;
 void main(){
 pos=position;
 vec4 mv=modelViewMatrix*vec4(position,1.);
 edge=1.-max(dot(normalMatrix*normal,normalize(-mv.xyz)),0.);
 gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `
 varying vec3 pos; varying float edge;
 float hash(vec3 v){v=fract(v*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
 float noise(vec3 v){
 vec3 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
 vec3 a=vec3(1,0,0),b=a.yxz,c=a.yzx;
 return mix(mix(mix(hash(i),hash(i+a),f.x),mix(hash(i+b),hash(i+a+b),f.x),f.y),
 mix(mix(hash(i+c),hash(i+a+c),f.x),mix(hash(i+b+c),hash(i+a+b+c),f.x),f.y),f.z);}
 void main(){
 vec3 v=pos*6.;
 float heat=noise(v)*.45+noise(v*2.7)*.27+noise(v*7.)*.18+noise(v*18.)*.1;
 float h=smoothstep(.23,.75,heat+edge*.32);
 gl_FragColor=vec4(1.,.32+.66*sqrt(h),.055+.65*h*h,1.);
 }`,
  });
  const globe = s.box(
    0,
    0,
    0,
    1.14,
    1.14,
    1.14,
    plasma,
    sun,
    new T.SphereGeometry(1, 64, 40),
  );
  globe.castShadow = false;
  const corona = texture(768, 768, (c) => {
    c.translate(384, 384);
    const g = c.createRadialGradient(0, 0, 123, 0, 0, 384);
    for (const [t, col] of [
      [0, "#ffffda"],
      [0.07, "#ffa629d9"],
      [0.28, "#ff611467"],
      [1, "#fa3f0000"],
    ])
      g.addColorStop(t, col);
    c.fillStyle = g;
    c.fillRect(-384, -384, 768, 768);
    for (let i = 0; i < 1600; i++) {
      c.rotate(0.017);
      c.strokeStyle = "rgba(255,181,70,.045)";
      c.lineWidth = Math.random() * 2;
      c.beginPath();
      c.moveTo(115, 0);
      c.quadraticCurveTo(
        144,
        0,
        144 + Math.random() ** 4 * 146,
        Math.random() * 13,
      );
      c.stroke();
    }
  });
  const aura = new T.Sprite(
    new T.SpriteMaterial({
      map: corona,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  sun.add(aura);
  aura.scale.set(7, 7, 1);
  s.light(0, 5, -2.2, 0xff8b3e, 28);
  s.ticks.push((t) => {
    globe.rotation.y = t * 0.048;
    aura.material.rotation = t * 0.022;
    aura.material.opacity = 0.91 + 0.09 * Math.sin(t * 1.8);
  });
}
