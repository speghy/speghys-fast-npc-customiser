# Speghy's Fast NPC Customiser

Модуль для Foundry VTT, автоматизирующий кастомизацию NPC со случайными именами, внешностью, характером, валютой и снаряжением на основе ваших rollable-таблиц.

---

## Совместимость

- **Foundry VTT:** v11 – v13
- **D&D 5e:** 2.0.0+

---

## Языки

🇷🇺 Русский · 🇬🇧 English

Модуль автоматически использует язык, выбранный в Foundry VTT.

---

## Возможности

- 🎲 **Кастомизация NPC** — имя, внешность, характер, валюта и снаряжение
- 📋 **Любые rollable-таблицы** — поиск по UUID, ID или названию
- 💾 **Пресеты** — сохраняйте и загружайте наборы таблиц для разных типов NPC
- 💰 **Генерация валюты** — золото, серебро и медь сразу в инвентарь NPC
- ⚔️ **Генерация лута** — предметы из таблиц добавляются NPC
- 🖼️ **Сохранение в актёры** — копия NPC сохраняется в список актёров с артом токена и правильной привязкой
- ⚙️ **Гибкие настройки** — видимость кнопок, режим «только для GM»

---

## Как использовать

### 1. Создайте NPC со случайным токеном

- Откройте вкладку **Actors** и создайте нового NPC
- Нажмите **Prototype Token**

  ![Prototype Token](images/prototype_token.png)

- Вместо конкретного изображения укажите **путь с маской** к папке с токенами (например, `Commonerfemale*`)
- Включите чекбокс **Randomize Wildcard Image**

  ![Random token](images/random_token.png)

### 2. Разместите NPC на сцене

Перетащите NPC на сцену — он получит случайный токен.  
Нажмите ПКМ по токену, в **левой колонке** HUD нажмите иконку 🎲 (d20).

  ![Token HUD](images/drag_token.png)

### 3. Настройте генерацию

Откроется окно с секциями:

- 🏷️ **Таблицы имён**
- 👁️ **Таблицы внешности** (с префиксами, например «Глаза:»)
- 🎭 **Таблицы характера**
- 💰 **Валюта** — мин/макс диапазоны для золота, серебра, меди
- ⚔️ **Таблицы снаряжения** — с настройкой количества бросков

Вставьте UUID таблиц в поля. Чтобы скопировать UUID таблицы:

  ![Copy UUID](images/copy_table_uuid.png)

Используйте секцию **Пресеты** для сохранения конфигураций:

  ![Generator](images/generator.png)

### 4. Сгенерируйте NPC

Нажмите **🎲 Сгенерировать всё**.

NPC получит:
- Сгенерированное имя
- Описание внешности и характера во вкладке **Biography**
- Валюту в инвентаре
- Предметы из таблиц лута

  ![Generated](images/click_save_button.png)

### 5. Сохраните NPC в актёры

- ПКМ по токену → **правая колонка** HUD → иконка 💾

  ![Save button](images/save_button.png)

- Выберите папку и опции, нажмите **Сохранить**

  ![Save dialog](images/saved_acor.png)

**Результат:**
1. Арт токена скопирован в портрет актора
2. Создан новый актор в выбранной папке
3. Токен на сцене привязан к новому актору
4. NPC можно безопасно использовать в любых сценах без потери внешности

---

## Настройки модуля

В **Configure Settings → Module Settings → Speghy's Fast NPC Customiser**:

| Настройка | Описание |
|-----------|----------|
| **Только для GM** | Если включено, кнопки в HUD видит только Мастер |
| **Показывать кнопку генерации** | Показать/скрыть кнопку Generate NPC |
| **Показывать кнопку сохранения** | Показать/скрыть кнопку Save to Actors |

---

## Лицензия

MIT

---

# Speghy's Fast NPC Customiser

A Foundry VTT module that streamlines customising NPCs with random names, appearance, personality, currency, and gear — all from your own rollable tables.

---

## Compatibility

- **Foundry VTT:** v11 – v13
- **D&D 5e:** 2.0.0+

---

## Languages

🇬🇧 English · 🇷🇺 Russian

The module automatically uses the language set in Foundry VTT.

---

## Features

- 🎲 **NPC Customisation** — name, appearance, personality, currency, and gear
- 📋 **Any rollable tables** — search by UUID, ID, or name
- 💾 **Presets** — save and load table configurations for different NPC types
- 💰 **Currency generation** — gold, silver, and copper added directly to NPC inventory
- ⚔️ **Loot generation** — items from tables added to NPCs
- 🖼️ **Save to Actors** — copy NPCs to the Actors directory with token art and proper linking
- ⚙️ **Flexible settings** — button visibility, GM-only mode

---

## How to Use

### 1. Create an NPC with Random Token Art

- Open the **Actors** tab and create a new NPC
- Click **Prototype Token**

  ![Prototype Token](images/prototype_token.png)

- Instead of a specific image, set a **wildcard path** to a folder of token images (e.g., `Commonerfemale*`)
- Enable the **Randomize Wildcard Image** checkbox

  ![Random token](images/random_token.png)

### 2. Place NPC on the Scene

Drag the NPC onto the canvas — it will get a random token image.  
Right-click the token, and in the **left column** of the Token HUD, click the 🎲 (d20) icon.

  ![Token HUD](images/drag_token.png)

### 3. Configure Generation

The generator window opens with these sections:

- 🏷️ **Name Tables**
- 👁️ **Appearance Tables** (prefix supported, e.g., "Eyes:")
- 🎭 **Personality Tables**
- 💰 **Currency** — min/max ranges for gold, silver, copper
- ⚔️ **Gear/Loot Tables** — with configurable roll count

Paste table UUIDs into the fields. To copy a table UUID:

  ![Copy UUID](images/copy_table_uuid.png)

Use the **Presets** section to save your configurations:

  ![Generator](images/generator.png)

### 4. Generate the NPC

Click **🎲 Generate Everything**.

The NPC will receive:
- A generated name
- Appearance and personality descriptions in the **Biography** tab
- Currency in inventory
- Items from loot tables

  ![Generated](images/click_save_button.png)

### 5. Save NPC to Actors

- Right-click token → **right column** of Token HUD → 💾 icon

  ![Save button](images/save_button.png)

- Choose a folder and options, click **Save**

  ![Save dialog](images/saved_acor.png)

**Result:**
1. Token art copied to actor portrait
2. New actor created in selected folder
3. Scene token linked to the new actor
4. NPC is now safe to use in any scene without losing its appearance

---

## Module Settings

In **Configure Settings → Module Settings → Speghy's Fast NPC Customiser**:

| Setting | Description |
|---------|-------------|
| **GM Only** | If enabled, only the GM sees the buttons in the Token HUD |
| **Show Generate Button** | Show/hide the Generate NPC button |
| **Show Save Button** | Show/hide the Save to Actors button |

---

## License

MIT