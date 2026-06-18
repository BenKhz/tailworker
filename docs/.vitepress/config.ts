import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'tailworker',
  description: 'Tailwind CSS v4 in a Web Worker',
  base: '/tailworker/', // remove this if you set a custom domain on GitHub Pages
  themeConfig: {
    nav: [
      { text: 'npm', link: 'https://www.npmjs.com/package/@benkhz/tailworker' },
      { text: 'GitHub', link: 'https://github.com/Benkhz/tailworker' },
    ],
    footer: {
      message: 'Released under the MIT License.',
    },
  },
})
