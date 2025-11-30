/* Smooth scroll for anchor links */
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click', function(e){
    const href = this.getAttribute('href');
    if(href.startsWith('#')){
      e.preventDefault();
      const el = document.querySelector(href);
      if(el) el.scrollIntoView({behavior:'smooth', block:'start'});
    }
  });
});

// Year in footer
const yearEl = document.getElementById('year');
if(yearEl) yearEl.textContent = new Date().getFullYear();

/* CARD TILT (mouse + touch) */
function applyTilt(el, opts = {}) {
  const max = opts.max || 10;
  const scale = opts.scale || 1.03;

  function update(e) {
    const r = el.getBoundingClientRect();
    const x = ( (e.clientX ?? e.touches?.[0]?.clientX) - r.left ) / r.width;
    const y = ( (e.clientY ?? e.touches?.[0]?.clientY) - r.top ) / r.height;
    const rotY = (x - 0.5) * (max * 2) * -1;
    const rotX = (y - 0.5) * (max * 2);
    el.querySelector('.card-inner').style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${scale})`;
  }

  el.addEventListener('pointermove', update);
  el.addEventListener('pointerleave', ()=> {
    el.querySelector('.card-inner').style.transform = `rotateX(0deg) rotateY(0deg) scale(1)`;
  });
}
const profileCard = document.getElementById('profileCard');
if(profileCard) applyTilt(profileCard, {max:8, scale:1.02});
document.querySelectorAll('.tilt').forEach(t => applyTilt(t, {max:6, scale:1.02}));

/* THREE.JS background (animated blobs + stars) */
(() => {
  const canvas = document.getElementById('bg-canvas');
  if(!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 2000);
  camera.position.set(0, 0, 60);

  // ambient light
  scene.add(new THREE.AmbientLight(0xffffff, 0.6));
  const dir = new THREE.DirectionalLight(0xffffff, 0.6);
  dir.position.set(5, 10, 5);
  scene.add(dir);

  // create soft gradient-ish blobs using sphere + shader-like material
  const blobs = [];
  const blobCount = 4;
  for(let i=0;i<blobCount;i++){
    const g = new THREE.IcosahedronGeometry(10 - i*1.5, 3);
    const m = new THREE.MeshStandardMaterial({
      color: new THREE.Color().setHSL(0.7 - i*0.05, 0.7, 0.6),
      roughness: 0.6,
      metalness: 0.1,
      transparent: true,
      opacity: 0.9
    });
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set((i-1.5)*18, Math.sin(i)*8, -i*8);
    mesh.scale.setScalar(1 - i*0.08);
    scene.add(mesh);
    blobs.push(mesh);
  }

  // subtle star field
  const starGeo = new THREE.BufferGeometry();
  const starCount = 400;
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    positions[i*3] = (Math.random()-0.5) * 120;
    positions[i*3+1] = (Math.random()-0.5) * 80;
    positions[i*3+2] = (Math.random()-0.5) * 200 - 20;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.8, transparent: true, opacity: 0.5 });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // handle resize
  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth/window.innerHeight;
    camera.updateProjectionMatrix();
  });

  let t = 0;
  function animate() {
    t += 0.01;
    // rotate blobs slowly and do pulsation
    blobs.forEach((b, i) => {
      b.rotation.y += 0.002 + i*0.001;
      b.rotation.x += 0.001 + i*0.0005;
      b.scale.setScalar(1 + Math.sin(t*0.7 + i) * 0.03);
    });

    // parallax camera movement based on mouse
    const mx = (window._mouseX || 0) * 0.0006;
    const my = (window._mouseY || 0) * 0.0006;
    camera.position.x += (mx*60 - camera.position.x) * 0.05;
    camera.position.y += (my*35 - camera.position.y) * 0.05;
    camera.lookAt(0,0,0);

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();

  // mouse tracking for parallax
  window._mouseX = 0;
  window._mouseY = 0;
  window.addEventListener('mousemove', (e) => {
    window._mouseX = (e.clientX - window.innerWidth/2);
    window._mouseY = (e.clientY - window.innerHeight/2);
  });
})();
