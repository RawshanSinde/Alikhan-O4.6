'use strict';
/**
 * `src/node/improvements/` — shared utilities extracted during the
 * SURFS replication study (2026-06-27).
 *
 * Barrel re-export so consumers can write:
 *   import { SYSTEM_AUTHOR_ID, checkValidRev } from '../improvements';
 */

export { SYSTEM_AUTHOR_ID } from './constants';
export {
  HEX_COLOR_RE,
  isValidHexColor,
  isInt,
  checkValidRev,
  assertRevInRange,
} from './validators';
export { safeDecodeURIComponent } from './sanitizers';
