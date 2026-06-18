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
  } else if (e.data.type === 'document-css') {
    documentSheet.textContent = e.data.document  // updated utilities only
  }
}

// Full compile on load — always call this first
worker.postMessage({ type: 'compile', css: '', classes: ['text-blue-500'] } satisfies WorkerIncoming)

// Fast incremental rebuild when new classes are discovered (additive only)
worker.postMessage({ type: 'build', classes: ['text-blue-500', 'font-bold'] } satisfies WorkerIncoming)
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
| `{ type: 'compile', css, classes }` | → worker | Full compile. Tears down and rebuilds the compiler — output is always an exact match for the classes provided. |
| `{ type: 'build', classes }` | → worker | Incremental rebuild. Fast, but additive — previously seen classes are never forgotten. |
| `{ type: 'ready' }` | ← worker | Worker initialized. Send your first `compile` here. |
| `{ type: 'global-css', global, document }` | ← worker | Response to `compile`. Inject `global` once (preflight + full theme); replace `document` (utilities) on every update. |
| `{ type: 'document-css', document }` | ← worker | Response to `build`. Replace the utilities sheet. |
| `{ type: 'error', message }` | ← worker | Compilation error. |

## Demo

Type Tailwind class names below to see the CSS the worker generates in real time.

<ClientOnly>
  <TailworkerDemo />
</ClientOnly>
