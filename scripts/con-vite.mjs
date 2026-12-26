/** Ejecuta un guion con Vite, para los que usan los programas (import.meta.glob): node scripts/con-vite.mjs scripts/archivo.ts */
import { createServer } from 'vite';
const servidor = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' });
try {
  await servidor.ssrLoadModule(`/${process.argv[2]}`);
} catch (e) {
  console.error(e);
  process.exitCode = 1;
}
await servidor.close();
