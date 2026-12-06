const router = require("express").Router();
const { action } = require("../../lib/http");
const { checkToken, authorize } = require("../../middleware/auth");
const c = require("./analytics.controller");
router.use(checkToken);
router.get("/dashboard", authorize("REPORTS"), action(c.dashboard));
router.get("/reports/:type", authorize("REPORTS"), action(c.report));
module.exports = router;
