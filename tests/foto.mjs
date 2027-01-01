import { buka, siap } from './buka.mjs'; const [, , out, mode] = process.argv;
const { p, galat, tutup } = await buka(mode === 'hp' ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : {});
try { await siap(p); await p.waitForTimeout(400); await p.screenshot({ path: out }); console.log(await p.evaluate(() => ({ gpu: (g => g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL))(porto.renderer.getContext()), ...porto.renderer.info.render, frame: porto.frame }))); } finally { console.log('galat', galat); await tutup(); }
