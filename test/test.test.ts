/**
 * Comprehensive Tests for HLS/M3U8 Parser and Generator Library Validation
 * Tests cover all major functionality, edge cases, and error handling
 */

import { describe, test, expect, beforeEach } from 'bun:test';
import { 
  HLSPlaylistGenerator, 
  HLSPlaylistParser, 
  HLSPlaylistValidator, 
  HLSUtils,
  createGenerator,
  createParser
} from '../dist/index.js';
import type { 
  HLSVariant, 
  HLSAudioTrack, 
  HLSSubtitle, 
  HLSSegment, 
  HLSGeneratorConfig,
  ParsedPlaylist,
  ValidationResult
} from '../dist/types.d.ts';

describe('HLSPlaylistGenerator', () => {
  let generator: HLSPlaylistGenerator;

  beforeEach(() => {
    generator = new HLSPlaylistGenerator();
  });

  describe('Constructor and Configuration', () => {
    test('should create generator with default config', () => {
      const generator = new HLSPlaylistGenerator();
      expect(generator).toBeDefined();
      expect(generator).toBeInstanceOf(HLSPlaylistGenerator);
    });

    test('should create generator with custom config', () => {
      const customConfig: HLSGeneratorConfig = {
        targetDuration: 10,
        version: 4,
        playlistType: 'EVENT',
        allowCache: false
      };
      const generator = new HLSPlaylistGenerator(customConfig);
      expect(generator).toBeDefined();
      expect(generator).toBeInstanceOf(HLSPlaylistGenerator);
    });

    test('should handle partial config', () => {
      const partialConfig = { targetDuration: 15 };
      const generator = new HLSPlaylistGenerator(partialConfig as HLSGeneratorConfig);
      expect(generator).toBeDefined();
    });
  });

  describe('Factory Functions', () => {
    test('createGenerator should return HLSPlaylistGenerator instance', () => {
      const generator = createGenerator();
      expect(generator).toBeInstanceOf(HLSPlaylistGenerator);
    });

    test('createGenerator should accept config parameter', () => {
      const config: HLSGeneratorConfig = {
        targetDuration: 8,
        version: 6,
        playlistType: 'VOD',
        allowCache: true
      };
      const generator = createGenerator(config);
      expect(generator).toBeInstanceOf(HLSPlaylistGenerator);
    });
  });

  describe('Master Playlist Generation', () => {
    test('should generate basic master playlist', () => {
      const variants: HLSVariant[] = [
        {
          name: '1080p',
          width: 1920,
          height: 1080,
          bandwidth: 5000000,
          videoBitrate: '4500k',
          audioBitrate: '128k',
          codec: 'avc1.64001f,mp4a.40.2',
          playlistPath: 'video/quality_1080p.m3u8'
        },
        {
          name: '720p',
          width: 1280,
          height: 720,
          bandwidth: 3000000,
          videoBitrate: '2800k',
          audioBitrate: '128k',
          codec: 'avc1.4d001f,mp4a.40.2',
          playlistPath: 'video/quality_720p.m3u8'
        }
      ];

      const playlist = generator.generateMasterPlaylist(variants);
      
      expect(playlist).toContain('#EXTM3U');
      expect(playlist).toContain('#EXT-X-VERSION:3');
      expect(playlist).toContain('#EXT-X-STREAM-INF:');
      expect(playlist).toContain('BANDWIDTH=5000000');
      expect(playlist).toContain('BANDWIDTH=3000000');
      expect(playlist).toContain('RESOLUTION=1920x1080');
      expect(playlist).toContain('RESOLUTION=1280x720');
      expect(playlist).toContain('CODECS="avc1.64001f,mp4a.40.2"');
    });

    test('should handle master playlist with additional properties', () => {
      const variants: HLSVariant[] = [
        {
          name: '1080p60',
          width: 1920,
          height: 1080,
          bandwidth: 6000000,
          videoBitrate: '5500k',
          audioBitrate: '192k',
          codec: 'avc1.64001f,mp4a.40.2',
          playlistPath: 'video/1080p60.m3u8',
          frameRate: 60,
          audioGroup: 'audio',
          subtitleGroup: 'subs'
        }
      ];

      const playlist = generator.generateMasterPlaylist(variants);
      
      expect(playlist).toContain('FRAME-RATE=60');
      expect(playlist).toContain('AUDIO="audio"');
      expect(playlist).toContain('SUBTITLES="subs"');
    });

    test('should handle empty variants array', () => {
      const variants: HLSVariant[] = [];
      const playlist = generator.generateMasterPlaylist(variants);
      
      expect(playlist).toContain('#EXTM3U');
      expect(playlist).toContain('#EXT-X-VERSION:3');
      // Should not contain any stream info
      expect(playlist).not.toContain('#EXT-X-STREAM-INF:');
    });
  });

  describe('Variant/Media Playlist Generation', () => {
    test('should generate basic variant playlist', () => {
      const segments: HLSSegment[] = [
        { duration: 6.0, uri: 'segment1.ts' },
        { duration: 6.0, uri: 'segment2.ts' },
        { duration: 6.0, uri: 'segment3.ts' }
      ];

      const playlist = generator.generateVariantPlaylist(segments);
      
      expect(playlist).toContain('#EXTM3U');
      expect(playlist).toContain('#EXT-X-VERSION:3');
      expect(playlist).toContain('#EXT-X-TARGETDURATION:6');
      expect(playlist).toContain('#EXTINF:6.000000,');
      expect(playlist).toContain('segment1.ts');
      expect(playlist).toContain('segment2.ts');
      expect(playlist).toContain('segment3.ts');
      expect(playlist).toContain('#EXT-X-ENDLIST');
    });

    test('should handle segments with byte ranges', () => {
      const segments: HLSSegment[] = [
        { duration: 6.0, uri: 'segment1.ts', byteRange: '0-1000' },
        { duration: 6.0, uri: 'segment1.ts', byteRange: '1001-2000' }
      ];

      const playlist = generator.generateVariantPlaylist(segments);
      
      expect(playlist).toContain('#EXT-X-BYTERANGE:1001@0');
      expect(playlist).toContain('#EXT-X-BYTERANGE:1000@1001');
    });

    test('should handle empty segments array', () => {
      const segments: HLSSegment[] = [];
      const playlist = generator.generateVariantPlaylist(segments);
      
      expect(playlist).toContain('#EXTM3U');
      expect(playlist).toContain('#EXT-X-VERSION:3');
      expect(playlist).toContain('#EXT-X-TARGETDURATION:0');
      expect(playlist).toContain('#EXT-X-ENDLIST');
      // Should not contain any segment info
      expect(playlist).not.toContain('#EXTINF:');
    });

    test('should handle custom configuration', () => {
      const customConfig: HLSGeneratorConfig = {
        targetDuration: 10,
        version: 6,
        playlistType: 'EVENT',
        allowCache: true
      };
      const customGenerator = new HLSPlaylistGenerator(customConfig);
      
      const segments: HLSSegment[] = [
        { duration: 8.5, uri: 'segment1.ts' }
      ];

      const playlist = customGenerator.generateVariantPlaylist(segments);
      
      expect(playlist).toContain('#EXT-X-VERSION:6');
      expect(playlist).toContain('#EXT-X-TARGETDURATION:10');
      expect(playlist).toContain('#EXT-X-PLAYLIST-TYPE:EVENT');
      expect(playlist).toContain('#EXT-X-ALLOW-CACHE:YES');
    });
  });

  describe('Subtitle Playlist Generation', () => {
    test('should generate subtitle playlist', () => {
      const vttPath = 'subtitles_en.vtt';
      const duration = 3600; // 1 hour

      const playlist = generator.generateSubtitlePlaylist(vttPath, duration);
      
      expect(playlist).toContain('#EXTM3U');
      expect(playlist).toContain('#EXT-X-VERSION:3');
      expect(playlist).toContain('#EXT-X-TARGETDURATION:3600');
      expect(playlist).toContain('#EXTINF:3600.000000,');
      expect(playlist).toContain('subtitles_en.vtt');
      expect(playlist).toContain('#EXT-X-ENDLIST');
    });

    test('should handle zero duration', () => {
      const vttPath = 'subtitles_empty.vtt';
      const duration = 0;

      const playlist = generator.generateSubtitlePlaylist(vttPath, duration);
      
      expect(playlist).toContain('#EXT-X-TARGETDURATION:0');
      expect(playlist).toContain('#EXTINF:0.000000,');
    });

    test('should handle floating point duration', () => {
      const vttPath = 'subtitles_partial.vtt';
      const duration = 123.456;

      const playlist = generator.generateSubtitlePlaylist(vttPath, duration);
      
      expect(playlist).toContain('#EXTINF:123.456000,');
    });
  });

  describe('Utility Methods', () => {
    test('should calculate bandwidth correctly', () => {
      const bandwidth = HLSPlaylistGenerator.calculateBandwidth('4500k', '128k');
      expect(bandwidth).toBe(4628000); // (4500 + 128) * 1000
    });

    test('should handle bandwidth calculation with different formats', () => {
      expect(HLSPlaylistGenerator.calculateBandwidth('1000k', '64k')).toBe(1064000);
      expect(HLSPlaylistGenerator.calculateBandwidth('2000', '128')).toBe(2128); // Handles plain numbers
      expect(HLSPlaylistGenerator.calculateBandwidth('0k', '0k')).toBe(0);
    });

    test('should generate codec string correctly', () => {
      const codec = HLSPlaylistGenerator.generateCodecString('main');
      expect(codec).toBe('avc1.4d001f,mp4a.40.2');
    });

    test('should generate codec strings for different profiles', () => {
      expect(HLSPlaylistGenerator.generateCodecString('baseline')).toBe('avc1.42001e,mp4a.40.2');
      expect(HLSPlaylistGenerator.generateCodecString('main')).toBe('avc1.4d001f,mp4a.40.2');
      expect(HLSPlaylistGenerator.generateCodecString('high')).toBe('avc1.64001f,mp4a.40.2');
    });

    test('should detect profile correctly', () => {
      expect(HLSPlaylistGenerator.detectProfile(1080)).toBe('high');
      expect(HLSPlaylistGenerator.detectProfile(720)).toBe('main');
      expect(HLSPlaylistGenerator.detectProfile(480)).toBe('baseline');
    });

    test('should handle edge cases for profile detection', () => {
      expect(HLSPlaylistGenerator.detectProfile(1440)).toBe('high');
      expect(HLSPlaylistGenerator.detectProfile(2160)).toBe('high');
      expect(HLSPlaylistGenerator.detectProfile(360)).toBe('baseline');
      expect(HLSPlaylistGenerator.detectProfile(240)).toBe('baseline');
    });
  });
});

describe('HLSPlaylistParser', () => {
  let parser: HLSPlaylistParser;

  describe('Master Playlist Parsing', () => {
    test('should parse basic master playlist', () => {
      const content = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-STREAM-INF:BANDWIDTH=5000000,RESOLUTION=1920x1080,CODECS="avc1.64001f,mp4a.40.2"
video/quality_1080p.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=2800000,RESOLUTION=1280x720,CODECS="avc1.4d001f,mp4a.40.2"
video/quality_720p.m3u8`;

      parser = new HLSPlaylistParser(content);
      const parsed = parser.parse();

      expect(parsed).toBeDefined();
      expect(parsed.type).toBe('master');
      expect(parsed.version).toBe(3);
      expect(parsed.variants).toHaveLength(2);
      expect(parsed.variants?.[0].bandwidth).toBe(5000000);
      expect(parsed.variants?.[0].resolution).toEqual({ width: 1920, height: 1080 });
      expect(parsed.variants?.[0].codecs).toBe('avc1.64001f,mp4a.40.2');
      expect(parsed.variants?.[0].uri).toBe('video/quality_1080p.m3u8');
    });

    test('should parse master playlist with audio tracks', () => {
      const content = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="audio",NAME="English",LANGUAGE="en",DEFAULT=YES,AUTOSELECT=YES,CHANNELS="2",URI="audio/audio_en.m3u8"
#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="audio",NAME="Spanish",LANGUAGE="es",DEFAULT=NO,AUTOSELECT=YES,CHANNELS="2",URI="audio/audio_es.m3u8"
#EXT-X-STREAM-INF:BANDWIDTH=5000000,RESOLUTION=1920x1080,CODECS="avc1.64001f,mp4a.40.2",AUDIO="audio"
video/quality_1080p.m3u8`;

      parser = new HLSPlaylistParser(content);
      const parsed = parser.parse();

      expect(parsed.audioTracks).toHaveLength(2);
      expect(parsed.audioTracks?.[0].name).toBe('English');
      expect(parsed.audioTracks?.[0].language).toBe('en');
      expect(parsed.audioTracks?.[0].default).toBe(true);
      expect(parsed.audioTracks?.[1].name).toBe('Spanish');
      expect(parsed.audioTracks?.[1].language).toBe('es');
    });

    test('should get basic info without full parsing', () => {
      const content = `#EXTM3U
#EXT-X-VERSION:4
#EXT-X-STREAM-INF:BANDWIDTH=5000000,RESOLUTION=1920x1080
video.m3u8`;

      parser = new HLSPlaylistParser(content);
      const basicInfo = parser.getBasicInfo();

      expect(basicInfo.type).toBe('master');
      expect(basicInfo.version).toBe(4);
    });
  });

  describe('Media Playlist Parsing', () => {
    test('should parse basic media playlist', () => {
      const content = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:10
#EXT-X-MEDIA-SEQUENCE:0
#EXT-X-PLAYLIST-TYPE:VOD
#EXTINF:9.009,
segment1.ts
#EXTINF:9.009,
segment2.ts
#EXT-X-ENDLIST`;

      parser = new HLSPlaylistParser(content);
      const parsed = parser.parse();

      expect(parsed.type).toBe('media');
      expect(parsed.version).toBe(3);
      expect(parsed.targetDuration).toBe(10);
      expect(parsed.mediaSequence).toBe(0);
      expect(parsed.playlistType).toBe('VOD');
      expect(parsed.endList).toBe(true);
      expect(parsed.segments).toHaveLength(2);
      expect(parsed.segments?.[0].duration).toBe(9.009);
      expect(parsed.segments?.[0].uri).toBe('segment1.ts');
    });

    test('should extract segments', () => {
      const content = `#EXTM3U
#EXT-X-VERSION:3
#EXTINF:6.0,
segment1.ts
#EXTINF:4.5,
segment2.ts
#EXTINF:8.2,
segment3.ts`;

      parser = new HLSPlaylistParser(content);
      const segments = parser.extractSegments();

      expect(segments).toHaveLength(3);
      expect(segments[0].duration).toBe(6.0);
      expect(segments[0].uri).toBe('segment1.ts');
      expect(segments[1].duration).toBe(4.5);
      expect(segments[2].duration).toBe(8.2);
    });
  });

  describe('Factory Functions', () => {
    test('createParser should return HLSPlaylistParser instance', () => {
      const content = '#EXTM3U\n#EXT-X-VERSION:3';
      const parser = createParser(content);
      expect(parser).toBeInstanceOf(HLSPlaylistParser);
    });
  });
});

describe('HLSPlaylistValidator', () => {
  describe('Basic Validation', () => {
    test('should validate valid VOD playlist', () => {
      const validPlaylist = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXT-X-MEDIA-SEQUENCE:0
#EXT-X-PLAYLIST-TYPE:VOD

#EXTINF:6.0,
segment1.ts
#EXTINF:6.0,
segment2.ts
#EXT-X-ENDLIST`;

      const result = HLSPlaylistValidator.validate(validPlaylist);
      expect(result).toBeDefined();
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.warnings).toHaveLength(0);
    });

    test('should validate valid LIVE playlist', () => {
      const validPlaylist = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXT-X-MEDIA-SEQUENCE:0

#EXTINF:6.0,
segment1.ts
#EXTINF:6.0,
segment2.ts`;

      const result = HLSPlaylistValidator.validate(validPlaylist);
      expect(result).toBeDefined();
      expect(result.valid).toBe(true);
    });

    test('should detect invalid playlist format', () => {
      const invalidPlaylist = `#INVALID_PLAYLIST
#EXT-X-VERSION:3`;

      const result = HLSPlaylistValidator.validate(invalidPlaylist);
      expect(result).toBeDefined();
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    test('should detect missing required tags', () => {
      const incompletePlaylist = `#EXTM3U
#EXTINF:6.0,
segment1.ts`;

      const result = HLSPlaylistValidator.validate(incompletePlaylist);
      expect(result).toBeDefined();
      expect(result.valid).toBe(false);
      expect(result.errors.some(error => error.message.includes('EXT-X-VERSION'))).toBe(true);
    });
  });

  describe('Playlist Comparison', () => {
    test('should compare identical playlists', () => {
      const playlist1 = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6`;

      const playlist2 = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6`;

      const result = HLSPlaylistValidator.comparePlaylists(playlist1, playlist2);
      expect(result).toBeDefined();
      expect(result.identical).toBe(true);
      expect(result.differences).toHaveLength(0);
    });

    test('should compare different playlists', () => {
      const playlist1 = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6`;

      const playlist2 = `#EXTM3U
#EXT-X-VERSION:4
#EXT-X-TARGETDURATION:6`;

      const result = HLSPlaylistValidator.comparePlaylists(playlist1, playlist2);
      expect(result).toBeDefined();
      expect(result.identical).toBe(false);
      expect(result.differences.length).toBeGreaterThan(0);
    });

    test('should detect segment differences', () => {
      const playlist1 = `#EXTM3U
#EXT-X-VERSION:3
#EXTINF:6.0,
segment1.ts`;

      const playlist2 = `#EXTM3U
#EXT-X-VERSION:3
#EXTINF:8.0,
segment2.ts`;

      const result = HLSPlaylistValidator.comparePlaylists(playlist1, playlist2);
      expect(result).toBeDefined();
      expect(result.identical).toBe(false);
      expect(result.differences.some(diff => diff.includes('segment'))).toBe(true);
    });
  });

  describe('Advanced Validation', () => {
    test('should validate parsed playlist object', () => {
      const parsedPlaylist: ParsedPlaylist = {
        type: 'media',
        version: 3,
        targetDuration: 10,
        mediaSequence: 0,
        playlistType: 'VOD',
        endList: true,
        segments: [
          { duration: 10.0, uri: 'segment1.ts' },
          { duration: 10.0, uri: 'segment2.ts' }
        ],
        rawTags:[],
        metadata:{
          totalDuration: 20.0,
          segmentCount: 2,
          byteRangeSupport: true,
          discontinuitySupport: true,
          encryptionSupport: false,
          hasEndList: true
        }
      };

      const result = HLSPlaylistValidator.validateParsedPlaylist(parsedPlaylist);
      expect(result).toBeDefined();
      expect(result.valid).toBe(true);
    });

    test('should detect target duration violations', () => {
      const playlist = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXTINF:8.0,
segment1.ts`;
      const hlsparser = new HLSPlaylistParser(playlist)
      const parsed = hlsparser.parse();
      const result = HLSPlaylistValidator.validateParsedPlaylist(parsed);
      expect(result).toBeDefined();
      expect(result.warnings.length).toBeGreaterThan(0);
    });
  });
});

describe('HLSUtils', () => {
  describe('Compatibility Comparison', () => {
    test('should compare compatible playlists', () => {
      const playlist1 = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-STREAM-INF:BANDWIDTH=5000000
video1.m3u8`;

      const playlist2 = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-STREAM-INF:BANDWIDTH=3000000
video2.m3u8`;

      const result = HLSUtils.comparePlaylists(playlist1, playlist2);
      expect(result).toBeDefined();
      expect(result.compatible).toBe(true);
    });

    test('should detect incompatible playlists', () => {
      const playlist1 = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6`;

      const playlist2 = `#EXTM3U
#EXT-X-VERSION:4
#EXT-X-TARGETDURATION:6`;

      const result = HLSUtils.comparePlaylists(playlist1, playlist2);
      expect(result).toBeDefined();
      expect(result.compatible).toBe(false);
    });

    test('should handle master vs media playlist comparison', () => {
      const masterPlaylist = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-STREAM-INF:BANDWIDTH=5000000
video.m3u8`;

      const mediaPlaylist = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXTINF:6.0,
segment.ts`;

      const result = HLSUtils.comparePlaylists(masterPlaylist, mediaPlaylist);
      expect(result).toBeDefined();
      expect(result.compatible).toBe(false);
    });
  });

  describe('Hashing and Normalization', () => {
    test('should generate playlist hash', () => {
      const playlist = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6`;

      const hash = HLSUtils.generatePlaylistHash(playlist);
      expect(hash).toBeDefined();
      expect(typeof hash).toBe('string');
      expect(hash.length).toBe(64); // SHA256 hex length
    });

    test('should produce consistent hash for same content', () => {
      const playlist = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6`;

      const hash1 = HLSUtils.generatePlaylistHash(playlist);
      const hash2 = HLSUtils.generatePlaylistHash(playlist);
      expect(hash1).toBe(hash2);
    });

    test('should normalize playlist', () => {
      const playlist = `#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6`;

      const normalized = HLSUtils.normalizePlaylist(playlist);
      expect(normalized).toContain('#EXTM3U');
      expect(normalized).toContain('#EXT-X-VERSION:3');
    });

    test('should normalize playlist with extra whitespace', () => {
      const playlist = `  #EXTM3U
    #EXT-X-VERSION:3
    #EXT-X-TARGETDURATION:6

    #EXTINF:6.0,
    segment1.ts  `;

      const normalized = HLSUtils.normalizePlaylist(playlist);
      expect(normalized).toBeDefined();
      expect(normalized).toContain('#EXTM3U');
    });
  });

  describe('Duration Extraction', () => {
    test('should extract duration from playlist', () => {
      const playlist = `#EXTM3U
#EXT-X-VERSION:3
#EXTINF:6.0,
segment1.ts
#EXTINF:4.5,
segment2.ts`;

      const duration = HLSUtils.extractDuration(playlist);
      expect(duration).toBe(10.5); // 6.0 + 4.5
    });

    test('should extract duration with decimal precision', () => {
      const playlist = `#EXTM3U
#EXT-X-VERSION:3
#EXTINF:2.567,
segment1.ts
#EXTINF:3.433,
segment2.ts`;

      const duration = HLSUtils.extractDuration(playlist);
      expect(duration).toBeCloseTo(6.0, 3);
    });

    test('should handle playlist without segments', () => {
      const playlist = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6`;

      const duration = HLSUtils.extractDuration(playlist);
      expect(duration).toBe(0);
    });
  });

  describe('Playlist Type Detection', () => {
    test('should detect master playlist', () => {
      const masterPlaylist = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-STREAM-INF:BANDWIDTH=5000000
video.m3u8`;

      expect(HLSUtils.isMasterPlaylist(masterPlaylist)).toBe(true);
      expect(HLSUtils.isLivePlaylist(masterPlaylist)).toBe(false);
    });

    test('should detect media playlist', () => {
      const mediaPlaylist = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXTINF:6.0,
segment.ts`;

      expect(HLSUtils.isLivePlaylist(mediaPlaylist)).toBe(true);
      expect(HLSUtils.isMasterPlaylist(mediaPlaylist)).toBe(false);
    });

    test('should detect VOD playlist', () => {
      const vodPlaylist = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-PLAYLIST-TYPE:VOD
#EXT-X-ENDLIST`;

      const livePlaylist = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6`;

      expect(HLSUtils.isVODPlaylist(vodPlaylist)).toBe(true);
      expect(HLSUtils.isVODPlaylist(livePlaylist)).toBe(false);
    });
  });

  describe('Version and Target Duration Detection', () => {
    test('should get playlist version', () => {
      const playlist = `#EXTM3U
#EXT-X-VERSION:6
#EXT-X-TARGETDURATION:6`;

      const version = HLSUtils.getVersion(playlist);
      expect(version).toBe(6);
    });

    test('should get target duration', () => {
    const playlist = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:10`;

    const targetDuration = HLSUtils.getTargetDuration(playlist);
    expect(targetDuration).toBe(10);
  });
});

describe('Edge Cases and Error Handling', () => {
  describe('Empty and Invalid Content', () => {
    test('should handle empty playlist content', () => {
      const emptyContent = '';
      const parser = new HLSPlaylistParser(emptyContent);
      
      expect(() => parser.parse()).toThrow();
    });

    test('should handle invalid playlist format', () => {
      const invalidContent = 'This is not a valid HLS playlist';
      const parser = new HLSPlaylistParser(invalidContent);
      
      expect(() => parser.parse()).toThrow();
    });

    test('should handle playlist without EXTM3U header', () => {
      const invalidContent = `#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6`;
      
      const parser = new HLSPlaylistParser(invalidContent);
      expect(() => parser.parse()).toThrow();
    });
  });

  describe('Malformed Content', () => {
    test('should handle malformed variant info', () => {
      const malformedContent = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-STREAM-INF:BANDWIDTH=invalid
video.m3u8`;
      
      const parser = new HLSPlaylistParser(malformedContent);
      const parsed = parser.parse();
      
      expect(parsed.type).toBe('master');
      expect(parsed.variants?.[0].bandwidth).toBe(0); // Should handle invalid bandwidth
    });

    test('should handle malformed segment duration', () => {
      const malformedContent = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXTINF:invalid,
segment.ts`;
      
      const parser = new HLSPlaylistParser(malformedContent);
      const parsed = parser.parse();
      
      expect(parsed.type).toBe('media');
      expect(parsed.segments?.[0].duration).toBe(0); // Should handle invalid duration
    });
  });

  describe('Boundary Conditions', () => {
    test('should handle very large bandwidth values', () => {
      const content = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-STREAM-INF:BANDWIDTH=999999999999
video.m3u8`;
      
      const parser = new HLSPlaylistParser(content);
      const parsed = parser.parse();
      
      expect(parsed.variants?.[0].bandwidth).toBe(999999999999);
    });

    test('should handle very small segment durations', () => {
      const content = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:1
#EXTINF:0.001,
segment.ts`;
      
      const parser = new HLSPlaylistParser(content);
      const parsed = parser.parse();
      
      expect(parsed.segments?.[0].duration).toBe(0.001);
    });

    test('should handle special characters in URIs', () => {
      const content = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-STREAM-INF:BANDWIDTH=5000000
video with spaces & special-chars.m3u8`;
      
      const parser = new HLSPlaylistParser(content);
      const parsed = parser.parse();
      
      expect(parsed.variants?.[0].uri).toBe('video with spaces & special-chars.m3u8');
    });
  });

  describe('Factory Function Edge Cases', () => {
    test('createGenerator should handle invalid config', () => {
      const invalidConfig = {
        version: -1,
        targetDuration: 0,
        mediaSequence: -5
      } as any;
      
      const generator = createGenerator(invalidConfig);
      expect(generator).toBeInstanceOf(HLSPlaylistGenerator);
    });

    test('should handle empty arrays in generator methods', () => {
      const generator = new HLSPlaylistGenerator();
      
      const masterPlaylist = generator.generateMasterPlaylist([]);
      expect(masterPlaylist).toContain('#EXTM3U');
      expect(masterPlaylist).toContain('#EXT-X-VERSION:3');
      
      const mediaPlaylist = generator.generateVariantPlaylist([]);
      expect(mediaPlaylist).toContain('#EXTM3U');
      expect(mediaPlaylist).toContain('#EXT-X-ENDLIST');
    });
  });


    test('should handle missing version', () => {
      const playlist = `#EXTM3U
#EXT-X-TARGETDURATION:6`;

      const version = HLSUtils.getVersion(playlist);
      expect(version).toBe(1); // Default version
    });

    test('should handle missing target duration', () => {
      const playlist = `#EXTM3U
#EXT-X-VERSION:3`;

      const targetDuration = HLSUtils.getTargetDuration(playlist);
      expect(targetDuration).toBe(0);
    });
  });
});