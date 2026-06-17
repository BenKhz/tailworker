import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'tailworker',
  description: 'Tailwind CSS v4 in a Web Worker',
  themeConfig: {
    nav: [
      { text: 'npm', link: 'https://www.npmjs.com/package/@benkhz/tailworker' },
      { text: 'GitHub', link: 'https://github.com/benbernardy/tw-browser-worker' },
    ],
    footer: {
      message: 'Released under the MIT License.',
    },
  },
})
