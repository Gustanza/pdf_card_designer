<template>
  <div
    class="draggable-wrapper"
    :style="wrapperStyle"
    :class="{ selected: isSelected }"
    @mousedown.stop="onMouseDown"
    @touchstart.stop.passive="onMouseDown"
  >
    <!-- Resize handles -->
    <template v-if="isSelected && !previewMode">
      <div
        v-for="handle in handles" :key="handle.dir"
        class="resize-handle"
        :style="handle.style"
        @mousedown.stop="onResizeStart($event, handle.dir)"
        @touchstart.stop="onResizeStart($event, handle.dir)"
      />
    </template>

    <!-- Content -->
    <div class="element-content" :style="contentStyle">
      <template v-if="element.type === 'text'">
        <span :style="textStyle">{{ displayValue }}</span>
      </template>
      <template v-else-if="element.type === 'qr'">
        <canvas ref="qrCanvas" :width="qrSize" :height="qrSize" style="width:100%;height:100%;display:block;" />
      </template>
    </div>

    <!-- Label badge shown when selected -->
    <div v-if="isSelected && !previewMode" class="element-label">
      {{ element.label }} · {{ element.key }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import QRCode from 'qrcode'
import { useTemplateStore } from '../stores/templateStore'

const props = defineProps({
  element: Object,
  containerWidth: Number,
  containerHeight: Number,
  previewMode: Boolean,
})

const emit = defineEmits(['update', 'select'])
const store = useTemplateStore()
const qrCanvas = ref(null)

const isSelected = computed(() => store.selectedElementId === props.element.id)

// Pixel positions from percentage
const pxX = computed(() => props.element.x * props.containerWidth)
const pxY = computed(() => props.element.y * props.containerHeight)
const pxW = computed(() => props.element.width * props.containerWidth)
const pxH = computed(() => props.element.height * props.containerHeight)
const qrSize = computed(() => Math.round(Math.min(pxW.value, pxH.value)))

const wrapperStyle = computed(() => ({
  position: 'absolute',
  left: `${pxX.value}px`,
  top: `${pxY.value}px`,
  width: `${pxW.value}px`,
  height: `${pxH.value}px`,
  cursor: props.previewMode ? 'default' : 'move',
  userSelect: 'none',
  zIndex: isSelected.value ? 100 : 10,
  outline: isSelected.value && !props.previewMode
    ? '4px solid #e8ff5a'
    : (!props.previewMode ? '2px dashed rgba(232,255,90,0.4)' : 'none'),
  outlineOffset: isSelected.value ? '2px' : '1px',
  boxShadow: isSelected.value && !props.previewMode
    ? '0 0 0 8px rgba(232,255,90,0.15), 0 0 32px rgba(232,255,90,0.2)'
    : 'none',
}))

const contentStyle = computed(() => ({
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  display: 'flex',
  alignItems: 'center',
}))

const textStyle = computed(() => ({
  fontSize: `${props.element.fontSize || 80}px`,
  fontWeight: props.element.fontWeight || 'normal',
  textAlign: props.element.align || 'left',
  color: props.element.color || '#000000',
  fontFamily: props.element.fontFamily || 'Inter, sans-serif',
  width: '100%',
  lineHeight: 1.2,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
}))

const displayValue = computed(() => {
  if (props.previewMode) return store.getMockValue(props.element.key)
  return props.element.label || props.element.key
})

const qrValue = computed(() => {
  if (props.previewMode) return store.getMockValue(props.element.key)
  return 'preview-123'
})

async function renderQR() {
  if (props.element.type !== 'qr' || !qrCanvas.value) return
  await nextTick()
  try {
    await QRCode.toCanvas(qrCanvas.value, qrValue.value, {
      width: qrSize.value || 128,
      margin: 1,
      color: { dark: '#000000', light: '#ffffff' },
    })
  } catch (e) {
    console.warn('QR render error', e)
  }
}

watch([qrValue, qrSize, qrCanvas], renderQR)
onMounted(renderQR)

// ── Unified pointer helper ──────────────────────────────────────────────────
function getXY(e) {
  if (e.touches && e.touches.length) return { x: e.touches[0].clientX, y: e.touches[0].clientY }
  return { x: e.clientX, y: e.clientY }
}

// ── Drag ────────────────────────────────────────────────────────────────────
const dragging = ref(false)
const dragStart = ref({ mx: 0, my: 0, ex: 0, ey: 0 })

function onMouseDown(e) {
  if (props.previewMode) return
  emit('select', props.element.id)
  if (!e.touches && e.button !== 0) return
  e.preventDefault()

  const { x, y } = getXY(e)
  dragging.value = true
  dragStart.value = { mx: x, my: y, ex: pxX.value, ey: pxY.value }

  window.addEventListener('mousemove', onDragMove)
  window.addEventListener('mouseup', onDragEnd)
  window.addEventListener('touchmove', onDragMove, { passive: false })
  window.addEventListener('touchend', onDragEnd)
}

function onDragMove(e) {
  if (!dragging.value) return
  if (e.cancelable) e.preventDefault()
  const { x, y } = getXY(e)
  const dx = x - dragStart.value.mx
  const dy = y - dragStart.value.my
  const newX = Math.max(0, Math.min(dragStart.value.ex + dx, props.containerWidth - pxW.value))
  const newY = Math.max(0, Math.min(dragStart.value.ey + dy, props.containerHeight - pxH.value))
  emit('update', {
    x: newX / props.containerWidth,
    y: newY / props.containerHeight,
  })
}

function onDragEnd() {
  dragging.value = false
  window.removeEventListener('mousemove', onDragMove)
  window.removeEventListener('mouseup', onDragEnd)
  window.removeEventListener('touchmove', onDragMove)
  window.removeEventListener('touchend', onDragEnd)
}

// ── Resize ──────────────────────────────────────────────────────────────────
const resizing = ref(false)
const resizeState = ref({})

const handles = computed(() => {
  const isMobile = window.innerWidth <= 768
  const corners = [
    { dir: 'se', style: { bottom: '-9px', right: '-9px' } },
    { dir: 'sw', style: { bottom: '-9px', left: '-9px' } },
    { dir: 'ne', style: { top: '-9px', right: '-9px' } },
    { dir: 'nw', style: { top: '-9px', left: '-9px' } },
  ]
  if (isMobile) return corners
  return [
    ...corners,
    { dir: 'e', style: { top: '50%', right: '-9px', transform: 'translateY(-50%)' } },
    { dir: 'w', style: { top: '50%', left: '-9px', transform: 'translateY(-50%)' } },
    { dir: 's', style: { bottom: '-9px', left: '50%', transform: 'translateX(-50%)' } },
    { dir: 'n', style: { top: '-9px', left: '50%', transform: 'translateX(-50%)' } },
  ]
})

function onResizeStart(e, dir) {
  e.preventDefault()
  e.stopPropagation()
  const { x, y } = getXY(e)
  resizing.value = true
  resizeState.value = {
    dir, mx: x, my: y,
    ox: pxX.value, oy: pxY.value,
    ow: pxW.value, oh: pxH.value,
  }
  window.addEventListener('mousemove', onResizeMove)
  window.addEventListener('mouseup', onResizeEnd)
  window.addEventListener('touchmove', onResizeMove, { passive: false })
  window.addEventListener('touchend', onResizeEnd)
}

function onResizeMove(e) {
  if (!resizing.value) return
  if (e.cancelable) e.preventDefault()
  const { x, y } = getXY(e)
  const { dir, mx, my, ox, oy, ow, oh } = resizeState.value
  const dx = x - mx
  const dy = y - my
  const MIN = 30
  let nx = ox, ny = oy, nw = ow, nh = oh
  if (dir.includes('e')) nw = Math.max(MIN, ow + dx)
  if (dir.includes('s')) nh = Math.max(MIN, oh + dy)
  if (dir.includes('w')) { nw = Math.max(MIN, ow - dx); nx = ox + ow - nw }
  if (dir.includes('n')) { nh = Math.max(MIN, oh - dy); ny = oy + oh - nh }
  emit('update', {
    x: nx / props.containerWidth,
    y: ny / props.containerHeight,
    width: nw / props.containerWidth,
    height: nh / props.containerHeight,
  })
}

function onResizeEnd() {
  resizing.value = false
  window.removeEventListener('mousemove', onResizeMove)
  window.removeEventListener('mouseup', onResizeEnd)
  window.removeEventListener('touchmove', onResizeMove)
  window.removeEventListener('touchend', onResizeEnd)
}

onUnmounted(() => {
  onDragEnd()
  onResizeEnd()
})
</script>

<style scoped>
.draggable-wrapper {
  position: absolute;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
}

.element-content {
  width: 100%;
  height: 100%;
  overflow: hidden;
  display: flex;
  align-items: center;
}

.resize-handle {
  position: absolute;
  width: 18px;
  height: 18px;
  background: #e8ff5a;
  border: 3px solid #0a0a0f;
  border-radius: 4px;
  z-index: 200;
  touch-action: none;
  cursor: crosshair;
  box-shadow: 0 0 0 2px #e8ff5a, 0 0 0 4px rgba(0,0,0,0.8), 0 4px 12px rgba(0,0,0,0.5);
  transition: transform 0.1s;
}
.resize-handle:hover {
  transform: scale(1.4);
}

@media (max-width: 768px) {
  .resize-handle {
    width: 28px;
    height: 28px;
    border-radius: 6px;
  }
}

.element-label {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  background: #e8ff5a;
  color: #0a0a0f;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 3px;
  white-space: nowrap;
  font-family: 'JetBrains Mono', monospace;
  pointer-events: none;
  z-index: 300;
}
</style>
