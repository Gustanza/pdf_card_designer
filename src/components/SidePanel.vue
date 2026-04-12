<template>
  <aside class="side-panel" :class="{ 'is-swiping': isSwiping }" :style="mobileStyle">
    <div class="panel-header" @touchstart="onTouchStart" @touchmove="onTouchMove" @touchend="onTouchEnd">
      <span class="panel-title">Properties</span>
      <span class="panel-sub" v-if="el">{{ el.type === 'text' ? 'Text' : 'QR Code' }}</span>
      <button class="panel-close-btn" @click.stop="$emit('close')">✕</button>
    </div>

    <!-- No selection -->
    <div v-if="!el" class="empty-state">
      <div class="empty-icon">⊹</div>
      <p>Select an element to edit its properties</p>
    </div>

    <!-- Element properties -->
    <template v-else>
      <!-- Common fields -->
      <div class="prop-section">
        <div class="prop-section-label">
          Identity
          <span v-if="el.predefinedId" class="predef-type-badge">predefined</span>
        </div>

        <div class="prop-field">
          <label>Label</label>
          <input type="text" :value="el.label" @input="update('label', $event.target.value)"
            placeholder="Display label" />
        </div>

        <div class="prop-field">
          <label>
            Key
            <span v-if="el.predefinedId" class="key-locked-badge">
              <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
                <rect x="1.5" y="4" width="6" height="4.5" rx="1" stroke="currentColor" stroke-width="1.2" />
                <path d="M3 4V2.5a1.5 1.5 0 013 0V4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" />
              </svg>
              locked
            </span>
          </label>
          <input type="text" :value="el.key" :disabled="!!el.predefinedId"
            :class="{ 'input-locked': !!el.predefinedId }"
            @input="!el.predefinedId && update('key', $event.target.value)" placeholder="data_key" class="monospace" />
          <span class="field-hint">{{ el.predefinedId ? 'Auto-set by field type' : 'Used by backend to fill data'
          }}</span>
        </div>
      </div>

      <!-- Position & size -->
      <div class="prop-section">
        <div class="prop-section-label">Position & Size</div>
        <div class="prop-grid-2">
          <div class="prop-field">
            <label>X%</label>
            <input type="number" :value="pctX" @change="update('x', +$event.target.value / 100)" min="0" max="100"
              step="0.1" />
          </div>
          <div class="prop-field">
            <label>Y%</label>
            <input type="number" :value="pctY" @change="update('y', +$event.target.value / 100)" min="0" max="100"
              step="0.1" />
          </div>
          <div class="prop-field">
            <label>W%</label>
            <input type="number" :value="pctW" @change="update('width', +$event.target.value / 100)" min="1" max="100"
              step="0.1" />
          </div>
          <div class="prop-field">
            <label>H%</label>
            <input type="number" :value="pctH" @change="update('height', +$event.target.value / 100)" min="1" max="100"
              step="0.1" />
          </div>
        </div>
      </div>

      <!-- Align to page -->
      <div class="prop-section">
        <div class="prop-section-label">Align to Page</div>

        <div class="align-group">
          <div class="align-row-label">Horizontal</div>
          <div class="align-row">
            <button class="align-page-btn" title="Align left" :class="{ active: isPageAligned('left') }" @click="alignToPage('left')">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="1" width="1.5" height="14" rx="0.75" fill="currentColor" />
                <rect x="4" y="4" width="8" height="3" rx="1" fill="currentColor" opacity="0.9" />
                <rect x="4" y="9" width="5" height="3" rx="1" fill="currentColor" opacity="0.5" />
              </svg>
              <span>Left</span>
            </button>
            <button class="align-page-btn" title="Center horizontally" :class="{ active: isPageAligned('hcenter') }" @click="alignToPage('hcenter')">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="7.25" y="1" width="1.5" height="14" rx="0.75" fill="currentColor" />
                <rect x="3" y="4" width="10" height="3" rx="1" fill="currentColor" opacity="0.9" />
                <rect x="4.5" y="9" width="7" height="3" rx="1" fill="currentColor" opacity="0.5" />
              </svg>
              <span>Center</span>
            </button>
            <button class="align-page-btn" title="Align right" :class="{ active: isPageAligned('right') }" @click="alignToPage('right')">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="12.5" y="1" width="1.5" height="14" rx="0.75" fill="currentColor" />
                <rect x="4" y="4" width="8" height="3" rx="1" fill="currentColor" opacity="0.9" />
                <rect x="7" y="9" width="5" height="3" rx="1" fill="currentColor" opacity="0.5" />
              </svg>
              <span>Right</span>
            </button>
          </div>
        </div>

        <div class="align-group">
          <div class="align-row-label">Vertical</div>
          <div class="align-row">
            <button class="align-page-btn" title="Align top" :class="{ active: isPageAligned('top') }" @click="alignToPage('top')">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="1" y="2" width="14" height="1.5" rx="0.75" fill="currentColor" />
                <rect x="4" y="4" width="3" height="8" rx="1" fill="currentColor" opacity="0.9" />
                <rect x="9" y="4" width="3" height="5" rx="1" fill="currentColor" opacity="0.5" />
              </svg>
              <span>Top</span>
            </button>
            <button class="align-page-btn" title="Center vertically" :class="{ active: isPageAligned('vcenter') }" @click="alignToPage('vcenter')">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="1" y="7.25" width="14" height="1.5" rx="0.75" fill="currentColor" />
                <rect x="4" y="3" width="3" height="10" rx="1" fill="currentColor" opacity="0.9" />
                <rect x="9" y="4.5" width="3" height="7" rx="1" fill="currentColor" opacity="0.5" />
              </svg>
              <span>Middle</span>
            </button>
            <button class="align-page-btn" title="Align bottom" :class="{ active: isPageAligned('bottom') }" @click="alignToPage('bottom')">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="1" y="12.5" width="14" height="1.5" rx="0.75" fill="currentColor" />
                <rect x="4" y="4" width="3" height="8" rx="1" fill="currentColor" opacity="0.9" />
                <rect x="9" y="7" width="3" height="5" rx="1" fill="currentColor" opacity="0.5" />
              </svg>
              <span>Bottom</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Text-specific -->
      <template v-if="el.type === 'text'">
        <div class="prop-section">
          <div class="prop-section-label">Typography</div>

          <div class="prop-field">
            <label>Font Family</label>
            <div class="font-select-wrap">
              <select class="font-select" :value="el.fontFamily || 'Inter, sans-serif'"
                @change="update('fontFamily', $event.target.value)">
                <optgroup v-for="cat in fontCategories" :key="cat" :label="cat">
                  <option v-for="font in fontsByCategory(cat)" :key="font.value" :value="font.value"
                    :style="{ fontFamily: font.value }">{{ font.label }}</option>
                </optgroup>
              </select>
            </div>
            <!-- Live preview -->
            <div class="font-preview" :style="{ fontFamily: el.fontFamily || 'Inter, sans-serif' }">
              Aa — {{ el.label }}
            </div>
          </div>

          <div class="prop-field">
            <label>Font Size</label>
            <div class="input-with-unit">
              <input type="number" :value="el.fontSize" @change="update('fontSize', +$event.target.value)" min="1"
                max="800" step="1" />
              <span class="unit">px</span>
            </div>
          </div>

          <div class="prop-field">
            <label>Color</label>
            <div class="color-row">
              <input type="color" :value="el.color || '#000000'" @input="update('color', $event.target.value)"
                class="color-swatch" />
              <input type="text" :value="el.color || '#000000'" @input="update('color', $event.target.value)"
                class="color-hex monospace" />
            </div>
          </div>

          <div class="prop-field">
            <label>Alignment</label>
            <div class="align-btns">
              <button v-for="align in ['left', 'center', 'right']" :key="align" class="align-btn"
                :class="{ active: el.align === align }" @click="update('align', align)">
                <svg v-if="align === 'left'" width="14" height="14" viewBox="0 0 14 14">
                  <path d="M1 2h12M1 5h7M1 8h10M1 11h6" stroke="currentColor" stroke-width="1.5"
                    stroke-linecap="round" />
                </svg>
                <svg v-if="align === 'center'" width="14" height="14" viewBox="0 0 14 14">
                  <path d="M1 2h12M3.5 5h7M2 8h10M4 11h6" stroke="currentColor" stroke-width="1.5"
                    stroke-linecap="round" />
                </svg>
                <svg v-if="align === 'right'" width="14" height="14" viewBox="0 0 14 14">
                  <path d="M1 2h12M6 5h7M3 8h10M7 11h6" stroke="currentColor" stroke-width="1.5"
                    stroke-linecap="round" />
                </svg>
              </button>
            </div>
          </div>

          <div class="prop-field">
            <label>Weight</label>
            <div class="weight-btns">
              <button class="weight-btn" :class="{ active: el.fontWeight === 'normal' }"
                @click="update('fontWeight', 'normal')">Regular</button>
              <button class="weight-btn" :class="{ active: el.fontWeight === '600' }"
                @click="update('fontWeight', '600')">Semi-Bold</button>
              <button class="weight-btn" :class="{ active: el.fontWeight === 'bold' }"
                @click="update('fontWeight', 'bold')">Bold</button>
            </div>
          </div>
        </div>
      </template>

      <!-- QR-specific -->
      <template v-else-if="el.type === 'qr'">
        <div class="prop-section">
          <div class="prop-section-label">QR Options</div>
          <div class="prop-field">
            <label>Size (px)</label>
            <input type="number" :value="el.size" @change="update('size', +$event.target.value)" min="32" max="1024"
              step="8" />
            <span class="field-hint">Render resolution</span>
          </div>
        </div>
      </template>

      <!-- Actions -->
      <div class="prop-section actions-section">
        <button class="action-btn duplicate-btn" @click="store.duplicateElement(el.id)">
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <rect x="4" y="4" width="8" height="8" rx="1" stroke="currentColor" stroke-width="1.5" />
            <path d="M1 9V2a1 1 0 011-1h7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
          </svg>
          Duplicate
        </button>
        <button class="action-btn delete-btn" @click="deleteEl">
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <path d="M2 3h9M5 3V1.5h3V3M4 3v7.5h5V3M5.5 5v4M7.5 5v4" stroke="currentColor" stroke-width="1.5"
              stroke-linecap="round" />
          </svg>
          Delete
        </button>
      </div>
    </template>

    <!-- Template summary -->
    <div v-if="store.pages.length" class="panel-summary">
      <div class="summary-title">Template</div>
      <div class="summary-row">
        <span>Pages</span><strong>{{ store.pages.length }}</strong>
      </div>
      <div class="summary-row">
        <span>Elements</span>
        <strong>{{store.pages.reduce((a, p) => a + p.elements.length, 0)}}</strong>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useTemplateStore } from '../stores/templateStore'
import { FONTS } from '../utils/elementFactory'

const store = useTemplateStore()
const el = computed(() => store.selectedElement)
const emit = defineEmits(['close'])

// Swipe handling
const touchStartY = ref(0)
const touchCurrentY = ref(0)
const isSwiping = ref(false)
const swipeOffset = ref(0)

const mobileStyle = computed(() => {
  if (window.innerWidth > 768) return {}
  if (isSwiping.value) {
    return {
      transform: `translateY(${swipeOffset.value}px)`,
      transition: 'none'
    }
  }
  return {
    transition: 'transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
  }
})

const pctX = computed(() => el.value ? +(el.value.x * 100).toFixed(1) : 0)
const pctY = computed(() => el.value ? +(el.value.y * 100).toFixed(1) : 0)
const pctW = computed(() => el.value ? +(el.value.width * 100).toFixed(1) : 0)
const pctH = computed(() => el.value ? +(el.value.height * 100).toFixed(1) : 0)

const fontCategories = computed(() => [...new Set(FONTS.map(f => f.category))])
function fontsByCategory(cat) { return FONTS.filter(f => f.category === cat) }

function onTouchStart(e) {
  if (window.innerWidth > 768) return
  touchStartY.value = e.touches[0].clientY
  isSwiping.value = true
}

function onTouchMove(e) {
  if (!isSwiping.value) return
  const currentY = e.touches[0].clientY
  const diff = currentY - touchStartY.value
  if (diff > 0) {
    swipeOffset.value = diff
  }
}

function onTouchEnd() {
  if (!isSwiping.value) return
  if (swipeOffset.value > 100) {
    emit('close')
  }
  isSwiping.value = false
  swipeOffset.value = 0
}

function update(key, value) {
  if (!el.value) return
  store.updateElement(el.value.id, { [key]: value })
}

function alignToPage(direction) {
  if (!el.value) return
  const e = el.value
  switch (direction) {
    case 'left': update('x', 0); break
    case 'hcenter': update('x', (1 - e.width) / 2); break
    case 'right': update('x', 1 - e.width); break
    case 'top': update('y', 0); break
    case 'vcenter': update('y', (1 - e.height) / 2); break
    case 'bottom': update('y', 1 - e.height); break
  }
}

function isPageAligned(direction) {
  if (!el.value) return false
  const e = el.value
  const eps = 0.001
  switch (direction) {
    case 'left':    return Math.abs(e.x) < eps
    case 'hcenter': return Math.abs(e.x - (1 - e.width) / 2) < eps
    case 'right':   return Math.abs(e.x - (1 - e.width)) < eps
    case 'top':     return Math.abs(e.y) < eps
    case 'vcenter': return Math.abs(e.y - (1 - e.height) / 2) < eps
    case 'bottom':  return Math.abs(e.y - (1 - e.height)) < eps
    default:        return false
  }
}

function deleteEl() {
  if (!el.value) return
  store.removeElement(el.value.id)
}
</script>

<style scoped>
.side-panel {
  width: 240px;
  min-width: 240px;
  background: var(--ink-900);
  border-left: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.panel-header {
  padding: 16px 16px 12px;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.panel-title {
  font-family: 'DM Serif Display', serif;
  font-size: 15px;
  color: var(--text);
}

.panel-sub {
  font-size: 11px;
  color: var(--accent);
  font-family: 'JetBrains Mono', monospace;
  background: rgba(232, 255, 90, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
}

.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px 24px;
  text-align: center;
  gap: 8px;
}

.empty-icon {
  font-size: 28px;
  color: var(--ink-500);
}

.empty-state p {
  font-size: 12px;
  color: var(--muted);
  line-height: 1.5;
  margin: 0;
}

.prop-section {
  padding: 14px 16px;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.prop-section-label {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--muted);
  font-family: 'JetBrains Mono', monospace;
}

.prop-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.prop-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.prop-field label {
  font-size: 11px;
  color: var(--muted);
  font-weight: 500;
}

.prop-field input[type="text"],
.prop-field input[type="number"] {
  background: var(--ink-800);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 6px 10px;
  color: var(--text);
  font-size: 12px;
  font-family: 'DM Sans', sans-serif;
  outline: none;
  width: 100%;
  transition: border-color 0.15s;
}

.prop-field input:focus {
  border-color: var(--accent);
}

.monospace {
  font-family: 'JetBrains Mono', monospace !important;
}

.field-hint {
  font-size: 10px;
  color: var(--ink-500);
  font-style: italic;
}

/* Align to page */
.align-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.align-row-label {
  font-size: 10px;
  color: var(--muted);
  font-family: 'JetBrains Mono', monospace;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.align-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 5px;
}

.align-page-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 8px 4px;
  border-radius: 7px;
  border: 1px solid var(--border);
  background: var(--ink-800);
  color: var(--muted);
  cursor: pointer;
  font-size: 10px;
  font-family: 'JetBrains Mono', monospace;
  transition: all 0.15s;
  line-height: 1;
}

.align-page-btn:hover {
  background: var(--ink-700);
  border-color: var(--accent);
  color: var(--accent);
}

.align-page-btn:active {
  transform: scale(0.94);
  background: rgba(232, 255, 90, 0.1);
}

.align-page-btn.active {
  background: rgba(232, 255, 90, 0.1);
  border-color: var(--accent);
  color: var(--accent);
}

.font-select-wrap {
  position: relative;
}

.font-select {
  width: 100%;
  background: var(--ink-800);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 7px 10px;
  color: var(--text);
  font-size: 12px;
  font-family: 'DM Sans', sans-serif;
  outline: none;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%236b6b8a' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  padding-right: 28px;
  transition: border-color 0.15s;
}

.font-select:focus {
  border-color: var(--accent);
}

.font-select optgroup {
  background: var(--ink-800);
  color: var(--muted);
  font-size: 10px;
  font-style: normal;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.font-select option {
  background: var(--ink-800);
  color: var(--text);
  font-size: 13px;
  padding: 4px;
}

.font-preview {
  margin-top: 6px;
  padding: 6px 10px;
  background: var(--ink-700);
  border-radius: 6px;
  font-size: 13px;
  color: var(--text-dim);
  border: 1px solid var(--border);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.input-locked {
  opacity: 0.5;
  cursor: not-allowed !important;
  background: var(--ink-700) !important;
  color: var(--muted) !important;
}

.key-locked-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 9px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--accent);
  background: rgba(232, 255, 90, 0.1);
  border: 1px solid rgba(232, 255, 90, 0.25);
  padding: 1px 5px;
  border-radius: 4px;
  margin-left: 6px;
  font-style: normal;
  vertical-align: middle;
  font-family: 'JetBrains Mono', monospace;
}

.predef-type-badge {
  display: inline-flex;
  align-items: center;
  font-size: 9px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--accent);
  background: rgba(232, 255, 90, 0.08);
  border: 1px solid rgba(232, 255, 90, 0.2);
  padding: 1px 5px;
  border-radius: 4px;
  margin-left: 6px;
  font-family: 'JetBrains Mono', monospace;
}

.input-with-unit {
  display: flex;
  align-items: center;
}

.input-with-unit input {
  border-radius: 6px 0 0 6px !important;
}

.unit {
  background: var(--ink-700);
  border: 1px solid var(--border);
  border-left: none;
  padding: 6px 8px;
  font-size: 11px;
  color: var(--muted);
  border-radius: 0 6px 6px 0;
  font-family: 'JetBrains Mono', monospace;
}

.color-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.color-swatch {
  width: 34px !important;
  height: 34px;
  padding: 2px !important;
  border-radius: 6px !important;
  cursor: pointer;
  flex-shrink: 0;
}

.color-hex {
  flex: 1;
}

.align-btns {
  display: flex;
  gap: 6px;
}

.align-btn {
  flex: 1;
  padding: 7px;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: var(--ink-800);
  color: var(--muted);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}

.align-btn:hover {
  background: var(--ink-700);
  color: var(--text);
}

.align-btn.active {
  background: rgba(232, 255, 90, 0.1);
  border-color: var(--accent);
  color: var(--accent);
}

.weight-btns {
  display: flex;
  gap: 4px;
}

.weight-btn {
  flex: 1;
  padding: 6px 4px;
  font-size: 11px;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: var(--ink-800);
  color: var(--muted);
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}

.weight-btn:hover {
  background: var(--ink-700);
  color: var(--text);
}

.weight-btn.active {
  background: rgba(232, 255, 90, 0.1);
  border-color: var(--accent);
  color: var(--accent);
}

.actions-section {
  flex-direction: row !important;
  gap: 8px !important;
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--ink-800);
  color: var(--muted);
  cursor: pointer;
  font-size: 12px;
  font-family: 'DM Sans', sans-serif;
  transition: all 0.15s;
}

.duplicate-btn:hover {
  background: var(--ink-700);
  color: var(--text);
  border-color: var(--ink-500);
}

.delete-btn:hover {
  background: rgba(255, 80, 80, 0.1);
  color: #ff6060;
  border-color: #ff6060;
}

.panel-summary {
  margin-top: auto;
  padding: 14px 16px;
  border-top: 1px solid var(--border);
  background: var(--ink-950);
}

.summary-title {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--muted);
  font-family: 'JetBrains Mono', monospace;
  margin-bottom: 8px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text-dim);
  padding: 2px 0;
}

.summary-row strong {
  color: var(--accent);
  font-family: 'JetBrains Mono', monospace;
}

/* Close button — mobile only */
.panel-close-btn {
  display: none;
  margin-left: auto;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--ink-700);
  color: var(--muted);
  cursor: pointer;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  line-height: 1;
  flex-shrink: 0;
  transition: all 0.15s;
}

.panel-close-btn:hover {
  color: var(--text);
}

@media (max-width: 768px) {
  .side-panel {
    position: fixed;
    bottom: 60px;
    left: 0;
    right: 0;
    top: auto;
    width: 100% !important;
    min-width: unset !important;
    max-height: 70vh;
    border-left: none;
    border-top: 1px solid var(--border);
    border-radius: 16px 16px 0 0;
    z-index: 300;
    transform: translateY(100%);
    transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 -8px 32px rgba(0, 0, 0, 0.4);
  }

  .panel-open {
    transform: translateY(0);
  }

  .side-panel.is-swiping {
    transition: none !important;
  }

  .panel-close-btn {
    display: flex;
  }

  .panel-header {
    padding-top: 12px;
  }

  /* Drag handle */
  .panel-header::before {
    content: '';
    position: absolute;
    top: 8px;
    left: 50%;
    transform: translateX(-50%);
    width: 36px;
    height: 4px;
    background: var(--ink-500);
    border-radius: 2px;
  }
}
</style>
