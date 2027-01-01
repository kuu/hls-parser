/*
 * Compile-time checks that the public types agree with the HLS spec
 * (draft-pantos-hls-rfc8216bis) on which fields are OPTIONAL.
 * Run with `npm run type-check:optional`. Nothing here runs at runtime.
 *
 * A field listed under `Optional` must accept absence (`undefined`).
 * A field listed under `Required` must not.
 */
import type {
  Rendition,
  Variant,
  ContentSteering,
  MediaPlaylist,
  Segment,
  RenditionReport,
// eslint-disable-next-line n/file-extension-in-import
} from '../types';

type IsOptional<T, K extends keyof T> = Record<never, never> extends Pick<T, K> ? true : false;
// eslint-disable-next-line @typescript-eslint/ban-types
type AcceptsNull<T, K extends keyof T> = null extends T[K] ? true : false;
type LowLatency = NonNullable<MediaPlaylist['lowLatencyCompatibility']>;

// Fails to compile unless every entry is `true`.
type AllTrue<T extends Record<string, true>> = T;

export type Optional = AllTrue<{
  // EXT-X-MEDIA
  'Rendition.isDefault': IsOptional<Rendition, 'isDefault'>;
  'Rendition.autoselect': IsOptional<Rendition, 'autoselect'>;
  'Rendition.forced': IsOptional<Rendition, 'forced'>;
  // EXT-X-STREAM-INF
  'Variant.score': IsOptional<Variant, 'score'>;
  'Variant.allowedCpc': IsOptional<Variant, 'allowedCpc'>;
  'Variant.videoRange': IsOptional<Variant, 'videoRange'>;
  'Variant.stableVariantId': IsOptional<Variant, 'stableVariantId'>;
  'Variant.pathwayId': IsOptional<Variant, 'pathwayId'>;
  // EXT-X-CONTENT-STEERING
  'ContentSteering.pathwayId': IsOptional<ContentSteering, 'pathwayId'>;
  // EXT-X-SERVER-CONTROL
  'LowLatency.canBlockReload': IsOptional<LowLatency, 'canBlockReload'>;
  'LowLatency.canSkipUntil': IsOptional<LowLatency, 'canSkipUntil'>;
  'LowLatency.holdBack': IsOptional<LowLatency, 'holdBack'>;
  'LowLatency.partHoldBack': IsOptional<LowLatency, 'partHoldBack'>;
  // Segment
  'Segment.mimeType': IsOptional<Segment, 'mimeType'>;
  // Absent for a segment that only holds an EXT-X-PRELOAD-HINT
  'Segment.duration': IsOptional<Segment, 'duration'>;
  'Segment.byterange': IsOptional<Segment, 'byterange'>;
  'Segment.key': IsOptional<Segment, 'key'>;
  'Segment.map': IsOptional<Segment, 'map'>;
  // EXT-X-RENDITION-REPORT
  'RenditionReport.lastPart': IsOptional<RenditionReport, 'lastPart'>;
}>;

// The parser sets these to null when no EXT-X-KEY / EXT-X-MAP applies.
export type Nullable = AllTrue<{
  'Segment.key': AcceptsNull<Segment, 'key'>;
  'Segment.map': AcceptsNull<Segment, 'map'>;
}>;

// Attributes the spec marks REQUIRED must stay required.
export type Required = AllTrue<{
  'Rendition.name': IsOptional<Rendition, 'name'> extends false ? true : false;
  'Rendition.groupId': IsOptional<Rendition, 'groupId'> extends false ? true : false;
  'Variant.bandwidth': IsOptional<Variant, 'bandwidth'> extends false ? true : false;
  'ContentSteering.serverUri': IsOptional<ContentSteering, 'serverUri'> extends false ? true : false;
  'RenditionReport.uri': IsOptional<RenditionReport, 'uri'> extends false ? true : false;
}>;
