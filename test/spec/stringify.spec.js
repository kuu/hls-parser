const test = require('ava');
const fixtures = require('../helpers/fixtures');
const utils = require('../helpers/utils');
const HLS = require('../..');

HLS.setOptions({strictMode: true});

for (const {name, m3u8, object} of fixtures) {
  test(name, t => {
    const result = HLS.stringify(object);
    t.is(result, utils.stripCommentsAndEmptyLines(m3u8));
  });
}

test('stringify.postProcess.segment.add', t => {
  const obj = HLS.parse(`
  #EXTM3U
  #EXT-X-VERSION:3
  #EXT-X-TARGETDURATION:6
  #EXTINF:6.006,
  http://media.example.com/01.ts
  #EXTINF:6.006,
  http://media.example.com/02.ts
  #EXTINF:6.006,
  http://ads.example.com/ad-01.ts
  #EXTINF:6.006,
  http://ads.example.com/ad-02.ts
  #EXTINF:6.006,
  http://media.example.com/03.ts
  #EXTINF:3.003,
  http://media.example.com/04.ts
  `);
  const expected = `
  #EXTM3U
  #EXT-X-VERSION:3
  #EXT-X-TARGETDURATION:6
  #EXT-X-MY-PROGRAM-DATE-TIME:2014-03-05T11:14:00.000Z
  #EXTINF:6.006,
  http://media.example.com/01.ts
  #EXT-X-MY-PROGRAM-DATE-TIME:2014-03-05T11:14:06.006Z
  #EXTINF:6.006,
  http://media.example.com/02.ts
  #EXT-X-MY-PROGRAM-DATE-TIME:2014-03-05T11:14:12.012Z
  #EXTINF:6.006,
  http://ads.example.com/ad-01.ts
  #EXT-X-MY-PROGRAM-DATE-TIME:2014-03-05T11:14:18.018Z
  #EXTINF:6.006,
  http://ads.example.com/ad-02.ts
  #EXT-X-MY-PROGRAM-DATE-TIME:2014-03-05T11:14:24.024Z
  #EXTINF:6.006,
  http://media.example.com/03.ts
  #EXT-X-MY-PROGRAM-DATE-TIME:2014-03-05T11:14:30.030Z
  #EXTINF:3.003,
  http://media.example.com/04.ts
  `;
  let time = new Date('2014-03-05T11:14:00.000Z').getTime();
  const segmentProcessor = (lines, start, end, segment) => {
    let hasPdt = false;
    for (let i = start; i <= end; i++) {
      if (lines[i].startsWith('#EXT-X-PROGRAM-DATE-TIME')) {
        hasPdt = true;
        break;
      }
    }
    if (!hasPdt) {
      lines.splice(start, 0, `#EXT-X-MY-PROGRAM-DATE-TIME:${new Date(Math.round(time)).toISOString()}`);
    }
    time += segment.duration * 1000;
  };
  const result = HLS.stringify(obj, {segmentProcessor});
  t.is(result, utils.stripCommentsAndEmptyLines(expected));
});

test('stringify.postProcess.segment.delete', t => {
  const obj = HLS.parse(`
  #EXTM3U
  #EXT-X-VERSION:3
  #EXT-X-TARGETDURATION:6
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:00.000Z
  #EXTINF:6.006,
  http://media.example.com/01.ts
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:06.006Z
  #EXTINF:6.006,
  http://media.example.com/02.ts
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:12.012Z
  #EXT-X-DATERANGE:ID="splice-6FFFFFF0",START-DATE="2014-03-05T11:15:00.000Z",PLANNED-DURATION=59.993,SCTE35-OUT=0xFC002F0000000000FF000014056FFFFFF000E011622DCAFF000052636200000000000A0008029896F50000008700000000
  #EXTINF:6.006,
  http://ads.example.com/ad-01.ts
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:18.018Z
  #EXTINF:6.006,
  http://ads.example.com/ad-02.ts
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:24.024Z
  #EXT-X-DATERANGE:ID="splice-6FFFFFF0",DURATION=59.993,SCTE35-IN=0xFC002A0000000000FF00000F056FFFFFF000401162802E6100000000000A0008029896F50000008700000000
  #EXTINF:6.006,
  http://media.example.com/03.ts
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:30.030Z
  #EXTINF:3.003,
  http://media.example.com/04.ts
  `);
  const expected = `
  #EXTM3U
  #EXT-X-VERSION:3
  #EXT-X-TARGETDURATION:6
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:00.000Z
  #EXTINF:6.006,
  http://media.example.com/01.ts
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:06.006Z
  #EXTINF:6.006,
  http://media.example.com/02.ts
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:12.012Z
  #EXTINF:6.006,
  http://ads.example.com/ad-01.ts
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:18.018Z
  #EXTINF:6.006,
  http://ads.example.com/ad-02.ts
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:24.024Z
  #EXTINF:6.006,
  http://media.example.com/03.ts
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:30.030Z
  #EXTINF:3.003,
  http://media.example.com/04.ts
  `;
  const segmentProcessor = (lines, start, end) => {
    for (let i = start; i <= end; i++) {
      const line = lines[i];
      if (line.startsWith('#EXT-X-DATERANGE')) {
        lines[i] = '';
      }
    }
  };
  const result = HLS.stringify(obj, {segmentProcessor});
  t.is(result, utils.stripCommentsAndEmptyLines(expected));
});

test('stringify.postProcess.segment.update', t => {
  const obj = HLS.parse(`
  #EXTM3U
  #EXT-X-VERSION:3
  #EXT-X-TARGETDURATION:6
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:00.000Z
  #EXTINF:6.006,
  http://media.example.com/01.ts
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:06.006Z
  #EXTINF:6.006,
  http://media.example.com/02.ts
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:12.012Z
  #EXT-X-DATERANGE:ID="splice-6FFFFFF0",START-DATE="2014-03-05T11:15:00.000Z",PLANNED-DURATION=59.993,SCTE35-OUT=0xFC002F0000000000FF000014056FFFFFF000E011622DCAFF000052636200000000000A0008029896F50000008700000000
  #EXTINF:6.006,
  http://ads.example.com/ad-01.ts
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:18.018Z
  #EXTINF:6.006,
  http://ads.example.com/ad-02.ts
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:24.024Z
  #EXT-X-DATERANGE:ID="splice-6FFFFFF0",DURATION=59.993,SCTE35-IN=0xFC002A0000000000FF00000F056FFFFFF000401162802E6100000000000A0008029896F50000008700000000
  #EXTINF:6.006,
  http://media.example.com/03.ts
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:30.030Z
  #EXTINF:3.003,
  http://media.example.com/04.ts
  `);
  const expected = `
  #EXTM3U
  #EXT-X-VERSION:3
  #EXT-X-TARGETDURATION:6
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:00.000Z
  #EXTINF:6.006,
  http://media.example.com/01.ts
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:06.006Z
  #EXTINF:6.006,
  http://media.example.com/02.ts
  <b>#EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:12.012Z
  #EXT-X-DATERANGE:ID="splice-6FFFFFF0",START-DATE="2014-03-05T11:15:00.000Z",PLANNED-DURATION=59.993,SCTE35-OUT=0xFC002F0000000000FF000014056FFFFFF000E011622DCAFF000052636200000000000A0008029896F50000008700000000
  #EXTINF:6.006,
  http://ads.example.com/ad-01.ts
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:18.018Z
  #EXTINF:6.006,
  http://ads.example.com/ad-02.ts</b>
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:24.024Z
  #EXT-X-DATERANGE:ID="splice-6FFFFFF0",DURATION=59.993,SCTE35-IN=0xFC002A0000000000FF00000F056FFFFFF000401162802E6100000000000A0008029896F50000008700000000
  #EXTINF:6.006,
  http://media.example.com/03.ts
  #EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:30.030Z
  #EXTINF:3.003,
  http://media.example.com/04.ts
  `;
  const segmentProcessor = (lines, start, end) => {
    for (let i = start; i <= end; i++) {
      const line = lines[i];
      if (line.startsWith('#EXT-X-DATERANGE')) {
        if (line.includes('PLANNED-DURATION')) {
          lines[start] = `<b>${lines[start]}`;
        } else if (start > 0) {
          lines[start - 1] = `${lines[start - 1]}</b>`;
        }
      }
    }
  };
  const result = HLS.stringify(obj, {segmentProcessor});
  t.is(result, utils.stripCommentsAndEmptyLines(expected));
});

test('stringify.postProcess.variant.update', t => {
  const obj = HLS.parse(`
  #EXTM3U
  #EXT-X-STREAM-INF:BANDWIDTH=1280000
  http://example.com/low.m3u8
  #EXT-X-STREAM-INF:BANDWIDTH=2560000
  http://example.com/mid.m3u8
  #EXT-X-STREAM-INF:BANDWIDTH=7680000
  http://example.com/hi.m3u8
`);
  const expected = `
  #EXTM3U
  #EXT-X-STREAM-INF:BANDWIDTH=1280000,MY-RESOLUTION=1280x720
  http://example.com/low.m3u8
  #EXT-X-STREAM-INF:BANDWIDTH=2560000,MY-RESOLUTION=1920x1080
  http://example.com/mid.m3u8
  #EXT-X-STREAM-INF:BANDWIDTH=7680000,MY-RESOLUTION=3840x2160
  http://example.com/hi.m3u8
`;
  const variantProcessor = (lines, start, end, {bandwidth}) => {
    for (let i = start; i <= end; i++) {
      const line = lines[i];
      if (line.startsWith('#EXT-X-STREAM-INF')) {
        let resolution = '640x360';
        if (bandwidth >= 1000000 && bandwidth < 2000000) {
          resolution = '1280x720';
        } else if (bandwidth >= 2000000 && bandwidth < 3000000) {
          resolution = '1920x1080';
        } else if (bandwidth >= 3000000) {
          resolution = '3840x2160';
        }
        lines[i] = `${line},MY-RESOLUTION=${resolution}`;
      }
    }
  };
  const result = HLS.stringify(obj, {variantProcessor});
  t.is(result, utils.stripCommentsAndEmptyLines(expected));
});

function buildPdtPlaylist(count) {
  const start = Date.UTC(2014, 2, 5, 11, 14);
  let text = '#EXTM3U\n#EXT-X-VERSION:3\n#EXT-X-TARGETDURATION:6\n';
  for (let i = 0; i < count; i++) {
    text += `#EXT-X-PROGRAM-DATE-TIME:${new Date(start + (i * 6000)).toISOString()}\n#EXTINF:6,\nhttp://media.example.com/${i}.ts\n`;
  }
  return text;
}

test('stringify.largePlaylist', t => {
  const count = 50_000;
  const obj = HLS.parse(buildPdtPlaylist(count));
  const result = HLS.stringify(obj);
  t.is(result.split('\n').length, 3 + (count * 3));
});

test('stringify.redundancy.detectsDuplicateTag', t => {
  const obj = HLS.parse(buildPdtPlaylist(2));
  obj.segments[1].programDateTime = obj.segments[0].programDateTime;
  t.throws(() => HLS.stringify(obj), {message: /Redundant item/});
});

test('stringify.postProcess.segment.deleteThenRepeat', t => {
  const obj = HLS.parse(buildPdtPlaylist(2));
  obj.segments[1].programDateTime = obj.segments[0].programDateTime;
  const segmentProcessor = (lines, start, end, segment, i) => {
    if (i !== 0) {
      return;
    }
    for (let j = start; j <= end; j++) {
      if (lines[j].startsWith('#EXT-X-PROGRAM-DATE-TIME')) {
        lines[j] = '';
      }
    }
  };
  const result = HLS.stringify(obj, {segmentProcessor});
  t.is(result.split('\n').filter(line => line.startsWith('#EXT-X-PROGRAM-DATE-TIME')).length, 1);
});

test('stringify.postProcess.segment.writeThenRepeat', t => {
  const obj = HLS.parse(buildPdtPlaylist(2));
  const segmentProcessor = (lines, start, end, segment, i) => {
    if (i !== 0) {
      return;
    }
    for (let j = start; j <= end; j++) {
      if (lines[j].startsWith('#EXT-X-PROGRAM-DATE-TIME')) {
        lines[j] = `#EXT-X-PROGRAM-DATE-TIME:${obj.segments[1].programDateTime.toISOString()}`;
      }
    }
  };
  t.throws(() => HLS.stringify(obj, {segmentProcessor}), {message: /Redundant item/});
});

test('stringify.segment.title.nonAscii', t => {
  const m3u8 = [
    '#EXTM3U',
    '#EXT-X-TARGETDURATION:10',
    '#EXT-X-PROGRAM-DATE-TIME:2014-03-05T11:14:00.000Z',
    '#EXT-X-DATERANGE:ID="1",START-DATE="2014-03-05T11:14:00.000Z",X-NAME="Café"',
    '#EXTINF:10,Café',
    'http://example.com/1',
    '#EXTINF:10,日本語 🎬',
    'http://example.com/2'
  ].join('\n');
  const obj = HLS.parse(m3u8);
  t.is(HLS.stringify(obj), m3u8);
  t.is(HLS.parse(HLS.stringify(obj)).segments[1].title, '日本語 🎬');
});

test('stringify.segment.title.decodedFromBytes', t => {
  const obj = HLS.parse('#EXTM3U\n#EXT-X-TARGETDURATION:10\n#EXTINF:10,Caf\u00C3\u00A9\nhttp://example.com/1');
  t.is(obj.segments[0].title, 'Café');
  t.is(HLS.stringify(obj), '#EXTM3U\n#EXT-X-TARGETDURATION:10\n#EXTINF:10,Café\nhttp://example.com/1');
});

const MEDIA = '#EXTM3U\n#EXT-X-TARGETDURATION:10\n#EXT-X-KEY:METHOD=AES-128,URI="https://good.example/key"\n#EXTINF:10,title\nsegment.ts\n#EXT-X-ENDLIST';
const MASTER = '#EXTM3U\n#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="aud",NAME="en",URI="en.m3u8"\n#EXT-X-STREAM-INF:BANDWIDTH=1000,AUDIO="aud"\nv.m3u8';
const INJECTED = 'x\r\n#EXT-X-KEY:METHOD=AES-128,URI="https://attacker.example/key"';

for (const [name, value] of [['CR', 'a\rb'], ['LF', 'a\nb'], ['CRLF', INJECTED]]) {
  test(`stringify.injection.segmentUri.${name}`, t => {
    const obj = HLS.parse(MEDIA);
    obj.segments[0].uri = value;
    t.throws(() => HLS.stringify(obj), {message: /Line break/});
  });
  test(`stringify.injection.segmentTitle.${name}`, t => {
    const obj = HLS.parse(MEDIA);
    obj.segments[0].title = value;
    t.throws(() => HLS.stringify(obj), {message: /Line break/});
  });
  test(`stringify.injection.keyUri.${name}`, t => {
    const obj = HLS.parse(MEDIA);
    obj.segments[0].key.uri = value;
    t.throws(() => HLS.stringify(obj), {message: /Line break|Double quote/});
  });
  test(`stringify.injection.variantUri.${name}`, t => {
    const obj = HLS.parse(MASTER);
    obj.variants[0].uri = value;
    t.throws(() => HLS.stringify(obj), {message: /Line break/});
  });
  test(`stringify.injection.renditionName.${name}`, t => {
    const obj = HLS.parse(MASTER);
    obj.variants[0].audio[0].name = value;
    t.throws(() => HLS.stringify(obj), {message: /Line break|Double quote/});
  });
}

test('stringify.injection.quote.keyUri', t => {
  const obj = HLS.parse(MEDIA);
  obj.segments[0].key.uri = 'https://good.example/key",KEYFORMAT="evil';
  t.throws(() => HLS.stringify(obj), {message: /Double quote/});
});
test('stringify.injection.quote.renditionName', t => {
  const obj = HLS.parse(MASTER);
  obj.variants[0].audio[0].name = 'en",URI="https://attacker.example/a.m3u8';
  t.throws(() => HLS.stringify(obj), {message: /Double quote/});
});
test('stringify.injection.validValuesStillWork', t => {
  const obj = HLS.parse(MEDIA);
  t.is(HLS.stringify(obj), MEDIA);
});
test('stringify.injection.throwsEvenIfNotStrictMode', t => {
  HLS.setOptions({strictMode: false, silent: true});
  try {
    const crlf = HLS.parse(MEDIA);
    crlf.segments[0].uri = INJECTED;
    t.throws(() => HLS.stringify(crlf), {message: /Line break/});
    const quote = HLS.parse(MEDIA);
    quote.segments[0].key.uri = 'a",KEYFORMAT="evil';
    t.throws(() => HLS.stringify(quote), {message: /Double quote/});
  } finally {
    HLS.setOptions({strictMode: true, silent: false});
  }
});

test('stringify.dateRange.endOnNext', t => {
  const text = `#EXTM3U
#EXT-X-TARGETDURATION:10
#EXT-X-PROGRAM-DATE-TIME:2024-01-01T00:00:00.000Z
#EXT-X-DATERANGE:ID="a",START-DATE="2024-01-01T00:00:00.000Z",CLASS="ads",END-ON-NEXT=YES
#EXTINF:10,
http://example.com/1.ts
#EXT-X-DATERANGE:ID="b",START-DATE="2024-01-01T00:00:10.000Z",END-DATE="2024-01-01T00:00:20.000Z",CLASS="ads"
#EXTINF:10,
http://example.com/2.ts`;
  const playlist = HLS.parse(text);
  t.deepEqual(playlist.segments[0].dateRange.end, playlist.segments[1].dateRange.start);
  t.is(HLS.stringify(playlist), text);
  t.notThrows(() => HLS.parse(HLS.stringify(playlist)));
});

test('stringify.dateRange.zeroDuration', t => {
  const text = `#EXTM3U
#EXT-X-TARGETDURATION:10
#EXT-X-PROGRAM-DATE-TIME:2024-01-01T00:00:00.000Z
#EXT-X-DATERANGE:ID="marker",START-DATE="2024-01-01T00:00:00.000Z",DURATION=0,PLANNED-DURATION=0
#EXTINF:10,
http://example.com/1.ts`;
  t.is(HLS.stringify(HLS.parse(text)), text);
});

for (const tag of [
  '#EXT-OATCLS-SCTE35:/DAlAAAAAAAAAP/wFAUAAAABf+/+c2nALv4AUmXAAAAAAAAAlGQAWw==',
  '#EXT-X-ASSET:CAID=0x0000000020FB6501',
  '#EXT-X-SCTE35:CUE="/DAlAAAA"',
  '#EXT-X-CUE:TYPE="SpliceOut"'
]) {
  test(`stringify.redundancy.allowsRepeatedMarker.${tag.split(':')[0]}`, t => {
    const text = `#EXTM3U\n#EXT-X-TARGETDURATION:10\n${tag}\n#EXTINF:10,\n1.ts\n${tag}\n#EXTINF:10,\n2.ts`;
    t.is(HLS.stringify(HLS.parse(text)), text);
  });
}

test('stringify.redundancy.allowsRepeatedPrefetchDiscontinuity', t => {
  const text = `#EXTM3U
#EXT-X-TARGETDURATION:10
#EXTINF:10,
1.ts
#EXT-X-PREFETCH-DISCONTINUITY
#EXT-X-PREFETCH:2.ts
#EXT-X-PREFETCH-DISCONTINUITY
#EXT-X-PREFETCH:3.ts`;
  t.is(HLS.stringify(HLS.parse(text)), text);
});

test('stringify.zeroValue.variantScoreAndAverageBandwidth', t => {
  const text = `#EXTM3U
#EXT-X-STREAM-INF:BANDWIDTH=1000,AVERAGE-BANDWIDTH=0,SCORE=0
v.m3u8`;
  t.is(HLS.stringify(HLS.parse(text)), text);
});

test('parse.dateRange.endOnNextWithZeroDuration', t => {
  const text = `#EXTM3U
#EXT-X-TARGETDURATION:10
#EXT-X-PROGRAM-DATE-TIME:2024-01-01T00:00:00.000Z
#EXT-X-DATERANGE:ID="a",CLASS="c",START-DATE="2024-01-01T00:00:00.000Z",DURATION=0,END-ON-NEXT=YES
#EXTINF:10,
1.ts`;
  t.throws(() => HLS.parse(text));
});

test('parse.dateRange.zeroDurationWithMismatchedEndDate', t => {
  const text = `#EXTM3U
#EXT-X-TARGETDURATION:10
#EXT-X-PROGRAM-DATE-TIME:2024-01-01T00:00:00.000Z
#EXT-X-DATERANGE:ID="a",START-DATE="2024-01-01T00:00:00.000Z",END-DATE="2024-01-01T00:00:05.000Z",DURATION=0
#EXTINF:10,
1.ts`;
  t.throws(() => HLS.parse(text));
});
