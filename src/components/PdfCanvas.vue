<template>
  <div class="pdf-pages-wrapper">
    <div
      v-for="(page, index) in renderedPages"
      :key="index"
      class="page-container"
      :class="{ 'page-active': index === store.currentPage, 'page-inactive': index !== store.currentPage }"
      :style="{
        width: page.renderWidth + 'px',
        height: page.renderHeight + 'px',
      }"
      @click.self="store.setPage(index)"
    >
      <!-- PDF background -->
      <img
        :src="page.dataUrl"
        :width="page.renderWidth"
        :height="page.renderHeight"
        style="display:block;position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;"
        draggable="false"
      />

      <!-- Overlay — active page is fully interactive, others show elements read-only -->
      <OverlayLayer
        :elements="store.pages[index]?.elements || []"
        :containerWidth="page.renderWidth"
        :containerHeight="page.renderHeight"
        :previewMode="previewMode || index !== store.currentPage"
        :readonly="index !== store.currentPage"
      />

      <!-- Page click target for inactive pages -->
      <div
        v-if="index !== store.currentPage"
        class="page-click-overlay"
        @click="store.setPage(index)"
      />

      <!-- Page indicator -->
      <div class="page-badge">
        <span v-if="index === store.currentPage" class="page-badge-active">● </span>
        Page {{ index + 1 }}
        <span v-if="store.pages[index]?.elements.length" class="page-badge-count">
          {{ store.pages[index].elements.length }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import OverlayLayer from './OverlayLayer.vue'
import { useTemplateStore } from '../stores/templateStore'

defineProps({
  renderedPages: Array,
  previewMode: Boolean,
})

const store = useTemplateStore()
</script>

<style scoped>
.pdf-pages-wrapper {
  padding: 32px 48px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 48px;
}
.page-container {
  position: relative;
  background: white;
  border-radius: 2px;
  transition: box-shadow 0.2s, outline 0.2s;
}
.page-active {
  box-shadow: 0 8px 64px rgba(0,0,0,0.7), 0 0 0 2px rgba(232,255,90,0.5);
  outline: none;
}
.page-inactive {
  box-shadow: 0 4px 32px rgba(0,0,0,0.5);
  cursor: pointer;
  opacity: 0.75;
  transition: opacity 0.2s;
}
.page-inactive:hover {
  opacity: 0.9;
  box-shadow: 0 6px 40px rgba(0,0,0,0.6), 0 0 0 1px rgba(232,255,90,0.25);
}
.page-click-overlay {
  position: absolute;
  inset: 0;
  z-index: 50;
  cursor: pointer;
}
.page-badge {
  position: absolute;
  bottom: -26px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 11px;
  color: #6b6b8a;
  font-family: 'JetBrains Mono', monospace;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 4px;
}
.page-badge-active {
  color: #e8ff5a;
  font-size: 8px;
}
.page-badge-count {
  background: rgba(232,255,90,0.15);
  color: #e8ff5a;
  border-radius: 4px;
  padding: 0 5px;
  font-size: 10px;
}
</style>
