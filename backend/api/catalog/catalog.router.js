const router = require("express").Router();
const { action, HttpError } = require("../../lib/http");
const { checkToken, authorize, hasPermission } = require("../../middleware/auth");
const { upload, verifyImages } = require("../../middleware/upload");
const c = require("./catalog.controller");
router.use(checkToken);
router.use((req, res, next) =>
  [
    "PRODUCTS",
    "PRODUCT_COMBOS",
    "SALES",
    "PURCHASES",
    "STOCK_ADJUSTMENTS",
    "MARKETING_EXPENSES",
  ].some((module) => hasPermission(req.user, module))
    ? next()
    : next(new HttpError(403, "Catalog permission required")),
);
router.get("/search", action(c.search));
router.get("/categories", action(c.categories));
router.param("type", (req, res, next, type) =>
  ["products", "combos"].includes(type)
    ? next()
    : next(new HttpError(404, "Unknown catalog type")),
);
router.get("/:type", action(c.list));
router.get("/:type/:id", action(c.detail));
const catalogPermission = (actionName) => (req, res, next) =>
  authorize(
    req.params.type === "combos" ? "PRODUCT_COMBOS" : "PRODUCTS",
    actionName,
  )(req, res, next);
router.post("/:type", catalogPermission("CREATE"), upload.array("images", 10), verifyImages, action(c.save));
router.put(
  "/:type/:id",
  catalogPermission("EDIT"),
  upload.array("images", 10),
  verifyImages,
  action(c.save),
);
router.delete("/:type/:id", catalogPermission("DELETE"), action(c.remove));
module.exports = router;
