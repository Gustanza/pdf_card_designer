<template>
  <aside class="toolbar">
    <button class="close-btn" @click="$emit('close')">✕</button>

    <!-- Logo -->
    <div class="toolbar-logo">
      <span class="logo-icon">⬡</span>
      <div class="logo-text">
        <span class="logo-name">Haflaway</span>
        <span class="logo-sub">Designer</span>
      </div>
    </div>

    <div class="toolbar-divider" />

    <!-- Upload PDF -->
    <div class="section-label">Document</div>
    <label class="tool-btn upload-btn" :class="{ active: hasPDF }">
      <input type="file" accept=".pdf" @change="handleUpload" style="display:none" />
      <span class="btn-icon">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M7 1v8M4.5 3.5L7 1l2.5 2.5M1 10v1.5A1.5 1.5 0 002.5 13h9a1.5 1.5 0 001.5-1.5V10"
            stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </span>
      <span class="btn-label">{{ hasPDF ? 'Replace PDF' : 'Upload PDF' }}</span>
    </label>

    <template v-if="hasPDF">
      <div class="toolbar-divider" />

      <!-- Page navigation -->
      <div class="section-label">Pages</div>
      <div class="page-nav">
        <button v-for="(page, i) in store.pages" :key="i" class="page-btn" :class="{ active: store.currentPage === i }"
          @click="store.setPage(i)">
          <span class="page-num">{{ i + 1 }}</span>
          <span class="page-els">{{ page.elements.length }} el</span>
        </button>
      </div>

      <div class="toolbar-divider" />

      <!-- Predefined elements -->
      <div class="section-label">Field Types</div>
      <div class="predef-grid">
        <button v-for="def in PREDEFINED_ELEMENTS" :key="def.id" class="predef-btn"
          :class="{ 'predef-qr': def.type === 'qr' }" :title="def.key" @click="addPredefined(def.id)">
          <span class="predef-icon">
            <!-- person -->
            <svg v-if="def.icon === 'person'" width="15" height="15" viewBox="0 0 15 15" fill="none">
              <circle cx="7.5" cy="4.5" r="2.5" stroke="currentColor" stroke-width="1.4" />
              <path d="M2 13c0-3 2.5-5 5.5-5s5.5 2 5.5 5" stroke="currentColor" stroke-width="1.4"
                stroke-linecap="round" />
            </svg>
            <!-- tag -->
            <svg v-else-if="def.icon === 'tag'" width="15" height="15" viewBox="0 0 15 15" fill="none">
              <path d="M1.5 1.5h5l6.5 6.5-5 5L1.5 6.5v-5z" stroke="currentColor" stroke-width="1.4"
                stroke-linejoin="round" />
              <circle cx="4.5" cy="4.5" r="1" fill="currentColor" />
            </svg>
            <!-- hash -->
            <svg v-else-if="def.icon === 'hash'" width="15" height="15" viewBox="0 0 15 15" fill="none">
              <path d="M5 2l-1.5 11M11.5 2L10 13M2 5.5h11M1.5 9.5h11" stroke="currentColor" stroke-width="1.4"
                stroke-linecap="round" />
            </svg>
            <!-- label -->
            <svg v-else-if="def.icon === 'label'" width="15" height="15" viewBox="0 0 15 15" fill="none">
              <rect x="1.5" y="3.5" width="12" height="8" rx="1.5" stroke="currentColor" stroke-width="1.4" />
              <path d="M4 6h5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
              <path d="M4 9h7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
            </svg>
            <!-- qr -->
            <svg v-else-if="def.icon === 'qr'" width="15" height="15" viewBox="0 0 15 15" fill="none">
              <rect x="1" y="1" width="5" height="5" rx="0.5" stroke="currentColor" stroke-width="1.4" />
              <rect x="9" y="1" width="5" height="5" rx="0.5" stroke="currentColor" stroke-width="1.4" />
              <rect x="1" y="9" width="5" height="5" rx="0.5" stroke="currentColor" stroke-width="1.4" />
              <rect x="2.5" y="2.5" width="2" height="2" fill="currentColor" />
              <rect x="10.5" y="2.5" width="2" height="2" fill="currentColor" />
              <rect x="2.5" y="10.5" width="2" height="2" fill="currentColor" />
              <path d="M9 9h2M11 9h3M9 11h1.5M11 11v1.5M11 13v1.5M13 11v3" stroke="currentColor" stroke-width="1.2"
                stroke-linecap="round" />
            </svg>
          </span>
          <span class="predef-label">{{ def.label }}</span>
          <span class="predef-key">{{ def.key }}</span>
        </button>
      </div>

      <div class="toolbar-divider" />

      <!-- Custom elements -->
      <div class="section-label">Custom</div>
      <button class="tool-btn" @click="addCustomText">
        <span class="btn-icon" style="font-family:'DM Serif Display',serif;font-size:15px;">T</span>
        <span class="btn-label">Custom Text</span>
      </button>

      <div class="toolbar-divider" />


      <!-- Zoom -->
      <div class="section-label">Zoom</div>
      <div class="zoom-row">
        <button class="zoom-btn" @click="store.setZoom(store.zoom - 0.1)">−</button>
        <div class="zoom-input-wrap">
          <input type="number" class="zoom-input" :value="Math.round(store.zoom * 100)"
            @change="store.setZoom(+$event.target.value / 100)" step="5" />
          <span class="zoom-unit">%</span>
        </div>
        <button class="zoom-btn" @click="store.setZoom(store.zoom + 0.1)">+</button>
      </div>
      <div class="zoom-presets">
        <button class="zoom-preset" @click="store.setZoom(0)">0%</button>
        <button class="zoom-preset" @click="store.setZoom(0.25)">25%</button>
        <button class="zoom-preset" @click="store.setZoom(0.5)">50%</button>
        <button class="zoom-preset" @click="store.setZoom(1)">100%</button>
      </div>
    </template>

    <div class="toolbar-spacer" />

    <template v-if="hasPDF">
      <button class="tool-btn preview-btn" :class="{ active: store.previewMode }" @click="store.togglePreview()">
        <span class="btn-icon">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M1 7s2-5 6-5 6 5 6 5-2 5-6 5-6-5-6-5z" stroke="currentColor" stroke-width="1.4" />
            <circle cx="7" cy="7" r="2" stroke="currentColor" stroke-width="1.4" />
          </svg>
        </span>
        <span class="btn-label">{{ store.previewMode ? 'Edit Mode' : 'Preview Mode' }}</span>
      </button>

      <button class="tool-btn export-btn" @click="doExport">
        <span class="btn-icon">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M2.5 9v2.5h9V9M7 1.5v7M4.5 6L7 8.5 9.5 6" stroke="currentColor" stroke-width="1.4"
              stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
        <span class="btn-label">Export JSON</span>
      </button>

      <button class="tool-btn save-btn" @click="emit('save')">
        <span class="btn-icon">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M12 4.5l-3-3H2a1 1 0 00-1 1v10a1 1 0 001 1h10a1 1 0 001-1V5.2a1 1 0 00-.3-.7zM7 12.5a2 2 0 110-4 2 2 0 010 4zM2 1.5h6v4H2v-4z"
              stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
        <span class="btn-label">Save Template</span>
      </button>
    </template>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { useTemplateStore } from '../stores/templateStore'
import { PREDEFINED_ELEMENTS, createPredefinedElement, createTextElement } from '../utils/elementFactory'
import { usePdfLoader } from '../utils/usePdfLoader'

const store = useTemplateStore()
const { loadFile } = usePdfLoader()
const emit = defineEmits(['close', 'save'])
const hasPDF = computed(() => store.pages.length > 0)

async function handleUpload(e) {
  await loadFile(e.target.files[0])
  e.target.value = ''
}

function addPredefined(predefId) {
  const el = createPredefinedElement(predefId)
  if (el) {
    store.addElement(store.currentPage, el)
    emit('close') // close drawer on mobile after adding
  }
}

function addCustomText() {
  store.addElement(store.currentPage, createTextElement())
  emit('close')
}

function doExport() {
  const data = store.exportTemplate()
  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'card-template.json'
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<style scoped>
.toolbar {
  width: 220px;
  min-width: 220px;
  background: var(--ink-900);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  padding: 16px 12px;
  overflow-y: auto;
  gap: 6px;
}

.toolbar-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 4px 12px;
}

.logo-icon {
  font-size: 22px;
  color: var(--accent);
  line-height: 1;
}

.logo-text {
  display: flex;
  flex-direction: column;
}

.logo-name {
  font-family: 'DM Serif Display', serif;
  font-size: 16px;
  color: var(--text);
  line-height: 1;
}

.logo-sub {
  font-size: 10px;
  color: var(--muted);
  margin-top: 2px;
  font-family: 'JetBrains Mono', monospace;
}

.toolbar-divider {
  height: 1px;
  background: var(--border);
  margin: 6px 0;
}

.toolbar-spacer {
  flex: 1;
}

.section-label {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--muted);
  padding: 0 4px;
  margin-top: 4px;
  font-family: 'JetBrains Mono', monospace;
}

.tool-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--ink-800);
  color: var(--text-dim);
  cursor: pointer;
  font-size: 13px;
  font-family: 'DM Sans', sans-serif;
  transition: all 0.15s;
  text-align: left;
  width: 100%;
}

.tool-btn:hover {
  background: var(--ink-700);
  border-color: var(--ink-500);
  color: var(--text);
}

.tool-btn.active {
  background: rgba(232, 255, 90, 0.1);
  border-color: var(--accent);
  color: var(--accent);
}

.btn-icon {
  width: 18px;
  text-align: center;
  flex-shrink: 0;
  color: inherit;
  display: flex;
  align-items: center;
  justify-content: center;
}

.upload-btn {
  border-style: dashed;
}

.export-btn {
  border-color: var(--accent);
  color: var(--accent);
  background: rgba(232, 255, 90, 0.05);
}

.export-btn:hover {
  background: rgba(232, 255, 90, 0.15);
}

.save-btn {
  border-color: var(--text);
  color: var(--text);
  background: rgba(255, 255, 255, 0.05);
}

.save-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

/* Predefined grid */
.predef-grid {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.predef-btn {
  display: grid;
  grid-template-columns: 22px 1fr;
  grid-template-rows: auto auto;
  grid-template-areas: "icon label" "icon key";
  align-items: center;
  gap: 0 10px;
  padding: 9px 12px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--ink-800);
  color: var(--text);
  cursor: pointer;
  font-family: 'DM Sans', sans-serif;
  transition: all 0.15s;
  text-align: left;
  width: 100%;
  position: relative;
  overflow: hidden;
}

.predef-btn::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--accent);
  opacity: 0;
  transition: opacity 0.15s;
}

.predef-btn:hover {
  background: var(--ink-700);
  border-color: rgba(232, 255, 90, 0.3);
  color: var(--text);
}

.predef-btn:hover::before {
  opacity: 1;
}

.predef-btn:active {
  transform: scale(0.98);
}

.predef-btn.predef-qr {
  border-color: rgba(232, 255, 90, 0.2);
  background: rgba(232, 255, 90, 0.04);
}

.predef-btn.predef-qr:hover {
  background: rgba(232, 255, 90, 0.1);
  border-color: rgba(232, 255, 90, 0.5);
}

.predef-icon {
  grid-area: icon;
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent);
  flex-shrink: 0;
}

.predef-label {
  grid-area: label;
  font-size: 12px;
  font-weight: 500;
  color: var(--text);
  line-height: 1.2;
}

.predef-key {
  grid-area: key;
  font-size: 10px;
  color: var(--muted);
  font-family: 'JetBrains Mono', monospace;
  line-height: 1.2;
}

/* Page nav */
.page-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.page-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 7px 12px;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text-dim);
  cursor: pointer;
  font-size: 12px;
  font-family: 'JetBrains Mono', monospace;
  transition: all 0.15s;
}

.page-btn:hover {
  background: var(--ink-700);
  color: var(--text);
}

.page-btn.active {
  background: var(--ink-700);
  border-color: var(--accent);
  color: var(--accent);
}

.page-num {
  font-weight: 600;
}

.page-els {
  font-size: 10px;
  color: var(--muted);
}

/* Zoom */
.zoom-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 4px;
}

.zoom-btn {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: var(--ink-800);
  color: var(--text);
  cursor: pointer;
  font-size: 18px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background 0.1s;
  padding: 0;
}

.zoom-btn:hover {
  background: var(--ink-700);
}

.zoom-input-wrap {
  flex: 1;
  position: relative;
  display: flex;
  align-items: center;
}

.zoom-input {
  width: 100%;
  background: var(--ink-800);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 5px 24px 5px 8px;
  color: var(--text);
  font-size: 12px;
  font-family: 'JetBrains Mono', monospace;
  outline: none;
  text-align: center;
  transition: border-color 0.15s;
  -moz-appearance: textfield;
}

.zoom-input::-webkit-inner-spin-button,
.zoom-input::-webkit-outer-spin-button {
  appearance: none;
  -webkit-appearance: none;
}

.zoom-input:focus {
  border-color: var(--accent);
}

.zoom-unit {
  position: absolute;
  right: 8px;
  font-size: 10px;
  color: var(--muted);
  font-family: 'JetBrains Mono', monospace;
  pointer-events: none;
}

.zoom-presets {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
  padding: 0 4px;
}

.zoom-preset {
  padding: 5px 2px;
  background: transparent;
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--muted);
  font-size: 10px;
  cursor: pointer;
  font-family: 'JetBrains Mono', monospace;
  transition: all 0.15s;
  text-align: center;
}

.zoom-preset:hover {
  color: var(--text);
  border-color: var(--ink-500);
  background: var(--ink-700);
}

/* Mobile drawer */
.close-btn {
  display: none;
  position: absolute;
  top: 14px;
  right: 12px;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--ink-700);
  color: var(--muted);
  cursor: pointer;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  line-height: 1;
  transition: all 0.15s;
}

.close-btn:hover {
  color: var(--text);
}

@media (max-width: 768px) {
  .toolbar {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    z-index: 300;
    transform: translateX(-100%);
    transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    padding-bottom: 80px;
    box-shadow: 4px 0 32px rgba(0, 0, 0, 0.5);
  }

  .toolbar-open {
    transform: translateX(0) !important;
  }

  .close-btn {
    display: flex;
  }
}
</style>
