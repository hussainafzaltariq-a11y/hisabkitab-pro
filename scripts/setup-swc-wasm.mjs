import fs from 'node:fs';
import path from 'node:path';

// Only needed on Windows environments missing vcruntime140_1.dll for native SWC.
// Safely exit on Linux/macOS (including Vercel builds) so builds remain unaffected.
if (process.platform !== 'win32') {
  process.exit(0);
}

try {
  const src = path.join(process.cwd(), 'node_modules', '@next', 'swc-wasm-nodejs');
  const dest = path.join(
    process.cwd(),
    'node_modules',
    'next',
    'wasm',
    '@next',
    'swc-wasm-nodejs'
  );

  if (fs.existsSync(src) && !fs.existsSync(path.join(dest, 'wasm.js'))) {
    fs.mkdirSync(dest, { recursive: true });
    fs.cpSync(src, dest, { recursive: true });
  }
} catch (err) {
  console.warn('Skipped optional SWC WASM setup:', err instanceof Error ? err.message : err);
}
