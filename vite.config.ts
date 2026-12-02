import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-static';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    sveltekit({
      prerender: { handleMissingId: 'warn' },
      adapter: adapter({ pages: 'build', assets: 'build', fallback: undefined, precompress: false, strict: true })
    })
  ]
});
