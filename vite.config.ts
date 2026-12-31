import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'preserve-language-alternates',
      transformIndexHtml: {
        order: 'post',
        handler(html, ctx) {
          const name = (ctx.filename || ctx.path || '').replace(/\\/g, '/');
          if (name.endsWith('404.html')) return html;
          const alternates = '<link rel="alternate" hreflang="zh-CN" href="index.html">\n<link rel="alternate" hreflang="en" href="en.html">';
          return html.replace('</head>', `${alternates}\n</head>`);
        },
      },
    },
  ],
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        en: fileURLToPath(new URL('./en.html', import.meta.url)),
        notFound: fileURLToPath(new URL('./404.html', import.meta.url)),
      },
    },
  },
});
