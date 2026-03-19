# CardForge — PDF Template Designer

A visual PDF-based card/badge template editor built with Vue 3 + Vite. Upload a PDF, place dynamic text and QR fields on top of it, and export a structured JSON template for backend-driven personalized card generation.

---

## Tech Stack

- **Vue 3** (Composition API)
- **Vite**
- **Pinia** (state management)
- **pdfjs-dist** (PDF rendering)
- **qrcode** (QR code generation)
- **TailwindCSS** (styling)

---

## Getting Started

```bash
npm install
npm run dev
```

Then open `http://localhost:5173`.

---

## How to Use

1. **Upload PDF** — click "Upload PDF" in the left toolbar, or drag & drop onto the canvas
2. **Add elements** — click "Text Field" or "QR Code" to add elements to the current page
3. **Position elements** — drag to move, drag corner/edge handles to resize
4. **Edit properties** — select an element and use the right panel to set key, label, font, color, alignment
5. **Preview** — toggle "Preview Mode" to see mock data filled in
6. **Export** — click "Export JSON" to download the template

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Delete` | Delete selected element |
| `D` | Duplicate selected element |
| `Ctrl + Scroll` | Zoom in/out |

---

## Template JSON Structure

```json
{
  "background": "card.pdf",
  "pages": [
    {
      "pageNumber": 1,
      "width": 595,
      "height": 842,
      "elements": [
        {
          "id": "abc123",
          "type": "text",
          "key": "attendee_name",
          "label": "Attendee Name",
          "x": 0.1,
          "y": 0.2,
          "width": 0.4,
          "height": 0.06,
          "fontSize": 18,
          "fontWeight": "bold",
          "align": "left",
          "color": "#000000"
        },
        {
          "id": "def456",
          "type": "qr",
          "key": "ticket_id",
          "label": "Ticket QR",
          "x": 0.7,
          "y": 0.1,
          "width": 0.2,
          "height": 0.2,
          "size": 256
        }
      ]
    }
  ]
}
```

All positions and dimensions are stored as **percentages (0–1)** relative to each page, making them resolution-independent.

---

## Project Structure

```
src/
├── components/
│   ├── DraggableElement.vue   # Individual draggable/resizable element
│   ├── OverlayLayer.vue       # Per-page element overlay + snap guides
│   ├── PdfCanvas.vue          # Renders PDF pages + overlays
│   ├── SidePanel.vue          # Properties editor
│   └── Toolbar.vue            # Left sidebar with tools & actions
├── stores/
│   └── templateStore.js       # Pinia store — single source of truth
├── utils/
│   ├── elementFactory.js      # Element constructors
│   ├── pdf.js                 # pdfjs-dist helpers
│   └── usePdfLoader.js        # Composable for PDF upload flow
└── views/
    └── DesignerView.vue       # Main canvas area
```

---

## Backend Integration

The exported JSON template can be used by any backend service to:

1. Load the original PDF as background
2. Iterate `pages[n].elements`
3. For each element, look up `element.key` in your data source
4. Render text/QR at the percentage-based position scaled to actual PDF dimensions
5. Output a personalized card per attendee

---

## Design Decisions

- **No canvas-as-truth**: The PDF is rendered as a visual background only. All layout data lives in Pinia as structured JSON.
- **Percentage coordinates**: All positions/sizes are stored as fractions (0–1) so they scale correctly regardless of render resolution.
- **Snap-to-center guides**: When dragging elements near the horizontal/vertical center of a page, they snap and a guide line appears.
