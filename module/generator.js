let findTable, getSeparator, getRandomCurrency;

try {
  const tf = await import("./table-finder.js");
  findTable = tf.findTable;
  getSeparator = tf.getSeparator;
} catch(e) {
  console.error("   ❌ table-finder:", e.message);
}

try {
  const hp = await import("./helpers.js");
  getRandomCurrency = hp.getRandomCurrency;
} catch(e) {
  console.error("   ❌ helpers:", e.message);
}

export class NPCGenerator {
  
  static async generateName(tables) {
    if (!tables?.length) return "";
    const parts = [];
    for (const td of tables) {
      if (!td.uuid) continue;
      const table = await findTable(td.uuid);
      if (!table) continue;
      const text = await NPCGenerator.getTextFromSingleTable(table);
      if (text?.trim()) parts.push(text.trim());
    }
    return parts.join(" ");
  }

  static async getTextFromSingleTable(table) {
    if (!table) return "";
    const texts = [];
    try {
      const roll = await table.roll();
      for (const r of roll.results) {
        let text = r.text || r.name || "";
        if (!text && r.documentUuid) {
          try {
            const doc = await fromUuid(r.documentUuid);
            text = doc?.name || doc?.description || "";
          } catch(e) {}
        }
        if (text?.trim()) texts.push(text.trim());
      }
    } catch(e) {}
    return texts.join(" ");
  }

  static async getTextFromTablesWithPrefix(tables) {
    if (!tables?.length) return "";
    const parts = [];
    for (const td of tables) {
      if (!td.uuid) continue;
      const table = await findTable(td.uuid);
      if (!table) continue;
      const text = await NPCGenerator.getTextFromSingleTable(table);
      if (text) {
        // Каждый результат оборачиваем в <p>
        parts.push(td.prefix ? `<p>${td.prefix} ${text}</p>` : `<p>${text}</p>`);
      }
    }
    return parts.join("\n");
  }

  static async generateGear(tables) {
    if (!tables?.length) return [];
    const allItems = [];
    for (const td of tables) {
      if (!td.uuid) continue;
      const table = await findTable(td.uuid);
      if (!table) continue;
      for (let i = 0; i < (td.rollCount || 1); i++) {
        try {
          const roll = await table.roll();
          for (const r of roll.results) {
            if (r.documentUuid) {
              try {
                const doc = await fromUuid(r.documentUuid);
                if (doc?.documentName === "Item") allItems.push(doc.clone({}, { keepId: true }));
              } catch(e) {}
            }
          }
        } catch(e) {}
      }
    }
    return allItems.filter((item, i, arr) => arr.findIndex(t => t.name === item.name) === i);
  }

  static async generateForNPC(npc, settings) {
    const results = {};
    
    // 1. ИМЯ
    if (settings.nameTables?.[0]?.uuid) {
      results.name = await NPCGenerator.generateName(settings.nameTables);
      if (results.name?.trim()) {
        await npc.update({ name: results.name.trim() });
      }
    }
    
    // 2. БИОГРАФИЯ - с заголовками секций и <p> для каждого результата
    const bioSections = [];
    
    // Внешность
    if (settings.appearanceTables?.[0]?.uuid) {
      const appearance = await NPCGenerator.getTextFromTablesWithPrefix(settings.appearanceTables);
      if (appearance?.trim()) {
        bioSections.push(`<h2>👁️ ${game.i18n.localize("NPCGEN.Form.BioAppearance")}</h2>\n${appearance.trim()}`);
      }
    }
    
    // Характер
    if (settings.personalityTables?.[0]?.uuid) {
      const personality = await NPCGenerator.getTextFromTablesWithPrefix(settings.personalityTables);
      if (personality?.trim()) {
        bioSections.push(`<h2>🎭 ${game.i18n.localize("NPCGEN.Form.BioPersonality")}</h2>\n${personality.trim()}`);
      }
    }
    
    if (bioSections.length > 0) {
      // Секции без разделителей, просто подряд
      results.bio = bioSections.join("\n");
      await npc.update({ "system.details.biography.value": results.bio });
    }
    
    // 3. ВАЛЮТА
    if (getRandomCurrency) {
      const gold = getRandomCurrency(settings.goldMin, settings.goldMax);
      const silver = getRandomCurrency(settings.silverMin, settings.silverMax);
      const copper = getRandomCurrency(settings.copperMin, settings.copperMax);
      
      results.currency = { gold, silver, copper };
      
      if (gold > 0 || silver > 0 || copper > 0) {
        const current = npc.system.currency || {};
        
        await npc.update({
          "system.currency.gp": (current.gp || 0) + gold,
          "system.currency.sp": (current.sp || 0) + silver,
          "system.currency.cp": (current.cp || 0) + copper
        });
        
        const parts = [];
        if (gold > 0) parts.push(`${gold} GP`);
        if (silver > 0) parts.push(`${silver} SP`);
        if (copper > 0) parts.push(`${copper} CP`);
        
        ui.notifications.info(`💰 ${game.i18n.localize("NPCGEN.Notifications.CurrencyAdded")} ${parts.join(", ")}`);
      }
    }
    
    // 4. ПРЕДМЕТЫ
    if (settings.gearTables?.[0]?.uuid) {
      results.items = await NPCGenerator.generateGear(settings.gearTables);
      if (results.items?.length) {
        await npc.createEmbeddedDocuments("Item", results.items);
        ui.notifications.info(`⚔️ ${npc.name}: +${results.items.length} ${game.i18n.localize("NPCGEN.Notifications.ItemsAdded")}`);
      }
    }
    
    return results;
  }
}