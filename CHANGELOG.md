# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Entries are derived from merged pull requests. Release dates are the npm publish dates.
Versions with no merged pull requests are omitted. Dependency updates are grouped as "Update dependencies".

## [Unreleased]

## [0.16.11] - 2027-01-02

### Fixed
- `parse()` keeps every `EXT-X-DATERANGE` when several come before one segment. The last one is the segment's `dateRange` as before, the others are in the playlist's `dateRanges`. They used to be dropped ([#204])
- `stringify()` no longer reports a repeated `EXT-X-DATERANGE` tag as redundant ([#204])
- `parse()` reads an `EXT-X-MAP` `BYTERANGE` without an offset as starting at byte 0. The offset used to be `-1`, and `stringify()` wrote it as `BYTERANGE="720@-1"` ([#206])
- `parse()` keeps a `DURATION` of 0 in `EXT-X-CUE-OUT`. It used to become `null`, and `stringify()` wrote it as `DURATION=null` ([#207])
- `stringify()` writes `AVERAGE-BANDWIDTH=0` and `SCORE=0` of a variant instead of dropping them ([#208])
- `parse()` treats `DURATION=0` of `EXT-X-DATERANGE` as present. `END-ON-NEXT=YES` with `DURATION=0`, and `DURATION=0` with a mismatched `END-DATE`, are now rejected as invalid ([#208])

## [0.16.10] - 2027-01-01

### Fixed
- `stringify()` writes a hinted `EXT-X-MAP` (`EXT-X-PRELOAD-HINT` with `TYPE=MAP`) as `EXT-X-PRELOAD-HINT` instead of an `EXT-X-MAP` with an invalid byte range ([#200])
- `parse()` is much faster on master playlists with many variants (e.g. 32,000 variants: about 12 s before, about 40 ms now) ([#202])

## [0.16.9] - 2026-12-31
### Fixed
- `stringify()` no longer garbles multi-byte characters (e.g. `é`, `日本語`) in `EXTINF` titles. Write the output as UTF-8 ([#199])
- `Segment.duration` is now optional in the TypeScript types ([#198])
- Corrected defaults and missing properties in the README data format ([#198])
## [0.16.8] - 2026-12-30

### Added
- Performance regression test, run as part of `npm test` ([#188])
- Add CHANGELOG.md following Keep a Changelog 1.1.0⁠ ([#189])
- Update `.gitignore` and `.npmignore` ([#190])

### Fixed
- `stringify()` writes a hexadecimal `X-` attribute of `EXT-X-DATERANGE` as hexadecimal, and `parse()` keeps all digits of an odd-length hexadecimal value ([#191])
- `stringify()` no longer writes `END-DATE` for an `EXT-X-DATERANGE` with `END-ON-NEXT=YES` ([#192])
- `stringify()` writes a zero `DURATION` or `PLANNED-DURATION` of `EXT-X-DATERANGE` instead of dropping it ([#193])
- `stringify()` no longer reports a repeated `EXT-X-GAP`, `EXT-X-PREFETCH-DISCONTINUITY` or ad marker tag as redundant ([#195])
- Optional playlist properties are now optional in the TypeScript types, matching the documentation ([#196])
- `LowLatencyCompatibility.canBlockReload` is now optional in the TypeScript types, with compile-time checks for optional and required fields ([#197])

## [0.16.7] - 2026-12-19

### Added
- Parse `EXT-X-CONTENT-STEERING` and the `PATHWAY-ID` attribute of `EXT-X-STREAM-INF` ([#184])

### Changed
- `stringify()` now throws on CRLF and quote injection regardless of `strictMode` ([#186])
- Update README: add missing tags and attributes, refresh the data structure diagram ([#185])

### Fixed
- Release workflow now publishes on version tags ([#187])

## [0.16.6] - 2026-12-17

### Security
- Fix CRLF and quote injection in `stringify()` ([#183])

## [0.16.5] - 2026-12-15

### Fixed
- `EXT-X-PART` `BYTERANGE` without an offset is parsed correctly and is quoted in `stringify()` ([#181])

## [0.16.4] - 2026-12-14

### Fixed
- The last segment that has only parts now gets the right `key` and `map` ([#180])

## [0.16.3] - 2026-12-12

### Changed
- Improve performance of `stringify()` for large playlists ([#178])
- Update dependencies ([#179])

### Fixed
- An apostrophe inside a quoted attribute value is treated as plain text ([#177])

## [0.16.2] - 2026-11-22

### Changed
- Update GitHub Actions ([#175])
- Update dependencies ([#176])

### Fixed
- Keep decoded `EXTINF` titles and leave a missing title `undefined` ([#174])

## [0.16.1] - 2026-03-29

### Added
- GitHub Action `release.yml` ([#171])

## [0.16.0] - 2025-12-04

### Added
- Support for the `EXT-X-DEFINE` tag ([#167])
- Support for the `EXT-X-DATERANGE` tag at media playlist level ([#168])

### Fixed
- Lint errors ([#169])

## [0.15.0] - 2025-10-08

### Added
- Parse and stringify the `CUE` attribute of `EXT-X-DATERANGE` ([#165])

### Changed
- Update dependencies ([#166])

## [0.14.0] - 2025-08-27

### Added
- Support for Content Steering ([#162])

### Changed
- Update dependencies ([#163])

## [0.13.6] - 2025-06-26

### Added
- Type discriminator for `MasterPlaylist` and `MediaPlaylist` ([#159])

### Changed
- Remove unnecessary type casts ([#160])
- Update dependencies ([#161])

## [0.13.4] - 2024-12-17

### Fixed
- `stringify()` supports segments without a duration ([#158])

## [0.13.3] - 2024-07-07

### Added
- Support `#EXT-X-GAP` in `stringify()` ([#157])

### Changed
- Remove explicit cast to tags when iterating over the lines of the playlist ([#156])
- Update dependencies to pass `npm audit` ([#155])

## [0.13.2] - 2024-04-21

### Fixed
- Wrong type of `stringify()` ([#153])

## [0.13.1] - 2024-04-21

### Fixed
- Wrong type of `stringify()` ([#152])

## [0.13.0] - 2024-04-21

### Added
- Post-processing hook to produce arbitrary output lines for segments ([#151])

## [0.12.0] - 2024-04-13

### Added
- Support for `EXT-X-GAP` ([#149])

### Changed
- Update dependencies ([#150])

## [0.11.1] - 2024-04-06

### Changed
- Add more types ([#147])
- Upgrade GitHub Actions ([#148])

## [0.11.0] - 2024-04-05

### Changed
- Update usage example in the README to match the new API ([#142])
- Update dependencies ([#146])

## [0.10.9] - 2024-03-17

### Added
- Tests for multiple rendition groups ([#137], [#138])

### Changed
- Generate type declarations automatically ([#134])
- Upgrade dependencies to fix `npm audit` failures ([#139], [#143])

## [0.10.8] - 2023-10-09

### Changed
- Add more explicit types ([#131])
- Update dependencies ([#132])

### Fixed
- `stringify()` failure with the `END-DATE` attribute of `EXT-X-DATERANGE` ([#133])

## [0.10.7] - 2023-08-27

### Added
- `PROGRAM-ID` attribute in `parse()` and `stringify()` ([#128])
- Option to type check with TypeScript ([#125])

### Changed
- Convert the source to TypeScript ([#127])
- Fix `package-lock.json` and remove coveralls ([#126])
- Update dependencies ([#124], [#130])

## [0.10.6] - 2023-01-31

### Changed
- Run tests against Node 16, 18 and 19 with GitHub Actions ([#119])
- Remove Travis CI ([#120])
- Update dependencies ([#123])

### Fixed
- Handle 0-indexed segment parts in rendition reports ([#113])

## [0.10.5] - 2022-12-04

### Changed
- Upgrade XO and other dependencies ([#115], [#116])
- Update dependencies ([#117])

## [0.10.4] - 2021-04-19

### Changed
- Update dependencies ([#105])

### Fixed
- Remove optional chaining for `DURATION` of attributes, and from tests ([#103], [#104])

## [0.10.3] - 2021-03-27

### Added
- More tests ([#102])

### Fixed
- Duration of `CUE-OUT` when it comes from the duration or a start attribute ([#101])

## [0.10.2] - 2021-03-20

### Changed
- Update dependencies ([#100])

### Fixed
- `EXT-X-BYTERANGE` is placed after other segment information ([#99])

## [0.10.1] - 2021-03-18

### Changed
- Update dependencies ([#97])

### Fixed
- Copy lines safely to avoid memory leaks ([#96])

## [0.10.0] - 2021-03-06

### Added
- Handle the `EXT-X-CUE-OUT` duration attribute ([#94])

### Changed
- Update dependencies ([#95])

## [0.9.0] - 2021-03-02

### Added
- More attributes in `EXT-X-STREAM-INF` ([#93])

### Changed
- Update dependencies ([#92])

### Fixed
- Append `CUE-IN` if there is an unclosed `CUE-OUT` in a VOD media playlist ([#90])

## [0.8.0] - 2021-02-15

### Added
- Support for `EXT-X-PREFETCH` from the LHLS proposal ([#85])
- Support for `EXT-X-PREFETCH-DISCONTINUITY` and tests for `EXT-X-PREFETCH` ([#87])

### Changed
- Update dependencies ([#86])

## [0.7.0] - 2020-12-29

### Added
- `silent` option to prevent logging ([#81], [#82])

### Changed
- Update dependencies ([#83])

### Security
- Bump `ini` from 1.3.5 to 1.3.7 ([#80])

## [0.6.4] - 2020-10-24

### Added
- `LICENSE` file and copyright notice ([#78], [#79])

### Changed
- Update dependencies ([#77])

## [0.6.3] - 2020-09-15

### Changed
- Allow redundancy in `#EXT-X-KEY` and `#EXT-X-MAP` ([#75])
- Update dependencies ([#74])

## [0.6.2] - 2020-08-01

### Added
- Browser `resolve.alias` field for webpack ([#71])

### Changed
- Update dependencies ([#72])

### Security
- Bump `lodash` from 4.17.15 to 4.17.19 ([#69])
- Bump `elliptic` from 6.5.2 to 6.5.3 ([#70])

## [0.6.1] - 2020-05-06

### Changed
- Allow a missing `START-DATE` attribute in `EXT-X-DATERANGE` ([#68])
- Update dependencies ([#67])

## [0.6.0] - 2020-04-05

### Added
- Support for the Apple Low Latency HLS spec ([#65])

## [0.5.1] - 2020-04-03

### Changed
- Update tests for the `BYTERANGE` attribute of `EXT-X-MAP` ([#64])
- Update dependencies ([#60], [#62])

### Fixed
- Add double quotes to `BYTERANGE` in `EXT-X-MAP` ([#63])

## [0.5.0] - 2019-11-10

### Added
- Parameter to set `CLOSED-CAPTIONS=NONE` when no variant has closed captions ([#57])

### Changed
- Update dependencies ([#58])

## [0.4.6] - 2019-09-28

### Changed
- Update dependencies ([#56])

## [0.4.5] - 2019-08-26

### Changed
- Update tests for multiple ad breaks ([#54])

### Security
- Bump `eslint-utils` from 1.3.1 to 1.4.2 ([#55])

## [0.4.4] - 2019-07-16

### Changed
- Allow multiple ad breaks ([#53])

## [0.4.3] - 2019-07-14

### Security
- Bump `lodash` from 4.17.11 to 4.17.14 ([#50])
- Bump `lodash.mergewith` from 4.6.1 to 4.6.2 ([#51])

## [0.4.2] - 2019-07-14

### Changed
- Update dependencies ([#49])

## [0.4.1] - 2019-06-26

### Fixed
- Preserve the position of `#EXT-X-MAP` tags ([#48])

## [0.4.0] - 2019-06-13

### Added
- Support for SCTE-35 tags ([#47])

### Changed
- Update dependencies ([#46])

## [0.3.0] - 2019-02-24

### Added
- Options can be set ([#45])

## [0.2.5] - 2019-02-13

### Changed
- Update dependencies ([#43])

### Fixed
- Stringify `BYTERANGE` correctly for `EXT-X-MAP` ([#42])

## [0.2.4] - 2018-12-10

### Changed
- Remove redundant checks on segment URIs ([#39])

## [0.2.3] - 2018-12-06

### Changed
- Relax a validation rule ([#37])

## [0.2.2] - 2018-10-24

### Changed
- Allow multiple `#EXT-X-MAP` ([#35])

## [0.2.1] - 2018-09-04

### Fixed
- webpack workflow ([#32])

## [0.2.0] - 2018-08-31

### Changed
- **Breaking:** Property names of JS objects no longer include hyphens ([#29])
- Update dependencies ([#28])

## [0.1.8] - 2018-05-13

### Added
- Support `EXT-X-STREAM-INF` with `CLOSED-CAPTIONS` set to `NONE` ([#26])

## [0.1.7] - 2018-05-13

### Changed
- Update dependencies ([#25])

## [0.1.6] - 2017-08-05

### Added
- Support for Node 8 ([#19])
- Support for redundant streams ([#23])

### Changed
- Remove an unused `require` in tests ([#21])

## [0.1.5] - 2017-05-21

### Changed
- Remove a dependency ([#18])

## [0.1.3] - 2017-05-20

### Added
- Browser build ([#16])

### Changed
- Remove redundancy ([#17])

## [0.1.2] - 2017-05-20

### Changed
- Remove all dependencies ([#15])

## [0.1.0] - 2017-05-15

### Added
- `stringify()` ([#8])
- Tests for all tags ([#13])

### Changed
- Use the `HLS` namespace instead of a class ([#5])
- Stop using the WHATWG URL ([#12])

[Unreleased]: https://github.com/kuu/hls-parser/compare/v0.16.11...HEAD
[0.16.11]: https://www.npmjs.com/package/hls-parser/v/0.16.11
[0.16.10]: https://www.npmjs.com/package/hls-parser/v/0.16.10
[0.16.9]: https://www.npmjs.com/package/hls-parser/v/0.16.9
[0.16.8]: https://www.npmjs.com/package/hls-parser/v/0.16.8
[0.16.7]: https://www.npmjs.com/package/hls-parser/v/0.16.7
[0.16.6]: https://www.npmjs.com/package/hls-parser/v/0.16.6
[0.16.5]: https://www.npmjs.com/package/hls-parser/v/0.16.5
[0.16.4]: https://www.npmjs.com/package/hls-parser/v/0.16.4
[0.16.3]: https://www.npmjs.com/package/hls-parser/v/0.16.3
[0.16.2]: https://www.npmjs.com/package/hls-parser/v/0.16.2
[0.16.1]: https://www.npmjs.com/package/hls-parser/v/0.16.1
[0.16.0]: https://www.npmjs.com/package/hls-parser/v/0.16.0
[0.15.0]: https://www.npmjs.com/package/hls-parser/v/0.15.0
[0.14.0]: https://www.npmjs.com/package/hls-parser/v/0.14.0
[0.13.6]: https://www.npmjs.com/package/hls-parser/v/0.13.6
[0.13.4]: https://www.npmjs.com/package/hls-parser/v/0.13.4
[0.13.3]: https://www.npmjs.com/package/hls-parser/v/0.13.3
[0.13.2]: https://www.npmjs.com/package/hls-parser/v/0.13.2
[0.13.1]: https://www.npmjs.com/package/hls-parser/v/0.13.1
[0.13.0]: https://www.npmjs.com/package/hls-parser/v/0.13.0
[0.12.0]: https://www.npmjs.com/package/hls-parser/v/0.12.0
[0.11.1]: https://www.npmjs.com/package/hls-parser/v/0.11.1
[0.11.0]: https://www.npmjs.com/package/hls-parser/v/0.11.0
[0.10.9]: https://www.npmjs.com/package/hls-parser/v/0.10.9
[0.10.8]: https://www.npmjs.com/package/hls-parser/v/0.10.8
[0.10.7]: https://www.npmjs.com/package/hls-parser/v/0.10.7
[0.10.6]: https://www.npmjs.com/package/hls-parser/v/0.10.6
[0.10.5]: https://www.npmjs.com/package/hls-parser/v/0.10.5
[0.10.4]: https://www.npmjs.com/package/hls-parser/v/0.10.4
[0.10.3]: https://www.npmjs.com/package/hls-parser/v/0.10.3
[0.10.2]: https://www.npmjs.com/package/hls-parser/v/0.10.2
[0.10.1]: https://www.npmjs.com/package/hls-parser/v/0.10.1
[0.10.0]: https://www.npmjs.com/package/hls-parser/v/0.10.0
[0.9.0]: https://www.npmjs.com/package/hls-parser/v/0.9.0
[0.8.0]: https://www.npmjs.com/package/hls-parser/v/0.8.0
[0.7.0]: https://www.npmjs.com/package/hls-parser/v/0.7.0
[0.6.4]: https://www.npmjs.com/package/hls-parser/v/0.6.4
[0.6.3]: https://www.npmjs.com/package/hls-parser/v/0.6.3
[0.6.2]: https://www.npmjs.com/package/hls-parser/v/0.6.2
[0.6.1]: https://www.npmjs.com/package/hls-parser/v/0.6.1
[0.6.0]: https://www.npmjs.com/package/hls-parser/v/0.6.0
[0.5.1]: https://www.npmjs.com/package/hls-parser/v/0.5.1
[0.5.0]: https://www.npmjs.com/package/hls-parser/v/0.5.0
[0.4.6]: https://www.npmjs.com/package/hls-parser/v/0.4.6
[0.4.5]: https://www.npmjs.com/package/hls-parser/v/0.4.5
[0.4.4]: https://www.npmjs.com/package/hls-parser/v/0.4.4
[0.4.3]: https://www.npmjs.com/package/hls-parser/v/0.4.3
[0.4.2]: https://www.npmjs.com/package/hls-parser/v/0.4.2
[0.4.1]: https://www.npmjs.com/package/hls-parser/v/0.4.1
[0.4.0]: https://www.npmjs.com/package/hls-parser/v/0.4.0
[0.3.0]: https://www.npmjs.com/package/hls-parser/v/0.3.0
[0.2.5]: https://www.npmjs.com/package/hls-parser/v/0.2.5
[0.2.4]: https://www.npmjs.com/package/hls-parser/v/0.2.4
[0.2.3]: https://www.npmjs.com/package/hls-parser/v/0.2.3
[0.2.2]: https://www.npmjs.com/package/hls-parser/v/0.2.2
[0.2.1]: https://www.npmjs.com/package/hls-parser/v/0.2.1
[0.2.0]: https://www.npmjs.com/package/hls-parser/v/0.2.0
[0.1.8]: https://www.npmjs.com/package/hls-parser/v/0.1.8
[0.1.7]: https://www.npmjs.com/package/hls-parser/v/0.1.7
[0.1.6]: https://www.npmjs.com/package/hls-parser/v/0.1.6
[0.1.5]: https://www.npmjs.com/package/hls-parser/v/0.1.5
[0.1.3]: https://www.npmjs.com/package/hls-parser/v/0.1.3
[0.1.2]: https://www.npmjs.com/package/hls-parser/v/0.1.2
[0.1.0]: https://www.npmjs.com/package/hls-parser/v/0.1.0
[#5]: https://github.com/kuu/hls-parser/pull/5
[#8]: https://github.com/kuu/hls-parser/pull/8
[#12]: https://github.com/kuu/hls-parser/pull/12
[#13]: https://github.com/kuu/hls-parser/pull/13
[#15]: https://github.com/kuu/hls-parser/pull/15
[#16]: https://github.com/kuu/hls-parser/pull/16
[#17]: https://github.com/kuu/hls-parser/pull/17
[#18]: https://github.com/kuu/hls-parser/pull/18
[#19]: https://github.com/kuu/hls-parser/pull/19
[#21]: https://github.com/kuu/hls-parser/pull/21
[#23]: https://github.com/kuu/hls-parser/pull/23
[#25]: https://github.com/kuu/hls-parser/pull/25
[#26]: https://github.com/kuu/hls-parser/pull/26
[#28]: https://github.com/kuu/hls-parser/pull/28
[#29]: https://github.com/kuu/hls-parser/pull/29
[#32]: https://github.com/kuu/hls-parser/pull/32
[#35]: https://github.com/kuu/hls-parser/pull/35
[#37]: https://github.com/kuu/hls-parser/pull/37
[#39]: https://github.com/kuu/hls-parser/pull/39
[#42]: https://github.com/kuu/hls-parser/pull/42
[#43]: https://github.com/kuu/hls-parser/pull/43
[#45]: https://github.com/kuu/hls-parser/pull/45
[#46]: https://github.com/kuu/hls-parser/pull/46
[#47]: https://github.com/kuu/hls-parser/pull/47
[#48]: https://github.com/kuu/hls-parser/pull/48
[#49]: https://github.com/kuu/hls-parser/pull/49
[#50]: https://github.com/kuu/hls-parser/pull/50
[#51]: https://github.com/kuu/hls-parser/pull/51
[#53]: https://github.com/kuu/hls-parser/pull/53
[#54]: https://github.com/kuu/hls-parser/pull/54
[#55]: https://github.com/kuu/hls-parser/pull/55
[#56]: https://github.com/kuu/hls-parser/pull/56
[#57]: https://github.com/kuu/hls-parser/pull/57
[#58]: https://github.com/kuu/hls-parser/pull/58
[#60]: https://github.com/kuu/hls-parser/pull/60
[#62]: https://github.com/kuu/hls-parser/pull/62
[#63]: https://github.com/kuu/hls-parser/pull/63
[#64]: https://github.com/kuu/hls-parser/pull/64
[#65]: https://github.com/kuu/hls-parser/pull/65
[#67]: https://github.com/kuu/hls-parser/pull/67
[#68]: https://github.com/kuu/hls-parser/pull/68
[#69]: https://github.com/kuu/hls-parser/pull/69
[#70]: https://github.com/kuu/hls-parser/pull/70
[#71]: https://github.com/kuu/hls-parser/pull/71
[#72]: https://github.com/kuu/hls-parser/pull/72
[#74]: https://github.com/kuu/hls-parser/pull/74
[#75]: https://github.com/kuu/hls-parser/pull/75
[#77]: https://github.com/kuu/hls-parser/pull/77
[#78]: https://github.com/kuu/hls-parser/pull/78
[#79]: https://github.com/kuu/hls-parser/pull/79
[#80]: https://github.com/kuu/hls-parser/pull/80
[#81]: https://github.com/kuu/hls-parser/pull/81
[#82]: https://github.com/kuu/hls-parser/pull/82
[#83]: https://github.com/kuu/hls-parser/pull/83
[#85]: https://github.com/kuu/hls-parser/pull/85
[#86]: https://github.com/kuu/hls-parser/pull/86
[#87]: https://github.com/kuu/hls-parser/pull/87
[#90]: https://github.com/kuu/hls-parser/pull/90
[#92]: https://github.com/kuu/hls-parser/pull/92
[#93]: https://github.com/kuu/hls-parser/pull/93
[#94]: https://github.com/kuu/hls-parser/pull/94
[#95]: https://github.com/kuu/hls-parser/pull/95
[#96]: https://github.com/kuu/hls-parser/pull/96
[#97]: https://github.com/kuu/hls-parser/pull/97
[#99]: https://github.com/kuu/hls-parser/pull/99
[#100]: https://github.com/kuu/hls-parser/pull/100
[#101]: https://github.com/kuu/hls-parser/pull/101
[#102]: https://github.com/kuu/hls-parser/pull/102
[#103]: https://github.com/kuu/hls-parser/pull/103
[#104]: https://github.com/kuu/hls-parser/pull/104
[#105]: https://github.com/kuu/hls-parser/pull/105
[#113]: https://github.com/kuu/hls-parser/pull/113
[#115]: https://github.com/kuu/hls-parser/pull/115
[#116]: https://github.com/kuu/hls-parser/pull/116
[#117]: https://github.com/kuu/hls-parser/pull/117
[#119]: https://github.com/kuu/hls-parser/pull/119
[#120]: https://github.com/kuu/hls-parser/pull/120
[#123]: https://github.com/kuu/hls-parser/pull/123
[#124]: https://github.com/kuu/hls-parser/pull/124
[#125]: https://github.com/kuu/hls-parser/pull/125
[#126]: https://github.com/kuu/hls-parser/pull/126
[#127]: https://github.com/kuu/hls-parser/pull/127
[#128]: https://github.com/kuu/hls-parser/pull/128
[#130]: https://github.com/kuu/hls-parser/pull/130
[#131]: https://github.com/kuu/hls-parser/pull/131
[#132]: https://github.com/kuu/hls-parser/pull/132
[#133]: https://github.com/kuu/hls-parser/pull/133
[#134]: https://github.com/kuu/hls-parser/pull/134
[#137]: https://github.com/kuu/hls-parser/pull/137
[#138]: https://github.com/kuu/hls-parser/pull/138
[#139]: https://github.com/kuu/hls-parser/pull/139
[#142]: https://github.com/kuu/hls-parser/pull/142
[#143]: https://github.com/kuu/hls-parser/pull/143
[#146]: https://github.com/kuu/hls-parser/pull/146
[#147]: https://github.com/kuu/hls-parser/pull/147
[#148]: https://github.com/kuu/hls-parser/pull/148
[#149]: https://github.com/kuu/hls-parser/pull/149
[#150]: https://github.com/kuu/hls-parser/pull/150
[#151]: https://github.com/kuu/hls-parser/pull/151
[#152]: https://github.com/kuu/hls-parser/pull/152
[#153]: https://github.com/kuu/hls-parser/pull/153
[#155]: https://github.com/kuu/hls-parser/pull/155
[#156]: https://github.com/kuu/hls-parser/pull/156
[#157]: https://github.com/kuu/hls-parser/pull/157
[#158]: https://github.com/kuu/hls-parser/pull/158
[#159]: https://github.com/kuu/hls-parser/pull/159
[#160]: https://github.com/kuu/hls-parser/pull/160
[#161]: https://github.com/kuu/hls-parser/pull/161
[#162]: https://github.com/kuu/hls-parser/pull/162
[#163]: https://github.com/kuu/hls-parser/pull/163
[#165]: https://github.com/kuu/hls-parser/pull/165
[#166]: https://github.com/kuu/hls-parser/pull/166
[#167]: https://github.com/kuu/hls-parser/pull/167
[#168]: https://github.com/kuu/hls-parser/pull/168
[#169]: https://github.com/kuu/hls-parser/pull/169
[#171]: https://github.com/kuu/hls-parser/pull/171
[#174]: https://github.com/kuu/hls-parser/pull/174
[#175]: https://github.com/kuu/hls-parser/pull/175
[#176]: https://github.com/kuu/hls-parser/pull/176
[#177]: https://github.com/kuu/hls-parser/pull/177
[#178]: https://github.com/kuu/hls-parser/pull/178
[#179]: https://github.com/kuu/hls-parser/pull/179
[#180]: https://github.com/kuu/hls-parser/pull/180
[#181]: https://github.com/kuu/hls-parser/pull/181
[#183]: https://github.com/kuu/hls-parser/pull/183
[#184]: https://github.com/kuu/hls-parser/pull/184
[#185]: https://github.com/kuu/hls-parser/pull/185
[#186]: https://github.com/kuu/hls-parser/pull/186
[#187]: https://github.com/kuu/hls-parser/pull/187
[#188]: https://github.com/kuu/hls-parser/pull/188
[#189]: https://github.com/kuu/hls-parser/pull/189
[#190]: https://github.com/kuu/hls-parser/pull/190
[#191]: https://github.com/kuu/hls-parser/pull/191
[#192]: https://github.com/kuu/hls-parser/pull/192
[#193]: https://github.com/kuu/hls-parser/pull/193
[#195]: https://github.com/kuu/hls-parser/pull/195
[#196]: https://github.com/kuu/hls-parser/pull/196
[#197]: https://github.com/kuu/hls-parser/pull/197
[#198]: https://github.com/kuu/hls-parser/pull/198
[#199]: https://github.com/kuu/hls-parser/pull/199
[#200]: https://github.com/kuu/hls-parser/pull/200
[#202]: https://github.com/kuu/hls-parser/pull/202
[#204]: https://github.com/kuu/hls-parser/pull/204
[#206]: https://github.com/kuu/hls-parser/pull/206
[#207]: https://github.com/kuu/hls-parser/pull/207
[#208]: https://github.com/kuu/hls-parser/pull/208
