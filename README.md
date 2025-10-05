# HLS/M3U8 Parser and Generator

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg)](https://www.typescriptlang.org/)

A comprehensive, TypeScript-first library for parsing and generating HLS (HTTP Live Streaming) M3U8 playlists. Built with modern web standards and comprehensive validation support.

## 🚀 Features

- **🔧 Generate HLS Playlists**: Create master and media playlists programmatically
- **📖 Parse HLS Playlists**: Extract structured data from existing M3U8 files
- **✅ Validate Playlists**: Comprehensive validation with detailed error reporting
- **🔍 Compare Playlists**: Detect differences and compatibility issues
- **📊 Utility Functions**: Hash generation, normalization, and more
- **🎯 TypeScript Support**: Full type definitions and IntelliSense support
- **⚡ High Performance**: Optimized for speed and memory efficiency
- **🔒 Security**: No external dependencies for core functionality

## 📦 Installation

```bash
npm install hls-m3u8-parser
```

```bash
yarn add hls-m3u8-parser
```

```bash
pnpm add hls-m3u8-parser
```

## 🎯 Quick Start

### Generating a Master Playlist

```typescript
import { HLSPlaylistGenerator } from 'hls-m3u8-parser';

const generator = new HLSPlaylistGenerator();

const variants = [
  {
    name: '1080p',
    width: 1920,
    height: 1080,
    bandwidth: 5000000,
    videoBitrate: '4800k',
    audioBitrate: '128k',
    codec: 'avc1.64001f,mp4a.40.2',
    playlistPath: 'video/1080p.m3u8'
  },
  {
    name: '720p',
    width: 1280,
    height: 720,
    bandwidth: 2800000,
    videoBitrate: '2500k',
    audioBitrate: '128k',
    codec: 'avc1.4d001f,mp4a.40.2',
    playlistPath: 'video/720p.m3u8'
  }
];

const masterPlaylist = generator.generateMasterPlaylist(variants);
console.log(masterPlaylist);
```

### Generating a Media Playlist

```typescript
import { HLSPlaylistGenerator } from 'hls-m3u8-parser';

const generator = new HLSPlaylistGenerator();

const segments = [
  { duration: 6.0, uri: 'segment001.ts' },
  { duration: 6.0, uri: 'segment002.ts' },
  { duration: 6.0, uri: 'segment003.ts' }
];

const mediaPlaylist = generator.generateVariantPlaylist(segments);
console.log(mediaPlaylist);
```

### Parsing an HLS Playlist

```typescript
import { HLSPlaylistParser } from 'hls-m3u8-parser';

const playlistContent = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-STREAM-INF:BANDWIDTH=5000000,RESOLUTION=1920x1080,CODECS="avc1.64001f,mp4a.40.2"
video/1080p.m3u8`;

const parser = new HLSPlaylistParser(playlistContent);
const parsed = parser.parse();

console.log('Playlist type:', parsed.type);
console.log('Version:', parsed.version);
console.log('Variants:', parsed.variants);
```

### Validating a Playlist

```typescript
import { HLSPlaylistValidator } from 'hls-m3u8-parser';

const playlist = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXTINF:6.0,
segment.ts`;

const result = HLSPlaylistValidator.validate(playlist);

if (result.valid) {
  console.log('Playlist is valid!');
} else {
  console.log('Validation errors:', result.errors);
  console.log('Warnings:', result.warnings);
}
```

## 📚 API Reference

### HLSPlaylistGenerator

The main class for generating HLS playlists.

#### Constructor

```typescript
new HLSPlaylistGenerator(config?: HLSGeneratorConfig)
```

#### Methods

##### `generateMasterPlaylist(variants, audioTracks?, subtitles?)`

Generates a master playlist with variant streams.

```typescript
const playlist = generator.generateMasterPlaylist(
  variants: HLSVariant[],
  audioTracks?: HLSAudioTrack[],
  subtitles?: HLSSubtitle[]
): string
```

##### `generateVariantPlaylist(segments)`

Generates a media playlist with segments.

```typescript
const playlist = generator.generateVariantPlaylist(
  segments: HLSSegment[]
): string
```

##### `generateSubtitlePlaylist(vttPath, duration)`

Generates a subtitle playlist.

```typescript
const playlist = generator.generateSubtitlePlaylist(
  vttPath: string,
  duration: number
): string
```

##### Static Methods

- `calculateBandwidth(videoBitrate: string, audioBitrate: string): number`
- `generateCodecString(profile: 'baseline' | 'main' | 'high'): string`
- `detectProfile(height: number): 'baseline' | 'main' | 'high'`

### HLSPlaylistParser

Parses HLS playlists and extracts structured data.

#### Constructor

```typescript
new HLSPlaylistParser(content: string)
```

#### Methods

##### `parse()`

Parses the playlist content and returns structured data.

```typescript
const parsed = parser.parse(): ParsedPlaylist
```

##### `extractSegments()`

Extracts only the segments from a media playlist.

```typescript
const segments = parser.extractSegments(): HLSSegment[]
```

##### `getBasicInfo()`

Gets basic playlist information without full parsing.

```typescript
const info = parser.getBasicInfo(): { type: 'master' | 'media', version: number }
```

##### `validateSyntax()`

Validates the playlist syntax.

```typescript
const validation = parser.validateSyntax(): ValidationResult
```

### HLSPlaylistValidator

Provides comprehensive validation for HLS playlists.

#### Static Methods

##### `validate(playlist)`

Validates an HLS playlist string.

```typescript
const result = HLSPlaylistValidator.validate(playlist: string): ValidationResult
```

##### `validateAndRepair(playlist)`

Validates and attempts to repair the playlist.

```typescript
const result = HLSPlaylistValidator.validateAndRepair(playlist: string): ValidationResult & { repairedContent?: string }
```

##### `validateParsedPlaylist(parsedPlaylist)`

Validates a parsed playlist object.

```typescript
const result = HLSPlaylistValidator.validateParsedPlaylist(parsedPlaylist: ParsedPlaylist): ValidationResult
```

##### `comparePlaylists(playlist1, playlist2)`

Compares two playlists and identifies differences.

```typescript
const result = HLSPlaylistValidator.comparePlaylists(
  playlist1: string,
  playlist2: string
): ComparisonResult
```

### HLSUtils

Utility functions for working with HLS playlists.

#### Static Methods

##### `comparePlaylists(playlist1, playlist2)`

Compares two playlists for compatibility.

```typescript
const result = HLSUtils.comparePlaylists(playlist1: string, playlist2: string): CompatibilityReport
```

##### `generatePlaylistHash(playlist)`

Generates a SHA256 hash of the playlist.

```typescript
const hash = HLSUtils.generatePlaylistHash(playlist: string): string
```

##### `normalizePlaylist(playlist)`

Normalizes a playlist by adding missing headers.

```typescript
const normalized = HLSUtils.normalizePlaylist(playlist: string): string
```

## 🏗️ Type Definitions

### Core Interfaces

#### `HLSVariant`

```typescript
interface HLSVariant {
  name: string;
  width: number;
  height: number;
  bandwidth: number;
  videoBitrate: string;
  audioBitrate: string;
  codec: string;
  playlistPath: string;
  frameRate?: number;
  audioGroup?: string;
  subtitleGroup?: string;
}
```

#### `HLSSegment`

```typescript
interface HLSSegment {
  duration: number;
  uri: string;
  byteRange?: string;
}
```

#### `HLSGeneratorConfig`

```typescript
interface HLSGeneratorConfig {
  targetDuration: number;
  version: number;
  playlistType: 'VOD' | 'EVENT';
  allowCache: boolean;
}
```

#### `ParsedPlaylist`

```typescript
interface ParsedPlaylist {
  type: 'master' | 'media';
  version: number;
  targetDuration?: number;
  mediaSequence?: number;
  playlistType?: 'VOD' | 'EVENT';
  allowCache?: boolean;
  endList?: boolean;
  segments?: HLSSegment[];
  variants?: ParsedVariant[];
  audioTracks?: ParsedAudioTrack[];
  subtitles?: ParsedSubtitle[];
  rawTags: RawTag[];
  metadata: PlaylistMetadata;
}
```

## 🧪 Advanced Examples

### Master Playlist with Audio Tracks and Subtitles

```typescript
import { HLSPlaylistGenerator } from 'hls-m3u8-parser';

const generator = new HLSPlaylistGenerator();

const variants = [
  {
    name: '1080p',
    width: 1920,
    height: 1080,
    bandwidth: 5000000,
    videoBitrate: '4800k',
    audioBitrate: '128k',
    codec: 'avc1.64001f,mp4a.40.2',
    playlistPath: 'video/1080p.m3u8',
    audioGroup: 'audio',
    subtitleGroup: 'subs'
  }
];

const audioTracks = [
  {
    groupId: 'audio',
    name: 'English',
    language: 'en',
    isDefault: true,
    channels: '2',
    playlistPath: 'audio/english.m3u8'
  },
  {
    groupId: 'audio',
    name: 'Spanish',
    language: 'es',
    isDefault: false,
    channels: '2',
    playlistPath: 'audio/spanish.m3u8'
  }
];

const subtitles = [
  {
    groupId: 'subs',
    name: 'English',
    language: 'en',
    isDefault: true,
    isForced: false,
    playlistPath: 'subtitles/english.m3u8'
  }
];

const masterPlaylist = generator.generateMasterPlaylist(variants, audioTracks, subtitles);
```

### Live Streaming Playlist

```typescript
import { HLSPlaylistGenerator } from 'hls-m3u8-parser';

const liveGenerator = new HLSPlaylistGenerator({
  targetDuration: 6,
  version: 6,
  playlistType: 'EVENT',
  allowCache: false
});

const segments = [
  { duration: 6.0, uri: 'live_segment_001.ts' },
  { duration: 6.0, uri: 'live_segment_002.ts' },
  { duration: 6.0, uri: 'live_segment_003.ts' }
];

const livePlaylist = liveGenerator.generateVariantPlaylist(segments);
// Note: No #EXT-X-ENDLIST tag for live streams
```

### Playlist Validation with Error Handling

```typescript
import { HLSPlaylistValidator } from 'hls-m3u8-parser';

const problematicPlaylist = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXTINF:8.0,  // This exceeds target duration!
segment.ts`;

const result = HLSPlaylistValidator.validate(problematicPlaylist);

if (!result.valid) {
  console.log('Validation failed:');
  result.errors.forEach(error => {
    console.log(`❌ ${error.code}: ${error.message}`);
  });
  
  result.warnings.forEach(warning => {
    console.log(`⚠️  ${warning.code}: ${warning.message}`);
  });
}
```

### Playlist Comparison and Analysis

```typescript
import { HLSUtils, HLSPlaylistValidator } from 'hls-m3u8-parser';

const playlist1 = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXTINF:6.0,
segment1.ts`;

const playlist2 = `#EXTM3U
#EXT-X-VERSION:4
#EXT-X-TARGETDURATION:8
#EXTINF:8.0,
segment2.ts`;

// Compare for compatibility
const compatibility = HLSUtils.comparePlaylists(playlist1, playlist2);
console.log('Compatible:', compatibility.compatible);

// Detailed comparison
const detailed = HLSPlaylistValidator.comparePlaylists(playlist1, playlist2);
console.log('Differences:', detailed.differences);
```

## 🧪 Testing

The library includes comprehensive test suites:

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## 🔧 Development

```bash
# Clone the repository
git clone https://github.com/nglmercer/hls-m3u8-parser.git
cd hls-m3u8-parser

# Install dependencies
npm install

# Build the project
npm run build

# Run tests
npm test

# Lint the code
npm run lint

# Format code
npm run format
```

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Please read our contributing guidelines and submit pull requests to our GitHub repository.

## 📞 Support

- 📧 [GitHub Issues](https://github.com/nglmercer/hls-m3u8-parser/issues)
- 📖 [Documentation](https://github.com/nglmercer/hls-m3u8-parser#readme)
- 💬 [Discussions](https://github.com/nglmercer/hls-m3u8-parser/discussions)

## 🏷️ Keywords

- HLS
- M3U8
- HTTP Live Streaming
- Playlist
- Parser
- Generator
- TypeScript
- Video Streaming
- Media Streaming
- Apple HLS
- Streaming Protocol

---