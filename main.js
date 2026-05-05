
let MODULE_ID, registerSettings, NPCGenerator, GeneratorForm, saveNPCToActors;

const imports = [
  ["settings.js", (m) => { MODULE_ID = m.MODULE_ID; registerSettings = m.registerSettings; }],
  ["generator.js", (m) => { NPCGenerator = m.NPCGenerator; }],
  ["form.js", (m) => { GeneratorForm = m.GeneratorForm; }],
  ["actor_saver.js", (m) => { saveNPCToActors = m.saveNPCToActors; }]
];

for (const [file, setter] of imports) {
  try {
    const mod = await import(`./module/${file}`);
    setter(mod);
  } catch (e) {
    console.error(`❌ [NPC-GEN] ${file}:`, e.message);
  }
}

Hooks.once("init", () => {
  registerSettings?.();
});

Hooks.once("setup", () => {
  Hooks.on("renderTokenHUD", (app, html) => {
    // Проверка: только для GM
    if (game.settings.get(MODULE_ID, "gmOnly") && !game.user.isGM) return;
    
    const token = app?.object;
    if (!token?.actor || token.actor.type !== "npc") return;

    const dom = html instanceof jQuery ? html[0] : html;
    if (!dom) return;

    const showGenerate = game.settings.get(MODULE_ID, "showGenerateButton");
    const showSave = game.settings.get(MODULE_ID, "showSaveButton");

    // Левая колонка — генератор
    if (showGenerate && !dom.querySelector(".npc-gen-btn")) {
      const btn = document.createElement("div");
      btn.className = "control-icon npc-gen-btn";
      btn.dataset.tooltip = "🎭 Generate NPC";
      btn.innerHTML = '<i class="fas fa-dice-d20"></i>';
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (GeneratorForm) new GeneratorForm(token.actor).render(true);
      });
      const leftCol = dom.querySelector(".col.left");
      if (leftCol) leftCol.appendChild(btn);
    }

    // Правая колонка — сохранение
    if (showSave && !dom.querySelector(".npc-save-btn")) {
      const btn = document.createElement("div");
      btn.className = "control-icon npc-save-btn";
      btn.dataset.tooltip = "💾 Save to Actors";
      btn.innerHTML = '<i class="fas fa-save"></i>';
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        saveNPCToActors?.(token.actor);
      });
      const rightCol = dom.querySelector(".col.right");
      if (rightCol) rightCol.appendChild(btn);
    }
  });
});

Hooks.once("ready", () => {
  console.log("🟢 [NPC-GEN] Ready!");
});