// Стили экспорта DOCX (макрос QuickAdd «Export: DOC»). Каждый стиль собирается в
// dist/pandoc/<id>.yaml + reference-<id>.docx; оформление — в docx/<id>.ts.
// Новый стиль: строка здесь + файл docx/<id>.ts + запись в DOCX_CONFIGS (configs.ts), затем `pixi run build`.

export interface PandocStyle {
  id: string;
  /** Строка в меню выбора стиля. */
  label: string;
  /** Как стиль называется в уведомлениях. */
  name: string;
  /** Добавляется к имени файла: «Заметка<suffix>.docx». */
  suffix: string;
  /** Метаданные pandoc, которые стиль навязывает поверх frontmatter заметки. */
  metadata?: Record<string, string | boolean>;
  /** Комментарий в шапке yaml. */
  comment?: string;
  /** Подключать docx-titlepage.lua: титульный лист из поля titlepage во frontmatter. */
  titlePage?: boolean;
}

export const STYLES: PandocStyle[] = [
  {
    id: "official",
    label: "📄 Официальный — A4, Times New Roman 12, разделы с новой страницы, оглавление",
    name: "официальный",
    suffix: "",
    titlePage: true,
  },
  {
    id: "referat",
    label: "🎓 Реферат — A4, Times New Roman 12, интервал 1,5, поля 3/1,5/2/2 см, титульный лист",
    name: "реферат",
    suffix: " (реферат)",
    titlePage: true,
  },
  {
    id: "mobile",
    label: "📱 Для телефона — узкая страница, Arial, без разрывов и оглавления",
    name: "для телефона",
    suffix: " (телефон)",
    // Оглавление-поле на телефоне не обновить (нет F9); навигация по заголовкам
    // в мобильном Word есть и без него. Значение из defaults перекрывает toc во frontmatter.
    metadata: { toc: false },
  },
];

// YAML-строка пути: простые пути как есть (так собранные yaml не меняются), остальные — в кавычках
const yamlPath = (p: string): string => (/^[\w${}./:-]+$/u.test(p) ? p : JSON.stringify(p));

/**
 * defaults-файл pandoc для стиля. При сборке dir = ${.} — папка самого yaml, пути не зависят
 * от машины; при экспорте с полями docx-* (docx-style-begin) — абсолютный путь к dist/pandoc
 * и временный reference.docx.
 */
export const styleDefaultsYaml = (
  style: PandocStyle,
  { dir = "${.}", referenceDoc = `${dir}/reference-${style.id}.docx` }: { dir?: string; referenceDoc?: string } = {}
): string => {
  const lines = [
    `# Стиль экспорта «${style.name}» — подключается макросом «Export: DOC» (docx-style-begin)`,
    "# поверх pandoc-defaults.yaml хранилища. Собрано obsidian-kit из src/pandoc — не править.",
    `reference-doc: ${yamlPath(referenceDoc)}`,
    "filters:",
    `  - ${yamlPath(`${dir}/docx-captions.lua`)}`,
  ];
  if (style.titlePage) lines.push(`  - ${yamlPath(`${dir}/docx-titlepage.lua`)}`);
  if (style.metadata) {
    lines.push("metadata:");
    for (const [key, value] of Object.entries(style.metadata)) lines.push(`  ${key}: ${JSON.stringify(value)}`);
  }
  return lines.join("\n") + "\n";
};
