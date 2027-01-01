const test = require('ava');
const HLS = require('../../..');

test('EXT-X-PART BYTERANGE without offset continues from previous part and stringify quotes it', t => {
  HLS.setOptions({silent: true});
  const playlist = HLS.parse(`#EXTM3U
#EXT-X-VERSION:9
#EXT-X-TARGETDURATION:4
#EXT-X-SERVER-CONTROL:CAN-BLOCK-RELOAD=YES,PART-HOLD-BACK=3
#EXT-X-PART-INF:PART-TARGET=1
#EXT-X-PART:DURATION=1,URI="f.mp4",BYTERANGE="2000@0"
#EXT-X-PART:DURATION=1,URI="f.mp4",BYTERANGE="1500"
#EXTINF:2,
f.mp4
`);
  t.deepEqual(playlist.segments[0].parts.map(part => part.byterange), [
    {length: 2000, offset: 0},
    {length: 1500, offset: 2000}
  ]);
  const lines = HLS.stringify(playlist).split('\n').filter(line => line.startsWith('#EXT-X-PART:'));
  t.deepEqual(lines, [
    '#EXT-X-PART:DURATION=1,URI="f.mp4",BYTERANGE="2000@0"',
    '#EXT-X-PART:DURATION=1,URI="f.mp4",BYTERANGE="1500@2000"'
  ]);
});
