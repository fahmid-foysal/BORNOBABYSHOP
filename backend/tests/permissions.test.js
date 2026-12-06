const test = require("node:test");
const assert = require("node:assert/strict");
const {
  decodePermission,
  encodePermission,
  normalizePermissions,
  hasPermission,
} = require("../lib/permissions");

test("module name alone grants view access only", () => {
  const user = { role: "user", permissions: ["SALES"] };
  assert.equal(hasPermission(user, "SALES"), true);
  assert.equal(hasPermission(user, "SALES", "CREATE"), false);
  assert.equal(hasPermission(user, "SALES", "EDIT"), false);
  assert.equal(hasPermission(user, "SALES", "DELETE"), false);
});

test("encoded module permissions grant only their selected actions", () => {
  const user = {
    role: "user",
    permissions: ["SALES_DELETE_CREATE", "PRODUCTS_EDIT"],
  };
  assert.equal(hasPermission(user, "SALES"), true);
  assert.equal(hasPermission(user, "SALES", "DELETE"), true);
  assert.equal(hasPermission(user, "SALES", "CREATE"), true);
  assert.equal(hasPermission(user, "SALES", "EDIT"), false);
  assert.equal(hasPermission(user, "PRODUCTS", "EDIT"), true);
  assert.equal(hasPermission(user, "PRODUCT_COMBOS", "EDIT"), false);
});

test("permissions are normalized to the canonical delete-edit-create order", () => {
  assert.equal(
    encodePermission("SALES", ["CREATE", "DELETE", "EDIT"]),
    "SALES_DELETE_EDIT_CREATE",
  );
  assert.deepEqual(
    normalizePermissions(["SALES_CREATE", "SALES_DELETE", "SALES_EDIT"]),
    ["SALES_DELETE_EDIT_CREATE"],
  );
  assert.equal(decodePermission("UNKNOWN_CREATE"), null);
});

test("administrators retain every action", () => {
  assert.equal(hasPermission({ role: "admin" }, "SALES", "DELETE"), true);
});
