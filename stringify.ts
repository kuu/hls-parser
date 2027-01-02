import * as utils from './utils';
import {
  Byterange,
  DateRange, Key,
  MasterPlaylist,
  MediaInitializationSection,
  MediaPlaylist,
  PartialSegment,
  Rendition,
  Segment,
  SessionData,
  SpliceInfo,
  Variant,
  PostProcess,
  ContentSteering,
} from './types';

const ALLOW_REDUNDANCY = [
  '#EXTINF',
  '#EXT-X-BYTERANGE',
  '#EXT-X-DISCONTINUITY',
  '#EXT-X-PREFETCH-DISCONTINUITY',
  '#EXT-X-GAP',
  '#EXT-X-DATERANGE',
  '#EXT-X-STREAM-INF',
  '#EXT-X-CUE',
  '#EXT-OATCLS-SCTE35',
  '#EXT-X-ASSET',
  '#EXT-X-SCTE35',
  '#EXT-X-KEY',
  '#EXT-X-MAP'
];

const SKIP_IF_REDUNDANT = [
  '#EXT-X-MEDIA'
];

const LINE_BREAK = /[\r\n]/;
// To prevent a quote between quotes
function quoted(value: string | number) {
  const str = String(value);
  if (str.includes('"')) {
    throw new Error(`Invalid Playlist : Double quote detected in a quoted-string (${JSON.stringify(str)})`);
  }
  return `"${str}"`;
}
class LineArray extends Array<string> {
  baseUri?: string;
  // Lines that went through the redundancy check. Used as a fast pre-filter so that
  // the O(n) `includes` scan only runs when a duplicate is likely.
  // It may hold stale entries if a post-processor overwrites lines by index,
  // which is why a hit is always confirmed with `includes`.
  private readonly seen = new Set<string>();

  constructor(baseUri?: string) {
    super();
    this.baseUri = baseUri;
  }

  override push(...elems: string[]) {
    // redundancy check
    for (const elem of elems) {
      if (!elem.startsWith('#')) {
        super.push(elem);
        continue;
      }
      if (ALLOW_REDUNDANCY.some(item => elem.startsWith(item))) {
        super.push(elem);
        continue;
      }
      if (this.seen.has(elem) && this.includes(elem)) {
        if (SKIP_IF_REDUNDANT.some(item => elem.startsWith(item))) {
          continue;
        }
        utils.INVALIDPLAYLIST(`Redundant item (${elem})`);
      }
      this.seen.add(elem);
      super.push(elem);
    }
    return this.length;
  }

  // Register lines a post-processor may have written by index (its range plus the preceding line)
  resync(start: number, end: number) {
    for (let i = Math.max(0, start - 1); i <= end && i < this.length; i++) {
      const line = this[i];
      if (typeof line === 'string' && line.startsWith('#')) {
        this.seen.add(line);
      }
    }
  }

  override join(separator: string | undefined = ','): string {
    // To prevent CRLF injection
    for (const line of this) {
      if (typeof line === 'string' && LINE_BREAK.test(line)) {
        throw new Error(`Invalid Playlist : Line break detected in a line (${JSON.stringify(line)})`);
      }
    }
    for (let i = this.length - 1; i >= 0; i--) {
      if (!this[i]) {
        this.splice(i, 1);
      }
    }
    return super.join(separator);
  }
}

function buildDecimalFloatingNumber(num: number, fixed?: number) {
  let roundFactor = 1000;
  if (fixed) {
    roundFactor = 10 ** fixed;
  }
  const rounded = Math.round(num * roundFactor) / roundFactor;
  return fixed ? rounded.toFixed(fixed) : rounded;
}

function getNumberOfDecimalPlaces(num: number) {
  const str = num.toString(10);
  const index = str.indexOf('.');
  if (index === -1) {
    return 0;
  }
  return str.length - index - 1;
}

function buildMasterPlaylist(lines: LineArray, playlist: MasterPlaylist, postProcess: PostProcess | undefined) {
  if (playlist.contentSteering) {
    lines.push(buildContentSteeringServer(playlist.contentSteering));
  }
  for (const sessionData of playlist.sessionDataList) {
    lines.push(buildSessionData(sessionData));
  }
  for (const sessionKey of playlist.sessionKeyList) {
    lines.push(buildKey(sessionKey, true));
  }
  for (const [i, variant] of playlist.variants.entries()) {
    const base = lines.length;
    buildVariant(lines, variant);
    if (postProcess?.variantProcessor) {
      postProcess.variantProcessor(lines, base, lines.length - 1, variant, i);
      lines.resync(base, lines.length - 1);
    }
  }
}

function buildContentSteeringServer(contentSteering: ContentSteering) {
  const attrs = [`SERVER-URI=${quoted(contentSteering.serverUri)}`];
  if (contentSteering.pathwayId) {
    attrs.push(`PATHWAY-ID=${quoted(contentSteering.pathwayId)}`);
  }
  return `#EXT-X-CONTENT-STEERING:${attrs.join(',')}`;
}

function buildSessionData(sessionData: SessionData) {
  const attrs = [`DATA-ID=${quoted(sessionData.id)}`];
  if (sessionData.language) {
    attrs.push(`LANGUAGE=${quoted(sessionData.language)}`);
  }
  if (sessionData.value) {
    attrs.push(`VALUE=${quoted(sessionData.value)}`);
  } else if (sessionData.uri) {
    attrs.push(`URI=${quoted(sessionData.uri)}`);
  }
  return `#EXT-X-SESSION-DATA:${attrs.join(',')}`;
}

function buildKey(key: Key, isSessionKey?: boolean) {
  const name = isSessionKey ? '#EXT-X-SESSION-KEY' : '#EXT-X-KEY';
  const attrs = [`METHOD=${key.method}`];
  if (key.uri) {
    attrs.push(`URI=${quoted(key.uri)}`);
  }
  if (key.iv) {
    if (key.iv.byteLength !== 16) {
      utils.INVALIDPLAYLIST('IV must be a 128-bit unsigned integer');
    }
    attrs.push(`IV=${utils.byteSequenceToHex(key.iv)}`);
  }
  if (key.format) {
    attrs.push(`KEYFORMAT=${quoted(key.format)}`);
  }
  if (key.formatVersion) {
    attrs.push(`KEYFORMATVERSIONS=${quoted(key.formatVersion)}`);
  }
  return `${name}:${attrs.join(',')}`;
}

function buildVariant(lines: LineArray, variant: Variant) {
  const name = variant.isIFrameOnly ? '#EXT-X-I-FRAME-STREAM-INF' : '#EXT-X-STREAM-INF';
  const attrs = [`BANDWIDTH=${variant.bandwidth}`];
  if (variant.averageBandwidth !== undefined) {
    attrs.push(`AVERAGE-BANDWIDTH=${variant.averageBandwidth}`);
  }
  if (variant.isIFrameOnly) {
    attrs.push(`URI=${quoted(variant.uri)}`);
  }
  if (variant.codecs) {
    attrs.push(`CODECS=${quoted(variant.codecs)}`);
  }
  if (variant.resolution) {
    attrs.push(`RESOLUTION=${variant.resolution.width}x${variant.resolution.height}`);
  }
  if (variant.frameRate) {
    attrs.push(`FRAME-RATE=${buildDecimalFloatingNumber(variant.frameRate, 3)}`);
  }
  if (variant.hdcpLevel) {
    attrs.push(`HDCP-LEVEL=${variant.hdcpLevel}`);
  }
  if (variant.audio.length > 0) {
    attrs.push(`AUDIO=${quoted(variant.audio[0].groupId)}`);
    for (const rendition of variant.audio) {
      lines.push(buildRendition(rendition));
    }
  }
  if (variant.video.length > 0) {
    attrs.push(`VIDEO=${quoted(variant.video[0].groupId)}`);
    for (const rendition of variant.video) {
      lines.push(buildRendition(rendition));
    }
  }
  if (variant.subtitles.length > 0) {
    attrs.push(`SUBTITLES=${quoted(variant.subtitles[0].groupId)}`);
    for (const rendition of variant.subtitles) {
      lines.push(buildRendition(rendition));
    }
  }
  if (utils.getOptions().allowClosedCaptionsNone && variant.closedCaptions.length === 0) {
    attrs.push(`CLOSED-CAPTIONS=NONE`);
  } else if (variant.closedCaptions.length > 0) {
    attrs.push(`CLOSED-CAPTIONS=${quoted(variant.closedCaptions[0].groupId)}`);
    for (const rendition of variant.closedCaptions) {
      lines.push((buildRendition(rendition)));
    }
  }
  if (variant.score !== undefined) {
    attrs.push(`SCORE=${variant.score}`);
  }
  if (variant.allowedCpc) {
    const list: string[] = [];
    for (const {format, cpcList} of variant.allowedCpc) {
      list.push(`${format}:${cpcList.join('/')}`);
    }
    attrs.push(`ALLOWED-CPC=${quoted(list.join(','))}`);
  }
  if (variant.videoRange) {
    attrs.push(`VIDEO-RANGE=${variant.videoRange}`);
  }
  if (variant.stableVariantId) {
    attrs.push(`STABLE-VARIANT-ID=${quoted(variant.stableVariantId)}`);
  }
  if (variant.pathwayId) {
    attrs.push(`PATHWAY-ID=${quoted(variant.pathwayId)}`);
  }
  if (variant.programId) {
    attrs.push(`PROGRAM-ID=${variant.programId}`);
  }
  lines.push(`${name}:${attrs.join(',')}`);
  if (!variant.isIFrameOnly) {
    lines.push(`${variant.uri}`);
  }
}

function buildRendition(rendition: Rendition) {
  const attrs = [
    `TYPE=${rendition.type}`,
    `GROUP-ID=${quoted(rendition.groupId)}`,
    `NAME=${quoted(rendition.name)}`
  ];
  if (rendition.isDefault !== undefined) {
    attrs.push(`DEFAULT=${rendition.isDefault ? 'YES' : 'NO'}`);
  }
  if (rendition.autoselect !== undefined) {
    attrs.push(`AUTOSELECT=${rendition.autoselect ? 'YES' : 'NO'}`);
  }
  if (rendition.forced !== undefined) {
    attrs.push(`FORCED=${rendition.forced ? 'YES' : 'NO'}`);
  }
  if (rendition.language) {
    attrs.push(`LANGUAGE=${quoted(rendition.language)}`);
  }
  if (rendition.assocLanguage) {
    attrs.push(`ASSOC-LANGUAGE=${quoted(rendition.assocLanguage)}`);
  }
  if (rendition.instreamId) {
    attrs.push(`INSTREAM-ID=${quoted(rendition.instreamId)}`);
  }
  if (rendition.characteristics) {
    attrs.push(`CHARACTERISTICS=${quoted(rendition.characteristics)}`);
  }
  if (rendition.channels) {
    attrs.push(`CHANNELS=${quoted(rendition.channels)}`);
  }
  if (rendition.uri) {
    attrs.push(`URI=${quoted(rendition.uri)}`);
  }
  return `#EXT-X-MEDIA:${attrs.join(',')}`;
}

function buildMediaPlaylist(lines: LineArray, playlist: MediaPlaylist, postProcess: PostProcess | undefined) {
  let lastKey = '';
  let lastMap = '';
  let unclosedCueIn = false;

  if (playlist.targetDuration) {
    lines.push(`#EXT-X-TARGETDURATION:${playlist.targetDuration}`);
  }
  if (playlist.lowLatencyCompatibility) {
    const {canBlockReload, canSkipUntil, holdBack, partHoldBack} = playlist.lowLatencyCompatibility;
    const params: string[] = [];
    params.push(`CAN-BLOCK-RELOAD=${canBlockReload ? 'YES' : 'NO'}`);
    if (canSkipUntil !== undefined) {
      params.push(`CAN-SKIP-UNTIL=${canSkipUntil}`);
    }
    if (holdBack !== undefined) {
      params.push(`HOLD-BACK=${holdBack}`);
    }
    if (partHoldBack !== undefined) {
      params.push(`PART-HOLD-BACK=${partHoldBack}`);
    }
    lines.push(`#EXT-X-SERVER-CONTROL:${params.join(',')}`);
  }
  if (playlist.partTargetDuration) {
    lines.push(`#EXT-X-PART-INF:PART-TARGET=${playlist.partTargetDuration}`);
  }
  if (playlist.mediaSequenceBase) {
    lines.push(`#EXT-X-MEDIA-SEQUENCE:${playlist.mediaSequenceBase}`);
  }
  if (playlist.discontinuitySequenceBase) {
    lines.push(`#EXT-X-DISCONTINUITY-SEQUENCE:${playlist.discontinuitySequenceBase}`);
  }
  if (playlist.playlistType) {
    lines.push(`#EXT-X-PLAYLIST-TYPE:${playlist.playlistType}`);
  }
  if (playlist.isIFrame) {
    lines.push(`#EXT-X-I-FRAMES-ONLY`);
  }
  if (playlist.skip > 0) {
    lines.push(`#EXT-X-SKIP:SKIPPED-SEGMENTS=${playlist.skip}`);
  }
  for (const dateRange of playlist.dateRanges) {
    lines.push(buildDateRange(dateRange));
  }
  for (const [i, segment] of playlist.segments.entries()) {
    const base = lines.length;
    let markerType = '';
    [lastKey, lastMap, markerType] = buildSegment(lines, segment, lastKey, lastMap, playlist.version);
    if (markerType === 'OUT') {
      unclosedCueIn = true;
    } else if (markerType === 'IN' && unclosedCueIn) {
      unclosedCueIn = false;
    }
    if (postProcess?.segmentProcessor) {
      postProcess.segmentProcessor(lines, base, lines.length - 1, segment, i);
      lines.resync(base, lines.length - 1);
    }
  }
  if (playlist.playlistType === 'VOD' && unclosedCueIn) {
    lines.push('#EXT-X-CUE-IN');
  }
  if (playlist.prefetchSegments.length > 2) {
    utils.INVALIDPLAYLIST('The server must deliver no more than two prefetch segments');
  }
  for (const segment of playlist.prefetchSegments) {
    if (segment.discontinuity) {
      lines.push(`#EXT-X-PREFETCH-DISCONTINUITY`);
    }
    lines.push(`#EXT-X-PREFETCH:${segment.uri}`);
  }
  if (playlist.endlist) {
    lines.push(`#EXT-X-ENDLIST`);
  }
  for (const report of playlist.renditionReports) {
    const params: string[] = [];
    params.push(`URI=${quoted(report.uri)}`, `LAST-MSN=${report.lastMSN}`);
    if (report.lastPart !== undefined) {
      params.push(`LAST-PART=${report.lastPart}`);
    }
    lines.push(`#EXT-X-RENDITION-REPORT:${params.join(',')}`);
  }
}

function buildSegment(lines: LineArray, segment: Segment, lastKey: string, lastMap: string, version = 1) {
  let hint = false;
  let markerType = '';

  if (segment.discontinuity) {
    lines.push(`#EXT-X-DISCONTINUITY`);
  }
  if (segment.gap) {
    lines.push(`#EXT-X-GAP`);
  }
  if (segment.key) {
    const line = buildKey(segment.key);
    if (line !== lastKey) {
      lines.push(line);
      lastKey = line;
    }
  }
  if (segment.map && !segment.map.hint) {
    const line = buildMap(segment.map);
    if (line !== lastMap) {
      lines.push(line);
      lastMap = line;
    }
  }
  if (segment.programDateTime) {
    lines.push(`#EXT-X-PROGRAM-DATE-TIME:${utils.formatDate(segment.programDateTime)}`);
  }
  if (segment.dateRange) {
    lines.push(buildDateRange(segment.dateRange));
  }
  if (segment.markers.length > 0) {
    markerType = buildMarkers(lines, segment.markers);
  }
  if (segment.parts.length > 0) {
    hint = buildParts(lines, segment.parts);
  }
  if (segment.map?.hint) {
    const line = buildPreloadHint('MAP', segment.map);
    if (line !== lastMap) {
      lines.push(line);
      lastMap = line;
    }
  }
  if (hint) {
    return [lastKey, lastMap];
  }
  if (typeof segment.duration === 'number' && !Number.isNaN(segment.duration)) {
    const duration = version < 3 ? Math.round(segment.duration) : buildDecimalFloatingNumber(segment.duration, getNumberOfDecimalPlaces(segment.duration));
    lines.push(`#EXTINF:${duration},${segment.title || ''}`);
  }
  if (segment.byterange) {
    lines.push(`#EXT-X-BYTERANGE:${buildByteRange(segment.byterange)}`);
  }
  Array.prototype.push.call(lines, `${segment.uri}`); // URIs could be redundant when EXT-X-BYTERANGE is used
  return [lastKey, lastMap, markerType];
}

function buildMap(map: MediaInitializationSection) {
  const attrs = [`URI=${quoted(map.uri)}`];
  if (map.byterange) {
    attrs.push(`BYTERANGE=${quoted(buildByteRange(map.byterange))}`);
  }
  return `#EXT-X-MAP:${attrs.join(',')}`;
}

function buildByteRange({offset, length}: Byterange) {
  return `${length}@${offset}`;
}

function buildDateRange(dateRange: DateRange) {
  const attrs = [
    `ID=${quoted(dateRange.id)}`
  ];
  if (dateRange.start) {
    attrs.push(`START-DATE=${quoted(utils.formatDate(dateRange.start))}`);
  }
  if (dateRange.cue) {
    attrs.push(`CUE=${quoted(dateRange.cue)}`);
  }
  // END-DATE must not be used with END-ON-NEXT=YES (parse() works out the end of such a range)
  if (dateRange.end && !dateRange.endOnNext) {
    attrs.push(`END-DATE=${quoted(utils.formatDate(dateRange.end))}`);
  }
  if (dateRange.duration !== undefined) {
    attrs.push(`DURATION=${dateRange.duration}`);
  }
  if (dateRange.plannedDuration !== undefined) {
    attrs.push(`PLANNED-DURATION=${dateRange.plannedDuration}`);
  }
  if (dateRange.classId) {
    attrs.push(`CLASS=${quoted(dateRange.classId)}`);
  }
  if (dateRange.endOnNext) {
    attrs.push(`END-ON-NEXT=YES`);
  }
  for (const key of Object.keys(dateRange.attributes)) {
    if (key.startsWith('X-')) {
      if (typeof dateRange.attributes[key] === 'number') {
        attrs.push(`${key}=${dateRange.attributes[key]}`);
      } else if (dateRange.attributes[key] instanceof Uint8Array) {
        attrs.push(`${key}=${utils.byteSequenceToHex(dateRange.attributes[key])}`);
      } else {
        attrs.push(`${key}=${quoted(dateRange.attributes[key])}`);
      }
    } else if (key.startsWith('SCTE35-')) {
      attrs.push(`${key}=${utils.byteSequenceToHex(dateRange.attributes[key])}`);
    }
  }
  return `#EXT-X-DATERANGE:${attrs.join(',')}`;
}

function buildMarkers(lines: LineArray, markers: SpliceInfo[]) {
  let type = '';
  for (const marker of markers) {
    if (marker.type === 'OUT') {
      type = 'OUT';
      lines.push(`#EXT-X-CUE-OUT:DURATION=${marker.duration}`);
    } else if (marker.type === 'IN') {
      type = 'IN';
      lines.push('#EXT-X-CUE-IN');
    } else if (marker.type === 'RAW') {
      const value = marker.value ? `:${marker.value}` : '';
      lines.push(`#${marker.tagName}${value}`);
    }
  }
  return type;
}

function buildParts(lines: LineArray, parts: PartialSegment[]) {
  let hint = false;
  for (const part of parts) {
    if (part.hint) {
      lines.push(buildPreloadHint('PART', part));
      hint = true;
    } else {
      const params: string[] = [];
      params.push(`DURATION=${part.duration}`, `URI=${quoted(part.uri)}`);
      if (part.byterange) {
        params.push(`BYTERANGE=${quoted(buildByteRange(part.byterange))}`);
      }
      if (part.independent) {
        params.push('INDEPENDENT=YES');
      }
      if (part.gap) {
        params.push('GAP=YES');
      }
      lines.push(`#EXT-X-PART:${params.join(',')}`);
    }
  }
  return hint;
}

function buildPreloadHint(type: 'PART' | 'MAP', {uri, byterange}: PartialSegment | MediaInitializationSection) {
  const params = [`TYPE=${type}`, `URI=${quoted(uri)}`];
  if (byterange) {
    const {offset, length} = byterange;
    params.push(`BYTERANGE-START=${offset}`);
    if (length) {
      params.push(`BYTERANGE-LENGTH=${length}`);
    }
  }
  return `#EXT-X-PRELOAD-HINT:${params.join(',')}`;
}

function buildDefines(define: Record<string, string>) {
  const attrs: string[] = [];
  for (const attr in define) {
    attrs.push(`${attr}=${quoted(define[attr])}`);
  }
  return `#EXT-X-DEFINE:${attrs.join(',')}`;
}

function stringify(playlist: MasterPlaylist | MediaPlaylist, postProcess?: PostProcess): string {
  utils.PARAMCHECK(playlist);
  utils.ASSERT('Not a playlist', playlist.type === 'playlist');
  const lines = new LineArray(playlist.uri);
  lines.push('#EXTM3U');
  if (playlist.version) {
    lines.push(`#EXT-X-VERSION:${playlist.version}`);
  }
  if (playlist.independentSegments) {
    lines.push('#EXT-X-INDEPENDENT-SEGMENTS');
  }
  if (playlist.start) {
    lines.push(`#EXT-X-START:TIME-OFFSET=${buildDecimalFloatingNumber(playlist.start.offset)}${playlist.start.precise ? ',PRECISE=YES' : ''}`);
  }
  if (playlist.defines) {
    for (const session of playlist.defines) {
      lines.push(buildDefines(session));
    }
  }
  if (playlist.isMasterPlaylist) {
    buildMasterPlaylist(lines, playlist, postProcess);
  } else {
    buildMediaPlaylist(lines, playlist, postProcess);
  }
  // console.log('<<<');
  // console.log(lines.join('\n'));
  // console.log('>>>');
  return lines.join('\n');
}

export default stringify;
