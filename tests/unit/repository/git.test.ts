import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sanitizeRemoteIdentity } from "../../../src/repository/git.js";

describe("repository identity sanitization", () => {
  it("removes HTTP credentials, query strings and fragments", () => {
    assert.equal(
      sanitizeRemoteIdentity("https://user:secret@example.com/org/repo.git?token=hidden#fragment"),
      "https://example.com/org/repo.git"
    );
  });

  it("removes the user from SCP-style SSH remotes", () => {
    assert.equal(sanitizeRemoteIdentity("git@github.com:org/repo.git"), "github.com:org/repo.git");
  });

  it("rejects local file remotes that could expose absolute paths", () => {
    assert.equal(sanitizeRemoteIdentity("file:///home/user/repo"), null);
    assert.equal(sanitizeRemoteIdentity("C:\\Users\\person\\repo"), null);
  });
});
