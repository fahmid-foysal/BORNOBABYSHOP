const router = require("express").Router();
const { action } = require("../../lib/http");
const { checkToken, authorize } = require("../../middleware/auth");
const c = require("./sales.controller");
const s = require("./sales.service");
router.use(checkToken);
router.get("/customer", authorize("SALES"), action(c.customer));
router.post("/online/bulk", authorize("SALES", "CREATE"), action(c.bulk));
router.param("channel", (req, res, next, value) => {
  try {
    s.channel(value);
    next();
  } catch (e) {
    next(e);
  }
});
router.get("/:channel", authorize("SALES"), action(c.list));
router.get("/:channel/:id", authorize("SALES"), action(c.detail));
router.post("/:channel", authorize("SALES", "CREATE"), action(c.create));
router.put("/:channel/:id", authorize("SALES", "EDIT"), action(c.update));
router.delete("/:channel/:id", authorize("SALES", "DELETE"), action(c.remove));
router.post("/:channel/:id/payments", authorize("SALES", "EDIT"), action(c.payment));
router.post("/:channel/:id/return", authorize("SALES", "EDIT"), action(c.returnSale));
module.exports = router;
