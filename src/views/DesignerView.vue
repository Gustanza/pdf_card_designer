<template>
  <div class="designer-view">
    <main class="canvas-area" @click.self="store.clearSelection()">

      <!-- Loading overlay -->
      <Transition name="fade">
        <div v-if="store.loading" class="loading-overlay">
          <div class="loading-card">
            <div class="loading-spinner" />
            <p class="loading-msg">{{ store.loadingMessage }}</p>
          </div>
        </div>
      </Transition>

      <!-- Empty state -->
      <div v-if="!store.pages.length && !store.loading" class="upload-cta">
        <div class="cta-content">
          <div class="cta-rings">
            <div class="ring ring-1" />
            <div class="ring ring-2" />
            <div class="ring ring-3" />
            <div class="cta-logo-icon">⬡</div>
          </div>
          <h1 class="cta-title">CardForge</h1>
          <p class="cta-sub">PDF Template Designer — drag, drop, and configure dynamic fields</p>
          <label class="cta-btn" :class="{ dragging: isDragging }"
            @dragover.prevent="isDragging = true"
            @dragleave="isDragging = false"
            @drop.prevent="onDrop">
            <input type="file" accept=".pdf" @change="onFileInput" style="display:none" />
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" style="flex-shrink:0">
              <path d="M9 1v11M6 4l3-3 3 3M2 13v2a1 1 0 001 1h12a1 1 0 001-1v-2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            Upload PDF or drop here
          </label>
          <div class="cta-features">
            <span>Multi-page</span><span>·</span>
            <span>Text fields</span><span>·</span>
            <span>QR codes</span><span>·</span>
            <span>JSON export</span>
          </div>
        </div>
      </div>

      <!-- Canvas with zoom -->
      <div v-else-if="store.pages.length" class="canvas-scroll" @wheel.ctrl.prevent="onCtrlWheel">
        <div class="canvas-inner" :style="{ transform: `scale(${store.zoom})`, transformOrigin: 'top center' }">
          <PdfCanvas :renderedPages="store.renderedPages" :previewMode="store.previewMode" />
        </div>
      </div>

      <!-- Top-right badges -->
      <div class="canvas-badges">
        <div v-if="store.previewMode" class="badge badge-preview">
          <span class="preview-dot" />
          Preview
        </div>
        <div v-if="store.pages.length" class="badge badge-info">
          {{ Math.round(store.zoom * 100) }}%
        </div>
      </div>

      <!-- Mobile: selected element properties shortcut -->
      <Transition name="slide-up">
        <div v-if="store.selectedElement && !store.previewMode" class="mobile-sel-bar" @click="emit('open-panel')">
          <span class="sel-bar-label">{{ store.selectedElement.label }}</span>
          <span class="sel-bar-hint">Tap to edit properties →</span>
        </div>
      </Transition>

    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import PdfCanvas from '../components/PdfCanvas.vue'
import { useTemplateStore } from '../stores/templateStore'
import { usePdfLoader } from '../utils/usePdfLoader'

const store = useTemplateStore()
const { loadFile } = usePdfLoader()
const isDragging = ref(false)

const emit = defineEmits(['open-toolbar', 'open-panel'])

async function onFileInput(e) {
  await loadFile(e.target.files[0])
  e.target.value = ''
}

async function onDrop(e) {
  isDragging.value = false
  const file = e.dataTransfer?.files?.[0]
  if (file?.type === 'application/pdf') await loadFile(file)
}

function onCtrlWheel(e) {
  const delta = e.deltaY > 0 ? -0.05 : 0.05
  store.setZoom(store.zoom + delta)
}
</script>

<style scoped>
.designer-view { flex: 1; display: flex; overflow: hidden; }

.canvas-area {
  flex: 1;
  background: var(--ink-950);
  background-image: radial-gradient(circle at 1px 1px, rgba(255,255,255,0.035) 1px, transparent 0);
  background-size: 24px 24px;
  overflow: hidden;
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: center;
}

.canvas-scroll {
  width: 100%;
  height: 100%;
  overflow: auto;
  display: flex;
  justify-content: center;
  -webkit-overflow-scrolling: touch;
}

.canvas-inner {
  flex-shrink: 0;
  padding: 48px 0 80px;
}

/* Loading */
.loading-overlay {
  position: absolute;
  inset: 0;
  background: rgba(10,10,15,0.8);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.loading-card { display: flex; flex-direction: column; align-items: center; gap: 16px; }
.loading-spinner {
  width: 36px; height: 36px;
  border: 3px solid var(--ink-600);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
.loading-msg { font-size: 13px; color: var(--muted); font-family: 'JetBrains Mono', monospace; margin: 0; }

/* Empty / CTA */
.upload-cta {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.cta-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  text-align: center;
  animation: fadeIn 0.5s ease;
  padding: 24px;
}
.cta-rings {
  position: relative;
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
}
.ring {
  position: absolute;
  border-radius: 50%;
  border: 1px solid;
  animation: ringPulse 3s ease-in-out infinite;
}
.ring-1 { width: 80px; height: 80px; border-color: rgba(232,255,90,0.08); animation-delay: 0s; }
.ring-2 { width: 56px; height: 56px; border-color: rgba(232,255,90,0.14); animation-delay: -1s; }
.ring-3 { width: 36px; height: 36px; border-color: rgba(232,255,90,0.22); animation-delay: -2s; }
@keyframes ringPulse {
  0%, 100% { transform: scale(1); opacity: 0.6; }
  50% { transform: scale(1.06); opacity: 1; }
}
.cta-logo-icon { font-size: 24px; color: var(--accent); z-index: 1; }
.cta-title {
  font-family: 'DM Serif Display', serif;
  font-size: 40px;
  color: var(--text);
  margin: 0;
  letter-spacing: -0.03em;
}
.cta-sub { font-size: 13px; color: var(--muted); margin: 0; max-width: 320px; line-height: 1.5; }
.cta-btn {
  margin-top: 6px;
  padding: 12px 28px;
  background: var(--accent);
  color: var(--ink-950);
  font-size: 14px;
  font-weight: 600;
  border-radius: 10px;
  cursor: pointer;
  border: 2px dashed transparent;
  font-family: 'DM Sans', sans-serif;
  transition: all 0.15s;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.cta-btn:hover, .cta-btn:active {
  background: var(--accent-dim);
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(232,255,90,0.2);
}
.cta-btn.dragging {
  background: transparent;
  border-color: var(--accent);
  color: var(--accent);
}
.cta-features {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--ink-500);
  font-family: 'JetBrains Mono', monospace;
  flex-wrap: wrap;
  justify-content: center;
}

/* Badges */
.canvas-badges {
  position: absolute;
  top: 14px;
  right: 14px;
  display: flex;
  gap: 6px;
  pointer-events: none;
}
.badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  font-family: 'JetBrains Mono', monospace;
}
.badge-preview {
  background: rgba(232,255,90,0.1);
  border: 1px solid var(--accent);
  color: var(--accent);
}
.badge-info {
  background: rgba(255,255,255,0.04);
  border: 1px solid var(--border);
  color: var(--muted);
}
.preview-dot {
  width: 6px;
  height: 6px;
  background: var(--accent);
  border-radius: 50%;
  animation: pulse-ring 1.5s infinite;
}

/* Mobile selected-element bar */
.mobile-sel-bar {
  display: none;
  position: absolute;
  bottom: 8px;
  left: 12px;
  right: 12px;
  background: var(--ink-800);
  border: 1px solid var(--accent);
  border-radius: 10px;
  padding: 10px 14px;
  cursor: pointer;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.sel-bar-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
}
.sel-bar-hint {
  font-size: 11px;
  color: var(--accent);
  font-family: 'JetBrains Mono', monospace;
}

/* Transitions */
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.slide-up-enter-active, .slide-up-leave-active { transition: transform 0.2s, opacity 0.2s; }
.slide-up-enter-from, .slide-up-leave-to { transform: translateY(12px); opacity: 0; }

@media (max-width: 768px) {
  .canvas-area { padding-bottom: 60px; }
  .canvas-inner { padding: 24px 0 60px; }
  .cta-title { font-size: 28px; }
  .mobile-sel-bar { display: flex; }
  .canvas-badges { top: 8px; right: 8px; }
}
</style>
