import * as THREE from './vendor/three.module.js';
import {OrbitControls} from './vendor/OrbitControls.js';

const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
let guides;
async function get(url){const r=await fetch(url);if(!r.ok)throw Error('Missing model resource');return r.json()}
function material(v,id,name){
 let color=v.color?new THREE.Color().setRGB(...v.color.slice(0,3),THREE.SRGBColorSpace):null;
 if(!color){const s=String(v.mat||'').toLowerCase(),src=String(v.m+' '+name).toLowerCase();
 color=new THREE.Color(/black|dark|rubber|carbon/.test(s)?0x323944:/red/.test(s)?0xb43c3b:/white|light/.test(s)?0xcbd2d9:/camera|rubber|tire/.test(src)?0x364452:0x9faab9)}
 return new THREE.MeshStandardMaterial({color,metalness:.15,roughness:.62,side:THREE.DoubleSide})
}
function geometry(m){
 const q=new Uint16Array(bytes(m.p)), pos=new Float32Array(q.length);for(let i=0;i<q.length;i++)pos[i]=m.lo[i%3]+q[i]/65535*m.sc[i%3];
 const index=m.w===4?new Uint32Array(bytes(m.i)):new Uint16Array(bytes(m.i));const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(new THREE.BufferAttribute(index,1));g.computeVertexNormals();return g
}
export async function display(container,id,stillCurrent){
 const [model,cfgs]=await Promise.all([get('./assets/models/'+encodeURIComponent(id)+'.json'),guides??=(get('./assets/poses.json'))]);
 if(!stillCurrent())return;const cfg=cfgs[id]||{},geometries=new Map(),mats=[],groups=new Map(),children=new Set();
 const root=new THREE.Group();
 for(const link of model.links){const group=new THREE.Group();groups.set(link.n,group);
 for(const visual of link.v){const src=model.meshes[visual.m];if(!src)continue;
 if(!geometries.has(visual.m))geometries.set(visual.m,geometry(src));const mat=material(visual,id,link.n);mats.push(mat);const mesh=new THREE.Mesh(geometries.get(visual.m),mat);
 mesh.position.fromArray(visual.xyz);mesh.rotation.set(...visual.rpy,'ZYX');if(visual.s||visual.scale)mesh.scale.fromArray(visual.s||visual.scale);group.add(mesh)}}
 for(const j of model.joints){const parent=groups.get(j.p),child=groups.get(j.c);if(!parent||!child)continue;
 const joint=new THREE.Group();joint.position.fromArray(j.xyz);joint.rotation.set(...j.rpy,'ZYX');const angle=cfg.q?.[j.n];if(angle&&j.ax){const axis=new THREE.Vector3(...j.ax).normalize();if(j.t==='prismatic')child.position.addScaledVector(axis,angle);else child.quaternion.setFromAxisAngle(axis,angle)}
 joint.add(child);parent.add(joint);children.add(j.c)}
 const assembled=new THREE.Group();for(const [name,group] of groups)if(!children.has(name))assembled.add(group);if(cfg.rot?.length===3)assembled.rotation.set(...cfg.rot);
 root.add(assembled);root.rotation.x=-Math.PI/2;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xf0f4f8);scene.add(root);let box=new THREE.Box3().setFromObject(root);if(box.isEmpty())throw Error('No visual geometry');
 const center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());root.position.sub(center);root.updateMatrixWorld();const span=Math.max(size.x,size.y,size.z);
 scene.add(new THREE.HemisphereLight(0xffffff,0xc0c9d8,2.2));for(const [x,y,z,intensity] of [[3,5,4,2.8],[-3,2,-4,1.5]]){const l=new THREE.DirectionalLight(0xffffff,intensity);l.position.set(x,y,z);scene.add(l)}
 const grid=new THREE.GridHelper(span*2.0,18,0xc2cbd6,0xd7dfe8);grid.position.y=-size.y/2-span*.009;scene.add(grid);
 let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'})}catch(err){mats.forEach(x=>x.dispose());geometries.forEach(x=>x.dispose());throw err}
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));renderer.outputColorSpace=THREE.SRGBColorSpace;container.replaceChildren(renderer.domElement);
 const camera=new THREE.PerspectiveCamera(35,1,span/180,span*28),controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;controls.enablePan=false;controls.minDistance=span*.38;controls.maxDistance=span*5;controls.maxPolarAngle=Math.PI*.91;
 const paint=()=>renderer.render(scene,camera);controls.addEventListener('change',paint);
 const reset=()=>{const w=container.clientWidth,h=container.clientHeight;camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix();
 const halfFov=Math.min(35*Math.PI/360,Math.atan(Math.tan(35*Math.PI/360)*camera.aspect));const dist=size.length()*.54/Math.sin(halfFov);const dir=new THREE.Vector3(1.2,.43,.85).normalize();
 camera.position.copy(dir.multiplyScalar(dist));controls.target.set(0,0,0);controls.update();paint()};
 const resize=()=>{const w=container.clientWidth,h=container.clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();paint()}};
 const keys=ev=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','0'].includes(ev.key))return;ev.preventDefault();if(ev.key==='0'){reset();return}
 const sphere=new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));if(ev.key==='ArrowLeft')sphere.theta-=.12;if(ev.key==='ArrowRight')sphere.theta+=.12;if(ev.key==='ArrowUp')sphere.phi-=.1;if(ev.key==='ArrowDown')sphere.phi+=.1;if(ev.key==='+'||ev.key==='=')sphere.radius*=.88;if(ev.key==='-')sphere.radius*=1.12;sphere.phi=THREE.MathUtils.clamp(sphere.phi,.08,Math.PI*.91);sphere.radius=THREE.MathUtils.clamp(sphere.radius,controls.minDistance,controls.maxDistance);camera.position.setFromSpherical(sphere).add(controls.target);controls.update();paint()};
 container.addEventListener('keydown',keys);const observer=new ResizeObserver(resize);observer.observe(container);resize();reset();
 return {reset,dispose(){observer.disconnect();controls.removeEventListener('change',paint);controls.dispose();container.removeEventListener('keydown',keys);for(const g of geometries.values())g.dispose();mats.forEach(m=>m.dispose());grid.geometry.dispose();grid.material.dispose();renderer.dispose();renderer.forceContextLoss();container.replaceChildren()}}
}
