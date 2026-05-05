let MODULE_ID, loadSettings, saveSettings, NPCGenerator, getPresets, savePreset, loadPreset, deletePreset, findTable;

// Импорт settings
try {
  const mod = await import("./settings.js");
  MODULE_ID = mod.MODULE_ID;
  loadSettings = mod.loadSettings;
  saveSettings = mod.saveSettings;
  getPresets = mod.getPresets;
  savePreset = mod.savePreset;
  loadPreset = mod.loadPreset;
  deletePreset = mod.deletePreset;
} catch(e) {
  console.error("   ❌ settings:", e.message);
}

// Импорт table-finder
try {
  const mod = await import("./table-finder.js");
  findTable = mod.findTable;
} catch(e) {
  console.error("   ❌ table-finder:", e.message);
}

// Импорт generator
try {
  const mod = await import("./generator.js");
  NPCGenerator = mod.NPCGenerator;
} catch(e) {
  console.error("   ❌ generator:", e.message);
}

export class GeneratorForm extends FormApplication {
  constructor(npc) {
    super({}, {});
    this.npc = npc;
  }

  static get defaultOptions() {
  return foundry.utils.mergeObject(super.defaultOptions, {
    title: game.i18n.localize("NPCGEN.Form.Title"),
    id: "npc-gen-form",
    template: `modules/${MODULE_ID}/templates/generator-form.hbs`,
    width: 700,
    height: "auto",
    closeOnSubmit: false,
    submitOnChange: false
  });
  }

  getData() {
    try {
      const presets = getPresets();
      return { 
        npcName: this.npc.name, 
        ...loadSettings(),
        presets: presets.map(p => p.name) // только имена для выпадающего списка
      };
    } catch(e) {
      console.error("❌ getData:", e.message);
      return { npcName: this.npc.name, presets: [] };
    }
  }

  activateListeners(html) {
    super.activateListeners(html);
    
    // Добавление строк таблиц
    html.find(".add-table-btn").on("click", (ev) => {
      const s = ev.currentTarget.dataset.section;
      const c = html.find(`#${s}-fields`);
      const n = c.find(".table-row").length;
      let r = '<div class="table-row">';
      
      if (s === "gear") {
        r += `<input type="text" name="gearTables.${n}.uuid" placeholder="UUID">`;
        r += `<input type="number" name="gearTables.${n}.rollCount" value="1" min="1" max="10" style="width:60px">`;
        r += '<button type="button" class="remove-row">✖</button>';
      } else if (s === "appearance" || s === "personality") {
        r += `<input type="text" name="${s}Tables.${n}.prefix" placeholder="Prefix">`;
        r += `<input type="text" name="${s}Tables.${n}.uuid" placeholder="UUID">`;
        r += '<button type="button" class="remove-row">✖</button>';
      } else {
        r += `<input type="text" name="${s}Tables.${n}.uuid" placeholder="UUID">`;
        r += '<button type="button" class="remove-row">✖</button>';
      }
      
      r += '</div>';
      c.append(r);
    });
    
    // Удаление строк
    html.find(".table-section").on("click", ".remove-row", (ev) => {
      const row = $(ev.currentTarget).closest(".table-row");
      const sec = $(ev.currentTarget).closest(".table-section");
      if (sec.find(".table-row").length > 1) row.remove();
    });
    
    // ========== ПРЕСЕТЫ ==========
    
    // Загрузка пресета
    html.find("#load-preset-btn").on("click", (ev) => {
      const presetName = html.find("#preset-select").val();
      if (!presetName) {
        ui.notifications.warn(game.i18n.localize("NPCGEN.Notifications.SelectPresetToLoad"));
        return;
      }
      
      const settings = loadPreset(presetName);
      if (settings) {
        this._applySettingsToForm(html, settings);
        ui.notifications.warn(game.i18n.localize("NPCGEN.Notifications.EnterPresetName"));
      }
    });
    
    // Сохранение пресета
    html.find("#save-preset-btn").on("click", async (ev) => {
      const presetName = html.find("#new-preset-name").val()?.trim();
      if (!presetName) {
        ui.notifications.warn(game.i18n.localize("NPCGEN.Notifications.EnterPresetName"));
        return;
      }
      
      const formData = this._getFormData(html);
      await savePreset(presetName, formData);
      
      // Обновляем список пресетов
      this._updatePresetsList(html);
      html.find("#new-preset-name").val("");
      ui.notifications.info(`✅ ${game.i18n.localize("NPCGEN.Notifications.PresetSaved")}`);
    });
    
    // Удаление пресета
    html.find("#delete-preset-btn").on("click", async (ev) => {
      const presetName = html.find("#preset-select").val();
      if (!presetName) {
        ui.notifications.warn(game.i18n.localize("NPCGEN.Notifications.SelectPresetToDelete"));
        return;
      }
      
      await deletePreset(presetName);
      this._updatePresetsList(html);
      ui.notifications.info(`🗑️ ${game.i18n.localize("NPCGEN.Notifications.PresetDeleted")}`);
    });
  }

  _getFormData(html) {
    const data = {};
    
    // Собираем все input'ы
    html.find("input, select").each((i, el) => {
      if (el.name) {
        data[el.name] = el.type === "number" ? parseInt(el.value) || 0 : el.value;
      }
    });
    
    return this._parseFormData(data);
  }

  _parseFormData(formData) {
    const settings = loadSettings();
    
    settings.goldMin = parseInt(formData.goldMin) || 0;
    settings.goldMax = parseInt(formData.goldMax) || 0;
    settings.silverMin = parseInt(formData.silverMin) || 0;
    settings.silverMax = parseInt(formData.silverMax) || 0;
    settings.copperMin = parseInt(formData.copperMin) || 0;
    settings.copperMax = parseInt(formData.copperMax) || 0;
    
    for (const type of ["name", "appearance", "personality", "gear"]) {
      settings[`${type}Tables`] = [];
      let i = 0;
      
      while (true) {
        const entry = {};
        let has = false;
        
        for (const key in formData) {
          const m = key.match(new RegExp(`${type}Tables\\.${i}\\.(\\w+)`));
          if (m) { entry[m[1]] = formData[key]; has = true; }
        }
        
        if (!has) break;
        settings[`${type}Tables`].push(entry);
        i++;
      }
      
      if (!settings[`${type}Tables`].length) {
        const defaults = {
          name: { uuid: "" },
          appearance: { uuid: "", prefix: "" },
          personality: { uuid: "", prefix: "" },
          gear: { uuid: "", rollCount: 1 }
        };
        settings[`${type}Tables`] = [defaults[type]];
      }
    }
    
    return settings;
  }

  _applySettingsToForm(html, settings) {
    // Очищаем все поля таблиц
    const tableTypes = ["name", "appearance", "personality", "gear"];
    
    for (const type of tableTypes) {
      const container = html.find(`#${type}-fields`);
      const tables = settings[`${type}Tables`] || [];
      
      // Удаляем все существующие строки
      container.empty();
      
      // Создаём нужное количество строк
      for (let i = 0; i < tables.length; i++) {
        const data = tables[i];
        let rowHtml = '<div class="table-row">';
        
        if (type === "gear") {
          rowHtml += `<input type="text" name="gearTables.${i}.uuid" value="${data.uuid || ""}" placeholder="UUID">`;
          rowHtml += `<label style="font-size:11px;">🎲 Rolls:</label>`;
          rowHtml += `<input type="number" name="gearTables.${i}.rollCount" value="${data.rollCount || 1}" min="1" max="10" style="width:60px">`;
          rowHtml += '<button type="button" class="remove-row">✖</button>';
        } else if (type === "appearance" || type === "personality") {
          rowHtml += `<input type="text" name="${type}Tables.${i}.prefix" value="${data.prefix || ""}" placeholder="Prefix">`;
          rowHtml += `<input type="text" name="${type}Tables.${i}.uuid" value="${data.uuid || ""}" placeholder="UUID">`;
          rowHtml += '<button type="button" class="remove-row">✖</button>';
        } else {
          rowHtml += `<input type="text" name="${type}Tables.${i}.uuid" value="${data.uuid || ""}" placeholder="UUID">`;
          rowHtml += '<button type="button" class="remove-row">✖</button>';
        }
        
        rowHtml += '</div>';
        container.append(rowHtml);
      }
    }
  
    // Восстанавливаем обработчики удаления
    html.find(".table-section").off("click", ".remove-row");
    html.find(".table-section").on("click", ".remove-row", (ev) => {
      const row = $(ev.currentTarget).closest(".table-row");
      const sec = $(ev.currentTarget).closest(".table-section");
      if (sec.find(".table-row").length > 1) row.remove();
    });
  }

  _updatePresetsList(html) {
    const presets = getPresets();
    const select = html.find("#preset-select");
    select.empty();
    select.append('<option value="">-- Выберите пресет --</option>');
    for (const preset of presets) {
      select.append(`<option value="${preset.name}">${preset.name}</option>`);
    }
  }

  async _updateObject(event, formData) {
    try {
      const settings = this._parseFormData(formData);
      
      await saveSettings(settings);
      
      if (!NPCGenerator) {
        const gen = await import("./generator.js");
        await gen.NPCGenerator.generateForNPC(this.npc, settings);
      } else {
        await NPCGenerator.generateForNPC(this.npc, settings);
      }
      
      ui.notifications.info(`✅ ${this.npc.name} ${game.i18n.localize("NPCGEN.Notifications.Generated")}`);
      
    } catch(e) {
      console.error("❌ Generation failed:", e.message);
      ui.notifications.error(`${game.i18n.localize("NPCGEN.Notifications.GenerationFailed")} ${e.message}`);
    }
  }
}