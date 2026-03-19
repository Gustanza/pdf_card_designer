<template>
  <div class="app-shell" @keydown="onKeyDown" tabindex="-1">

    <!-- Mobile overlay backdrop -->
    <div v-if="mobileDrawerOpen || mobilePanelOpen" class="mobile-backdrop" @click="closeMobileOverlays" />

    <!-- Toolbar — drawer on mobile, sidebar on desktop -->
    <Toolbar :class="{ 'toolbar-open': mobileDrawerOpen }" @close="mobileDrawerOpen = false" />

    <!-- Main canvas -->
    <DesignerView @open-toolbar="mobileDrawerOpen = true" @open-panel="mobilePanelOpen = true" />

    <!-- Side panel — bottom sheet on mobile, sidebar on desktop -->
    <SidePanel :class="{ 'panel-open': mobilePanelOpen }" @close="mobilePanelOpen = false" />

    <!-- Mobile bottom bar -->
    <div class="mobile-bar">
      <button class="mobile-bar-btn" @click="mobileDrawerOpen = true">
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
      <button class="mobile-bar-btn" :disabled="!store.selectedElement" @click="mobilePanelOpen = true">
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
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { db } from './firebase'
import { doc, getDoc } from 'firebase/firestore';
import Toolbar from './components/Toolbar.vue'
import SidePanel from './components/SidePanel.vue'
import DesignerView from './views/DesignerView.vue'
import { useTemplateStore } from './stores/templateStore'

// Testing out stuff
async function some() {
  const docRef = doc(db, 'events', '0aU2uS7Jt5OSHGr38gPW');
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    console.log('No such document!');
  } else {
    console.log('Document data:', docSnap.data());
  }
}
// Testing out stuff

const store = useTemplateStore()
const mobileDrawerOpen = ref(false)
const mobilePanelOpen = ref(false)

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

function onDelete() {
  if (!isEditingText() && store.selectedElementId) {
    store.removeElement(store.selectedElementId)
  }
}

function onDuplicate(e) {
  if (!isEditingText() && store.selectedElementId) {
    e.preventDefault()
    store.duplicateElement(store.selectedElementId)
  }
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
  some()
})  
</script>

<style>
.app-shell {
  display: flex;
  height: 100vh;
  height: 100dvh;
  width: 100vw;
  overflow: hidden;
  outline: none;
  position: relative;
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
  z-index: 100;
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

@media (max-width: 768px) {
  .mobile-backdrop {
    display: block;
  }

  .mobile-bar {
    display: flex;
  }
}
</style>
