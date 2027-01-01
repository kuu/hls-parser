const test = require('ava');
const HLS = require('../../..');

HLS.setOptions({strictMode: true});

// Example from draft-pantos-hls-rfc8216bis section 9.12 (Content Steering Playlist)
const source = `
  #EXTM3U
  #EXT-X-CONTENT-STEERING:SERVER-URI="/steering?video=00012",PATHWAY-ID="CDN-A"
  #EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="A",NAME="English",DEFAULT=YES,URI="eng.m3u8",LANGUAGE="en"
  #EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="B",NAME="ENGLISH",DEFAULT=YES,URI="https://b.example.com/videos/video12/audio-eng.m3u8",LANGUAGE="en"
  #EXT-X-STREAM-INF:BANDWIDTH=1280000,AUDIO="A",PATHWAY-ID="CDN-A",STABLE-VARIANT-ID="Video-128"
  128/video.m3u8
  #EXT-X-STREAM-INF:BANDWIDTH=7680000,AUDIO="A",PATHWAY-ID="CDN-A",STABLE-VARIANT-ID="Video-768"
  768/video.m3u8
  #EXT-X-STREAM-INF:BANDWIDTH=1280000,AUDIO="B",PATHWAY-ID="CDN-B",STABLE-VARIANT-ID="Video-128"
  https://backup.example.com/videos/video12/128/video.m3u8
  #EXT-X-STREAM-INF:BANDWIDTH=7680000,AUDIO="B",PATHWAY-ID="CDN-B",STABLE-VARIANT-ID="Video-768"
  https://backup.example.com/videos/video12/768/video.m3u8
`;

test('EXT-X-CONTENT-STEERING and PATHWAY-ID are parsed', t => {
  const playlist = HLS.parse(source);
  t.is(playlist.contentSteering.serverUri, '/steering?video=00012');
  t.is(playlist.contentSteering.pathwayId, 'CDN-A');
  t.deepEqual(playlist.variants.map(variant => variant.pathwayId), ['CDN-A', 'CDN-A', 'CDN-B', 'CDN-B']);
});

test('EXT-X-CONTENT-STEERING and PATHWAY-ID survive a round trip', t => {
  const text = HLS.stringify(HLS.parse(source));
  t.true(text.includes('#EXT-X-CONTENT-STEERING:SERVER-URI="/steering?video=00012",PATHWAY-ID="CDN-A"'));
  const playlist = HLS.parse(text);
  t.is(playlist.contentSteering.serverUri, '/steering?video=00012');
  t.deepEqual(playlist.variants.map(variant => variant.pathwayId), ['CDN-A', 'CDN-A', 'CDN-B', 'CDN-B']);
});

test('EXT-X-CONTENT-STEERING without PATHWAY-ID', t => {
  const playlist = HLS.parse(`
    #EXTM3U
    #EXT-X-CONTENT-STEERING:SERVER-URI="/steering"
    #EXT-X-STREAM-INF:BANDWIDTH=1280000
    128/video.m3u8
  `);
  t.is(playlist.contentSteering.serverUri, '/steering');
  t.is(playlist.contentSteering.pathwayId, undefined);
  t.true(HLS.stringify(playlist).includes('#EXT-X-CONTENT-STEERING:SERVER-URI="/steering"\n'));
});
