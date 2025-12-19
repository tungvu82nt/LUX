/**
 * Error Utility Functions
 * Provides type-safe error handling utilities
 */

import { ZodError } from 'zod';

/**
 * Type guard to check if error is an Error instance
 */
export function isError(error: unknown): error is Error {
  return error instanceof Error;
}

/**
 * Type guard to check if error is a ZodError
 */
export function isZodError(error: unknown): error is ZodError {
  return error instanceof ZodError;
}

/**
 * Type guard to check if error has a message property
 */
export function hasMessage(error: unknown): error is { message: string } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof (error as { message: unknown }).message === 'string'
  );
}

/**
 * Type guard to check if error has a specific code property
 */
export function hasCode(error: unknown): error is { code: string } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as { code: unknown }).code === 'string'
  );
}

/**
 * Safely extract error message from unknown error
 * @param error - Unknown error object
 * @param fallback - Fallback message if extraction fails (default: 'An unexpected error occurred')
 * @returns Error message string
 */
export function getErrorMessage(error: unknown, fallback: string = 'An unexpected error occurred'): string {
  if (isError(error)) {
    return error.message;
  }
  
  if (hasMessage(error)) {
    return error.message;
  }
  
  if (typeof error === 'string') {
    return error;
  }
  
  return fallback;
}

/**
 * Safely extract error code from unknown error
 * @param error - Unknown error object
 * @returns Error code string or undefined
 */
export function getErrorCode(error: unknown): string | undefined {
  if (hasCode(error)) {
    return error.code;
  }
  
  if (isError(error) && hasCode(error)) {
    return error.code;
  }
  
  return undefined;
}

/**
 * Check if error message matches a specific string
 */
export function errorMessageIs(error: unknown, message: string): boolean {
  return getErrorMessage(error) === message;
}

/**
 * Format Zod validation errors into a readable array
 */
export function formatZodErrors(error: ZodError): Array<{ field: string; message: string }> {
  return error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}
