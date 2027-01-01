'use strict';
// Usage: node perf/workload.js <path-to-hls-parser-root>
// Runs parse/stringify on large generated playlists and prints
// {"timeMs": ..., "maxRssKB": ...} as JSON. Run in a fresh process so that
// maxRSS reflects only this workload.
const path = require('node:path');
const process = require('node:process');

const HLS = require(path.resolve(process.argv[2]));

const SEGMENTS = 20_000;
const VARIANTS = 20_000;

function mediaPlaylist() {
  const lines = ['#EXTM3U', '#EXT-X-VERSION:6', '#EXT-X-TARGETDURATION:6', '#EXT-X-MEDIA-SEQUENCE:0'];
  const start = Date.UTC(2024, 0, 1);
  for (let i = 0; i < SEGMENTS; i++) {
    lines.push(
      `#EXT-X-PROGRAM-DATE-TIME:${new Date(start + (i * 6000)).toISOString()}`,
      `#EXTINF:6.000,`,
      `#EXT-X-BYTERANGE:1000@${i * 1000}`,
      `segment-${i}.ts`
    );
  }

  lines.push('#EXT-X-ENDLIST');
  return lines.join('\n');
}

function masterPlaylist() {
  const lines = [
    '#EXTM3U',
    '#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="aud",NAME="en",LANGUAGE="en",URI="audio-en.m3u8"',
    '#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="aud",NAME="fr",LANGUAGE="fr",URI="audio-fr.m3u8"'
  ];
  for (let i = 0; i < VARIANTS; i++) {
    lines.push(
      `#EXT-X-STREAM-INF:BANDWIDTH=${100_000 + i},CODECS="avc1.4d401f,mp4a.40.2",RESOLUTION=1280x720,AUDIO="aud"`,
      `variant-${i}.m3u8`
    );
  }

  return lines.join('\n');
}

const media = mediaPlaylist();
const master = masterPlaylist();

const startTime = process.hrtime.bigint();
for (const text of [media, master]) {
  const parsed = HLS.parse(text);
  const output = HLS.stringify(parsed);
  if (output.length === 0) {
    throw new Error('empty output');
  }
}

const timeMs = Number(process.hrtime.bigint() - startTime) / 1e6;
console.log(JSON.stringify({timeMs, maxRssKB: process.resourceUsage().maxRSS}));
