const modules = require("./modules");

const actionOrder = ["DELETE", "EDIT", "CREATE"];
const validActions = new Set(["VIEW", ...actionOrder]);

function decodePermission(value) {
  const text = String(value || "").trim().toUpperCase();
  const module = [...modules]
    .sort((left, right) => right.length - left.length)
    .find((name) => text === name || text.startsWith(`${name}_`));
  if (!module) return null;
  const suffix = text.slice(module.length).replace(/^_/, "");
  const requested = suffix ? suffix.split("_") : [];
  if (requested.some((action) => !validActions.has(action) || action === "VIEW"))
    return null;
  return {
    module,
    actions: ["VIEW", ...new Set(requested)],
  };
}

function permissionDetails(values) {
  const combined = new Map();
  for (const value of values || []) {
    const decoded = decodePermission(value);
    if (!decoded) continue;
    if (!combined.has(decoded.module)) combined.set(decoded.module, new Set(["VIEW"]));
    for (const action of decoded.actions) combined.get(decoded.module).add(action);
  }
  return [...combined].map(([module, actions]) => ({
    module,
    actions: ["VIEW", ...actionOrder.filter((action) => actions.has(action))],
  }));
}

function encodePermission(module, actions = []) {
  if (!modules.includes(module)) throw new Error(`Unknown module: ${module}`);
  const selected = new Set(actions.map((action) => String(action).toUpperCase()));
  const suffix = actionOrder.filter((action) => selected.has(action));
  return suffix.length ? `${module}_${suffix.join("_")}` : module;
}

function normalizePermissions(values) {
  return permissionDetails(values).map(({ module, actions }) =>
    encodePermission(module, actions),
  );
}

function hasPermission(user, module, action = "VIEW") {
  if (user?.role === "admin") return true;
  const wanted = String(action || "VIEW").toUpperCase();
  return permissionDetails(user?.permissions).some(
    (permission) =>
      permission.module === module && permission.actions.includes(wanted),
  );
}

module.exports = {
  decodePermission,
  permissionDetails,
  encodePermission,
  normalizePermissions,
  hasPermission,
};
