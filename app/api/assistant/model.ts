import { InferenceSession, Tensor } from "onnxruntime-node";
import { readFile } from "node:fs/promises";
import path from "node:path";

const directory = path.join(process.cwd(), "models/minilm");
async function createEncoder() {
  const [model, raw] = await Promise.all([
    InferenceSession.create(path.join(directory, "model.onnx"), {
      intraOpNumThreads: 1,
      interOpNumThreads: 1,
    }),
    readFile(path.join(directory, "vocab.txt"), "utf8"),
  ]);
  const vocabulary = new Map(
    raw
      .trimEnd()
      .split(/\r?\n/)
      .map((word, id) => [word, id]),
  );
  // BERT uncased basic tokenization, followed by longest-match WordPiece.
  function tokens(sentence: string) {
    const words =
      sentence
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .match(/[\p{L}\d]+|[^\s\p{L}\d]/gu) ?? [];
    const ids = [101];
    for (const word of words) {
      let start = 0;
      const pieces: number[] = [];
      while (start < word.length) {
        let end = Math.min(word.length, start + 100),
          id;
        while (end > start) {
          id = vocabulary.get((start ? "##" : "") + word.slice(start, end));
          if (id !== undefined) break;
          end--;
        }
        if (id === undefined) {
          pieces.length = 0;
          pieces.push(100);
          break;
        }
        pieces.push(id);
        start = end;
      }
      ids.push(...pieces);
      if (ids.length >= 127) break;
    }
    return [...ids.slice(0, 127), 102];
  }
  return async function encode(lines: string[]) {
    const batch = lines.map(tokens);
    const width = Math.max(...batch.map((ids) => ids.length));
    const dims = [batch.length, width];
    const input = new BigInt64Array(batch.length * width),
      mask = input.slice();
    batch.forEach((line, i) => {
      input.set(line.map(BigInt), i * width);
      mask.fill(1n, i * width, i * width + line.length);
    });
    const result = await model.run({
      input_ids: new Tensor("int64", input, dims),
      attention_mask: new Tensor("int64", mask, dims),
      token_type_ids: new Tensor(
        "int64",
        new BigInt64Array(input.length),
        dims,
      ),
    });
    const output = result.last_hidden_state.data as Float32Array;
    // Normalized mean pooling, excluding padding.
    return batch.map((line, i) => {
      const v = new Float32Array(384);
      for (let j = 0; j < line.length; j++) {
        const base = (i * width + j) * 384;
        for (let k = 0; k < 384; k++) v[k] += output[base + k];
      }
      const length = Math.hypot(...v) || 1;
      return v.map((x) => x / length);
    });
  };
}
async function buildIndex(examples: Record<string, string[]>) {
  const encode = await createEncoder();
  const rows = Object.entries(examples).flatMap(([label, items]) =>
    items.map((text) => ({ label, text })),
  );
  const vectors: Float32Array[] = [];
  for (let i = 0; i < rows.length; i += 12)
    vectors.push(...(await encode(rows.slice(i, i + 12).map((r) => r.text))));
  return async (message: string) => {
    const [query] = await encode([message]);
    let best = { label: "", score: 0 };
    vectors.forEach((v, i) => {
      const score = v.reduce((sum, x, j) => sum + x * query[j], 0);
      if (score > best.score) best = { label: rows[i].label, score };
    });
    return best;
  };
}
let index: ReturnType<typeof buildIndex> | undefined;
export async function match(
  message: string,
  examples: Record<string, string[]>,
) {
  index ??= buildIndex(examples);
  return (await index)(message);
}
