// boostx-1216 entry program.
// Reads POSTS.json from MAKEFUN_BOT_DIR (default /bot), checks that its
// "posts" array holds one to four https://x.com/<handle>/status/<id>
// URLs, copies the file byte for byte to MAKEFUN_OUTPUT_DIR (default
// /output) as POSTS.json, and prints the list. Success exits 0; any
// problem prints an error to stderr and exits 1. Standard library
// only, no network access.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One X status URL, anchored so trailing paths or queries are rejected.
const POST_URL_PATTERN = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;

const MIN_POSTS = 1;
const MAX_POSTS = 4;

// Resolve the two working directories from the environment, falling
// back to the conventional mount points used by the runner.
function resolveDirectories(): { botDir: string; outputDir: string } {
  const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  return { botDir, outputDir };
}

// Turn raw file bytes into a validated list of post URLs.
// Throws an Error with a plain-language message on any mismatch.
function parsePosts(rawText: string): string[] {
  let data: unknown;
  try {
    data = JSON.parse(rawText);
  } catch {
    throw new Error("POSTS.json is not valid JSON");
  }

  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("POSTS.json must contain a JSON object");
  }

  const posts = (data as { posts?: unknown }).posts;
  if (!Array.isArray(posts)) {
    throw new Error('POSTS.json must contain a "posts" array');
  }

  if (posts.length < MIN_POSTS || posts.length > MAX_POSTS) {
    throw new Error(
      `expected between ${MIN_POSTS} and ${MAX_POSTS} posts, got ${posts.length}`,
    );
  }

  const checked: string[] = [];
  for (let index = 0; index < posts.length; index += 1) {
    const entry: unknown = posts[index];
    if (typeof entry !== "string") {
      throw new Error(`posts[${index}] must be a string URL`);
    }
    if (!POST_URL_PATTERN.test(entry)) {
      throw new Error(`posts[${index}] is not an X status URL: ${entry}`);
    }
    checked.push(entry);
  }

  // A repeated URL would mean the same quote post was listed twice,
  // which never matches a real round, so reject duplicates outright.
  const seen = new Set<string>();
  for (const url of checked) {
    if (seen.has(url)) {
      throw new Error(`duplicate post URL in list: ${url}`);
    }
    seen.add(url);
  }

  return checked;
}

// Print the list numbered, with handle and id pulled from each URL.
function printPosts(posts: string[]): void {
  console.log(`boostx-1216: ${posts.length} post(s) validated`);
  posts.forEach((url, index) => {
    const parts = url.split("/");
    const handle = parts[3] ?? "";
    const statusId = parts[5] ?? "";
    console.log(`${index + 1}. @${handle} #${statusId} ${url}`);
  });
}

function main(): number {
  const { botDir, outputDir } = resolveDirectories();
  const inputPath = join(botDir, "POSTS.json");
  const outputPath = join(outputDir, "POSTS.json");

  let rawBytes: Buffer;
  try {
    rawBytes = readFileSync(inputPath);
  } catch {
    console.error(`error: cannot read ${inputPath}`);
    return 1;
  }

  let posts: string[];
  try {
    posts = parsePosts(rawBytes.toString("utf8"));
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`error: ${message}`);
    return 1;
  }

  // Copy the original bytes rather than re-serializing the JSON, so
  // the output matches the input exactly, whitespace included.
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(outputPath, rawBytes);

  printPosts(posts);
  console.log(`wrote ${outputPath} (${rawBytes.length} bytes)`);
  return 0;
}

process.exitCode = main();
