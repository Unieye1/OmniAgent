import "dotenv/config";
import test from "node:test";
import assert from "node:assert";
import {
  resolveSearchResult,
  isSearchLimitReached,
  isExtractionLimitReached,
  getAvailableTools,
} from "../agent/agent.js";

const tools = [
  {
    type: "function",
    function: {
      name: "webSearch",
    },
  },
  {
    type: "function",
    function: {
      name: "extractWebpage",
    },
  },
];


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


//Evals for tool availability and removal
test("both tools are available when limits aren't reached", () => {
  const result = getAvailableTools(tools, 0, 0);

  assert.equal(result.length, 2);
});

test("webSearch is removed when search limit is reached", () => {
  const result = getAvailableTools(tools, 2, 0);

  assert.equal(result.length, 1);
  assert.equal(result[0].function.name, "extractWebpage");
});

test("extractWebpage is removed when extraction limit is reached", () => {
  const result = getAvailableTools(tools, 0, 3);

  assert.equal(result.length, 1);
  assert.equal(result[0].function.name, "webSearch");
});

test("both tools are removed when both limits are reached", () => {
  const result = getAvailableTools(tools, 2, 3);

  assert.equal(result.length, 0);
});

// Evals for research phase orchestration

test("only extractWebpage is available when extraction is pending", () => {
  const result = getAvailableTools(tools, 0, 0, true);

  assert.equal(result.length, 1);
  assert.equal(result[0].function.name, "extractWebpage");
});

test("no tools are available when extraction is pending and extraction limit is reached", () => {
  const result = getAvailableTools(tools, 0, 3, true);

  assert.equal(result.length, 0);
});

test("normal tool filtering applies when extraction isn't pending", () => {
  const result = getAvailableTools(tools, 0, 0, false);

  assert.equal(result.length, 2);
});