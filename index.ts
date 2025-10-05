/**
 * HLS/M3U8 Parser and Generator
 * Advanced TypeScript library for parsing and generating HLS playlists
 */

// Main class imports
import { HLSPlaylistGenerator } from './HLSPlaylistGenerator';
import { HLSPlaylistParser } from './HLSPlaylistParser';
import { HLSPlaylistValidator } from './HLSPlaylistValidator';
import { HLSUtils } from './HLSUtils';

// Type imports
import {
  HLSVariant,
  HLSAudioTrack,
  HLSSubtitle,
  HLSSegment,
  HLSGeneratorConfig,
  ParsedPlaylist,
  ParsedVariant,
  ParsedAudioTrack,
  ParsedSubtitle,
  RawTag,
  PlaylistMetadata,
  ValidationResult,
  ValidationError,
  ValidationWarning,
  ValidationInfo,
  CompatibilityReport,
  ComparisonResult
} from './types';

// Main exports
export { HLSPlaylistGenerator, HLSPlaylistParser, HLSPlaylistValidator, HLSUtils };
export { HLSVariantBuilder } from './HLSPlaylistGenerator';

// Type exports
export type {
  HLSVariant,
  HLSAudioTrack,
  HLSSubtitle,
  HLSSegment,
  HLSGeneratorConfig,
  ParsedPlaylist,
  ParsedVariant,
  ParsedAudioTrack,
  ParsedSubtitle,
  RawTag,
  PlaylistMetadata,
  ValidationResult,
  ValidationError,
  ValidationWarning,
  ValidationInfo,
  CompatibilityReport,
  ComparisonResult
};

// Utility functions
export function createGenerator(config?: HLSGeneratorConfig): HLSPlaylistGenerator {
  return new HLSPlaylistGenerator(config);
}

export function createParser(content: string): HLSPlaylistParser {
  return new HLSPlaylistParser(content);
}