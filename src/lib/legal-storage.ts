export const browserStorageEntries = [
  { key: "webtools_favorites", type: "List of tool paths", purpose: "Remembers the tools you pin as favorites.", retention: "Until you unpin tools or clear site data." },
  { key: "webtools_recents", type: "List of tool paths", purpose: "Remembers up to eight recently opened tools.", retention: "Updated as tools are opened, or cleared by Clear history or browser settings." },
  { key: "webtools_theme", type: "Text preference", purpose: "Remembers light, dark, or system theme.", retention: "Until you change the setting or clear site data." },
  { key: "webtools_text_size", type: "Text preference", purpose: "Remembers your chosen text size.", retention: "Until you change the setting or clear site data." },
  { key: "webtools_character_shortcuts", type: "On/off preference", purpose: "Remembers whether single-letter keyboard shortcuts are enabled.", retention: "Until you change the setting or clear site data." },
  { key: "webtools_directory_view", type: "Grid/list preference", purpose: "Remembers your preferred tool directory layout.", retention: "Until you change the layout or clear site data." },
  { key: "webtools_blood_pressure_readings_v1", type: "Saved reading records", purpose: "Stores dates, times, blood pressure values, optional pulse, and notes that you save in Blood Pressure Log.", retention: "Until you remove readings, clear the log, or clear site data." },
] as const
