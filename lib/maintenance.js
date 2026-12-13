export const MAINTENANCE_MODE_KEY = "maintenance_mode";

export const DEFAULT_MAINTENANCE_SETTINGS = {
  enabled: false,
  // "all" : tout le site public ; "partial" : les pages éditoriales validées restent accessibles (voir lib/site-gate.js).
  scope: "all",
  title: "Site en maintenance",
  message:
    "Nous mettons à jour le site de Zero Limit. Il sera de nouveau accessible prochainement.",
  note: "Merci pour votre patience.",
  // Incrémenté pour révoquer toutes les prévisualisations déjà émises (voir lib/preview-cookie.js).
  previewEpoch: 0
};

export function normalizeMaintenanceSettings(source) {
  const settings = source && typeof source === "object" ? source : {};

  return {
    enabled: Boolean(settings.enabled),
    scope: settings.scope === "partial" ? "partial" : "all",
    title: String(settings.title || DEFAULT_MAINTENANCE_SETTINGS.title).trim() || DEFAULT_MAINTENANCE_SETTINGS.title,
    message:
      String(settings.message || DEFAULT_MAINTENANCE_SETTINGS.message).trim() ||
      DEFAULT_MAINTENANCE_SETTINGS.message,
    note: String(settings.note || DEFAULT_MAINTENANCE_SETTINGS.note).trim() || DEFAULT_MAINTENANCE_SETTINGS.note,
    previewEpoch: Number.isInteger(settings.previewEpoch) && settings.previewEpoch >= 0 && settings.previewEpoch < 1e9 ? settings.previewEpoch : 0
  };
}

export async function getMaintenanceModeState(adminClient) {
  const result = await adminClient.globalMaintenanceSettings.get();

  if (!result.ok || !Array.isArray(result.data) || result.data.length === 0) {
    return DEFAULT_MAINTENANCE_SETTINGS;
  }

  return normalizeMaintenanceSettings(result.data[0]?.settings || {});
}
