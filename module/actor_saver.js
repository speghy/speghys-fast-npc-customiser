let MODULE_ID;

try {
  const mod = await import("./settings.js");
  MODULE_ID = mod.MODULE_ID;
} catch(e) {
  console.error("❌ settings:", e.message);
}

export async function saveNPCToActors(npc) {
  console.log("💾 saveNPCToActors called for:", npc.name);
  
  try {
    const token = npc.getActiveTokens()[0];
    const tokenDocument = token?.document;
    const folders = game.folders.filter(f => f.type === "Actor");
    
    const templatePath = `modules/${MODULE_ID}/templates/actor-saver.hbs`;
    const content = await renderTemplate(templatePath, {
      npcName: npc.name,
      folders: folders.map(f => ({ id: f.id, name: f.name }))
    });
    
    await Dialog.wait({
      title: "💾 Save NPC to Actors",
      content: content,
      buttons: {
        save: {
          label: "💾 Save",
          callback: async (html) => {
            const folderId = html.find("#save-folder").val() || null;
            const usePortrait = html.find("#use-portrait").is(":checked");
            const updatePrototype = html.find("#update-prototype").is(":checked");
            const linkNewActor = html.find("#link-new-actor").is(":checked");
            
            console.log("Saving with options:", { folderId, usePortrait, updatePrototype, linkNewActor });
            
            const actorData = npc.toObject();
            delete actorData._id;
            actorData.folder = folderId;
            
            if (tokenDocument && usePortrait) {
              const texture = tokenDocument.texture?.src;
              if (texture) actorData.img = texture;
            }
            
            const newActor = await Actor.create(actorData);
            console.log("✅ Actor created:", newActor.name);
            
            if (linkNewActor && tokenDocument) {
              await tokenDocument.update({
                actorId: newActor.id,
                actorLink: true
              });
            }
            
            // ui.sidebar?.activateTab?.("actors");
            ui.notifications.success(`✅ "${newActor.name}" saved to actors!`);
          }
        },
        cancel: {
          label: "Cancel"
        }
      },
      default: "save"
    });
  } catch(e) {
    console.error("❌ saveNPCToActors error:", e);
    ui.notifications.error(`Save failed: ${e.message}`);
  }
}