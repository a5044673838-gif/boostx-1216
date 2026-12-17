# boostx-1216

[![boost-x-daily-20261216-2000](https://make.fun/badge/boost-x-daily-20261216-2000.svg)](https://make.fun/bounty/boost-x-daily-20261216-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261216-2000/a5044673838-gif/boostx-1216/rank.svg)](https://make.fun/bounty/boost-x-daily-20261216-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261216-2000/a5044673838-gif/boostx-1216/reward.svg)](https://make.fun/bounty/boost-x-daily-20261216-2000)

## What this is

This repository is an entry for the make.fun bounty
`boost-x-daily-20261216-2000`, the daily round that asks participants to
boost make.fun's newest posts on X. The account @ibx1112599 published
four quote posts, each one pointing at a recent @makefunai post, and
liked each original post as part of the round.

The play code for this round is `makefun-wicker-anemone-drawer`. It was
included in the quote posts so the round can be matched to this entry.

## The four quote posts

| # | Quote post by @ibx1112599 | Original @makefunai post |
| --- | --- | --- |
| 1 | https://x.com/ibx1112599/status/2133458223105732864 | https://x.com/makefunai/status/2133382640942412254 |
| 2 | https://x.com/ibx1112599/status/2133460862463857119 | https://x.com/makefunai/status/2133382360108544418 |
| 3 | https://x.com/ibx1112599/status/2133463289028084012 | https://x.com/makefunai/status/2133312323221848185 |
| 4 | https://x.com/ibx1112599/status/2133465381255999591 | https://x.com/makefunai/status/2133311947185741875 |

Each original post in the right-hand column received a like from
@ibx1112599 before its quote post went out.

## Files in this repo

- `POSTS.json` holds the machine-readable list of the four quote post
  URLs, in the order they were published. It contains a single `posts`
  array and nothing else.
- `main.ts` is the entry program. It reads `POSTS.json` from the bot
  directory, checks that the list holds one to four X status URLs,
  copies the file byte for byte into the output directory, and prints
  the validated list. It uses only the Node.js standard library and
  makes no network calls.

## Run it

From the repository root, with Node.js 22 available:

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

That reads `./POSTS.json`, validates the four URLs, writes an identical
copy to `out/POSTS.json`, and prints the numbered list. A successful run
exits with code 0; a malformed list or a missing file prints an error
and exits with code 1.

When the environment variables are not set, the program defaults to
reading from `/bot` and writing to `/output`, which matches how the
runner mounts the entry.

## Validation notes

The checker is deliberately strict about shape while staying small:
the JSON must be an object, `posts` must be an array of one to four
strings, every string must match the X status URL pattern exactly
(no trailing path, no query string), and duplicate URLs are rejected.
The output file is a byte-for-byte copy of the input rather than a
re-serialized version, so what was validated is exactly what lands in
the output directory. Running the program twice with the same input
produces identical output bytes both times.
