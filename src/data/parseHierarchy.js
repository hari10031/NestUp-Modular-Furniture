const REQUIRED = ['LenX', 'LenY', 'LenZ', 'X', 'Y', 'Z']

const DEFAULT_PLANK_COLORS = ['#ef6c00', '#8d6e63', '#00796b', '#5e35b1', '#c62828', '#2e7d32']

function pushWarning(diagnostics, message) {
  diagnostics.warnings.push(message)
  console.warn(`[HierarchyParser] ${message}`)
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value)
}

function validatePart(source, key, diagnostics, parentName) {
  const missing = REQUIRED.filter((field) => !isFiniteNumber(source?.[field]))
  if (missing.length > 0) {
    diagnostics.errors.push(
      `${key}: missing or invalid numeric fields (${missing.join(', ')})${parentName ? ` under ${parentName}` : ''}.`,
    )
    return null
  }

  const dims = [source.LenX, source.LenY, source.LenZ]
  if (dims.some((d) => d < 0)) {
    diagnostics.errors.push(`${key}: negative dimensions are not allowed.`)
    return null
  }

  if (dims.some((d) => d === 0)) {
    pushWarning(diagnostics, `${key}: zero dimension detected; skipped.`)
    return null
  }

  return {
    id: key,
    dimensions: [source.LenX, source.LenY, source.LenZ],
    origin: [source.X, source.Y, source.Z],
    center: [source.X + source.LenX / 2, source.Y + source.LenY / 2, source.Z + source.LenZ / 2],
  }
}

function createBounds(center, dimensions) {
  const [cx, cy, cz] = center
  const [sx, sy, sz] = dimensions
  return {
    minX: cx - sx / 2,
    maxX: cx + sx / 2,
    minY: cy - sy / 2,
    maxY: cy + sy / 2,
    minZ: cz - sz / 2,
    maxZ: cz + sz / 2,
  }
}

function intersects(a, b) {
  return (
    a.minX < b.maxX &&
    a.maxX > b.minX &&
    a.minY < b.maxY &&
    a.maxY > b.minY &&
    a.minZ < b.maxZ &&
    a.maxZ > b.minZ
  )
}

function detectPlankOverlaps(model, diagnostics) {
  const cabinet = model.cabinet
  if (!cabinet || cabinet.planks.length < 2) return

  const boxes = cabinet.planks.map((plank) => {
    const worldPos = [
      model.wall.origin[0] + model.cabinet.origin[0] + plank.center[0],
      model.wall.origin[1] + model.cabinet.origin[1] + plank.center[1],
      model.wall.origin[2] + model.cabinet.origin[2] + plank.center[2],
    ]
    return { id: plank.id, bounds: createBounds(worldPos, plank.dimensions) }
  })

  for (let i = 0; i < boxes.length; i += 1) {
    for (let j = i + 1; j < boxes.length; j += 1) {
      if (intersects(boxes[i].bounds, boxes[j].bounds)) {
        pushWarning(diagnostics, `Overlap detected between ${boxes[i].id} and ${boxes[j].id}.`)
      }
    }
  }
}

export function parseHierarchyData(raw) {
  const diagnostics = { errors: [], warnings: [] }
  if (!raw || typeof raw !== 'object') {
    return { model: null, diagnostics, error: 'Data root is missing or invalid.' }
  }

  const wall = validatePart(raw.wall, 'wall', diagnostics)
  const cabinet = validatePart(raw.cabinet, 'cabinet', diagnostics, 'wall')

  if (!Array.isArray(raw.planks)) {
    diagnostics.errors.push('planks: expected an array.')
  }

  const parsedPlanks = Array.isArray(raw.planks)
    ? raw.planks
      .map((plank, index) => validatePart(plank, `plank-${index + 1}`, diagnostics, 'cabinet'))
      .filter(Boolean)
      .map((plank, index) => ({
        ...plank,
        color: DEFAULT_PLANK_COLORS[index % DEFAULT_PLANK_COLORS.length],
      }))
    : []

  if (!wall || !cabinet) {
    return { model: null, diagnostics, error: 'Fatal parse error: wall/cabinet is invalid.' }
  }

  const model = {
    wall: { ...wall, name: 'Wall', color: '#90a4ae' },
    cabinet: { ...cabinet, name: 'Cabinet', color: '#b08968', planks: parsedPlanks },
  }

  if (parsedPlanks.length === 0) {
    pushWarning(diagnostics, 'No valid planks found to render.')
  }

  detectPlankOverlaps(model, diagnostics)

  return { model, diagnostics, error: null }
}

function parseCsvNumber(value) {
  if (value === undefined || value === null) return NaN
  const cleaned = String(value).trim().replace(/mm$/i, '')
  const parsed = Number(cleaned)
  return Number.isFinite(parsed) ? parsed : NaN
}

export function parseCsvHierarchy(csvText) {
  const diagnostics = { errors: [], warnings: [] }
  if (!csvText || typeof csvText !== 'string') {
    return { model: null, diagnostics, error: 'CSV content is empty.' }
  }

  const rows = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)

  if (rows.length < 2) {
    return { model: null, diagnostics, error: 'CSV must contain header and at least one data row.' }
  }

  const header = rows[0].split(',').map((h) => h.trim())
  const requiredHeaders = ['Level', ...REQUIRED]
  const missingHeaders = requiredHeaders.filter((h) => !header.includes(h))
  if (missingHeaders.length > 0) {
    return { model: null, diagnostics, error: `CSV missing headers: ${missingHeaders.join(', ')}.` }
  }

  const idx = Object.fromEntries(header.map((name, i) => [name, i]))
  const hasEntityName = header.includes('Entity Name')
  const hasPlankId = header.includes('plank_id')
  const raw = { wall: null, cabinet: null, planks: [], wallMeta: null, cabinetMeta: null }

  for (let i = 1; i < rows.length; i += 1) {
    const cols = rows[i].split(',').map((c) => c.trim())
    const level = cols[idx.Level]
    const part = {
      LenX: parseCsvNumber(cols[idx.LenX]),
      LenY: parseCsvNumber(cols[idx.LenY]),
      LenZ: parseCsvNumber(cols[idx.LenZ]),
      X: parseCsvNumber(cols[idx.X]),
      Y: parseCsvNumber(cols[idx.Y]),
      Z: parseCsvNumber(cols[idx.Z]),
    }
    const entityName = hasEntityName ? (cols[idx['Entity Name']] || '') : ''
    const plankId = hasPlankId ? (cols[idx.plank_id] || '') : ''

    if (level === '0') {
      raw.wall = part
      raw.wallMeta = { entityName }
    } else if (level === '1') {
      raw.cabinet = part
      raw.cabinetMeta = { entityName }
    } else if (level === '2') {
      raw.planks.push({ ...part, _meta: { entityName, plankId } })
    } else {
      diagnostics.warnings.push(`Row ${i + 1}: unsupported Level "${level}" skipped.`)
    }
  }

  if (!raw.wall) diagnostics.errors.push('CSV missing Level 0 wall row.')
  if (!raw.cabinet) diagnostics.errors.push('CSV missing Level 1 cabinet row.')
  if (raw.planks.length === 0) diagnostics.warnings.push('CSV has no Level 2 plank rows.')

  const parsed = parseHierarchyData({
    wall: raw.wall,
    cabinet: raw.cabinet,
    planks: raw.planks,
  })

  // Apply Entity Name and plank_id metadata to the parsed model
  if (parsed.model) {
    if (raw.wallMeta?.entityName) parsed.model.wall.name = raw.wallMeta.entityName
    if (raw.cabinetMeta?.entityName) parsed.model.cabinet.name = raw.cabinetMeta.entityName
    parsed.model.cabinet.planks = parsed.model.cabinet.planks.map((plank, i) => {
      const meta = raw.planks[i]?._meta
      if (!meta) return plank
      return {
        ...plank,
        id: meta.plankId ? `plank-${meta.plankId}` : plank.id,
        name: meta.entityName || plank.name || plank.id,
      }
    })
  }

  return {
    model: parsed.model,
    diagnostics: {
      errors: [...diagnostics.errors, ...parsed.diagnostics.errors],
      warnings: [...diagnostics.warnings, ...parsed.diagnostics.warnings],
    },
    error: diagnostics.errors.length > 0 ? diagnostics.errors[0] : parsed.error,
  }
}

export function parseTabularHierarchy(columns, rows) {
  const diagnostics = { errors: [], warnings: [] }
  if (!Array.isArray(columns) || !Array.isArray(rows)) {
    return { model: null, diagnostics, error: 'Invalid tabular input.' }
  }

  const requiredHeaders = ['Level', ...REQUIRED]
  const missingHeaders = requiredHeaders.filter((h) => !columns.includes(h))
  if (missingHeaders.length > 0) {
    return { model: null, diagnostics, error: `Missing columns: ${missingHeaders.join(', ')}.` }
  }

  const idx = Object.fromEntries(columns.map((name, i) => [name, i]))
  const hasEntityName = columns.includes('Entity Name')
  const hasPlankId = columns.includes('plank_id')
  const raw = { wall: null, cabinet: null, planks: [] }

  rows.forEach((row, rowIndex) => {
    if (!Array.isArray(row)) {
      diagnostics.warnings.push(`Row ${rowIndex + 1}: invalid row skipped.`)
      return
    }
    const level = String(row[idx.Level] ?? '').trim()
    const part = {
      LenX: parseCsvNumber(row[idx.LenX]),
      LenY: parseCsvNumber(row[idx.LenY]),
      LenZ: parseCsvNumber(row[idx.LenZ]),
      X: parseCsvNumber(row[idx.X]),
      Y: parseCsvNumber(row[idx.Y]),
      Z: parseCsvNumber(row[idx.Z]),
    }
    const entityName = hasEntityName ? String(row[idx['Entity Name']] ?? '').trim() : ''
    const plankId = hasPlankId ? String(row[idx.plank_id] ?? '').trim() : ''

    if (level === '0') {
      raw.wall = part
      raw.wallMeta = { entityName }
    } else if (level === '1') {
      raw.cabinet = part
      raw.cabinetMeta = { entityName }
    } else if (level === '2') {
      raw.planks.push({
        ...part,
        _meta: { entityName, plankId },
      })
    } else {
      diagnostics.warnings.push(`Row ${rowIndex + 1}: unsupported Level "${level}" skipped.`)
    }
  })

  if (!raw.wall) diagnostics.errors.push('Input missing Level 0 wall row.')
  if (!raw.cabinet) diagnostics.errors.push('Input missing Level 1 cabinet row.')

  const parsed = parseHierarchyData({
    wall: raw.wall,
    cabinet: raw.cabinet,
    planks: raw.planks,
  })

  if (parsed.model) {
    if (raw.wallMeta?.entityName) parsed.model.wall.name = raw.wallMeta.entityName
    if (raw.cabinetMeta?.entityName) parsed.model.cabinet.name = raw.cabinetMeta.entityName
    parsed.model.cabinet.planks = parsed.model.cabinet.planks.map((plank, i) => {
      const meta = raw.planks[i]?._meta
      if (!meta) return plank
      return {
        ...plank,
        id: meta.plankId ? `plank-${meta.plankId}` : plank.id,
        name: meta.entityName || plank.name,
      }
    })
  }

  return {
    model: parsed.model,
    diagnostics: {
      errors: [...diagnostics.errors, ...parsed.diagnostics.errors],
      warnings: [...diagnostics.warnings, ...parsed.diagnostics.warnings],
    },
    error: diagnostics.errors.length > 0 ? diagnostics.errors[0] : parsed.error,
  }
}
