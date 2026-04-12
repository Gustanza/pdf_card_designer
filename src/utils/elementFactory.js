export const FONTS = [
  { label: 'Inter',               value: 'Inter, sans-serif',                      category: 'Sans' },
  { label: 'Roboto',              value: 'Roboto, sans-serif',                     category: 'Sans' },
  { label: 'Open Sans',           value: '"Open Sans", sans-serif',                category: 'Sans' },
  { label: 'Lato',                value: 'Lato, sans-serif',                       category: 'Sans' },
  { label: 'Montserrat',          value: 'Montserrat, sans-serif',                 category: 'Sans' },
  { label: 'Raleway',             value: 'Raleway, sans-serif',                    category: 'Sans' },
  { label: 'Poppins',             value: 'Poppins, sans-serif',                    category: 'Sans' },
  { label: 'Playfair Display',    value: '"Playfair Display", serif',              category: 'Serif' },
  { label: 'Merriweather',        value: 'Merriweather, serif',                    category: 'Serif' },
  { label: 'EB Garamond',         value: '"EB Garamond", serif',                   category: 'Serif' },
  { label: 'Cormorant',           value: '"Cormorant Garamond", serif',            category: 'Serif' },
  { label: 'Libre Baskerville',   value: '"Libre Baskerville", serif',             category: 'Serif' },
  { label: 'Dancing Script',      value: '"Dancing Script", cursive',              category: 'Script' },
  { label: 'Great Vibes',         value: '"Great Vibes", cursive',                 category: 'Script' },
  { label: 'Pacifico',            value: 'Pacifico, cursive',                      category: 'Script' },
  { label: 'Sacramento',          value: 'Sacramento, cursive',                    category: 'Script' },
  { label: 'Satisfy',             value: 'Satisfy, cursive',                       category: 'Script' },
  { label: 'Caveat',              value: 'Caveat, cursive',                        category: 'Script' },
  { label: 'Oswald',              value: 'Oswald, sans-serif',                     category: 'Display' },
  { label: 'Bebas Neue',          value: '"Bebas Neue", sans-serif',               category: 'Display' },
  { label: 'Anton',               value: 'Anton, sans-serif',                      category: 'Display' },
  { label: 'Righteous',           value: 'Righteous, sans-serif',                  category: 'Display' },
  { label: 'Architects Daughter', value: '"Architects Daughter", cursive',         category: 'Handwriting' },
  { label: 'Special Elite',       value: '"Special Elite", cursive',               category: 'Handwriting' },
  { label: 'Courier Prime',       value: '"Courier Prime", monospace',             category: 'Mono' },
]

export const PREDEFINED_ELEMENTS = [
  {
    id: 'full-name',
    label: 'Full Name',
    key: 'full_name',
    type: 'text',
    icon: 'person',
    defaults: { fontSize: 80, fontWeight: '600', align: 'left', color: '#000000', fontFamily: 'Inter, sans-serif' },
  },
  {
    id: 'ticket-type',
    label: 'Ticket Type',
    key: 'ticket_type',
    type: 'text',
    icon: 'tag',
    defaults: { fontSize: 80, fontWeight: 'normal', align: 'left', color: '#000000', fontFamily: 'Inter, sans-serif' },
  },
  {
    id: 'pass-code',
    label: 'Pass Code',
    key: 'pass_code',
    type: 'text',
    icon: 'hash',
    defaults: { fontSize: 80, fontWeight: '600', align: 'center', color: '#000000', fontFamily: '"Courier Prime", monospace' },
  },
  {
    id: 'label',
    label: 'Label',
    key: 'label',
    type: 'text',
    icon: 'label',
    defaults: { fontSize: 60, fontWeight: 'normal', align: 'left', color: '#000000', fontFamily: 'Inter, sans-serif' },
  },
  {
    id: 'qr-code',
    label: 'QR Code',
    key: 'qr_code',
    type: 'qr',
    icon: 'qr',
    defaults: { size: 256 },
  },
]

export function createPredefinedElement(predefId) {
  const def = PREDEFINED_ELEMENTS.find(p => p.id === predefId)
  if (!def) return null
  const base = {
    id: crypto.randomUUID(),
    predefinedId: predefId,
    label: def.label,
    key: def.key,
    type: def.type,
    x: 0.1,
    y: 0.1,
  }
  if (def.type === 'text') {
    return { ...base, width: 0.35, height: 0.12, ...def.defaults }
  } else {
    return { ...base, width: 0.15, height: 0.15, ...def.defaults }
  }
}

export function createTextElement(overrides = {}) {
  return {
    id: crypto.randomUUID(),
    type: 'text',
    key: 'custom_text',
    label: 'Text Field',
    x: 0.1,
    y: 0.1,
    width: 0.3,
    height: 0.12,
    fontSize: 80,
    fontWeight: 'normal',
    fontFamily: 'Inter, sans-serif',
    align: 'left',
    color: '#000000',
    ...overrides,
  }
}

export function createQRElement(overrides = {}) {
  return {
    id: crypto.randomUUID(),
    type: 'qr',
    key: 'qr_code',
    label: 'QR Code',
    x: 0.1,
    y: 0.1,
    width: 0.15,
    height: 0.15,
    size: 128,
    ...overrides,
  }
}
