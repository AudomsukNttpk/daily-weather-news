import assert from 'node:assert/strict'
import { test } from 'node:test'
import { flattenNews } from './news.js'

test('keeps plain results, expands clusters, caps the list', () => {
  const plain = { title: 'a', link: 'https://a' }
  const story = { title: 'b', link: 'https://b' }
  assert.deepEqual(flattenNews([plain, { stories: [story] }, { title: 'no link, no stories' }]), [plain, story])
  assert.equal(flattenNews(Array.from({ length: 100 }, (_, i) => ({ link: `https://x/${i}` }))).length, 17)
  assert.deepEqual(flattenNews(undefined), [])
})
