/* ============================================================================
 * Voice2Text — shared form validation (single source of truth)
 * UMD: works as window.V2T in the browser AND require()-able in Node tests.
 * Keep EMAIL_RE identical to the Edge function (join-waitlist).
 * ========================================================================== */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory();
  else root.V2T = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // No spaces, exactly one local part, one @, and a dot in the domain.
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function isBlank(v) {
    return v === null || v === undefined || String(v).trim() === "";
  }

  function isValidEmail(email) {
    return typeof email === "string" && EMAIL_RE.test(email.trim());
  }

  // Returns the list of required keys whose value is blank.
  function requiredMissing(values, requiredKeys) {
    values = values || {};
    return (requiredKeys || []).filter(function (k) {
      return isBlank(values[k]);
    });
  }

  // Waitlist form: email is the only mandatory field.
  function validateWaitlist(v) {
    v = v || {};
    var errors = {};
    if (isBlank(v.email)) errors.email = "Email is required";
    else if (!isValidEmail(v.email)) errors.email = "Enter a valid email address";
    return { ok: Object.keys(errors).length === 0, errors: errors };
  }

  // Comment form: comment text is mandatory; rating must be 1..5.
  function validateComment(v) {
    v = v || {};
    var errors = {};
    if (isBlank(v.comment)) errors.comment = "Please write a comment";
    var r = Number(v.rating);
    if (!(r >= 1 && r <= 5)) errors.rating = "Pick a rating from 1 to 5";
    return { ok: Object.keys(errors).length === 0, errors: errors };
  }

  return {
    EMAIL_RE: EMAIL_RE,
    isBlank: isBlank,
    isValidEmail: isValidEmail,
    requiredMissing: requiredMissing,
    validateWaitlist: validateWaitlist,
    validateComment: validateComment,
  };
});
