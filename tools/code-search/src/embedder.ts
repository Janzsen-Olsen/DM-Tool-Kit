/**
 * Turns text into vectors: lists of numbers where texts with similar meaning get
 * similar numbers. This is what lets a search match "where is the server started?"
 * to code that never uses those words.
 */

export interface Embedder {
  /** A name for the model, saved in the index so a model change rebuilds it. */
  readonly modelId: string;
  /** Returns one vector per text, each scaled to length 1. */
  embed(texts: string[]): Promise<number[][]>;
}

/** A small, free model that runs on this computer. About 25 MB, downloaded once. */
export const LOCAL_MODEL_ID = 'Xenova/all-MiniLM-L6-v2';

const BATCH_SIZE = 16;

/**
 * Loads the local model. The first run downloads it into `cacheDir`; after that it
 * works with no internet.
 */
export async function createLocalEmbedder(cacheDir: string): Promise<Embedder> {
  // Loaded here rather than at the top of the file so the tests, which use a fake
  // embedder, never need the model library.
  const { env, pipeline } = await import('@huggingface/transformers');
  env.cacheDir = cacheDir;
  const extract = await pipeline('feature-extraction', LOCAL_MODEL_ID, { dtype: 'q8' });

  return {
    modelId: `${LOCAL_MODEL_ID} (q8)`,
    async embed(texts) {
      const vectors: number[][] = [];
      for (let i = 0; i < texts.length; i += BATCH_SIZE) {
        const batch = texts.slice(i, i + BATCH_SIZE);
        const output = await extract(batch, { pooling: 'mean', normalize: true });
        vectors.push(...(output.tolist() as number[][]));
      }
      return vectors;
    },
  };
}
