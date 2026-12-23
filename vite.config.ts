import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = dirname(fileURLToPath(import.meta.url));

const STATIC_ROUTES: Array<{
  path: string;
  title: string;
  robots?: string;
}> = [
  { path: 'services', title: 'Services · Bella Beauty Salon · Srirangam, Trichy' },
  { path: 'memberships', title: 'Memberships · Bella Beauty Salon · Srirangam, Trichy' },
  { path: 'about', title: 'About · Bella Beauty Salon · Srirangam, Trichy' },
  { path: 'gallery', title: 'Gallery · Bella Beauty Salon · Srirangam, Trichy' },
  { path: 'contact', title: 'Contact · Bella Beauty Salon · Srirangam, Trichy' },
  { path: 'login', title: 'Salon desk · Bella Beauty', robots: 'noindex,nofollow' },
];

function staticRouteHtmlPlugin(): Plugin {
  return {
    name: 'static-route-html',
    apply: 'build',
    closeBundle() {
      const distDir = resolve(__dirname, 'dist');
      const indexPath = resolve(distDir, 'index.html');
      const template = readFileSync(indexPath, 'utf-8');

      for (const route of STATIC_ROUTES) {
        const routeDir = resolve(distDir, route.path);
        mkdirSync(routeDir, { recursive: true });
        let html = template.replace(/<title>.*?<\/title>/, `<title>${route.title}</title>`);
        if (route.robots) {
          html = html.replace(
            '</head>',
            `<meta name="robots" content="${route.robots}">\n</head>`,
          );
        }
        writeFileSync(resolve(routeDir, 'index.html'), html, 'utf-8');
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), staticRouteHtmlPlugin()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          firebase: [
            'firebase/app',
            'firebase/auth',
            'firebase/firestore',
            'firebase/analytics',
          ],
        },
      },
    },
  },
});
