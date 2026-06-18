<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import type { WorkerIncoming, WorkerOutgoing } from '@benkhz/tailworker'
import TailworkerClass from '@benkhz/tailworker/worker?worker'

const status = ref<'initializing' | 'ready' | 'error'>('initializing')
const globalCss = ref('')
const documentCss = ref('')
const classInput = ref('')
const chips = ref<string[]>(['text-blue-500', 'font-bold', 'rounded', 'px-4', 'py-2', 'bg-blue-50'])

let worker: InstanceType<typeof TailworkerClass> | null = null

function allClasses(): string[] {
  return Array.from(new Set(chips.value.flatMap((c) => c.split(/\s+/)).filter(Boolean)))
}

function send(msg: WorkerIncoming) {
  worker?.postMessage(msg)
}

function compile() {
  status.value = 'initializing'
  send({ type: 'compile', css: '', classes: allClasses() })
}

function reset() {
  chips.value = []
  globalCss.value = ''
  documentCss.value = ''
  compile()
}

onMounted(() => {
  worker = new TailworkerClass()

  worker.onmessage = (event: MessageEvent<WorkerOutgoing>) => {
    const msg = event.data
    if (msg.type === 'ready') {
      compile()
    } else if (msg.type === 'global-css') {
      globalCss.value = msg.global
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
  compile()
}

function removeChip(i: number) {
  chips.value.splice(i, 1)
  compile()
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
      <span v-if="chips.length === 0" class="demo-placeholder">No classes added yet.</span>
    </div>

    <div class="demo-actions">
      <button class="demo-btn demo-btn--secondary" @click="compile">Compile Global</button>
      <button class="demo-btn demo-btn--ghost" @click="reset">Reset</button>
    </div>

    <details class="demo-accordion">
      <summary class="demo-accordion-summary">
        Global CSS
        <span v-if="globalCss" class="demo-accordion-hint">{{ globalCss.split('\n').length }} lines — preflight + full theme</span>
        <span v-else class="demo-accordion-hint">empty</span>
      </summary>
      <div class="demo-output">
        <pre v-if="globalCss">{{ globalCss }}</pre>
        <span v-else class="demo-placeholder">No global CSS yet.</span>
      </div>
    </details>

    <details class="demo-accordion">
      <summary class="demo-accordion-summary">
        Utilities CSS
        <span v-if="documentCss" class="demo-accordion-hint">{{ documentCss.split('\n').length }} lines</span>
        <span v-else class="demo-accordion-hint">empty</span>
      </summary>
      <div class="demo-output">
        <pre v-if="documentCss">{{ documentCss }}</pre>
        <span v-else class="demo-placeholder">No utilities generated — the class names may not exist in Tailwind v4.</span>
      </div>
    </details>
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

.demo-btn--secondary {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-divider);
}

.demo-btn--ghost {
  background: none;
  color: var(--vp-c-text-2);
  border: 1px solid var(--vp-c-divider);
}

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

.demo-actions {
  display: flex;
  gap: 8px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}

.demo-accordion {
  border: none;
  border-top: 1px solid var(--vp-c-divider);
}

.demo-accordion-summary {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  cursor: pointer;
  font-weight: 500;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
  user-select: none;
  list-style: none;
}
.demo-accordion-summary::-webkit-details-marker { display: none; }
.demo-accordion-summary::before {
  content: '▶';
  font-size: 10px;
  color: var(--vp-c-text-3);
  transition: transform 0.15s;
}
details[open] .demo-accordion-summary::before {
  transform: rotate(90deg);
}

.demo-accordion-hint {
  font-size: 12px;
  font-weight: 400;
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
}

.demo-output {
  padding: 16px;
  background: var(--vp-c-bg);
  max-height: 320px;
  overflow-y: auto;
  border-top: 1px solid var(--vp-c-divider);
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
  font-size: 13px;
}
</style>
