<template>
  <div class="app-shell" @keydown="onKeyDown" tabindex="-1">

    <!-- Mobile overlay backdrop -->
    <div v-if="mobileDrawerOpen || mobilePanelOpen" class="mobile-backdrop" @click="closeMobileOverlays" />

    <!-- Toolbar — drawer on mobile, sidebar on desktop -->
    <Toolbar :class="{ 'toolbar-open': mobileDrawerOpen }" @close="mobileDrawerOpen = false" @save="handleSave" />

    <!-- Main canvas -->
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
          <h1 class="cta-title">Haflaway Designer</h1>
          <p class="cta-sub">PDF Template Designer — drag, drop, and configure dynamic fields</p>
          <label class="cta-btn" :class="{ dragging: isDragging }" @dragover.prevent="isDragging = true"
            @dragleave="isDragging = false" @drop.prevent="onDrop">
            <input type="file" accept=".pdf" @change="onFileInput" style="display:none" />
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" style="flex-shrink:0">
              <path d="M9 1v11M6 4l3-3 3 3M2 13v2a1 1 0 001 1h12a1 1 0 001-1v-2" stroke="currentColor"
                stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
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
        <div v-if="store.selectedElement && !store.previewMode" class="mobile-sel-bar" @click="mobilePanelOpen = true">
          <span class="sel-bar-label">{{ store.selectedElement.label }}</span>
          <span class="sel-bar-hint">Tap to edit properties →</span>
        </div>
      </Transition>

    </main>

    <!-- Side panel — bottom sheet on mobile, sidebar on desktop -->
    <SidePanel :class="{ 'panel-open': mobilePanelOpen }" @close="mobilePanelOpen = false" />

    <!-- Mobile bottom bar -->
    <div class="mobile-bar">
      <button class="mobile-bar-btn" @click="mobileDrawerOpen = !mobileDrawerOpen">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <rect x="2" y="3" width="14" height="1.5" rx="0.75" fill="currentColor" />
          <rect x="2" y="8.25" width="14" height="1.5" rx="0.75" fill="currentColor" />
          <rect x="2" y="13.5" width="14" height="1.5" rx="0.75" fill="currentColor" />
        </svg>
        <span>Fields</span>
      </button>
      <button class="mobile-bar-btn" @click="store.togglePreview()">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path d="M1 9s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6z" stroke="currentColor" stroke-width="1.5" />
          <circle cx="9" cy="9" r="2.5" stroke="currentColor" stroke-width="1.5" />
        </svg>
        <span>{{ store.previewMode ? 'Edit' : 'Preview' }}</span>
      </button>
      <button class="mobile-bar-btn" :disabled="!store.selectedElement" @click="mobilePanelOpen = !mobilePanelOpen">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <circle cx="9" cy="9" r="7" stroke="currentColor" stroke-width="1.5" />
          <path d="M9 8v5M9 6v.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        </svg>
        <span>Properties</span>
      </button>
      <button class="mobile-bar-btn export-btn-mobile" @click="doExport" :disabled="!store.pages.length">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path d="M3 11v4h12v-4M9 2v9M6 8l3 3 3-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"
            stroke-linejoin="round" />
        </svg>
        <span>Export</span>
      </button>

      <button class="mobile-bar-btn" @click="handleSave" :disabled="!store.pages.length">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path
            d="M14 4.5l-3-3H4a1 1 0 00-1 1v12a1 1 0 001 1h10a1 1 0 001-1V5.2a1 1 0 00-.3-.7zM9 12.5a2 2 0 110-4 2 2 0 010 4zM4 1.5h6v4H4v-4z"
            stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <span>Save</span>
      </button>
    </div>

    <!-- Save Template Modal -->
    <SaveTemplateModal :show="showSaveModal" :loading="saveLoading" :checkpoints="checkpointIds"
      :initial-data="templateMetadata" @close="showSaveModal = false" @save="onSaveConfirm" />

    <!-- Success Modal -->
    <SuccessModal :show="showSuccessModal" @confirm="handleDoneSuccess" />
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { db, storage } from '../firebase'
import { doc, getDoc, collection, getDocs, addDoc, setDoc } from 'firebase/firestore';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import Toolbar from '../components/Toolbar.vue'
import SidePanel from '../components/SidePanel.vue'
import PdfCanvas from '../components/PdfCanvas.vue'
import SaveTemplateModal from '../components/SaveTemplateModal.vue'
import SuccessModal from '../components/SuccessModal.vue'
import { useTemplateStore } from '../stores/templateStore'
import { usePdfLoader } from '../utils/usePdfLoader'

const props = defineProps({
  eventId: {
    type: String,
    required: true
  },
  tId: {
    type: String,
    required: false
  }
})

const store = useTemplateStore()
const { loadFile } = usePdfLoader()
const isDragging = ref(false)
const mobileDrawerOpen = ref(false)
const mobilePanelOpen = ref(false)
const showSaveModal = ref(false)
const showSuccessModal = ref(false)
const saveLoading = ref(false)

const eventType = ref('private_invitation')
const checkpointIds = ref([])
const templateMetadata = ref({})

function handleSave() {
  if (eventType.value === 'private_invitation') {
    showSaveModal.value = true
  } else {
    // Standard save logic for other types
    console.log('Performing standard save for type:', eventType.value)
  }
}

async function onSaveConfirm(formData) {
  saveLoading.value = true
  try {
    let downloadUrl = templateMetadata.value.templateUrl

    // 1. Upload PDF only if it's a new file (not a URL string)
    if (store.background.file instanceof File) {
      const fileName = `${Date.now()}_${store.background.file.name}`
      const fileRef = storageRef(storage, `PdfTemplates/${fileName}`)

      console.log('Uploading new PDF to Storage...')
      const uploadResult = await uploadBytes(fileRef, store.background.file)
      downloadUrl = await getDownloadURL(uploadResult.ref)
      console.log('PDF uploaded successfully. URL:', downloadUrl)
    }

    if (!downloadUrl) {
      throw new Error('No PDF background found. Please upload a PDF first.')
    }

    // 2. Prepare Data
    const now = new Date().toISOString()
    const templateData = {
      capacity: formData.capacity,
      clearAt: formData.clearAt,
      eventId: props.eventId,
      purpose: formData.purpose,
      type: formData.cardType,
      updatedAt: now,
      templateUrl: downloadUrl,
      constraints: store.exportTemplate()
    }

    // 3. Save to Firestore (Subcollection: events/:eventId/cards)
    if (!props.tId || props.tId === 'create') {
      templateData.createdAt = now
      console.log(`Creating new template in events/${props.eventId}/cards...`)
      await addDoc(collection(db, 'events', props.eventId, 'cards'), templateData)
    } else {
      console.log(`Updating existing template: events/${props.eventId}/cards/${props.tId}`)
      await setDoc(doc(db, 'events', props.eventId, 'cards', props.tId), templateData, { merge: true })
    }

    showSaveModal.value = false
    showSuccessModal.value = true
  } catch (error) {
    console.error('Error in save flow:', error)
    alert('Failed to save template: ' + error.message)
  } finally {
    saveLoading.value = false
  }
}

function handleDoneSuccess() {
  store.reset()
  showSuccessModal.value = false
  templateMetadata.value = {}
}

async function fetchTemplateData() {
  if (props.eventId && props.tId && props.tId !== 'create') {
    store.setLoading(true, 'Fetching template design...')
    try {
      const docRef = doc(db, 'events', props.eventId, 'cards', props.tId)
      const docSnap = await getDoc(docRef)

      if (docSnap.exists()) {
        const data = docSnap.data()
        templateMetadata.value = data

        // Load PDF from URL
        if (data.templateUrl) {
          console.log('Loading template PDF from URL:', data.templateUrl)
          await loadFile(data.templateUrl)
        }

        // Apply constraints
        if (data.constraints) {
          console.log('Applying template constraints...')
          store.setTemplate(data.constraints)
        }
      } else {
        console.warn('Template not found:', props.tId)
      }
    } catch (error) {
      console.error('Error fetching template:', error)
    } finally {
      store.setLoading(false)
    }
  }
}

// Fetch event details and checkpoints
async function fetchEventData() {
  if (props.eventId && props.eventId !== 'new-event') {
    try {
      // 1. Fetch Event Document
      const docRef = doc(db, 'events', props.eventId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        eventType.value = data.type || 'private_invitation';
        console.log(`Event Type (ID: ${props.eventId}):`, eventType.value);

        // 2. Fetch Checkpoints Subcollection
        const checkpointsRef = collection(db, 'events', props.eventId, 'checkpoints');
        const querySnapshot = await getDocs(checkpointsRef);

        checkpointIds.value = querySnapshot.docs.map(doc => ({
          id: doc.id,
          name: doc.data().name || 'Unnamed Checkpoint'
        }));
        console.log(`Checkpoints for Event ${props.eventId}:`, checkpointIds.value);
      } else {
        console.warn(`Event ${props.eventId} not found.`);
      }
    } catch (error) {
      console.error('Error fetching event data:', error);
    }
  }
}

// Auto-open properties panel on mobile when an element is selected
watch(() => store.selectedElementId, (id) => {
  if (id && window.innerWidth <= 768) {
    mobilePanelOpen.value = true
  }
})

function closeMobileOverlays() {
  mobileDrawerOpen.value = false
  mobilePanelOpen.value = false
}

function isEditingText() {
  const tag = document.activeElement?.tagName
  const type = document.activeElement?.type
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' ||
    document.activeElement?.isContentEditable ||
    type === 'text' || type === 'number' || type === 'color'
}

function onKeyDown(e) {
  if (isEditingText()) return
  if (e.key === 'Delete' && store.selectedElementId) {
    store.removeElement(store.selectedElementId)
  }
  if (e.key === 'd' && store.selectedElementId) {
    e.preventDefault()
    store.duplicateElement(store.selectedElementId)
  }
}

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

onMounted(() => {
  fetchEventData()
  fetchTemplateData()
})
</script>

<style scoped>
.app-shell {
  display: flex;
  height: 100vh;
  height: 100dvh;
  width: 100vw;
  overflow: hidden;
  outline: none;
  position: relative;
}

.designer-view {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.canvas-area {
  flex: 1;
  background: var(--ink-950);
  background-image: radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.035) 1px, transparent 0);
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
  background: rgba(10, 10, 15, 0.8);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.loading-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.loading-spinner {
  width: 36px;
  height: 36px;
  border: 3px solid var(--ink-600);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-msg {
  font-size: 13px;
  color: var(--muted);
  font-family: 'JetBrains Mono', monospace;
  margin: 0;
}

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

.ring-1 {
  width: 80px;
  height: 80px;
  border-color: rgba(232, 255, 90, 0.08);
  animation-delay: 0s;
}

.ring-2 {
  width: 56px;
  height: 56px;
  border-color: rgba(232, 255, 90, 0.14);
  animation-delay: -1s;
}

.ring-3 {
  width: 36px;
  height: 36px;
  border-color: rgba(232, 255, 90, 0.22);
  animation-delay: -2s;
}

@keyframes ringPulse {

  0%,
  100% {
    transform: scale(1);
    opacity: 0.6;
  }

  50% {
    transform: scale(1.06);
    opacity: 1;
  }
}

.cta-logo-icon {
  font-size: 24px;
  color: var(--accent);
  z-index: 1;
}

.cta-title {
  font-family: 'DM Serif Display', serif;
  font-size: 40px;
  color: var(--text);
  margin: 0;
  letter-spacing: -0.03em;
}

.cta-sub {
  font-size: 13px;
  color: var(--muted);
  margin: 0;
  max-width: 320px;
  line-height: 1.5;
}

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

.cta-btn:hover,
.cta-btn:active {
  background: var(--accent-dim);
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(232, 255, 90, 0.2);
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
  background: rgba(232, 255, 90, 0.1);
  border: 1px solid var(--accent);
  color: var(--accent);
}

.badge-info {
  background: rgba(255, 255, 255, 0.04);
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
  z-index: 150;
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

/* Mobile backdrop */
.mobile-backdrop {
  display: none;
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  z-index: 200;
}

/* Mobile bottom bar — hidden on desktop */
.mobile-bar {
  display: none;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: var(--ink-900);
  border-top: 1px solid var(--border);
  z-index: 400;
  align-items: stretch;
}

.mobile-bar-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  background: transparent;
  border: none;
  color: var(--muted);
  font-size: 10px;
  font-family: 'DM Sans', sans-serif;
  cursor: pointer;
  transition: color 0.15s;
  padding: 0;
}

.mobile-bar-btn:not(:disabled):active {
  color: var(--accent);
}

.mobile-bar-btn:disabled {
  opacity: 0.3;
}

.mobile-bar-btn.export-btn-mobile {
  color: var(--accent);
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: transform 0.2s, opacity 0.2s;
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(12px);
  opacity: 0;
}

@media (max-width: 768px) {
  .canvas-area {
    padding-bottom: 60px;
  }

  .canvas-inner {
    padding: 24px 0 60px;
  }

  .cta-title {
    font-size: 28px;
  }

  .mobile-sel-bar {
    display: flex;
    bottom: 68px;
  }

  .canvas-badges {
    top: 8px;
    right: 8px;
  }

  .mobile-backdrop {
    display: block;
  }

  .mobile-bar {
    display: flex;
  }
}
</style>
