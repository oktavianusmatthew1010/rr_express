import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';
import { viteSourceLocator } from '@metagptx/vite-plugin-source-locator';
import { atoms } from '@metagptx/web-sdk/plugins';
import type { Plugin } from 'vite';
import type { OutputAsset } from 'rollup';

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

process.env.VITE_APP_TITLE ??= process.env.OVERVIEW_TITLE ?? 'RR Express';
process.env.VITE_APP_DESCRIPTION ??= process.env.OVERVIEW_DESCRIPTION ?? 'RR Express provides local courier and worldwide freight services from Singapore.';
process.env.VITE_APP_TITLE = escapeHtmlAttr(process.env.VITE_APP_TITLE);
process.env.VITE_APP_DESCRIPTION = escapeHtmlAttr(process.env.VITE_APP_DESCRIPTION);
process.env.VITE_APP_LOGO_URL ??= process.env.OVERVIEW_LOGO_URL ?? 'https://public-frontend-cos.metadl.com/mgx/img/favicon_atoms.ico';
const backendProxyTarget = process.env.VITE_BACKEND_PROXY_TARGET ?? 'http://127.0.0.1:8000';

function inlineStylesheetPlugin(): Plugin {
  return {
    name: 'inline-entry-stylesheet',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      for (const asset of Object.values(bundle)) {
        if (asset.type !== 'asset' || !asset.fileName.endsWith('.html')) {
          continue;
        }

        let html = String(asset.source);
        const cssFiles = new Set<string>();

        html = html.replace(
          /<link\s+rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g,
          (tag, href: string) => {
            const fileName = href.replace(/^\//, '');
            const cssAsset = bundle[fileName];

            if (cssAsset?.type !== 'asset' || !fileName.endsWith('.css')) {
              return tag;
            }

            cssFiles.add(fileName);
            return `<style>${String((cssAsset as OutputAsset).source)}</style>`;
          }
        );

        asset.source = html;
        cssFiles.forEach((fileName) => {
          delete bundle[fileName];
        });
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    mode !== 'production' &&
      viteSourceLocator({
        prefix: 'mgx', // 前缀用于标识源代码位置，不能修改
      }),
    react(),
    mode !== 'production' && atoms(),
    inlineStylesheetPlugin(),
  ].filter(Boolean),
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: '0.0.0.0', // 监听所有网络接口
    port: parseInt(process.env.VITE_PORT || '3000'),
    proxy: {
      '/api': {
        target: backendProxyTarget,
        changeOrigin: true,
      },
      '/uploads': {
        target: backendProxyTarget,
        changeOrigin: true,
      },
    },
    allowedHosts: ['www.rrexpress.com', 'rrexpress.com'],
    watch: { usePolling: true, interval: 600 },
  },
  build: {
    cssMinify: true,
    cssCodeSplit: true,
    minify: 'esbuild',
    target: 'es2020',
    reportCompressedSize: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) {
            return;
          }

          if (
            id.includes('/react/') ||
            id.includes('/react-dom/') ||
            id.includes('/scheduler/')
          ) {
            return 'react-vendor';
          }

          if (id.includes('/react-router') || id.includes('/@remix-run/')) {
            return 'router-vendor';
          }

          if (id.includes('/@tanstack/react-query/')) {
            return 'query-vendor';
          }
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
}));
