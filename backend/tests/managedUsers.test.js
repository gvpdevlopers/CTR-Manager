const test = require("node:test");
const assert = require("node:assert/strict");
const User = require("../models/User");
const { hashPassword, comparePassword } = require("../utils/hashPassword");
const { updateManagedUser } = require("../controllers/adminController");
const response = () => ({ status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } });

test("admin can update an employee name, username and password while revoking sessions", async t => {
  const target = { role: "employee", tokenVersion: 2, save: async () => {} };
  t.mock.method(User, "findById", async () => target);
  const res = response();
  await updateManagedUser({ params: { id: "target" }, user: { _id: "admin" }, body: { fullName: " New Name ", username: " new-user ", newPassword: "safe-test-password" } }, res);
  assert.equal(target.fullName, "New Name"); assert.equal(target.username, "new-user"); assert.equal(target.tokenVersion, 3);
  assert.equal(await comparePassword("safe-test-password", target.passwordHash), true);
  assert.equal(res.body.passwordChanged, true); assert.equal(res.body.user.passwordHash, undefined);
});

test("updating an admin requires the acting admin's current password", async t => {
  const target = { role: "admin", fullName: "Old", username: "old", save: async () => { throw new Error("must not save"); } };
  const actor = { passwordHash: await hashPassword("current-password") };
  t.mock.method(User, "findById", async id => id === "target" ? target : actor);
  const res = response();
  await updateManagedUser({ params: { id: "target" }, user: { _id: "actor" }, body: { fullName: "New", username: "new", currentPassword: "wrong" } }, res);
  assert.equal(res.code, 403); assert.equal(target.username, "old");
});

test("duplicate usernames return a useful conflict", async t => {
  const target = { role: "employee", save: async () => { const e = new Error(); e.code = 11000; throw e; } };
  t.mock.method(User, "findById", async () => target);
  const res = response();
  await updateManagedUser({ params: { id: "target" }, user: { _id: "actor" }, body: { fullName: "Name", username: "existing" } }, res);
  assert.equal(res.code, 409);
});
