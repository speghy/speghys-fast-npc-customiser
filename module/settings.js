export const MODULE_ID = "speghys-fast-npc-customiser";

export function registerSettings() {
  // --- Скрытые настройки таблиц ---
  game.settings.register(MODULE_ID, "nameTables", {
    scope: "world", config: false, type: Array, default: [{ uuid: "" }]
  });
  game.settings.register(MODULE_ID, "appearanceTables", {
    scope: "world", config: false, type: Array, default: [{ uuid: "", prefix: "" }]
  });
  game.settings.register(MODULE_ID, "personalityTables", {
    scope: "world", config: false, type: Array, default: [{ uuid: "", prefix: "" }]
  });
  game.settings.register(MODULE_ID, "gearTables", {
    scope: "world", config: false, type: Array, default: [{ uuid: "", rollCount: 1 }]
  });
  game.settings.register(MODULE_ID, "currency", {
    scope: "world", config: false, type: Object,
    default: { goldMin: 0, goldMax: 0, silverMin: 0, silverMax: 0, copperMin: 0, copperMax: 0 }
  });
  game.settings.register(MODULE_ID, "presets", {
    scope: "world", config: false, type: Array, default: []
  });

  // --- Видимые настройки модуля ---
  game.settings.register(MODULE_ID, "gmOnly", {
    name: "NPCGEN.Settings.GMOnly.Name",
    hint: "NPCGEN.Settings.GMOnly.Hint",
    scope: "world", config: true, type: Boolean, default: true
  });

  game.settings.register(MODULE_ID, "showGenerateButton", {
    name: "NPCGEN.Settings.ShowGenerateButton.Name",
    hint: "NPCGEN.Settings.ShowGenerateButton.Hint",
    scope: "world", config: true, type: Boolean, default: true
  });

  game.settings.register(MODULE_ID, "showSaveButton", {
    name: "NPCGEN.Settings.ShowSaveButton.Name",
    hint: "NPCGEN.Settings.ShowSaveButton.Hint",
    scope: "world", config: true, type: Boolean, default: true
  });
}

export function loadSettings() {
  return {
    nameTables: game.settings.get(MODULE_ID, "nameTables"),
    appearanceTables: game.settings.get(MODULE_ID, "appearanceTables"),
    personalityTables: game.settings.get(MODULE_ID, "personalityTables"),
    gearTables: game.settings.get(MODULE_ID, "gearTables"),
    ...game.settings.get(MODULE_ID, "currency")
  };
}

export async function saveSettings(settings) {
  await game.settings.set(MODULE_ID, "nameTables", settings.nameTables);
  await game.settings.set(MODULE_ID, "appearanceTables", settings.appearanceTables);
  await game.settings.set(MODULE_ID, "personalityTables", settings.personalityTables);
  await game.settings.set(MODULE_ID, "gearTables", settings.gearTables);
  await game.settings.set(MODULE_ID, "currency", {
    goldMin: settings.goldMin, goldMax: settings.goldMax,
    silverMin: settings.silverMin, silverMax: settings.silverMax,
    copperMin: settings.copperMin, copperMax: settings.copperMax
  });
}

// Пресеты
export function getPresets() {
  return game.settings.get(MODULE_ID, "presets") || [];
}

export async function savePreset(name, settings) {
  const presets = getPresets();
  const filtered = presets.filter(p => p.name !== name);
  filtered.push({ name, settings });
  await game.settings.set(MODULE_ID, "presets", filtered);
}

export function loadPreset(name) {
  const presets = getPresets();
  const preset = presets.find(p => p.name === name);
  return preset ? preset.settings : null;
}

export async function deletePreset(name) {
  const presets = getPresets();
  const filtered = presets.filter(p => p.name !== name);
  await game.settings.set(MODULE_ID, "presets", filtered);
}
