import assert from "node:assert/strict";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import { scanRepository } from "../../src/repository/scan.js";

const fixtures = [
  ["node-typescript", "TypeScript", 1],
  ["java-spring", "Java", 1],
  ["python-rest", "Python", 1],
  ["kafka-service", "TypeScript", 1],
  ["monorepo", "TypeScript", 3],
] as const;

describe("representative repository fixtures", () => {
  for (const [name, language, minimumManifests] of fixtures) {
    it(`inventories ${name} without executing it`, async () => {
      const root = resolve(process.cwd(), "examples", "fixtures", name);
      const inventory = await scanRepository(root);
      assert.ok(inventory.summary.fileCount > 0);
      assert.ok(inventory.manifests.length >= minimumManifests);
      assert.ok(inventory.summary.languages.some((item) => item.name === language));
      if (name === "monorepo") assert.ok(inventory.services.length >= 3);
      if (name === "kafka-service") assert.ok(inventory.infrastructure.includes("docker-compose.yml"));
    });
  }
});
