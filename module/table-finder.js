export async function findTable(input) {
  if (!input) return null;
  
  let cleanInput = input;
  if (cleanInput.startsWith("RollTable.")) {
    cleanInput = cleanInput.substring(10);
  }
  
  let table = game.tables.get(cleanInput);
  if (table) return table;
  
  table = game.tables.find(t => t.name === cleanInput);
  if (table) return table;
  
  try {
    if (input.includes(".")) {
      const doc = await fromUuid(input);
      if (doc?.documentName === "RollTable") return doc;
    }
  } catch(e) {}
  
  return null;
}

export function getSeparator(type) {
  switch(type) {
    case "double": return "\n\n";
    case "single": return "\n";
    case "dash": return "\n\n---\n\n";
    case "space": return " ";
    default: return "\n\n";
  }
}