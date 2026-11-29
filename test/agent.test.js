import "dotenv/config";
import test from "node:test";
import assert from "node:assert";
import {
  resolveSearchResult,
  isSearchLimitReached,
  isExtractionLimitReached,
} from "../agent/agent.js";



test("resolves a valid search result ID", () => {
  const searchResults = [
    { id: 1, title: "React Docs", url: "https://react.dev" },
    { id: 2, title: "Node.js Docs", url: "https://nodejs.org" },
  ];

  const result = resolveSearchResult(2, searchResults);

  assert.strictEqual(result.id, 2);
  assert.strictEqual(result.url, "https://nodejs.org");
});

test("rejects an invalid search result ID", () => {
  const searchResults = [
    { id: 1, title: "React Docs", url: "https://react.dev" },
    { id: 2, title: "Node.js Docs", url: "https://nodejs.org" },
  ];

  assert.throws(() => {
    resolveSearchResult(99, searchResults);
  }, /Invalid search result ID: 99/);
});

test("blocks web search when the search limit is reached", () => {
  assert.strictEqual(isSearchLimitReached(2), true);
});

test("blocks webpage extraction when the extraction limit is reached", () => {
  assert.strictEqual(isExtractionLimitReached(3), true);
});