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
import type { WorkerIncoming, WorkerOutgoing } from '@benkhz/tailworker'
import TailworkerClass from '@benkhz/tailworker/worker?worker'

const worker = new TailworkerClass()

worker.onmessage = (e: MessageEvent<WorkerOutgoing>) => {
  if (e.data.type === 'global-css') {
    globalSheet.textContent = e.data.global      // preflight + full theme, inject once
    documentSheet.textContent = e.data.document  // utilities for current classes
  }
}

worker.postMessage({ type: 'compile', css: '', classes: ['text-blue-500'] } satisfies WorkerIncoming)
```

### Standalone (no build tool)

`tailwindcss` is fully bundled inside the worker — the host app doesn't need it as a dependency.

```ts
const worker = new Worker(
  new URL('@benkhz/tailworker/bundled', import.meta.url),
  { type: 'module' },
)
```

## Message API

| Message | Direction | Description |
| --- | --- | --- |
| `{ type: 'compile', css, classes }` | → worker | Full compile. `css` is optional custom `@theme` CSS. Always produces a fresh result for exactly the classes provided. |
| `{ type: 'ready' }` | ← worker | Worker initialized. Send your first `compile` here. |
| `{ type: 'global-css', global, document }` | ← worker | Response to `compile`. Inject `global` once (preflight + full theme); replace `document` (utilities) on every update. |
| `{ type: 'error', message }` | ← worker | Compilation error. |

## Demo

Type Tailwind class names below to see the CSS the worker generates in real time.

<ClientOnly>
  <TailworkerDemo />
</ClientOnly>
