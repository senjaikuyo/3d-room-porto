// Layar laptop di dalam kamar: foto berganti pelan. Digambar 10 kali per detik, dan berhenti saat tab tidak dilihat.
import * as THREE from 'three';
import gsap from 'gsap';
import daftar from './foto.json';

const LAMA = 5, GANTI = 1.4;
export const LAYAR = { pusat: new THREE.Vector3(-0.45, 3.826, -2.997), lebar: 1.55, tinggi: 0.94, miring: 14 * Math.PI / 180, sudut: 0.024 };
// Wallpaper bawaan, dipakai selama folder foto-layar/ masih kosong.
function wallpaper(langit, bawah, matahari, bukit) {
  const c = Object.assign(document.createElement('canvas'), { width: 1280, height: 776 }), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 776);
  g.addColorStop(0, langit); g.addColorStop(1, bawah); x.fillStyle = g; x.fillRect(0, 0, 1280, 776);
  x.fillStyle = matahari; x.beginPath(); x.arc(862, 312, 98, 0, 7); x.fill();
  bukit.forEach((w, n) => {
    x.fillStyle = w; x.beginPath(); x.moveTo(0, 776);
    for (let i = 0; i <= 1280; i += 16) x.lineTo(i, 438 + n * 106 + Math.sin(i / (238 - n * 31) + n * 2.1) * (58 - n * 10));
    x.lineTo(1280, 776); x.fill();
  });
  return c;
}
async function muatFoto() {
  const tl = new THREE.TextureLoader();
  const hasil = await Promise.allSettled(daftar.map(n => tl.loadAsync(`${import.meta.env.BASE_URL}layar/${n}`)));
  return hasil.filter(h => h.status === 'fulfilled').map(h => h.value);
}
export async function pasangLayar(laptop, minta) {
  // Dihitung sebelum menunggu foto: begitu animasi masuk mulai, laptop mengecil dan hitungannya meleset.
  laptop.updateMatrixWorld(true); const tempat = laptop.worldToLocal(LAYAR.pusat.clone());
  const foto = await muatFoto();
  if (!foto.length) foto.push(...[
    ['#F6C98A', '#F2A477', '#FFF1D6', ['#C9695C', '#93475A', '#54344F']],
    ['#A9D3E6', '#E8EBD3', '#FFF6DC', ['#7FAE8C', '#4F8570', '#2F5A58']],
    ['#2F3A66', '#8C6A94', '#F7E3C0', ['#57507F', '#3A3863', '#232543']]].map(a => new THREE.CanvasTexture(wallpaper(...a))));
  for (const t of foto) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; }
  const u = { a: { value: foto[0] }, b: { value: foto[1 % foto.length] }, campur: { value: 0 }, za: { value: 0 }, zb: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(LAYAR.lebar, LAYAR.tinggi), new THREE.ShaderMaterial({ uniforms: u, transparent: true,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D a,b;uniform float campur,za,zb;varying vec2 v;
vec3 ambil(sampler2D t,float z){return texture2D(t,(v-.5)/(1.+z)+.5+vec2(z*.12,0.)).rgb;}
void main(){vec2 p=abs(v-.5)*vec2(1.55,.94)-vec2(.775,.47)+.024;float d=length(max(p,0.))-.024,w=fwidth(d);
gl_FragColor=vec4(mix(ambil(a,za),ambil(b,zb),campur)*.94,1.-smoothstep(-w,w,d));
#include <colorspace_fragment>
}` }));
  m.position.copy(tempat); m.rotation.x = -LAYAR.miring; m.name = 'layar_foto'; m.raycast = () => {};
  laptop.add(m); minta();

  let i = 0, mulai = performance.now(), terkunci = false; const gerak = { k: 1 };
  const atur = s => {
    const k = Math.max(0, (s - LAMA + GANTI) / GANTI); u.campur.value = k * k * (3 - 2 * k);
    u.za.value = gerak.k * (0.03 + (s + GANTI) / (LAMA + GANTI) * 0.09); u.zb.value = gerak.k * (0.03 + Math.max(0, s - LAMA + GANTI) / (LAMA + GANTI) * 0.09); minta();
  };
  const pasang = n => { i = (n + foto.length) % foto.length; u.a.value = foto[i]; u.b.value = foto[(i + 1) % foto.length]; mulai = performance.now(); };
  setInterval(() => {
    if (document.hidden || terkunci) return;
    let s = (performance.now() - mulai) / 1000; if (s > LAMA) { pasang(i + 1); s = 0; } atur(s);
  }, 100);
  return {
    // Gambar yang sama dipakai sebagai latar di dalam laptop, jadi perpindahannya menyambung.
    gambar: () => foto.map(t => t.userData.alamat ??= t.image.src ?? t.image.toDataURL('image/jpeg', 0.92)),
    get nomor() { return i; },
    kunci() {
      terkunci = true; const maju = u.campur.value > 0.5, t = { duration: 0.9, ease: 'power2.inOut', onUpdate: minta };
      return gsap.timeline().to(u.campur, { value: maju ? 1 : 0, ...t }, 0).to([u.za, u.zb], { value: 0, ...t }, 0).then(() => { if (maju) pasang(i + 1); u.campur.value = 0; minta(); });
    },
    pilih(n) { pasang(n); u.campur.value = 0; u.za.value = 0; minta(); },
    lepas() { terkunci = false; gerak.k = 0; gsap.to(gerak, { k: 1, duration: 1.2, ease: 'power1.inOut' }); mulai = performance.now(); },
  };
}
