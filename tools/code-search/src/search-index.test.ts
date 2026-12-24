/**
 * Tests for chunking, updating and ranking. They use a fake embedder that counts
 * words, so they run fast and need no model.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { LINES_PER_CHUNK, splitIntoChunks } from './chunks';
import type { Embedder } from './embedder';
import { shouldIndex } from './files';
import { searchIndex, updateIndex } from './search-index';

/** Gives texts that share words similar vectors. Counts every call it gets. */
function fakeEmbedder(modelId = 'fake'): Embedder & { embeddedTexts: string[] } {
  const embeddedTexts: string[] = [];
  return {
    modelId,
    embeddedTexts,
    async embed(texts) {
      embeddedTexts.push(...texts);
      return texts.map((text) => {
        const vector = new Array<number>(64).fill(0);
        for (const word of text.toLowerCase().match(/[a-z]+/g) ?? []) {
          let hash = 0;
          for (const char of word) hash = (hash * 31 + char.charCodeAt(0)) % 64;
          vector[hash] = (vector[hash] ?? 0) + 1;
        }
        const length = Math.hypot(...vector) || 1;
        return vector.map((value) => value / length);
      });
    },
  };
}

describe('splitIntoChunks', () => {
  it('keeps a short file in one chunk that starts with its path', () => {
    const chunks = splitIntoChunks('a.ts', 'one\ntwo\n');
    assert.equal(chunks.length, 1);
    assert.deepEqual(chunks[0], {
      path: 'a.ts',
      startLine: 1,
      endLine: 2,
      text: 'File: a.ts\none\ntwo',
    });
  });

  it('cuts a long file into overlapping chunks that cover every line', () => {
    const lines = Array.from({ length: 70 }, (_, i) => `line ${i + 1}`);
    const chunks = splitIntoChunks('long.ts', lines.join('\n'));
    assert.ok(chunks.length > 1);
    assert.equal(chunks[0]?.endLine, LINES_PER_CHUNK);
    assert.equal(chunks.at(-1)?.endLine, 70);
    for (let i = 1; i < chunks.length; i++) {
      assert.ok((chunks[i]?.startLine ?? 0) <= (chunks[i - 1]?.endLine ?? 0), 'chunks overlap');
    }
  });

  it('still gives an empty file one chunk, so it counts as indexed', () => {
    assert.equal(splitIntoChunks('empty.md', '').length, 1);
  });
});

describe('shouldIndex', () => {
  it('indexes code and docs but skips lock files and generated files', () => {
    assert.equal(shouldIndex('src/server/app.ts'), true);
    assert.equal(shouldIndex('README.md'), true);
    assert.equal(shouldIndex('package-lock.json'), false);
    assert.equal(shouldIndex('docs/dependency-graph.md'), false);
    assert.equal(shouldIndex('docs/images/campaign-home.png'), false);
  });
});

describe('updateIndex', () => {
  const mapsFile = { path: 'maps.ts', content: 'cut the map into tiles' };
  const serverFile = { path: 'server.ts', content: 'start the server on a port' };
  const files = [mapsFile, serverFile];

  it('embeds only chunks that are new or changed', async () => {
    const embedder = fakeEmbedder();
    const first = await updateIndex(files, embedder, undefined);
    assert.equal(first.embeddedCount, 2);

    const changed = [mapsFile, { path: 'server.ts', content: 'start the server on port 4317' }];
    const second = await updateIndex(changed, embedder, first.index);
    assert.equal(second.embeddedCount, 1);
    assert.equal(second.index.chunks.length, 2);
  });

  it('rebuilds everything when the model changes', async () => {
    const first = await updateIndex(files, fakeEmbedder('old model'), undefined);
    const second = await updateIndex(files, fakeEmbedder('new model'), first.index);
    assert.equal(second.embeddedCount, 2);
  });

  it('drops deleted files from the index', async () => {
    const embedder = fakeEmbedder();
    const first = await updateIndex(files, embedder, undefined);
    const second = await updateIndex([mapsFile], embedder, first.index);
    assert.deepEqual(
      second.index.chunks.map((chunk) => chunk.path),
      ['maps.ts'],
    );
  });
});

describe('searchIndex', () => {
  it('ranks the closest file first and lists each file once', async () => {
    const embedder = fakeEmbedder();
    const { index } = await updateIndex(
      [
        { path: 'maps.ts', content: 'cut the map into tiles\n'.repeat(40) },
        { path: 'server.ts', content: 'start the server on a port' },
      ],
      embedder,
      undefined,
    );
    const [query = []] = await embedder.embed(['where are map tiles cut']);
    const results = searchIndex(index, query, 5);
    assert.equal(results[0]?.path, 'maps.ts');
    assert.equal(new Set(results.map((r) => r.path)).size, results.length);
  });
});
