import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import {
  buildRobotsTxt,
  buildSitemapXml,
  buildStructuredData,
  normalizeSiteUrl,
  PUBLIC_SITE,
} from './src/config/publicSite';

/**
 * Coloca o endereço do site (um só, em src/config/publicSite.ts ou na
 * variável SITE_URL) no index.html e gera robots.txt e sitemap.xml.
 */
function publicSitePlugin(siteUrl: string): Plugin {
  const escapeAttr = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const jsonLd = JSON.stringify(buildStructuredData(siteUrl), null, 2).replace(/</g, '\\u003c');
  const verification = PUBLIC_SITE.googleSiteVerification.trim();
  const today = new Date().toISOString().slice(0, 10);
  return {
    name: 'julia-public-site',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html
          .replaceAll('__SITE_URL__', siteUrl)
          .replace(
            '<!--SEO_STRUCTURED_DATA-->',
            `<script type="application/ld+json">\n${jsonLd}\n    </script>`
          )
          .replace(
            '<!--SEO_SITE_VERIFICATION-->',
            verification
              ? `<meta name="google-site-verification" content="${escapeAttr(verification)}" />`
              : ''
          );
      },
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === '/robots.txt') {
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.end(buildRobotsTxt(siteUrl));
          return;
        }
        if (req.url === '/sitemap.xml') {
          res.setHeader('Content-Type', 'application/xml; charset=utf-8');
          res.end(buildSitemapXml(siteUrl, today));
          return;
        }
        next();
      });
    },
    generateBundle() {
      this.emitFile({type: 'asset', fileName: 'robots.txt', source: buildRobotsTxt(siteUrl)});
      this.emitFile({type: 'asset', fileName: 'sitemap.xml', source: buildSitemapXml(siteUrl, today)});
    },
  };
}

export default defineConfig(() => {
  const siteUrl = normalizeSiteUrl(process.env.SITE_URL);
  return {
    plugins: [
      publicSitePlugin(siteUrl),
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
