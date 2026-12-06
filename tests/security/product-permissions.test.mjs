import test from "node:test";
import assert from "node:assert/strict";
import { validPermissions } from "../../lib/auth/product-permissions.js";

test("delegations accept only individual catalog permissions on their product", () => {
  for (const [product, permissions] of [["tv",["read","publish"]],["ai",["support"]],["tv",[]]]) {
    assert.equal(validPermissions(product,permissions), true);
  }
  for (const [product, permissions] of [[["tv"],["read"]],["tv",["publish"]],["tv",["read","support"]],["ai",["admin"]],["ai",["support","support"]],["toString",[]],["ai",["__proto__"]]]) {
    assert.equal(validPermissions(product,permissions), false);
  }
});
