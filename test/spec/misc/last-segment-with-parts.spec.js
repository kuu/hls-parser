const test = require('ava');
const HLS = require('../../..');

HLS.setOptions({strictMode: true});

// The last segment of a live Low-Latency playlist has parts but no URI line yet.
// EXT-X-MAP and EXT-X-KEY still apply to it.
test('Last segment with only parts keeps the current map and key', t => {
  const playlist = HLS.parse(`
    #EXTM3U
    #EXT-X-VERSION:6
    #EXT-X-TARGETDURATION:2
    #EXT-X-SERVER-CONTROL:CAN-BLOCK-RELOAD=YES,PART-HOLD-BACK=0.6
    #EXT-X-PART-INF:PART-TARGET=0.2
    #EXT-X-MAP:URI="init.mp4"
    #EXT-X-KEY:METHOD=SAMPLE-AES,URI="key.bin"
    #EXTINF:2,
    fs240.mp4
    #EXT-X-PART:DURATION=0.2,URI="fs241.0.mp4"
    #EXT-X-PRELOAD-HINT:TYPE=PART,URI="fs241.1.mp4"
  `);
  const segment = playlist.segments.at(-1);
  t.is(segment.parts.length, 2);
  t.is(segment.map.uri, 'init.mp4');
  t.is(segment.key.method, 'SAMPLE-AES');
  t.is(segment.key.uri, 'key.bin');
  const lines = HLS.stringify(playlist).split('\n');
  t.deepEqual(lines.filter(line => line.startsWith('#EXT-X-MAP')), ['#EXT-X-MAP:URI="init.mp4"']);
  t.deepEqual(lines.filter(line => line.startsWith('#EXT-X-KEY')), ['#EXT-X-KEY:METHOD=SAMPLE-AES,URI="key.bin"']);
});

test('Last segment with only parts and no key does not get a key', t => {
  const playlist = HLS.parse(`
    #EXTM3U
    #EXT-X-VERSION:6
    #EXT-X-TARGETDURATION:2
    #EXT-X-SERVER-CONTROL:CAN-BLOCK-RELOAD=YES,PART-HOLD-BACK=0.6
    #EXT-X-PART-INF:PART-TARGET=0.2
    #EXT-X-MAP:URI="init.mp4"
    #EXTINF:2,
    fs240.mp4
    #EXT-X-PART:DURATION=0.2,URI="fs241.0.mp4"
    #EXT-X-PRELOAD-HINT:TYPE=PART,URI="fs241.1.mp4"
  `);
  const segment = playlist.segments.at(-1);
  t.is(segment.map.uri, 'init.mp4');
  t.falsy(segment.key);
  t.false(HLS.stringify(playlist).includes('#EXT-X-KEY'));
});

test('Last segment with only parts gets the right discontinuity sequence', t => {
  const playlist = HLS.parse(`
    #EXTM3U
    #EXT-X-VERSION:6
    #EXT-X-TARGETDURATION:2
    #EXT-X-SERVER-CONTROL:CAN-BLOCK-RELOAD=YES,PART-HOLD-BACK=0.6
    #EXT-X-PART-INF:PART-TARGET=0.2
    #EXT-X-DISCONTINUITY-SEQUENCE:3
    #EXTINF:2,
    fs240.mp4
    #EXT-X-DISCONTINUITY
    #EXT-X-PART:DURATION=0.2,URI="fs241.0.mp4"
    #EXT-X-PRELOAD-HINT:TYPE=PART,URI="fs241.1.mp4"
  `);
  t.deepEqual(playlist.segments.map(segment => segment.discontinuitySequence), [3, 4]);
});
