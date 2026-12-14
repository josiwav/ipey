import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { siteUrl } from './src/site';

export default defineConfig(({ command, isPreview }) => ({
  plugins: [react()],
  base: command === 'build' || isPreview ? siteUrl(process.env.IPEY_SITE_URL).pathname : '/',
}));
