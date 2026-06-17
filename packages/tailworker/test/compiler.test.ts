import { describe, it, expect } from 'vitest'
import { buildGlobalCss, splitDocument } from '../src/compiler.js'

const THEME = ':root { --color-red: red; }'
const PREFLIGHT = '*, ::before, ::after { box-sizing: border-box; }'

describe('buildGlobalCss', () => {
  it('establishes layer order', () => {
    expect(buildGlobalCss('', THEME, PREFLIGHT)).toContain(
      '@layer theme, base, components, utilities;',
    )
  })

  it('wraps theme in @layer theme', () => {
    const css = buildGlobalCss('', THEME, PREFLIGHT)
    expect(css).toContain('@layer theme {\n' + THEME + '\n}')
  })

  it('wraps preflight in @layer base', () => {
    const css = buildGlobalCss('', THEME, PREFLIGHT)
    expect(css).toContain('@layer base {\n' + PREFLIGHT + '\n}')
  })

  it('converts @theme to :root, :host in theme css', () => {
    const css = buildGlobalCss('', '@theme default { --color-red: red; }', '')
    expect(css).toContain(':root, :host {')
  })

  it('appends user css in a second @layer theme block', () => {
    const css = buildGlobalCss('@theme { --color-brand: blue; }', THEME, PREFLIGHT)
    expect(css).toContain('@layer theme {\n:root, :host {')
    const matches = css.match(/@layer theme \{/g)
    expect(matches).toHaveLength(2)
  })

  it('skips the user css block when empty', () => {
    const css = buildGlobalCss('   ', THEME, PREFLIGHT)
    const matches = css.match(/@layer theme \{/g)
    expect(matches).toHaveLength(1)
  })
})

describe('splitDocument', () => {
  it('returns empty string when no utilities layer present', () => {
    expect(splitDocument('@layer theme { :root {} }')).toBe('')
  })

  it('returns the utilities layer and everything after it', () => {
    const input = '@layer theme { :root {} }\n@layer utilities {\n.foo { color: red; }\n}'
    expect(splitDocument(input)).toBe('@layer utilities {\n.foo { color: red; }\n}')
  })

  it('returns the last utilities layer when multiple exist', () => {
    const input = '@layer utilities {\n.first {}\n}\n@layer utilities {\n.second {}\n}'
    expect(splitDocument(input)).toBe('@layer utilities {\n.second {}\n}')
  })
})
