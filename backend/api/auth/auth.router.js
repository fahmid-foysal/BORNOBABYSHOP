const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const c = require("./auth.controller");
const { action } = require("../../lib/http");
const { checkToken, authorize } = require("../../middleware/auth");
router.post(
  "/login",
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 }),
  action(c.login),
);
router.post(
  "/bootstrap-admin",
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 5 }),
  action(c.bootstrapAdmin),
);
router.use(checkToken);
router.get("/me", action(c.profile));
router.get("/modules", action(c.modules));
router.get("/users", authorize("USER_MODULE"), action(c.list));
router.post("/users", authorize("USER_MODULE", "CREATE"), action(c.create));
router.put("/users/:id", authorize("USER_MODULE", "EDIT"), action(c.update));
router.put(
  "/users/:id/password",
  authorize("USER_MODULE", "EDIT"),
  action(c.password),
);
module.exports = router;
