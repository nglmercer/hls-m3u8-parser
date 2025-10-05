/**
 * Comprehensive test suite for HLS/M3U8 Parser and Generator
 */

import { describe, test, expect, beforeEach } from 'bun:test';
import {
  HLSPlaylistGenerator,
  HLSPlaylistParser,
  HLSPlaylistValidator,
  HLSUtils,
  HLSVariantBuilder,
  createGenerator,
  createParser
} from '../index';
import type {
  HLSVariant,
  HLSAudioTrack,
  HLSSubtitle,
  HLSSegment,
  HLSGeneratorConfig
} from '../types';

describe('HLSPlaylistGenerator', () => {
  let generator: HLSPlaylistGenerator;

  beforeEach(() => {
    generator = new HLSPlaylistGenerator();
  });

  describe('Master Playlist Generation', () => {
    test('should generate basic master playlist', () => {
      const variants: HLSVariant[] = [
        {
          name: '1080p',
          width: 1920,
          height: 1080,
          bandwidth: 5000000,
          videoBitrate: '4800k',
          audioBitrate: '128k',
          codec: 'avc1.64001f,mp4a.40.2',
          playlistPath: 'video/quality_1080p.m3u8'
        },
        {
          name: '720p',
          width: 1280,
          height: 720,
          bandwidth: 2800000,
          videoBitrate: '2500k',
          audioBitrate: '128k',
          codec: 'avc1.4d001f,mp4a.40.2',
          playlistPath: 'video/quality_720p.m3u8'
        }
      ];

      const playlist = generator.generateMasterPlaylist(variants);

      expect(playlist).toContain('#EXTM3U');
      expect(playlist).toContain('#EXT-X-VERSION:3');
      expect(playlist).toContain('#EXT-X-STREAM-INF:BANDWIDTH=5000000,RESOLUTION=1920x1080,CODECS="avc1.64001f,mp4a.40.2"');
      expect(playlist).toContain('video/quality_1080p.m3u8');
      expect(playlist).toContain('#EXT-X-STREAM-INF:BANDWIDTH=2800000,RESOLUTION=1280x720,CODECS="avc1.4d001f,mp4a.40.2"');
      expect(playlist).toContain('video/quality_720p.m3u8');
    });

    test('should generate master playlist with audio tracks', () => {
      const variants: HLSVariant[] = [
        {
          name: '1080p',
          width: 1920,
          height: 1080,
          bandwidth: 5000000,
          videoBitrate: '4800k',
          audioBitrate: '128k',
          codec: 'avc1.64001f,mp4a.40.2',
          playlistPath: 'video/quality_1080p.m3u8',
          audioGroup: 'audio'
        }
      ];

      const audioTracks: HLSAudioTrack[] = [
        {
          groupId: 'audio',
          name: 'English',
          language: 'en',
          isDefault: true,
          channels: '2',
          playlistPath: 'audio/audio_en.m3u8'
        },
        {
          groupId: 'audio',
          name: 'Spanish',
          language: 'es',
          isDefault: false,
          channels: '2',
          playlistPath: 'audio/audio_es.m3u8'
        }
      ];

      const playlist = generator.generateMasterPlaylist(variants, audioTracks);

      expect(playlist).toContain('#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="audio",NAME="English",LANGUAGE="en",DEFAULT=YES,AUTOSELECT=YES,CHANNELS="2",URI="audio/audio_en.m3u8"');
      expect(playlist).toContain('#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="audio",NAME="Spanish",LANGUAGE="es",DEFAULT=NO,AUTOSELECT=YES,CHANNELS="2",URI="audio/audio_es.m3u8"');
      expect(playlist).toContain('AUDIO="audio"');
    });

    test('should generate master playlist with subtitles', () => {
      const variants: HLSVariant[] = [
        {
          name: '1080p',
          width: 1920,
          height: 1080,
          bandwidth: 5000000,
          videoBitrate: '4800k',
          audioBitrate: '128k',
          codec: 'avc1.64001f,mp4a.40.2',
          playlistPath: 'video/quality_1080p.m3u8',
          subtitleGroup: 'subs'
        }
      ];

      const subtitles: HLSSubtitle[] = [
        {
          groupId: 'subs',
          name: 'English',
          language: 'en',
          isDefault: true,
          isForced: false,
          playlistPath: 'subtitles/sub_en.m3u8'
        }
      ];

      const playlist = generator.generateMasterPlaylist(variants, [], subtitles);

      expect(playlist).toContain('#EXT-X-MEDIA:TYPE=SUBTITLES,GROUP-ID="subs",NAME="English",LANGUAGE="en",DEFAULT=YES,AUTOSELECT=YES,URI="subtitles/sub_en.m3u8"');
      expect(playlist).toContain('SUBTITLES="subs"');
    });
  });

  describe('Variant Playlist Generation', () => {
    test('should generate variant playlist', () => {
      const segments: HLSSegment[] = [
        { duration: 6.0, uri: 'segment001.ts' },
        { duration: 6.0, uri: 'segment002.ts' },
        { duration: 6.0, uri: 'segment003.ts' }
      ];

      const playlist = generator.generateVariantPlaylist(segments);

      expect(playlist).toContain('#EXTM3U');
      expect(playlist).toContain('#EXT-X-VERSION:3');
      expect(playlist).toContain('#EXT-X-TARGETDURATION:6');
      expect(playlist).toContain('#EXT-X-MEDIA-SEQUENCE:0');
      expect(playlist).toContain('#EXTINF:6.000000,');
      expect(playlist).toContain('segment001.ts');
      expect(playlist).toContain('segment002.ts');
      expect(playlist).toContain('segment003.ts');
      expect(playlist).toContain('#EXT-X-ENDLIST');
    });

    test('should generate variant playlist for live streaming', () => {
      const liveGenerator = new HLSPlaylistGenerator({
        playlistType: 'EVENT'
      });

      const segments: HLSSegment[] = [
        { duration: 6.0, uri: 'segment001.ts' },
        { duration: 6.0, uri: 'segment002.ts' }
      ];

      const playlist = liveGenerator.generateVariantPlaylist(segments);

      expect(playlist).toContain('#EXT-X-PLAYLIST-TYPE:EVENT');
      expect(playlist).not.toContain('#EXT-X-ENDLIST');
    });
  });

  describe('Subtitle Playlist Generation', () => {
    test('should generate subtitle playlist', () => {
      const vttPath = 'subtitles/sub_en.vtt';
      const duration = 3600; // 1 hour

      const playlist = generator.generateSubtitlePlaylist(vttPath, duration);

      expect(playlist).toContain('#EXTM3U');
      expect(playlist).toContain('#EXT-X-VERSION:3');
      expect(playlist).toContain('#EXT-X-TARGETDURATION:3600');
      expect(playlist).toContain('#EXT-X-PLAYLIST-TYPE:VOD');
      expect(playlist).toContain('#EXTINF:3600.000000,');
      expect(playlist).toContain(vttPath);
      expect(playlist).toContain('#EXT-X-ENDLIST');
    });
  });

  describe('Static Methods', () => {
    test('should calculate bandwidth correctly', () => {
      const bandwidth = HLSPlaylistGenerator.calculateBandwidth('4800k', '128k');
      expect(bandwidth).toBe(4928000); // (4800 + 128) * 1000
    });

    test('should generate codec string for different profiles', () => {
      const baselineCodec = HLSPlaylistGenerator.generateCodecString('baseline');
      const mainCodec = HLSPlaylistGenerator.generateCodecString('main');
      const highCodec = HLSPlaylistGenerator.generateCodecString('high');

      expect(baselineCodec).toContain('avc1.42001e');
      expect(mainCodec).toContain('avc1.4d001f');
      expect(highCodec).toContain('avc1.64001f');
      expect(baselineCodec).toContain('mp4a.40.2');
    });

    test('should detect profile based on resolution', () => {
      expect(HLSPlaylistGenerator.detectProfile(480)).toBe('baseline');
      expect(HLSPlaylistGenerator.detectProfile(720)).toBe('main');
      expect(HLSPlaylistGenerator.detectProfile(1080)).toBe('high');
      expect(HLSPlaylistGenerator.detectProfile(1440)).toBe('high');
      expect(HLSPlaylistGenerator.detectProfile(2160)).toBe('high');
    });
  });
});

describe('HLSPlaylistParser', () => {
  describe('Master Playlist Parsing', () => {
    test('should parse basic master playlist', () => {
      const content = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-STREAM-INF:BANDWIDTH=5000000,RESOLUTION=1920x1080,CODECS="avc1.64001f,mp4a.40.2"
video/quality_1080p.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=2800000,RESOLUTION=1280x720,CODECS="avc1.4d001f,mp4a.40.2"
video/quality_720p.m3u8`;

      const parser = new HLSPlaylistParser(content);
      const parsed = parser.parse();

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

      const parser = new HLSPlaylistParser(content);
      const parsed = parser.parse();

      expect(parsed.audioTracks).toHaveLength(2);
      expect(parsed.audioTracks?.[0].groupId).toBe('audio');
      expect(parsed.audioTracks?.[0].name).toBe('English');
      expect(parsed.audioTracks?.[0].language).toBe('en');
      expect(parsed.audioTracks?.[0].default).toBe(true);
      expect(parsed.variants?.[0].audioGroup).toBe('audio');
    });
  });

  describe('Media Playlist Parsing', () => {
    test('should parse basic media playlist', () => {
      const content = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXT-X-MEDIA-SEQUENCE:0
#EXT-X-PLAYLIST-TYPE:VOD
#EXTINF:6.0,
segment001.ts
#EXTINF:6.0,
segment002.ts
#EXTINF:6.0,
segment003.ts
#EXT-X-ENDLIST`;

      const parser = new HLSPlaylistParser(content);
      const parsed = parser.parse();

      expect(parsed.type).toBe('media');
      expect(parsed.version).toBe(3);
      expect(parsed.targetDuration).toBe(6);
      expect(parsed.mediaSequence).toBe(0);
      expect(parsed.playlistType).toBe('VOD');
      expect(parsed.endList).toBe(true);
      expect(parsed.segments).toHaveLength(3);
      expect(parsed.segments?.[0].duration).toBe(6.0);
      expect(parsed.segments?.[0].uri).toBe('segment001.ts');
    });

    test('should extract segments correctly', () => {
      const content = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXT-X-MEDIA-SEQUENCE:0
#EXTINF:6.0,
segment001.ts
#EXTINF:6.0,
segment002.ts
#EXTINF:6.0,
segment003.ts`;

      const parser = new HLSPlaylistParser(content);
      const segments = parser.extractSegments();

      expect(segments).toHaveLength(3);
      expect(segments[0].duration).toBe(6.0);
      expect(segments[0].uri).toBe('segment001.ts');
      expect(segments[1].duration).toBe(6.0);
      expect(segments[1].uri).toBe('segment002.ts');
      expect(segments[2].duration).toBe(6.0);
      expect(segments[2].uri).toBe('segment003.ts');
    });
  });

  describe('Validation', () => {
    test('should validate correct playlist', () => {
      const content = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXT-X-MEDIA-SEQUENCE:0
#EXTINF:6.0,
segment001.ts
#EXTINF:6.0,
segment002.ts
#EXT-X-ENDLIST`;

      const parser = new HLSPlaylistParser(content);
      const validation = parser.validateSyntax();

      expect(validation.valid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    test('should detect missing header', () => {
      const content = `#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXTINF:6.0,
segment001.ts`;

      const parser = new HLSPlaylistParser(content);
      const validation = parser.validateSyntax();

      expect(validation.valid).toBe(false);
      expect(validation.errors).toContain('Playlist must start with #EXTM3U');
    });

    test('should detect missing version warning', () => {
      const content = `#EXTM3U
#EXT-X-TARGETDURATION:6
#EXTINF:6.0,
segment001.ts`;

      const parser = new HLSPlaylistParser(content);
      const validation = parser.validateSyntax();

      expect(validation.warnings).toContain('Missing #EXT-X-VERSION tag (recommended for compatibility)');
    });
  });
});

describe('HLSPlaylistValidator', () => {
  test('should validate playlist content', () => {
    const content = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXT-X-MEDIA-SEQUENCE:0
#EXTINF:6.0,
segment001.ts
#EXTINF:6.0,
segment002.ts
#EXT-X-ENDLIST`;

    const result = HLSPlaylistValidator.validate(content);

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  test('should validate and repair playlist', () => {
    const content = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXTINF:6.0,
segment001.ts
#EXTINF:6.0,
segment002.ts`;

    const result = HLSPlaylistValidator.validateAndRepair(content);

    expect(result.valid).toBe(true);
    expect(result.repairedContent).toBeTruthy();
  });
});

describe('HLSUtils', () => {
  test('should compare playlists correctly', () => {
    const playlist1 = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXTINF:6.0,
segment001.ts
#EXTINF:6.0,
segment002.ts
#EXT-X-ENDLIST`;

    const playlist2 = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXTINF:6.0,
segment001.ts
#EXTINF:6.0,
segment003.ts
#EXT-X-ENDLIST`;

    const result = HLSUtils.comparePlaylists(playlist1, playlist2);

    expect(result.compatible).toBe(false);
    expect(result.differences.length).toBeGreaterThan(0);
  });

  test('should generate playlist hash', () => {
    const playlist = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXTINF:6.0,
segment001.ts
#EXT-X-ENDLIST`;

    const hash = HLSUtils.generatePlaylistHash(playlist);

    expect(hash).toBeTruthy();
    expect(typeof hash).toBe('string');
    expect(hash.length).toBeGreaterThan(0);
  });

  test('should normalize playlist', () => {
    const playlist = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXTINF:6.0,
segment001.ts
#EXTINF:6.0,
segment002.ts
#EXT-X-ENDLIST`;

    const normalized = HLSUtils.normalizePlaylist(playlist);

    expect(normalized).toContain('#EXTM3U');
    expect(normalized.trim()).toBe(playlist.trim());
  });
});

describe('HLSVariantBuilder', () => {
  test('should build variants correctly', () => {
    const variants = new HLSVariantBuilder()
      .addVariant('1080p', 1920, 1080, '4800k', '128k')
      .addVariant('720p', 1280, 720, '2500k', '128k', {
        frameRate: 30,
        audioGroup: 'audio',
        subtitleGroup: 'subs'
      })
      .build();

    expect(variants).toHaveLength(2);
    expect(variants[0].name).toBe('1080p');
    expect(variants[0].width).toBe(1920);
    expect(variants[0].height).toBe(1080);
    expect(variants[0].videoBitrate).toBe('4800k');
    expect(variants[0].audioBitrate).toBe('128k');

    expect(variants[1].name).toBe('720p');
    expect(variants[1].frameRate).toBe(30);
    expect(variants[1].audioGroup).toBe('audio');
    expect(variants[1].subtitleGroup).toBe('subs');
  });
});

describe('Integration Tests', () => {
  test('should generate and parse master playlist', () => {
    const generator = createGenerator();
    const parser = createParser('');
    const validator = HLSPlaylistValidator;

    const variants: HLSVariant[] = [
      {
        name: '1080p',
        width: 1920,
        height: 1080,
        bandwidth: 5000000,
        videoBitrate: '4800k',
        audioBitrate: '128k',
        codec: 'avc1.64001f,mp4a.40.2',
        playlistPath: 'video/quality_1080p.m3u8'
      }
    ];

    const generatedPlaylist = generator.generateMasterPlaylist(variants);
    const validation = validator.validate(generatedPlaylist);

    expect(validation.valid).toBe(true);

    const parsedPlaylist = new HLSPlaylistParser(generatedPlaylist).parse();

    expect(parsedPlaylist.type).toBe('master');
    expect(parsedPlaylist.variants).toHaveLength(1);
    expect(parsedPlaylist.variants?.[0].bandwidth).toBe(5000000);
  });

  test('should generate and parse media playlist', () => {
    const generator = createGenerator();

    const segments: HLSSegment[] = [
      { duration: 6.0, uri: 'segment001.ts' },
      { duration: 6.0, uri: 'segment002.ts' },
      { duration: 6.0, uri: 'segment003.ts' }
    ];

    const generatedPlaylist = generator.generateVariantPlaylist(segments);
    const parsedPlaylist = new HLSPlaylistParser(generatedPlaylist).parse();

    expect(parsedPlaylist.type).toBe('media');
    expect(parsedPlaylist.segments).toHaveLength(3);
    expect(parsedPlaylist.segments?.[0].duration).toBe(6.0);
    expect(parsedPlaylist.segments?.[0].uri).toBe('segment001.ts');
  });

  test('should handle round-trip generation and parsing', () => {
    const generator = createGenerator();
    const originalSegments: HLSSegment[] = [
      { duration: 6.0, uri: 'segment001.ts' },
      { duration: 6.0, uri: 'segment002.ts' },
      { duration: 6.0, uri: 'segment003.ts' }
    ];

    // Generate playlist
    const generatedPlaylist = generator.generateVariantPlaylist(originalSegments);

    // Parse it back
    const parser = new HLSPlaylistParser(generatedPlaylist);
    const parsed = parser.parse();

    // Extract segments again
    const extractedSegments = parser.extractSegments();

    // Compare original and extracted segments
    expect(extractedSegments).toHaveLength(originalSegments.length);
    expect(extractedSegments[0].duration).toBe(originalSegments[0].duration);
    expect(extractedSegments[0].uri).toBe(originalSegments[0].uri);
  });
});