export const productPermissions = {
  tv: {
    read: "Consulter le fil",
    publish: "Ajouter et actualiser",
    remove: "Retirer une publication",
    maintenance: "Gérer la maintenance TV",
  },
  ai: {
    announcements: "Préparer les annonces",
    publish_announcements: "Publier les annonces",
    support: "Traiter les tickets support",
    knowledge: "Proposer des connaissances",
    experts: "Gérer les accès experts",
    editorial: "Validation éditoriale",
    moderation: "Modération",
  },
};

export function validPermissions(product, permissions) {
  return (
    typeof product === "string" &&
    Object.hasOwn(productPermissions, product) &&
    Array.isArray(permissions) &&
    permissions.every(
      (p) =>
        typeof p === "string" && Object.hasOwn(productPermissions[product], p),
    ) &&
    new Set(permissions).size === permissions.length &&
    (product !== "tv" || !permissions.length || permissions.includes("read"))
  );
}
