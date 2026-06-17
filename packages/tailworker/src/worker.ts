import * as tailwindcss from 'tailwindcss'
import indexCss from 'tailwindcss/index.css?raw'
import preflightCss from 'tailwindcss/preflight.css?raw'
import themeCss from 'tailwindcss/theme.css?raw'
import utilitiesCss from 'tailwindcss/utilities.css?raw'

import type { WorkerIncoming, WorkerOutgoing } from './index.js'

// Global CSS: built once from raw files, no class-driven tree-shaking.
//
// We must preserve the Tailwind layer order so that utilities (in the
// document sheet's @layer utilities) can override base resets from preflight.
// The layer order declaration is spread across both sheets — the global sheet
// establishes the order, the document sheet adds content to @layer utilities.
function buildGlobalCss(userCss: string): string {
  // Convert @theme default { ... } → plain :root, :host { ... }
  const fullTheme = themeCss.replace(/@theme[^{]*\{/, ':root, :host {')

  const parts = [
    '/*! tailwindcss — global (preflight + full theme) */',
    // Establish the layer order so @layer utilities in the document sheet wins over base.
    '@layer theme, base, components, utilities;',
    '@layer theme {\n' + fullTheme + '\n}',
    '@layer base {\n' + preflightCss + '\n}',
  ]

  if (userCss.trim()) {
    // User @theme declarations become :root, :host blocks inside @layer theme.
    const converted = userCss.replace(/@theme[^{]*\{/g, ':root, :host {')
    parts.push('@layer theme {\n' + converted + '\n}')
  }

  return parts.join('\n')
}

// Document compiler: theme + utilities with explicit layer() imports so
// utilities are wrapped in @layer utilities { ... } matching index.css.
// User CSS is included so custom @theme tokens (e.g. --color-brand) are discovered.
let documentCompiler: Awaited<ReturnType<typeof tailwindcss.compile>> | null = null

async function loadStylesheet(id: string, base: string) {
  if (id === 'tailwindcss') {
    return { path: 'virtual:tailwindcss/index.css', base, content: indexCss }
  }
  if (id === 'tailwindcss/preflight' || id === 'tailwindcss/preflight.css' || id === './preflight.css') {
    return { path: 'virtual:tailwindcss/preflight.css', base, content: preflightCss }
  }
  if (id === 'tailwindcss/theme' || id === 'tailwindcss/theme.css' || id === './theme.css') {
    return { path: 'virtual:tailwindcss/theme.css', base, content: themeCss }
  }
  if (id === 'tailwindcss/utilities' || id === 'tailwindcss/utilities.css' || id === './utilities.css') {
    return { path: 'virtual:tailwindcss/utilities.css', base, content: utilitiesCss }
  }
  throw new Error(`Cannot load "${id}" in the browser worker`)
}

async function loadModule(): Promise<never> {
  throw new Error('Plugins and config files are not supported in the browser worker')
}

async function createDocumentCompiler(userCss: string) {
  const css = `@layer theme, utilities;\n@import "tailwindcss/theme" layer(theme);\n@import "tailwindcss/utilities" layer(utilities);\n${userCss}`
  documentCompiler = await tailwindcss.compile(css, { base: '/', loadStylesheet, loadModule })
}

// The document compiler output is: @layer theme{...} @layer utilities{...}
// We only want the utilities layer (+ @layer properties nested within it).
function splitDocument(fullCss: string): string {
  const idx = fullCss.lastIndexOf('\n@layer utilities {')
  return idx === -1 ? '' : fullCss.slice(idx + 1)
}

self.onmessage = async (event: MessageEvent<WorkerIncoming>) => {
  const msg = event.data

  try {
    if (msg.type === 'compile') {
      const global = buildGlobalCss(msg.css)
      await createDocumentCompiler(msg.css)
      const document = splitDocument(documentCompiler!.build(msg.classes))
      self.postMessage({ type: 'global-css', global, document } satisfies WorkerOutgoing)
    } else if (msg.type === 'build') {
      if (!documentCompiler) return
      const document = splitDocument(documentCompiler.build(msg.classes))
      self.postMessage({ type: 'document-css', document } satisfies WorkerOutgoing)
    }
  } catch (err) {
    self.postMessage({ type: 'error', message: String(err) } satisfies WorkerOutgoing)
  }
}

self.postMessage({ type: 'ready' } satisfies WorkerOutgoing)
