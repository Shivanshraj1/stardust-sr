import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

const read = path => readFileSync(path, 'utf8')
const root = JSON.parse(read('vercel.json')).outputDirectory
const html = read(root + '/index.html')
const script = read(root + '/app.js')

test('all local assets resolve from the deployment directory', () => {
  for (const [, file] of (html + script).matchAll(/(?:src=|href=|url\(|new Audio\()["']([\w.-]+\.[\w]+)/g)) {
    assert.ok(existsSync(root + '/' + file), file)
  }
  for (const icon of JSON.parse(read(root + '/site.webmanifest')).icons) {
    assert.ok(existsSync(root + '/' + icon.src))
  }
})

test('every player control has a matching element', () => {
  for (const [, id] of script.matchAll(/\$\('([^']+)'\)/g)) {
    if (id !== 'retry') assert.ok(html.includes('id="' + id + '"'), id)
  }
})

test('the gallery images are checked in', () => {
  for (const [, file] of read('README.md').matchAll(/(docs\/[\w-]+\.jpg)/g)) {
    assert.ok(existsSync(file), file)
  }
})
