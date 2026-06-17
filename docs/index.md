---
title: tailworker
---

# @benkhz/tailworker

Tailwind CSS v4 compilation in a Web Worker — off the main thread.

## Install

::: code-group

```sh [npm]
npm install @benkhz/tailworker
```

```sh [pnpm]
pnpm add @benkhz/tailworker
```

:::

## Usage

### In a Vite app

Your build already has `tailwindcss` — the worker just moves compilation off the main thread.

```ts
import type { WorkerOutgoing } from '@benkhz/tailworker'
import TailworkerClass from '@benkhz/tailworker/worker?worker'

const worker = new TailworkerClass()

worker.onmessage = (e: MessageEvent<WorkerOutgoing>) => {
  if (e.data.type === 'global-css') {
    // Inject once: preflight + full theme
    globalSheet.textContent = e.data.global
    documentSheet.textContent = e.data.document
  } else if (e.data.type === 'document-css') {
    // Update utilities on class changes
    documentSheet.textContent = e.data.document
  }
}

// Full compile on load (sends back global-css)
worker.postMessage({ type: 'compile', css: '', classes: ['text-blue-500'] })

// Fast rebuild when classes change (sends back document-css)
worker.postMessage({ type: 'build', classes: ['text-blue-500', 'font-bold'] })
```

### Standalone (no build tool)

`tailwindcss` is fully bundled inside the worker — the host app doesn't need it as a dependency.

```ts
const worker = new Worker(
  new URL('@benkhz/tailworker/dist/worker.js', import.meta.url),
  { type: 'module' },
)
```

## Message API

| Message | Direction | Description |
| --- | --- | --- |
| `{ type: 'compile', css, classes }` | → worker | Full compile: rebuilds global CSS + utilities. Send on load or when custom `@theme` changes. |
| `{ type: 'build', classes }` | → worker | Fast rebuild of utilities only. Send when the class list changes. |
| `{ type: 'ready' }` | ← worker | Worker is initialized. Trigger your first `compile` here. |
| `{ type: 'global-css', global, document }` | ← worker | Response to `compile`. Inject `global` once into a persistent sheet, `document` into a separate per-page sheet. |
| `{ type: 'document-css', document }` | ← worker | Response to `build`. Replace the per-page sheet content. |
| `{ type: 'error', message }` | ← worker | Compilation error. |

## Demo

Type Tailwind class names below to see the CSS the worker generates in real time.

<ClientOnly>
  <TailworkerDemo />
</ClientOnly>
