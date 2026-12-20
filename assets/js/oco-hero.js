import * as THREE from 'https://esm.sh/three@0.170.0';
import { GLTFLoader } from 'https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'https://esm.sh/three@0.170.0/examples/jsm/loaders/DRACOLoader.js';

const canvas = document.getElementById('oco-3d');
if (canvas) {
  initOcoHero(canvas);
}

function initOcoHero(canvas) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch {
    return;
  }

  let dpr = Math.min(window.devicePixelRatio || 1, 1.25);
  renderer.setPixelRatio(dpr);
  renderer.setSize(canvas.clientWidth || window.innerWidth, canvas.clientHeight || window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  canvas.style.opacity = '0';
  canvas.style.transition = 'opacity 450ms ease';

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    36,
    (canvas.clientWidth || window.innerWidth) / (canvas.clientHeight || window.innerHeight),
    0.1,
    100
  );
  camera.position.set(0, 0.25, 4.6);

  // Studio lighting tuned to limewash-ochre (#29251e stage, #f4efe5 bone, #8c6418 ochre rim)
  const ambient = new THREE.AmbientLight(0xf4efe5, 0.75);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xfff8ee, 2.4);
  keyLight.position.set(3.5, 4.5, 4.0);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xd9ccb7, 0.9);
  fillLight.position.set(-4.0, -1.5, 2.5);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xc9963b, 1.6);
  rimLight.position.set(-2.5, 3.0, -3.5);
  scene.add(rimLight);

  const pivot = new THREE.Group();
  scene.add(pivot);

  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');

  const loader = new GLTFLoader();
  loader.setDRACOLoader(dracoLoader);

  let loaded = false;
  let targetRx = 0;
  let targetRy = 0;

  function placePivot() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    const aspect = w / Math.max(h, 1);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);

    if (w >= 1024) {
      // Shift right and slightly up so left 6 columns and bottom facts stay clear
      pivot.position.set(1.08, 0.22, 0);
      pivot.scale.setScalar(1.0);
    } else {
      pivot.position.set(0, 0.05, 0);
      pivot.scale.setScalar(0.92);
    }
  }

  loader.load(
    'assets/models/oco.glb',
    (gltf) => {
      const root = gltf.scene;

      // Normalize scale and center at origin
      root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(root);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = 2.02 / maxDim;
      root.scale.setScalar(scale);
      root.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

      // Ensure clean material response and normals if glTF exported without them
      root.traverse((obj) => {
        if (obj.isMesh) {
          if (obj.geometry && !obj.geometry.attributes.normal) {
            obj.geometry.computeVertexNormals();
          }
          if (!obj.material || obj.material.type === 'MeshBasicMaterial') {
            obj.material = new THREE.MeshStandardMaterial({
              color: 0xe7dfcf,
              roughness: 0.34,
              metalness: 0.18
            });
          } else {
            obj.material.roughness = Math.min(obj.material.roughness ?? 0.4, 0.45);
          }
        }
      });

      pivot.add(root);
      placePivot();
      loaded = true;
      renderer.render(scene, camera);
      canvas.style.opacity = '1';
      document.documentElement.dataset.ocoReady = '1';
    },
    undefined,
    () => {
      // Keep still poster visible on load error
    }
  );

  window.addEventListener('resize', placePivot, { passive: true });

  if (!reduced) {
    window.addEventListener(
      'pointermove',
      (e) => {
        const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
        const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
        targetRy = nx * 0.28;
        targetRx = ny * 0.14;
      },
      { passive: true }
    );
  }

  let raf = 0;
  let last = performance.now();
  let spin = 0;
  let slowFrames = 0;

  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (!loaded) return;
    const elapsed = now - last;
    if (elapsed < 32) return; // cap at ~30fps
    const dt = Math.min(elapsed / 1000, 0.05);
    last = now;

    if (!reduced) {
      spin += dt * 0.22;
      pivot.rotation.y += (spin + targetRy - pivot.rotation.y) * 0.06;
      pivot.rotation.x += (targetRx - pivot.rotation.x) * 0.06;
    }
    const t0 = performance.now();
    renderer.render(scene, camera);
    if (performance.now() - t0 > 24 && dpr > 0.75) {
      slowFrames++;
      if (slowFrames >= 3) {
        dpr = 0.75;
        renderer.setPixelRatio(dpr);
      }
    }
  }

  if (!reduced) {
    raf = requestAnimationFrame(tick);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
    } else if (!reduced) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  });
}
