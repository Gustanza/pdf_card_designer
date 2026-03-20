import * as pdfjsLib from 'pdfjs-dist'

// Use local worker
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString()

export async function loadPDF(source) {
  let arrayBuffer
  if (typeof source === 'string') {
    // It's a URL
    const response = await fetch(source)
    arrayBuffer = await response.arrayBuffer()
  } else {
    // It's a File object
    arrayBuffer = await source.arrayBuffer()
  }
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer })
  const pdf = await loadingTask.promise
  return pdf
}

export async function renderPage(pdf, pageNum, scale = 2) {
  const page = await pdf.getPage(pageNum)
  const viewport = page.getViewport({ scale })

  const canvas = document.createElement('canvas')
  canvas.width = viewport.width
  canvas.height = viewport.height

  const context = canvas.getContext('2d')
  await page.render({ canvasContext: context, viewport }).promise

  const naturalViewport = page.getViewport({ scale: 1 })

  return {
    canvas,
    dataUrl: canvas.toDataURL('image/png'),
    width: naturalViewport.width,
    height: naturalViewport.height,
    renderWidth: viewport.width,
    renderHeight: viewport.height,
  }
}

export async function extractAllPages(pdf) {
  const pages = []
  for (let i = 1; i <= pdf.numPages; i++) {
    const result = await renderPage(pdf, i, 2)
    pages.push(result)
  }
  return pages
}
