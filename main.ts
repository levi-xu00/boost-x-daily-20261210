// Boost X Daily round 20261210 entry program.
//
// The entry is the list of X posts in POSTS.json at the repository root:
// four posts from @fxhpul, each quoting a different @makefunai post and
// carrying this round's play code, with a like on every quoted post.
// make.fun reads POSTS.json from the repository and scores those posts;
// this program validates the list and copies it unchanged to the output
// directory, byte for byte, so both grading runs leave identical output.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const parsed: unknown = JSON.parse(raw);

if (
  typeof parsed !== "object" ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  throw new Error('POSTS.json must be an object of the form {"posts": [...]}');
}

const posts = (parsed as { posts: unknown[] }).posts;
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`POSTS.json must name 1 to 4 posts, found ${posts.length}`);
}
const seen = new Set<string>();
for (const post of posts) {
  if (
    typeof post !== "string" ||
    !/^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[^/]+\/status\/\d+$/.test(post)
  ) {
    throw new Error(`not an X post address: ${String(post)}`);
  }
  if (seen.has(post)) {
    throw new Error(`duplicate post address: ${post}`);
  }
  seen.add(post);
}

// All four posts must come from the one account that entered them.
const handles = new Set(
  posts.map((post) => (post as string).split("/")[3].toLowerCase()),
);
if (handles.size !== 1) {
  throw new Error(`posts must share one account, found ${[...handles].join(", ")}`);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), raw);
writeFileSync(join(outputDir, "posts.txt"), posts.join("\n") + "\n");
console.log(
  `copied ${posts.length} post(s) from @${[...handles][0]} to ${join(outputDir, "POSTS.json")}`,
);
