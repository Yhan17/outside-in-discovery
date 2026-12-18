export type InstallationErrorCode =
  | "INVALID_ROOT"
  | "INVALID_CONTENT"
  | "INVALID_MANIFEST"
  | "NOT_INSTALLED"
  | "UNSAFE_PATH"
  | "FILESYSTEM_ERROR";

export class InstallationError extends Error {
  constructor(
    readonly code: InstallationErrorCode,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "InstallationError";
  }
}

export function installationErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
