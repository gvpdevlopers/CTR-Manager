import test from "node:test";
import assert from "node:assert/strict";
import { countQuoraProfiles, getQuoraProfiles, hasUnmarkedWorkingQuoraProfile } from "../src/utils/quoraProfiles.js";

test("counts each existing profile using its own status and legacy fallback", () => {
  const accounts = [
    { status: "working", name2: "Second", profileStatus1: "suspicious", profileStatus2: "not_working" },
    { status: "working", profileStatus1: "working" },
    { status: "suspicious", email2: "second@example.test" },
  ];
  assert.deepEqual(countQuoraProfiles(accounts), { total: 5, working: 1, suspicious: 3, not_working: 1 });
});

test("unmarked filter only includes a usable profile without a claim", () => {
  const account = { _id: "123", status: "working", name2: "Second", profileStatus2: "not_working" };
  assert.equal(hasUnmarkedWorkingQuoraProfile(account, { "123:1": {} }), false);
  assert.equal(hasUnmarkedWorkingQuoraProfile(account, {}), true);
  assert.equal(hasUnmarkedWorkingQuoraProfile(account, { "123:legacy": {} }), false);
  assert.equal(hasUnmarkedWorkingQuoraProfile({ ...account, profileStatus2: "suspicious" }, { "123:1": {} }), true);
});

test("single-profile accounts and second profiles with only a URL match the table", () => {
  assert.deepEqual(getQuoraProfiles({ status: "working" }), [{ number: 1, status: "working" }]);
  assert.equal(getQuoraProfiles({ status: "working", profileUrl2: "https://example.test" }).length, 2);
  assert.deepEqual(countQuoraProfiles([]), { total: 0, working: 0, suspicious: 0, not_working: 0 });
});
