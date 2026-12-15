import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import * as esbuild from 'esbuild';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const publicDir = path.join(root, 'public');
const stageDir = path.join(root, '.webtoapp-stage');

// 1. Build with Vite to generate compiled Tailwind CSS
execSync('npx vite build', { stdio: 'inherit', cwd: root });

const distAssetsDir = path.join(distDir, 'assets');
const cssFile = fs
  .readdirSync(distAssetsDir)
  .find((name) => name.endsWith('.css'));

if (!cssFile) {
  throw new Error('Could not locate compiled CSS in dist/assets/');
}
const compiledCss = fs.readFileSync(path.join(distAssetsDir, cssFile), 'utf8');

// 2. Bundle React app as a compact classic ES2017 IIFE (no type="module", works on file:// & WebToApp WebView)
const buildResult = await esbuild.build({
  entryPoints: [path.join(root, 'src', 'main.tsx')],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  target: ['es2017', 'chrome70', 'safari12'],
  jsx: 'automatic',
  define: {
    'process.env.NODE_ENV': '"production"',
  },
  plugins: [
    {
      name: 'strip-css-imports',
      setup(build) {
        build.onResolve({ filter: /\.css$/ }, () => ({
          path: 'ignored-css',
          namespace: 'ignore-css',
        }));
        build.onLoad({ filter: /.*/, namespace: 'ignore-css' }, () => ({
          contents: '',
          loader: 'js',
        }));
      },
    },
  ],
});

let bundleJs = buildResult.outputFiles[0].text;

// 3. Rewrite /src/assets/images/<file> to clean relative images/<file> paths (NO base64 bloat inside JS!)
const imagesSrcDir = path.join(root, 'src', 'assets', 'images');
const stageImagesDir = path.join(stageDir, 'images');

fs.rmSync(stageDir, { recursive: true, force: true });
fs.mkdirSync(stageImagesDir, { recursive: true });

if (fs.existsSync(imagesSrcDir)) {
  for (const file of fs.readdirSync(imagesSrcDir)) {
    if (!/\.(jpg|jpeg|png|webp)$/i.test(file)) continue;
    fs.copyFileSync(path.join(imagesSrcDir, file), path.join(stageImagesDir, file));
    bundleJs = bundleJs.split(`/src/assets/images/${file}`).join(`images/${file}`);
  }
}

// 4. Write clean, lightweight standard HTML/CSS/JS files into staging folder
const indexHtml = `<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>بصيرة — مجلة ومختبر التحقق البصري</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Noto+Kufi+Arabic:wght@600;700;800&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="style.css" />
  </head>
  <body class="bg-[#FAF8F4] text-[#0F172A] antialiased">
    <div id="root"></div>
    <script src="app.js" defer></script>
  </body>
</html>
`;

fs.writeFileSync(path.join(stageDir, 'index.html'), indexHtml, 'utf8');
fs.writeFileSync(path.join(stageDir, 'style.css'), compiledCss, 'utf8');
fs.writeFileSync(path.join(stageDir, 'app.js'), bundleJs, 'utf8');

console.log('Staged lightweight WebToApp project:');
console.log(' - index.html:', fs.statSync(path.join(stageDir, 'index.html')).size, 'bytes');
console.log(' - style.css:', fs.statSync(path.join(stageDir, 'style.css')).size, 'bytes');
console.log(' - app.js:', fs.statSync(path.join(stageDir, 'app.js')).size, 'bytes');
