// Memuat model dan tekstur. Cahaya sudah tercetak di tekstur, jadi tidak ada lampu di sini.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import poros from './poros.json';

const ATLAS = ['kamar', 'meja', 'latar'], DASAR = import.meta.env.BASE_URL;
// Bagian kecil yang menempel pada induknya: ikut membesar, tapi bisa bergerak sendiri.
export const ANAK = { sampah: 'sampah_tutup', kotak_pos: 'surat', kucing: 'kucing_tangan' };
const vert = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const frag = latar => `uniform sampler2D siang,malam;uniform float campur,polos;uniform vec3 warna;varying vec2 vUv;
void main(){vec3 c=mix(texture2D(siang,vUv).rgb,texture2D(malam,vUv).rgb,campur);
${latar ? 'c=mix(c,warna,max(polos,smoothstep(.5,.98,length(vUv-.5)*2.)));' : ''}
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`;

// Gambar dibuka di luar utas utama, jadi halaman tidak tersendat saat teksturnya dipasang.
let jenis = window.DecompressionStream ? 'avif' : 'webp'; // browser yang tahu gzip hampir selalu tahu AVIF; kalau ternyata tidak, pindah ke WebP
async function gambar(alamat) {
  try { return await buka(`${alamat}.${jenis}`); } catch (e) { if (jenis === 'webp') throw e; const g = await buka(`${alamat}.webp`); jenis = 'webp'; return g; }
}
async function buka(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const b = await r.blob();
  try { return await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }
  catch { const i = new Image(); i.src = URL.createObjectURL(b); await i.decode(); URL.revokeObjectURL(i.src); return i; }
}

// Model dikirim dalam keadaan dimampatkan (gzip) dan dibuka di browser, jadi tetap kecil walau servernya tidak memampatkan.
async function model() {
  if (!window.DecompressionStream) return (await fetch(`${DASAR}kamar.glb`)).arrayBuffer();
  const r = await fetch(`${DASAR}kamar.bin`); if (!r.ok) throw new Error(`kamar.bin: ${r.status}`);
  return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

export async function muatKamar(renderer, kecil, kemajuan) {
  const masuk = { polos: { value: 0 } }, semuaTekstur = new Set();
  const campur = { value: 0 }, warna = { value: new THREE.Color(poros.latar.siang) };
  const tekstur = async (n, w, ukuran) => {
    const url = `${DASAR}tekstur/${n}-${w}${n === 'latar' || w === 'kosong' ? '' : `-${ukuran}`}`;
    const t = new THREE.Texture(await gambar(url));
    t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.userData.url = url;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    // Setelah masuk ke kartu grafis, salinan di memori dilepas.
    t.onUpdate = () => t.image?.close?.(); t.needsUpdate = true; semuaTekstur.add(t); t.addEventListener('dispose', () => semuaTekstur.delete(t));
    return t;
  };
  let selesai = 0; const hitung = (v, bobot) => (kemajuan(Math.min(1, selesai += bobot)), v);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  // Semua perangkat mulai dari tekstur 2048. Layar besar naik ke 4096 setelah kamar tampil (lihat tajamkan).
  const [gltf, ...siang] = await Promise.all([
    model().then(b => loader.parseAsync(b, '')).then(v => hitung(v, 0.5)),
    ...ATLAS.map((n, i) => tekstur(n, 'siang', 2048).then(v => hitung(v, i < 2 ? 0.23 : 0.04))),
  ]);
  const bahan = Object.fromEntries(ATLAS.map((n, i) => [n, new THREE.ShaderMaterial({
    uniforms: { siang: { value: siang[i] }, malam: { value: siang[i] }, campur, warna, polos: masuk.polos },
    vertexShader: vert, fragmentShader: frag(n === 'latar'), side: THREE.DoubleSide,
  })]));

  // Tiap benda digantung di grup yang porosnya tepat, supaya membesar dan berputar dari titik yang benar.
  const akar = new THREE.Group(), benda = {}, diam = {};
  gltf.scene.updateMatrixWorld(true);
  const meshes = []; gltf.scene.traverse(o => o.isMesh && meshes.push(o));
  for (const m of meshes) {
    const nama = m.name || m.parent.name;
    m.material = bahan[m.material.name.replace('m_', '')];
    const g = new THREE.Group(), p = poros.benda[nama];
    g.name = nama; if (p) g.position.set(...p);
    akar.add(g); g.updateMatrixWorld(true); g.attach(m); m.updateMatrix(); m.matrixAutoUpdate = false;
    if (nama === 'tanah') g.position.y += 0.1; // menutup garis gelap di kaki rumput
    if (p && nama !== 'tanah') benda[nama] = g; else { g.updateMatrix(); g.matrixAutoUpdate = false; diam[nama] = g; }
  }
  for (const [induk, anak] of Object.entries(ANAK)) benda[induk].attach(benda[anak]);

  // Selama animasi masuk: barang dan ruang memakai cetakan tanpa bayangan tetangga, lalu bayangannya muncul di sekitar barang yang sudah mendarat.
  let janjiMasuk;
  const siapkanMasuk = () => janjiMasuk ??= Promise.all(['kamar', 'meja'].map(n => tekstur(n, 'kosong'))).then(pasangKosong, () => { /* tanpa cetakan ini barang tetap muncul satu per satu */ });
  function pasangKosong(kosong) {
    const nama = Object.keys(benda), titik = nama.map(n => { const b = new THREE.Box3().setFromObject(benda[n]), c = b.getCenter(new THREE.Vector3()); c.y = b.min.y; return new THREE.Vector4(c.x, c.y, c.z, 0); });
    const milik = {}, ganti = [], semua = [], cetakan = new Set(Object.values(bahan)); // layar laptop punya bahan sendiri dan tidak ikut diganti
    masuk.tiba = (n, v) => { const i = nama.indexOf(n); if (i < 0) return; titik[i].w = v; milik[n].value = v; };
    const buat = (m, f, tambah) => { const a = m.material, i = a === bahan.kamar ? 0 : 1, x = new THREE.ShaderMaterial({ uniforms: { siang: a.uniforms.siang, kosong: { value: kosong[i] }, ...tambah }, vertexShader: 'varying vec2 vUv;varying vec3 vP;void main(){vUv=uv;vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D siang,kosong;varying vec2 vUv;varying vec3 vP;${f}gl_FragColor=vec4(mix(texture2D(kosong,vUv).rgb,texture2D(siang,vUv).rgb,k),1.);
#include <colorspace_fragment>
}`, side: THREE.DoubleSide }); ganti.push([m, a]); semua.push(x); m.material = x; };
    for (const n of nama) { milik[n] = { value: 0 }; for (const o of benda[n].children) if (cetakan.has(o.material)) buat(o, 'uniform float t;void main(){float k=t;', { t: milik[n] }); }
    const ruang = { titik: { value: titik } }, f = `uniform vec4 titik[${nama.length}];void main(){float a=0.,b=1e-6;for(int i=0;i<${nama.length};i++){vec3 d=vP-titik[i].xyz;float w=dot(d,d)+.03;w=1./(w*w);a+=w*titik[i].w;b+=w;}float k=a/b;`;
    for (const n in diam) if (n !== 'tanah') diam[n].traverse(o => cetakan.has(o.material) && buat(o, f, ruang));
    masuk.selesai = () => { ganti.forEach(([m, a]) => { m.material = a; }); semua.forEach(x => x.dispose()); kosong.forEach(t => t.dispose()); masuk.selesai = masuk.tiba = null; };
    kosong.forEach(t => renderer.initTexture(t));
  }

  // saatSepi() menunggu sampai tidak ada gerakan besar, supaya pemasangan tekstur tidak membuat gambar tersendat.
  async function tajamkan(saatSepi, minta) {
    if (kecil) return;
    for (const n of ['kamar', 'meja']) {
      const t = await tekstur(n, 'siang', 4096); await saatSepi(); renderer.initTexture(t);
      const u = bahan[n].uniforms, lama = u.siang.value; if (u.malam.value === lama) u.malam.value = t; u.siang.value = t; lama.dispose(); minta();
    }
  }
  let janji;
  const siapkanMalam = saatSepi => janji ??= Promise.all(ATLAS.map(n => tekstur(n, 'malam', kecil ? 2048 : 4096))).then(async ts => {
    for (const [i, t] of ts.entries()) { await saatSepi?.(); renderer.initTexture(t); bahan[ATLAS[i]].uniforms.malam.value = t; }
  }).catch(e => { janji = undefined; throw e; });
  // Kartu grafis sempat terputus: ambil lagi gambarnya dari simpanan browser.
  const pulihkan = () => Promise.all([...semuaTekstur].map(async t => { const g = await gambar(t.userData.url); t.dispose(); t.image = g; t.needsUpdate = true; semuaTekstur.add(t); }));
  siang.forEach(t => renderer.initTexture(t));
  return { akar, benda, diam, masuk, campur, warna, siapkanMasuk, siapkanMalam, tajamkan, pulihkan, warnaLatar: poros.latar };
}
