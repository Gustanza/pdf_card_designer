<template>
  <div
    class="overlay-layer"
    :style="{ width: containerWidth + 'px', height: containerHeight + 'px' }"
    @click.self="store.clearSelection()"
  >
    <!-- Center snap guides -->
    <div
      class="guide-h"
      :class="{ visible: showHGuide }"
      :style="{ top: containerHeight / 2 + 'px' }"
    />
    <div
      class="guide-v"
      :class="{ visible: showVGuide }"
      :style="{ left: containerWidth / 2 + 'px' }"
    />

    <DraggableElement
      v-for="el in elements"
      :key="el.id"
      :element="el"
      :containerWidth="containerWidth"
      :containerHeight="containerHeight"
      :previewMode="previewMode || readonly"
      @update="(updates) => onUpdate(el.id, updates)"
      @select="(id) => !readonly && store.selectElement(id)"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import DraggableElement from './DraggableElement.vue'
import { useTemplateStore } from '../stores/templateStore'

const props = defineProps({
  elements: Array,
  containerWidth: Number,
  containerHeight: Number,
  previewMode: Boolean,
  readonly: { type: Boolean, default: false },
})

const store = useTemplateStore()

const showHGuide = ref(false)
const showVGuide = ref(false)

const SNAP_THRESHOLD = 0.02 // 2% of dimension

function onUpdate(id, updates) {
  // Snap to center guides
  if (updates.x !== undefined) {
    const el = props.elements.find(e => e.id === id)
    if (el) {
      const cx = updates.x + (updates.width ?? el.width) / 2
      const cy = updates.y + (updates.height ?? el.height) / 2

      showVGuide.value = Math.abs(cx - 0.5) < SNAP_THRESHOLD
      showHGuide.value = Math.abs(cy - 0.5) < SNAP_THRESHOLD

      if (showVGuide.value) updates.x = 0.5 - (updates.width ?? el.width) / 2
      if (showHGuide.value) updates.y = 0.5 - (updates.height ?? el.height) / 2
    }
  }

  store.updateElement(id, updates)

  // Hide guides after a short delay
  clearTimeout(window._guideTimeout)
  window._guideTimeout = setTimeout(() => {
    showHGuide.value = false
    showVGuide.value = false
  }, 600)
}
</script>

<style scoped>
.overlay-layer {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: all;
}
</style>
