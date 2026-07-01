'use strict';
/**
 * Centralised input-validation helpers for the Etherpad server.
 *
 * These functions were previously inlined or duplicated across
 * `src/node/db/API.ts`, `src/node/handler/PadMessageHandler.ts`,
 * `src/node/utils/checkValidRev.ts`, and others. Gathering them here
 * improves maintainability (single fix point) and testability (pure
 * functions with no side-effects).
 */

/**
 * Lightweight error class mirroring `src/node/utils/customError.ts`.
 * Defined locally to avoid a CommonJS `require` that breaks when this
 * module is loaded through Vitest's ESM transform pipeline.  The
 * behaviour is identical: `.name` carries the error category (typically
 * `'apierror'`) and `.message` carries the human-readable description.
 */
class CustomError extends Error {
  constructor(message: string, name: string = 'Error') {
    super(message);
    this.name = name;
    if (Error.captureStackTrace) Error.captureStackTrace(this, CustomError);
  }
}

/**
 * Regex that matches a valid 3- or 6-digit hex colour string.
 * Previously hard-coded in `PadMessageHandler.handleUserInfoUpdate`.
 */
export const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$|^#[0-9A-Fa-f]{3}$/;

/**
 * Returns `true` when `color` is a syntactically valid hex colour
 * string (`#RGB` or `#RRGGBB`, case-insensitive).
 */
export const isValidHexColor = (color: string): boolean =>
  typeof color === 'string' && HEX_COLOR_RE.test(color);

/**
 * Returns `true` when `value` is an integer (or a string that
 * represents one). Equivalent to the `isInt` helper previously in
 * `src/node/utils/checkValidRev.ts`.
 */
export const isInt = (value: number): boolean =>
  parseFloat(String(value)) === parseInt(String(value), 10) &&
  !isNaN(value);

/**
 * Parses and validates a revision number.
 *
 * @throws {CustomError} with name `apierror` when the input is not a
 *     non-negative integer.
 */
export const checkValidRev = (rev: number | string): number => {
  if (typeof rev !== 'number') {
    rev = parseInt(rev as string, 10);
  }
  if (isNaN(rev)) {
    throw new CustomError('rev is not a number', 'apierror');
  }
  // Bug-fix: original message read "rev is not a negative number"
  // which is the opposite of the intended meaning.
  if (rev < 0) {
    throw new CustomError('rev is a negative number', 'apierror');
  }
  if (!isInt(rev)) {
    throw new CustomError('rev is a float value', 'apierror');
  }
  return rev;
};

/**
 * Validates that `rev` does not exceed `headRev`.
 *
 * This pattern was repeated in at least five API endpoints.
 * Centralising it removes duplication and ensures a consistent
 * error message.
 */
export const assertRevInRange = (rev: number, headRev: number): void => {
  if (rev > headRev) {
    throw new CustomError(
      'rev is higher than the head revision of the pad',
      'apierror',
    );
  }
};
