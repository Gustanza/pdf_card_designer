import { useTemplateStore } from '../stores/templateStore'
import { loadPDF, extractAllPages } from './pdf'

export function usePdfLoader() {
  const store = useTemplateStore()

  async function loadFile(source) {
    if (!source) return
    store.setLoading(true, 'Reading PDF…')
    try {
      const isUrl = typeof source === 'string'
      const url = isUrl ? source : URL.createObjectURL(source)

      const pdf = await loadPDF(source)
      store.setLoading(true, `Rendering ${pdf.numPages} page${pdf.numPages > 1 ? 's' : ''}…`)
      const pages = await extractAllPages(pdf)
      store.setPDF(source, url, pages, pages)
    } catch (err) {
      console.error('PDF load error', err)
      alert('Failed to load PDF. Please try a different file.')
    } finally {
      store.setLoading(false)
    }
  }

  return { loadFile }
}
