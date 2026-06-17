export function buildGlobalCss(userCss: string, themeCss: string, preflightCss: string): string {
  // Convert @theme default { ... } → plain :root, :host { ... }
  const fullTheme = themeCss.replace(/@theme[^{]*\{/, ':root, :host {')

  const parts = [
    '/*! tailwindcss — global (preflight + full theme) */',
    // Establish layer order so @layer utilities in the document sheet wins over base.
    '@layer theme, base, components, utilities;',
    '@layer theme {\n' + fullTheme + '\n}',
    '@layer base {\n' + preflightCss + '\n}',
  ]

  if (userCss.trim()) {
    // User @theme declarations become :root, :host blocks inside @layer theme.
    const converted = userCss.replace(/@theme[^{]*\{/g, ':root, :host {')
    parts.push('@layer theme {\n' + converted + '\n}')
  }

  return parts.join('\n')
}

// The document compiler output is: @layer theme{...} @layer utilities{...}
// We only want the utilities layer (+ any @layer properties nested within it).
export function splitDocument(fullCss: string): string {
  const idx = fullCss.lastIndexOf('\n@layer utilities {')
  return idx === -1 ? '' : fullCss.slice(idx + 1)
}
