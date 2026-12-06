const actionOrder = ["DELETE", "EDIT", "CREATE"];

export function permissionForModule(values, module) {
  const actions = new Set();
  for (const raw of values || []) {
    const value = String(raw).toUpperCase();
    if (value !== module && !value.startsWith(`${module}_`)) continue;
    actions.add("VIEW");
    const suffix = value.slice(module.length).replace(/^_/, "");
    for (const action of suffix.split("_"))
      if (actionOrder.includes(action)) actions.add(action);
  }
  return actions;
}

export function hasPermission(user, module, action = "VIEW") {
  return (
    user?.role === "admin" ||
    permissionForModule(user?.permissions, module).has(action.toUpperCase())
  );
}

export function encodePermission(module, actions) {
  const selected = new Set(actions || []);
  const suffix = actionOrder.filter((action) => selected.has(action));
  return suffix.length ? `${module}_${suffix.join("_")}` : module;
}

export function updateModulePermission(values, module, action, checked) {
  const other = (values || []).filter(
    (value) => value !== module && !String(value).startsWith(`${module}_`),
  );
  const actions = permissionForModule(values, module);
  if (checked) {
    actions.add("VIEW");
    if (action !== "VIEW") actions.add(action);
  } else if (action === "VIEW") {
    actions.clear();
  } else {
    actions.delete(action);
  }
  if (!actions.size) return other;
  return [...other, encodePermission(module, actions)];
}
