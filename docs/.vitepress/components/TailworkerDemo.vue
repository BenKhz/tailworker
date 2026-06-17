<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import type { WorkerIncoming, WorkerOutgoing } from '@benkhz/tailworker'
import TailworkerClass from '@benkhz/tailworker/worker?worker'

const status = ref<'initializing' | 'ready' | 'compiling' | 'error'>('initializing')
const documentCss = ref('')
const classInput = ref('')
const chips = ref<string[]>(['text-blue-500', 'font-bold', 'rounded', 'px-4', 'py-2', 'bg-blue-50'])
const inputEl = ref<HTMLInputElement | null>(null)

let worker: InstanceType<typeof TailworkerClass> | null = null

function allClasses(): string[] {
  return Array.from(new Set(chips.value.flatMap((c) => c.split(/\s+/)).filter(Boolean)))
}

function send(msg: WorkerIncoming) {
  worker?.postMessage(msg)
}

onMounted(() => {
  worker = new TailworkerClass()

  worker.onmessage = (event: MessageEvent<WorkerOutgoing>) => {
    const msg = event.data
    if (msg.type === 'ready') {
      send({ type: 'compile', css: '', classes: allClasses() })
    } else if (msg.type === 'global-css') {
      documentCss.value = msg.document
      status.value = 'ready'
    } else if (msg.type === 'document-css') {
      documentCss.value = msg.document
      status.value = 'ready'
    } else if (msg.type === 'error') {
      status.value = 'error'
    }
  }
})

onUnmounted(() => {
  worker?.terminate()
})

function addChip() {
  const val = classInput.value.trim()
  if (!val) return
  chips.value.push(...val.split(/\s+/).filter(Boolean))
  classInput.value = ''
  status.value = 'compiling'
  send({ type: 'build', classes: allClasses() })
}

function removeChip(i: number) {
  chips.value.splice(i, 1)
  status.value = 'compiling'
  send({ type: 'build', classes: allClasses() })
}
</script>

<template>
  <div class="demo">
    <div class="demo-header">
      <span class="demo-label">Live Demo</span>
      <span class="demo-status" :data-status="status">{{ status }}</span>
    </div>

    <div class="demo-input-row">
      <input
        ref="inputEl"
        v-model="classInput"
        class="demo-input"
        placeholder="e.g. text-red-500 underline"
        @keydown.enter="addChip"
      />
      <button class="demo-btn" @click="addChip">Add</button>
    </div>

    <div class="demo-chips">
      <span v-for="(chip, i) in chips" :key="i" class="demo-chip">
        {{ chip }}
        <button class="demo-chip-remove" @click="removeChip(i)" aria-label="Remove">×</button>
      </span>
    </div>

    <div class="demo-output">
      <pre v-if="documentCss">{{ documentCss }}</pre>
      <span v-else class="demo-placeholder">Generated CSS will appear here…</span>
    </div>
  </div>
</template>

<style scoped>
.demo {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
  font-size: 14px;
  margin: 24px 0;
}

.demo-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  background: var(--vp-c-bg-soft);
  border-bottom: 1px solid var(--vp-c-divider);
}

.demo-label {
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.demo-status {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-3);
}
.demo-status[data-status='ready'] { color: var(--vp-c-green-1); }
.demo-status[data-status='error'] { color: var(--vp-c-red-1); }

.demo-input-row {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.demo-input {
  flex: 1;
  padding: 6px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 13px;
  outline: none;
}
.demo-input:focus {
  border-color: var(--vp-c-brand-1);
}

.demo-btn {
  padding: 6px 14px;
  border-radius: 6px;
  background: var(--vp-c-brand-1);
  color: #fff;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  border: none;
}
.demo-btn:hover { opacity: 0.85; }

.demo-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 12px 16px;
  min-height: 48px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.demo-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 4px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
}

.demo-chip-remove {
  background: none;
  border: none;
  cursor: pointer;
  color: inherit;
  opacity: 0.6;
  font-size: 14px;
  line-height: 1;
  padding: 0;
}
.demo-chip-remove:hover { opacity: 1; }

.demo-output {
  padding: 16px;
  background: var(--vp-c-bg-soft);
  max-height: 320px;
  overflow-y: auto;
}

.demo-output pre {
  margin: 0;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-1);
  white-space: pre-wrap;
  word-break: break-all;
}

.demo-placeholder {
  color: var(--vp-c-text-3);
  font-style: italic;
}
</style>
