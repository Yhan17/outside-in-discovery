import { unlink, writeFile } from "node:fs/promises";

import { ensureSafeParent, isNodeError, readManagedFile } from "./paths.js";

type JournalEntry =
  | { readonly path: string; readonly existed: false }
  | { readonly path: string; readonly existed: true; readonly content: Buffer };

export class FileTransaction {
  readonly #root: string;
  readonly #journal = new Map<string, JournalEntry>();
  readonly #order: string[] = [];
  #finished = false;

  constructor(root: string) {
    this.#root = root;
  }

  async #record(path: string): Promise<void> {
    if (this.#journal.has(path)) {
      return;
    }
    const snapshot = await readManagedFile(this.#root, path);
    const entry: JournalEntry =
      snapshot.exists && snapshot.content !== undefined
        ? { path, existed: true, content: snapshot.content }
        : { path, existed: false };
    this.#journal.set(path, entry);
    this.#order.push(path);
  }

  async write(path: string, content: Buffer): Promise<void> {
    await this.#record(path);
    const target = await ensureSafeParent(this.#root, path);
    await writeFile(target, content);
  }

  async remove(path: string): Promise<void> {
    await this.#record(path);
    const target = await ensureSafeParent(this.#root, path);
    try {
      await unlink(target);
    } catch (error: unknown) {
      if (!isNodeError(error) || error.code !== "ENOENT") {
        throw error;
      }
    }
  }

  commit(): void {
    this.#finished = true;
    this.#journal.clear();
    this.#order.length = 0;
  }

  async rollback(): Promise<void> {
    if (this.#finished) {
      return;
    }
    const rollbackErrors: unknown[] = [];
    for (const path of [...this.#order].reverse()) {
      const entry = this.#journal.get(path);
      if (entry === undefined) {
        continue;
      }
      try {
        if (entry.existed) {
          const target = await ensureSafeParent(this.#root, path);
          await writeFile(target, entry.content);
        } else {
          const target = await ensureSafeParent(this.#root, path);
          try {
            await unlink(target);
          } catch (error: unknown) {
            if (!isNodeError(error) || error.code !== "ENOENT") {
              throw error;
            }
          }
        }
      } catch (error: unknown) {
        rollbackErrors.push(error);
      }
    }
    this.#finished = true;
    if (rollbackErrors.length > 0) {
      throw new AggregateError(rollbackErrors, "Installation rollback was incomplete.");
    }
  }
}
