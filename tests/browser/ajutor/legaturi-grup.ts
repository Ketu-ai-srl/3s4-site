/**
 * Legaturile spre grupul partenerului, in HTML-ul SERVIT (felia 168, decizia Marian 30.12.2026): randul reprezentantului
 * din subsol, pe fiecare pagina a editiilor, si numele partenerului din fraza despre hartie, numai pe startul romanesc.
 * Detector comun celor doua probe de acceptanta (3s.md si 3s.com.ro).
 */

export const RAND_REPREZENTANT = {
  ro: 'Adria Doc Management, reprezentantul unic al 3S în România',
  en: 'Adria Doc Management, the sole representative of 3S in Romania',
} as const

/** Ancora exacta: adresa intreaga, textul intreg, fara `nofollow` (legatura trebuie sa poata fi urmata). */
function areAncora(html: string, href: string, text: string): boolean {
  return [...html.matchAll(/<a\b([^>]*)>([^<]*)<\/a>/g)].some(
    ([, atribute, continut]) => continut === text && atribute.includes(' href="' + href + '"') && !atribute.includes('nofollow'),
  )
}

export function problemeLegaturiGrup(html: string, limba: 'ro' | 'en', startRo: boolean): string[] {
  const probleme: string[] = []
  const subsol = /<footer\b[\s\S]*?<\/footer>/.exec(html)?.[0] ?? ''
  const rand = /<p data-reprezentant="">([\s\S]*?)<\/p>/.exec(subsol)?.[1] ?? ''
  const text = rand.replace(/<[^>]+>/g, '')
  if (text !== RAND_REPREZENTANT[limba]) probleme.push('randul reprezentantului: "' + text + '"')
  if (!areAncora(rand, 'https://adriadoc.com/', 'Adria Doc Management')) probleme.push('fara legatura reprezentantului')
  if (startRo && !areAncora(html, 'https://adriaarhivare.ro/', 'Adria Arhivare')) probleme.push('fara legatura partenerului')
  return probleme
}

/** Martorii detectorului, pe HTML asamblat: intoarce ce nu s-a comportat cum trebuie (goala = detectorul e bun). */
export function martoriLegaturiGrup(): string[] {
  const pagina = (o: { rel?: string; href?: string; partener?: string; subsol?: boolean }) =>
    '<main>' + (o.partener ?? '<a href="https://adriaarhivare.ro/">Adria Arhivare</a>') + '</main>' +
    (o.subsol === false ? '' : '<footer><p data-reprezentant=""><a' + (o.rel ?? '') + ' href="' + (o.href ?? 'https://adriadoc.com/') +
      '">Adria Doc Management</a>, reprezentantul unic al 3S în România</p></footer>')
  const gresite: string[] = []
  if (problemeLegaturiGrup(pagina({}), 'ro', true).length > 0) gresite.push('NEGATIV: pagina corecta acuzata')
  const defecte: [string, string, 'ro' | 'en'][] = [
    ['subsol lipsa', pagina({ subsol: false }), 'ro'],
    ['nofollow', pagina({ rel: ' rel="nofollow"' }), 'ro'],
    ['alta adresa', pagina({ href: 'https://adriadoc.com/alta' }), 'ro'],
    ['partener nelegat', pagina({ partener: 'Adria Arhivare' }), 'ro'],
    ['alta limba', pagina({}), 'en'],
  ]
  for (const [nume, html, limba] of defecte) if (problemeLegaturiGrup(html, limba, true).length === 0) gresite.push('POZITIV scapat: ' + nume)
  return gresite
}
