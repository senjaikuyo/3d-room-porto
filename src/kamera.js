import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const RUMAH = new THREE.Vector3(-0.45, 2.15, -0.15), der = THREE.MathUtils.degToRad;
const BATAS = new THREE.Box3(new THREE.Vector3(-3.2, 0.2, -3.2), new THREE.Vector3(3.2, 6, 2.6));
const LEBAR = 13.2, TINGGI = 12.6;

export function buatKamera(kanvas) {
  const kamera = new THREE.PerspectiveCamera(29.5, 1, 1, 120);
  const kendali = new OrbitControls(kamera, kanvas);
  Object.assign(kendali, {
    enableDamping: true, dampingFactor: 0.08, rotateSpeed: 0.6, zoomSpeed: 0.9, panSpeed: 0.7, zoomToCursor: true,
    minAzimuthAngle: der(9), maxAzimuthAngle: der(81), minPolarAngle: der(36), maxPolarAngle: der(82), minDistance: 5,
  });
  kendali.target.copy(RUMAH);
  let jauh = 25, awal = true;
  function ukur(l, t) {
    const lama = jauh, s = 2 * Math.tan(der(kamera.fov) / 2);
    kamera.aspect = l / t; kamera.updateProjectionMatrix();
    jauh = Math.max(TINGGI / s, LEBAR / s / kamera.aspect);
    kendali.maxDistance = jauh * 1.2;
    const arah = awal ? new THREE.Vector3().setFromSphericalCoords(1, der(69), der(45)) : kamera.position.clone().sub(kendali.target).normalize();
    const d = awal ? jauh : THREE.MathUtils.clamp(kamera.position.distanceTo(kendali.target) * jauh / lama, kendali.minDistance, kendali.maxDistance);
    kamera.position.copy(kendali.target).addScaledVector(arah, d);
    awal = false; kendali.update();
  }
  const geser = new THREE.Vector3();
  // Titik pandang tidak boleh lepas dari kamar, dan kembali ke tengah saat dizoom keluar.
  function jaga() {
    let berubah = kendali.update();
    const d = kamera.position.distanceTo(kendali.target), k = THREE.MathUtils.smoothstep(d, jauh * 0.62, jauh);
    geser.copy(kendali.target); BATAS.clampPoint(geser, geser); geser.lerp(RUMAH, k).sub(kendali.target);
    if (geser.lengthSq() > 1e-6) { geser.multiplyScalar(0.3); kendali.target.add(geser); kamera.position.add(geser); berubah = true; }
    return berubah;
  }
  return { kamera, kendali, ukur, jaga, get jauh() { return jauh; } };
}
