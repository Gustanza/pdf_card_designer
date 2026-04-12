import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useTemplateStore = defineStore('template', () => {
  const background = ref({ file: null, url: null })
  const pages = ref([])
  const renderedPages = ref([])
  const selectedElementId = ref(null)
  const currentPage = ref(0)
  const previewMode = ref(false)
  const zoom = ref(0.15)
  const loading = ref(false)
  const loadingMessage = ref('')

  const mockData = {
    full_name: 'Jane Doe',
    ticket_type: 'VIP',
    pass_code: 'A4X-991',
    qr_code: 'https://example.com/ticket/TKT-2024-001',
    label: 'General Admission',
    name: 'Jane Doe',
    email: 'jane.doe@example.com',
    attendee_name: 'Jane Doe',
    ticket_id: 'TKT-2024-001',
    seat: 'A12',
    event: 'Tech Summit 2024',
    custom_text: 'Sample Text',
  }

  const selectedElement = computed(() => {
    if (!selectedElementId.value) return null
    for (const page of pages.value) {
      const el = page.elements.find(e => e.id === selectedElementId.value)
      if (el) return el
    }
    return null
  })

  const currentPageData = computed(() => pages.value[currentPage.value] || null)

  function setPDF(file, url, pagesData, rendered) {
    background.value = { file, url }
    pages.value = pagesData.map((p, i) => ({
      pageNumber: i + 1,
      width: p.width,
      height: p.height,
      elements: []
    }))
    renderedPages.value = rendered || pagesData
    currentPage.value = 0
    selectedElementId.value = null
  }

  function setLoading(val, msg = '') {
    loading.value = val
    loadingMessage.value = msg
  }

  function addElement(pageIndex, element) {
    if (pages.value[pageIndex]) {
      pages.value[pageIndex].elements.push(element)
      selectedElementId.value = element.id
    }
  }

  function updateElement(id, updates) {
    for (const page of pages.value) {
      const idx = page.elements.findIndex(e => e.id === id)
      if (idx !== -1) {
        page.elements[idx] = { ...page.elements[idx], ...updates }
        return
      }
    }
  }

  function removeElement(id) {
    for (const page of pages.value) {
      const idx = page.elements.findIndex(e => e.id === id)
      if (idx !== -1) {
        page.elements.splice(idx, 1)
        if (selectedElementId.value === id) selectedElementId.value = null
        return
      }
    }
  }

  function duplicateElement(id) {
    for (const page of pages.value) {
      const el = page.elements.find(e => e.id === id)
      if (el) {
        const newEl = {
          ...JSON.parse(JSON.stringify(el)),
          id: crypto.randomUUID(),
          x: Math.min(el.x + 0.02, 0.9),
          y: Math.min(el.y + 0.02, 0.9),
        }
        page.elements.push(newEl)
        selectedElementId.value = newEl.id
        return
      }
    }
  }

  function selectElement(id) {
    selectedElementId.value = id
  }

  function clearSelection() {
    selectedElementId.value = null
  }

  function setPage(index) {
    currentPage.value = index
    selectedElementId.value = null
  }

  function togglePreview() {
    previewMode.value = !previewMode.value
  }

  function setZoom(val) {
    zoom.value = Math.min(5, +val)
  }

  function getMockValue(key) {
    return mockData[key] || key
  }

  function exportTemplate() {
    return {
      background: background.value.file?.name || 'background.pdf',
      pages: pages.value.map(p => ({
        pageNumber: p.pageNumber,
        width: p.width,
        height: p.height,
        elements: p.elements.map(e => {
          const { ...rest } = e
          return rest
        })
      }))
    }
  }

  function setTemplate(templateData) {
    if (!templateData.pages) return
    pages.value = templateData.pages.map(p => ({
      pageNumber: p.pageNumber,
      width: p.width,
      height: p.height,
      elements: [...p.elements]
    }))
  }

  function reset() {
    background.value = { file: null, url: null }
    pages.value = []
    renderedPages.value = []
    selectedElementId.value = null
    currentPage.value = 0
    previewMode.value = false
    zoom.value = 0.25
    loading.value = false
    loadingMessage.value = ''
  }

  return {
    background, pages, renderedPages, selectedElementId, selectedElement,
    currentPage, currentPageData, previewMode, zoom, loading, loadingMessage,
    setPDF, setLoading, addElement, updateElement, removeElement, duplicateElement,
    selectElement, clearSelection, setPage, togglePreview, setZoom,
    getMockValue, exportTemplate, reset, setTemplate
  }
})
