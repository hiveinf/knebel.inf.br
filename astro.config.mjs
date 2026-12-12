import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

export default defineConfig({
  site: 'https://knebel.inf.br',
  output: 'static',
  vite: {
    plugins: [{
      name: 'knebel-analytics',
      config(_, { mode }) {
        const env = loadEnv(mode, process.cwd(), 'PUBLIC_GA_MEASUREMENT_ID');
        const id = env.PUBLIC_GA_MEASUREMENT_ID?.trim() ?? '';
        const measurementId = /^G-[A-Z0-9]{10}$/.test(id) ? id : '';
        return { define: { 'import.meta.env.KNEBEL_GA_ID': JSON.stringify(measurementId) } };
      },
    }],
  },
});
