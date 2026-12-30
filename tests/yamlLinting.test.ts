import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import yamlLint from 'yaml-lint'

describe('YAML linting should pass for configuration files', () => {
  const files = [
    '.github/workflows/ci.yml',
    '.github/workflows/mega-linter.yml',
    '.mega-linter.yml'
  ]

  it('should have no YAML parsing errors', async () => {
    for (const file of files) {
      await expect(yamlLint.lintFile(file)).resolves.toBe(true)
    }
  })

  it('should not have duplicate keys in .mega-linter.yml', () => {
    const content = readFileSync('.mega-linter.yml', 'utf8')
    // Simple check for duplicate key: look for two lines with the same key (without considering indentation)
    // We'll look for the specific key mentioned in the issue
    const key = 'JAVASCRIPT_STANDARD_FILTER_REGEX_EXCLUDE:'
    const lines = content.split('\n')
    let count = 0
    for (const line of lines) {
      if (line.trim().startsWith(key)) {
        count++
      }
    }
    expect(count).toBe(1)
  })
})
