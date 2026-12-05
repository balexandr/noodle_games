// House rules from the project owner: no em-dashes and no purple/indigo/violet
// anywhere in shipped source.
import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const ROOT = join(import.meta.dirname, '..', '..')
const EM_DASH = '—'
// Tailwind purple/violet/indigo palette plus the old Chain Link brand color.
const PURPLES = [
  '#faf5ff', '#f3e8ff', '#e9d5ff', '#d8b4fe', '#c084fc', '#a855f7', '#9333ea', '#7e22ce', '#6b21a8',
  '#f5f3ff', '#ede9fe', '#ddd6fe', '#c4b5fd', '#a78bfa', '#8b5cf6', '#7c3aed', '#6d28d9', '#5b21b6',
  '#eef2ff', '#e0e7ff', '#c7d2fe', '#a5b4fc', '#818cf8', '#6366f1', '#4f46e5', '#4338ca', '#3730a3',
]

function sourceFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return name === 'test' ? [] : sourceFiles(path)
    return /\.(jsx?|css|mjs)$/.test(name) ? [path] : []
  })
}

const files = [
  ...sourceFiles(join(ROOT, 'src')),
  ...sourceFiles(join(ROOT, 'scripts')),
  join(ROOT, 'index.html'),
  join(ROOT, 'public', 'manifest.json'),
]

describe('house style rules', () => {
  it.each(files.map((f) => [relative(ROOT, f), f]))('%s has no em-dash or purple', (_name, file) => {
    const text = readFileSync(file, 'utf8')
    expect(text.includes(EM_DASH)).toBe(false)
    const lower = text.toLowerCase()
    for (const hex of PURPLES) expect(lower).not.toContain(hex)
    expect(lower).not.toMatch(/\b(purple|violet|indigo)\b/)
  })
})
