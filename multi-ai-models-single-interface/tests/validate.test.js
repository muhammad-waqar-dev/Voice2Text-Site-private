// ============================================================================
// TDD — tests for the shared form validation (assets/validate.js)
// Run with:  npm test   (or:  node --test)   — needs Node 18+ (built-in test runner)
// ============================================================================
const test = require("node:test");
const assert = require("node:assert/strict");
const V = require("../assets/validate.js");

test("EMAIL_RE accepts well-formed addresses", () => {
  ["a@b.co", "john.doe@example.com", "x+y@sub.domain.io", "user_name@mail.co.uk"].forEach((e) =>
    assert.ok(V.EMAIL_RE.test(e), `should match: ${e}`)
  );
});

test("EMAIL_RE rejects malformed addresses", () => {
  ["a@b", "plainaddress", "no@dot", "@nodomain.com", "two@@at.com", "a b@c.com", "trailing space@x.io "].forEach((e) =>
    assert.ok(!V.EMAIL_RE.test(e), `should NOT match: ${e}`)
  );
});

test("isValidEmail trims and validates; rejects non-strings", () => {
  assert.equal(V.isValidEmail("  a@b.co  "), true);
  assert.equal(V.isValidEmail("a@b.co"), true);
  ["", "bad", null, undefined, 123, {}].forEach((e) =>
    assert.equal(V.isValidEmail(e), false, `rejects ${String(e)}`)
  );
});

test("isBlank detects empty / whitespace / nullish", () => {
  ["", "   ", "\t\n", null, undefined].forEach((v) => assert.ok(V.isBlank(v), `blank: ${JSON.stringify(v)}`));
  ["x", " a ", "0"].forEach((v) => assert.ok(!V.isBlank(v), `not blank: ${v}`));
});

test("requiredMissing returns only the blank required keys", () => {
  assert.deepEqual(V.requiredMissing({ email: "", name: "x" }, ["email", "name"]), ["email"]);
  assert.deepEqual(V.requiredMissing({ email: "a@b.co" }, ["email"]), []);
  assert.deepEqual(V.requiredMissing({}, ["email", "country"]), ["email", "country"]);
});

test("validateWaitlist: email is mandatory and must be valid", () => {
  assert.equal(V.validateWaitlist({ email: "" }).ok, false);
  assert.equal(V.validateWaitlist({ email: "" }).errors.email, "Email is required");
  assert.equal(V.validateWaitlist({ email: "nope" }).ok, false);
  assert.equal(V.validateWaitlist({ email: "nope" }).errors.email, "Enter a valid email address");
  assert.equal(V.validateWaitlist({ email: "a@b.co", country: "Japan" }).ok, true);
});

test("validateComment: comment required, rating 1..5", () => {
  assert.equal(V.validateComment({ comment: "", rating: 5 }).ok, false);
  assert.equal(V.validateComment({ comment: "hi", rating: 9 }).ok, false);
  assert.equal(V.validateComment({ comment: "hi", rating: 0 }).ok, false);
  assert.equal(V.validateComment({ comment: "great", rating: 4 }).ok, true);
});
