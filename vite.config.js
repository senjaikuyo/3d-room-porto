import { defineConfig } from 'vite';
// CSS halaman pertama ditanam di HTML, jadi layar Start tampil tanpa menunggu berkas lain.
const tanamCss = { name: 'tanam-css', enforce: 'post', transformIndexHtml: { order: 'post', handler(html, { bundle }) {
  return bundle ? html.replace(/<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/g, (semua, f) => bundle[f] ? `<style>${String(bundle[f].source).replace(/url\((["']?)\.?\/?(?!data:)([^"')]+)\1\)/g, 'url(./assets/$2)')}</style>` : semua) : html;
} } };
export default defineConfig({ base: './', build: { target: 'es2022', chunkSizeWarningLimit: 900 }, plugins: [tanamCss] });
