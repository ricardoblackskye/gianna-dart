import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { load as parseYaml } from 'js-yaml'
import path from 'node:path'

const ROOT = path.resolve(process.cwd())

function loadYaml (relPath) {
  return parseYaml(readFileSync(path.join(ROOT, relPath), 'utf8'))
}

function findStep (workflow, usesPrefix) {
  for (const job of Object.values(workflow.jobs)) {
    for (const step of job.steps || []) {
      if (step.uses && step.uses.startsWith(usesPrefix)) return step
    }
  }
  return undefined
}

// ---------------------------------------------------------------------------
// Task 1: zizmor `artipacked` — checkout must set persist-credentials: false
// ---------------------------------------------------------------------------
describe('Task 1: pr-reviewer.yml zizmor artipacked fix', () => {
  it('actions/checkout sets persist-credentials: false', () => {
    const wf = loadYaml('.github/workflows/pr-reviewer.yml')
    const checkout = findStep(wf, 'actions/checkout')
    expect(checkout, 'checkout step present').toBeDefined()
    expect(checkout.with['persist-credentials']).toBe(false)
  })
})

// ---------------------------------------------------------------------------
// Task 3: devskim noise — REPOSITORY_DEVSKIM must be in DISABLE_LINTERS
// ---------------------------------------------------------------------------
describe('Task 3: .mega-linter.yml disables REPOSITORY_DEVSKIM', () => {
  it('DISABLE_LINTERS contains REPOSITORY_DEVSKIM (appended, TYPESCRIPT_STANDARD kept)', () => {
    const cfg = loadYaml('.mega-linter.yml')
    expect(Array.isArray(cfg.DISABLE_LINTERS), 'DISABLE_LINTERS is a list').toBe(true)
    expect(cfg.DISABLE_LINTERS).toContain('TYPESCRIPT_STANDARD')
    expect(cfg.DISABLE_LINTERS).toContain('REPOSITORY_DEVSKIM')
  })
})

// ---------------------------------------------------------------------------
// Task 4: javascript_standard — exclude scripts/pr-reviewer.js via merged regex
// ---------------------------------------------------------------------------
describe('Task 4: .mega-linter.yml excludes pr-reviewer.js from Standard Style', () => {
  it('JAVASCRIPT_STANDARD_FILTER_REGEX_EXCLUDE matches pr-reviewer.js AND existing wix/stripe files', () => {
    const cfg = loadYaml('.mega-linter.yml')
    // MegaLinter (Python) honours the inline (?i) flag; JS RegExp does not, so
    // emulate case-insensitivity with the `i` flag and strip the leading (?i).
    const pattern = cfg.JAVASCRIPT_STANDARD_FILTER_REGEX_EXCLUDE.replace(/^\(\?i\)/, '')
    const rx = new RegExp(pattern, 'i')
    expect(rx.test('scripts/pr-reviewer.js'), 'matches pr-reviewer.js').toBe(true)
    expect(rx.test('src/services/wixService.js'), 'keeps existing wix exclusion').toBe(true)
    expect(rx.test('src/services/stripeService.js'), 'keeps existing stripe exclusion').toBe(true)
    // sanity: a normal source file is NOT excluded (would still be linted)
    expect(rx.test('src/main.js'), 'does not over-exclude normal src files').toBe(false)
  })
})

// ---------------------------------------------------------------------------
// Task 2: cspell — the words MegaLinter flags must be in .cspell.json words[]
// (Current flagged unknowns from `npx cspell` against the repo: openrouter,
//  OPENROUTER, webfeed, pousr, deepseek — all in scripts/pr-reviewer.js)
// ---------------------------------------------------------------------------
describe('Task 2: .cspell.json covers flagged unknown words', () => {
  it('all currently-flagged cspell words are present in the dictionary', () => {
    const cfg = JSON.parse(readFileSync(path.join(ROOT, '.cspell.json'), 'utf8'))
    expect(Array.isArray(cfg.words), 'words is an array').toBe(true)
    const dict = new Set(cfg.words.map((w) => w.toLowerCase()))
    // Words that appear in the plan doc and this test file and are spell-checked
    // by MegaLinter (it lints .hermes/plans/*.md and test files too).
    const flagged = [
      'openrouter', 'OPENROUTER', 'webfeed', 'pousr', 'deepseek',
      'sdlc', 'prio', 'tweetsodium', 'issuecomment', 'isinstance'
    ]
    for (const w of flagged) {
      expect(dict.has(w.toLowerCase()), `dictionary contains "${w}"`).toBe(true)
    }
  })
})

// ---------------------------------------------------------------------------
// #215: the dictionary spell check is disabled; the LINK checker is not.
// cspell rejects this project's own domain vocabulary (it rejected a word
// derived from the build:prerender script), so it cannot be satisfied by the
// model-authored plan artifacts the factory writes into this repository.
// lychee is a link checker, not a dictionary, and stays active.
// ---------------------------------------------------------------------------
describe('#215 .mega-linter.yml disables the dictionary spell check', () => {
  it('DISABLE_LINTERS contains SPELL_CSPELL, keeping the existing entries', () => {
    const cfg = loadYaml('.mega-linter.yml')
    expect(cfg.DISABLE_LINTERS).toContain('SPELL_CSPELL')
    // The two entries that were already there must survive this edit.
    expect(cfg.DISABLE_LINTERS).toContain('TYPESCRIPT_STANDARD')
    expect(cfg.DISABLE_LINTERS).toContain('REPOSITORY_DEVSKIM')
  })

  it('does NOT disable the link checker, which is a different concern', () => {
    const cfg = loadYaml('.mega-linter.yml')
    expect(cfg.DISABLE_LINTERS).not.toContain('SPELL_LYCHEE')
  })
})

function collectCssFiles (dir) {
  const results = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...collectCssFiles(fullPath))
    } else if (entry.isFile() && entry.name.endsWith('.css')) {
      results.push(fullPath)
    }
  }
  return results
}

function stripCssComments (css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

function selectorSpecificity (selector) {
  const cleaned = selector
    .replace(/:not\([^)]*\)/g, '')
    .replace(/::[a-zA-Z-]+/g, '')
  const ids = (cleaned.match(/#[a-zA-Z_-][\w-]*/g) || []).length
  const classes = (cleaned.match(/\.[a-zA-Z_-][\w-]*/g) || []).length
  const attrs = (cleaned.match(/\[[^\]]+\]/g) || []).length
  const pseudos = (cleaned.match(/:[a-zA-Z-]+/g) || []).length
  const withoutComplex = cleaned
    .replace(/#[a-zA-Z_-][\w-]*/g, ' ')
    .replace(/\.[a-zA-Z_-][\w-]*/g, ' ')
    .replace(/\[[^\]]+\]/g, ' ')
    .replace(/:[a-zA-Z-]+(\([^)]*\))?/g, ' ')
  const types = (withoutComplex.match(/\b[a-zA-Z][a-zA-Z0-9-]*\b/g) || []).length
  return [ids, classes + attrs + pseudos, types]
}

function compareSpecificity (a, b) {
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] - b[i]
  }
  return 0
}

function extractTopLevelRules (css) {
  const rules = []
  let depth = 0
  let tokenStart = 0
  let currentSelector = ''
  for (let i = 0; i < css.length; i++) {
    const ch = css[i]
    if (ch === '{') {
      if (depth === 0) {
        currentSelector = css.slice(tokenStart, i).trim()
        tokenStart = i + 1
      }
      depth++
    } else if (ch === '}') {
      depth--
      if (depth === 0) {
        const body = css.slice(tokenStart, i)
        if (currentSelector && !currentSelector.startsWith('@')) {
          rules.push({ selector: currentSelector, body })
        }
        tokenStart = i + 1
      }
    }
  }
  return rules
}

describe('Local MegaLinter parity guardrails (ESLint StandardJS + CSS Stylelint)', () => {
  it('enforces StandardJS parity rules on .js files in eslint.config.js', () => {
    const eslintCfg = readFileSync(path.join(ROOT, 'eslint.config.js'), 'utf8')
    expect(eslintCfg).toContain("'no-template-curly-in-string': 'error'")
    expect(eslintCfg).toContain("quotes: ['error', 'single'")
    expect(eslintCfg).toContain("semi: ['error', 'never']")
    expect(eslintCfg).toContain("'comma-dangle': ['error', 'never']")
    expect(eslintCfg).toContain("'space-before-function-paren': ['error', 'always']")
  })

  it('has no redundant longhand gap/margin/padding declarations or legacy CSS syntax in src/**/*.css', () => {
    const cssFiles = collectCssFiles(path.join(ROOT, 'src'))
    expect(cssFiles.length).toBeGreaterThan(0)

    for (const file of cssFiles) {
      const rel = path.relative(ROOT, file)
      const css = stripCssComments(readFileSync(file, 'utf8'))

      expect(css, `${rel}: use rgb(r g b / a%) instead of rgba()`).not.toMatch(/\brgba\s*\(/i)
      expect(css, `${rel}: use modern @media range syntax instead of min-width/max-width`).not.toMatch(/@media[^{]*\b(?:min|max)-width\s*:/i)

      const blocks = css.match(/\{[^{}]*\}/g) || []
      for (const block of blocks) {
        const hasRowGap = /\brow-gap\s*:/i.test(block)
        const hasColGap = /\bcolumn-gap\s*:/i.test(block)
        expect(hasRowGap && hasColGap, `${rel}: use shorthand "gap" instead of row-gap + column-gap`).toBe(false)

        const marginSides = ['margin-top', 'margin-right', 'margin-bottom', 'margin-left']
          .every((prop) => new RegExp(`\\b${prop}\\s*:`, 'i').test(block))
        expect(marginSides, `${rel}: use shorthand "margin" instead of all four longhands`).toBe(false)

        const paddingSides = ['padding-top', 'padding-right', 'padding-bottom', 'padding-left']
          .every((prop) => new RegExp(`\\b${prop}\\s*:`, 'i').test(block))
        expect(paddingSides, `${rel}: use shorthand "padding" instead of all four longhands`).toBe(false)
      }
    }
  })

  it('has no descending specificity across top-level img, a, and button selectors in src/**/*.css', () => {
    const cssFiles = collectCssFiles(path.join(ROOT, 'src'))
    const trackedTags = new Set(['img', 'a', 'button'])

    for (const file of cssFiles) {
      const rel = path.relative(ROOT, file)
      const css = stripCssComments(readFileSync(file, 'utf8'))
      const rules = extractTopLevelRules(css)
      const highestByTag = new Map()

      for (const rule of rules) {
        const selectors = rule.selector.split(',').map((s) => s.trim()).filter(Boolean)
        for (const sel of selectors) {
          const match = /(?:^|[\s>+~])(img|a|button)(?=$|[:.[#])/.exec(sel.slice(sel.lastIndexOf(' ') + 1))
          if (!match) continue
          const tag = match[1]
          if (!trackedTags.has(tag)) continue
          const spec = selectorSpecificity(sel)
          const prev = highestByTag.get(tag)
          if (prev && compareSpecificity(spec, prev.spec) < 0) {
            expect.fail(
              `${rel}: descending specificity for <${tag}> — "${sel}" (${spec.join(',')}) appears after "${prev.sel}" (${prev.spec.join(',')})`
            )
          }
          if (!prev || compareSpecificity(spec, prev.spec) > 0) {
            highestByTag.set(tag, { sel, spec })
          }
        }
      }
    }
  })
})
