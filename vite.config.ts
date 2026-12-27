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
/**
 * Texto da página inicial já pronto dentro do <div id="root">. Quem não roda
 * JavaScript (Google na primeira leitura, ChatGPT e outras IAs, prévia de link)
 * lê isto. Quando o site abre no navegador, o React troca este bloco pela
 * página de verdade. Mantenha os textos alinhados com src/data/content.ts.
 */
function buildPrerenderHtml(siteUrl: string): string {
  const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const p = PUBLIC_SITE;
  const wa = `https://wa.me/${p.whatsappNumber}`;
  const ig = `https://instagram.com/${p.instagramHandle.replace(/^@/, '')}`;
  const where = p.serviceNeighborhoods.length ? `${p.serviceNeighborhoods.join(', ')}, em ${p.city}` : `${p.city}`;
  const faq: [string, string][] = [
    ['O horário já fica marcado quando eu envio?', 'O pedido fica guardado na agenda. A Julia confirma pelo WhatsApp se consegue ir até você nesse horário.'],
    ['Como eu pago?', `No dia do atendimento, R$ ${p.mainServicePrice}, no Pix ou em dinheiro. Nada antes.`],
    ['Precisa preparar alguma coisa em casa?', 'Só um lugar para deitar e uma tomada. O resto a Julia leva.'],
    ['Atende homens?', 'Sim. Um dos vídeos do site é de um atendimento masculino.'],
  ];
  return `<div id="root"><main class="jb-prerender max-w-3xl mx-auto px-6 py-16 text-[#111012]">
      <p>${esc(p.professionalName)} / ${esc(p.professionalRole)}</p>
      <h1 class="font-display text-5xl mt-4">Pele limpa de verdade, sem sair de casa.</h1>
      <p class="mt-6 text-lg">Limpeza de pele profunda, feita por esteticista formada, com a técnica aprendida no curso e material separado para cada cliente. Tudo no conforto da sua casa, em ${esc(where)}.</p>
      <h2 class="mt-10 font-display text-2xl">${esc(p.mainServiceName)}</h2>
      <ul class="mt-3 list-disc pl-5">
        <li>R$ ${p.mainServicePrice}, pago só no dia, no Pix ou em dinheiro</li>
        <li>Cerca de 1 hora</li>
        <li>A Julia vai até a sua casa</li>
        <li>Material separado para cada cliente</li>
      </ul>
      <h2 class="mt-10 font-display text-2xl">Como marcar</h2>
      <p class="mt-3">Escolha o dia e o horário na agenda do site (<a href="${esc(siteUrl)}/#/agendar">marcar horário</a>) ou fale direto no <a href="${wa}">WhatsApp (11) 96637-8008</a>. Instagram: <a href="${ig}">${esc(p.instagramHandle)}</a>.</p>
      <h2 class="mt-10 font-display text-2xl">Antes de marcar, conte para a Julia se você</h2>
      <ul class="mt-3 list-disc pl-5">
        <li>usa algum ácido ou remédio para espinha</li>
        <li>está com a pele irritada, queimada de sol ou com algum machucado no rosto</li>
        <li>tem pele muito sensível ou alergia a algum produto</li>
        <li>está grávida ou usa marca-passo, aparelho nos dentes, implante dentário, pino ou placa de metal no corpo, ou piercing</li>
      </ul>
      <h2 class="mt-10 font-display text-2xl">Dúvidas</h2>
      <dl class="mt-3">${faq.map(([q, a]) => `<dt class="mt-4 font-semibold">${esc(q)}</dt><dd>${esc(a)}</dd>`).join('')}</dl>
    </main></div>`;
}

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
          .replace('<div id="root"></div>', buildPrerenderHtml(siteUrl))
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
