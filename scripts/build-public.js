#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const csso = require('csso');
const { minify: terserMinify } = require('terser');
const JavaScriptObfuscator = require('javascript-obfuscator');

const ROOT = path.resolve(__dirname, '..');
const PUB_DIR = path.join(ROOT, 'public');
const DIST_DIR = path.join(ROOT, 'dist');
const ASSETS_DIR = path.join(DIST_DIR, 'assets');
const ICONS_DIR = path.join(DIST_DIR, 'icons');

const shortHash = (buf) => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 10);

async function main() {
  const t0 = Date.now();
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  fs.mkdirSync(ICONS_DIR, { recursive: true });

  fs.copyFileSync(path.join(PUB_DIR, 'manifest.webmanifest'), path.join(DIST_DIR, 'manifest.webmanifest'));
  for (const f of fs.readdirSync(path.join(PUB_DIR, 'icons'))) {
    fs.copyFileSync(path.join(PUB_DIR, 'icons', f), path.join(ICONS_DIR, f));
  }

  let html = fs.readFileSync(path.join(PUB_DIR, 'index.html'), 'utf8').replace(/\r\n/g, '\n');

  const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/i);
  if (!styleMatch) throw new Error('Missing <style> block');
  const cssMin = csso.minify(styleMatch[1], { restructure: false, comments: false }).css;
  const cssHash = shortHash(cssMin);
  const cssFile = `assets/app.${cssHash}.css`;
  fs.writeFileSync(path.join(DIST_DIR, cssFile), cssMin, 'utf8');
  html = html.replace(styleMatch[0], `<link rel="stylesheet" href="/${cssFile}" />`);

  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  if (scripts.length < 2) throw new Error('Expected 2 <script> blocks');
  const bootTag = scripts[0][0];
  const mainTag = scripts[1][0];
  const rawMainJs = scripts[1][1];

  const bootJs = '(()=>{try{var s=localStorage.getItem("color-scheme");if(s==="dark"||s==="light"){var m=document.querySelector(\'meta[name="color-scheme"]\');if(m)m.content=s;}}catch(_){}window.WICKODE_PUBLIC_MODE=true;document.documentElement.classList.add("public-saas");})();';
  const bootHash = shortHash(bootJs);
  const bootFile = `assets/boot.${bootHash}.js`;
  fs.writeFileSync(path.join(DIST_DIR, bootFile), bootJs, 'utf8');
  html = html.replace(bootTag, `<script src="/${bootFile}"></script>`);
  html = html.replace(mainTag, '__WICKODE_MAIN_SCRIPT__');

  const terserOut = await terserMinify(rawMainJs, {
    compress: { dead_code: true, conditionals: true, unused: true, drop_console: true, drop_debugger: true, passes: 2 },
    mangle: { toplevel: true },
    format: { comments: false }
  });
  const obf = JavaScriptObfuscator.obfuscate(terserOut.code, {
    compact: true,
    controlFlowFlattening: false,
    deadCodeInjection: false,
    debugProtection: false,
    disableConsoleOutput: true,
    identifierNamesGenerator: 'hexadecimal',
    renameGlobals: false,
    rotateStringArray: true,
    selfDefending: false,
    shuffleStringArray: true,
    simplify: true,
    splitStrings: false,
    stringArray: true,
    stringArrayCallsTransform: true,
    stringArrayEncoding: ['base64'],
    stringArrayIndexShift: true,
    stringArrayThreshold: 0.75,
    unicodeEscapeSequence: false
  });
  const finalJs = obf.getObfuscatedCode();
  new Function(finalJs);
  const jsHash = shortHash(finalJs);
  const jsFile = `assets/app.${jsHash}.js`;
  fs.writeFileSync(path.join(DIST_DIR, jsFile), finalJs, 'utf8');
  html = html.replace('__WICKODE_MAIN_SCRIPT__', `<script defer src="/${jsFile}"></script>`);

  html = html.replace(/<!--[\s\S]*?-->/g, '').replace(/^[ \t]+/gm, '').replace(/\n{2,}/g, '\n').trim() + '\n';
  fs.writeFileSync(path.join(DIST_DIR, 'index.html'), html, 'utf8');

  const buildHash = shortHash(`${bootHash}:${cssHash}:${jsHash}`);
  const swSrc = fs.readFileSync(path.join(PUB_DIR, 'sw.js'), 'utf8')
    .replace(/const CACHE_NAME = '[^']+';/, `const CACHE_NAME = 'wickode-shell-${buildHash}';`)
    .replace(/const SHELL_ASSETS = \[[\s\S]*?\];/, `const SHELL_ASSETS = ['/', '/index.html', '/manifest.webmanifest', '/${bootFile}', '/${cssFile}', '/${jsFile}', '/icons/icon.svg', '/icons/icon-192.png', '/icons/icon-512.png'];`);
  const swMin = (await terserMinify(swSrc, { compress: true, mangle: true, format: { comments: false } })).code;
  fs.writeFileSync(path.join(DIST_DIR, 'sw.js'), swMin, 'utf8');

  const remainingInline = [...html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>/gi)];
  if (remainingInline.length) throw new Error('Inline <script> remains in dist/index.html');

  const brHtml = zlib.brotliCompressSync(Buffer.from(html)).length;
  const brJs = zlib.brotliCompressSync(Buffer.from(finalJs)).length;
  console.log(`Built Wickode public dist/ in ${((Date.now() - t0) / 1000).toFixed(2)}s (index.html ${(brHtml / 1024).toFixed(1)} KB br, app.js ${(brJs / 1024).toFixed(1)} KB br)`);
}

main().catch((err) => { console.error(err); process.exit(1); });
