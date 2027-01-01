const test = require('ava');
const HLS = require('../..');

HLS.setOptions({strictMode: true});

test('stringify.clonedThroughJson', t => {
  const text = `#EXTM3U
#EXT-X-TARGETDURATION:10
#EXT-X-KEY:METHOD=AES-128,URI="https://example.com/key",IV=0x000102030405060708090A0B0C0D0E0F
#EXT-X-PROGRAM-DATE-TIME:2024-01-01T00:00:00.000Z
#EXT-X-DATERANGE:ID="a",START-DATE="2024-01-01T00:00:00.000Z",END-DATE="2024-01-01T00:00:10.000Z"
#EXTINF:10,
http://example.com/1.ts`;
  // Cloning through JSON turns Date objects into ISO strings and the
  // key IV (a Uint8Array) into a plain object; stringify must cope.
  // eslint-disable-next-line unicorn/prefer-structured-clone -- JSON cloning is the point of this test
  const cloned = JSON.parse(JSON.stringify(HLS.parse(text)));
  const result = HLS.stringify(cloned);
  t.is(result, HLS.stringify(HLS.parse(text)));
  t.true(result.includes('IV=0x000102030405060708090A0B0C0D0E0F'));
  t.true(result.includes('#EXT-X-PROGRAM-DATE-TIME:2024-01-01T00:00:00.000Z'));
});
