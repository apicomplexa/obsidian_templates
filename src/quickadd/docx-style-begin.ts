// Шаг макроса «Export: DOC» перед командой pandoc: спрашивает стиль оформления DOCX и на время
// экспорта подменяет настройки плагина obsidian-pandoc (только в памяти, без сохранения):
//   • extraArguments += --defaults=<кит>/dist/pandoc/<стиль>.yaml
//   • outputFolder    = временная папка — плагин всегда называет файл по имени заметки,
//     и без этого стили перезаписывали бы друг друга. Готовый файл переносит
//     в настоящую папку под нужным именем docx-style-finish.
// Отмена выбора прерывает макрос до того, как заметка тронута.
//
// Поля frontmatter заметки подстраивают выбранный стиль (кроме «для телефона»):
//   docx-font: Times New Roman      docx-font-size: 14
//   docx-line-spacing: 1.5          docx-margins: 2 1.5 2 3   (см: верх право низ лево; одно число — все поля)
// Тогда reference.docx собирается на лету из reference-<стиль>.docx во временной папке.
//
// Список стилей — src/pandoc/styles.ts, оформление — src/pandoc/configs.ts.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DOCX_CONFIGS } from "../pandoc/configs";
import type { DocxOptions } from "../pandoc/ooxml";
import { buildReferenceDocx } from "../pandoc/referenceDocx";
import { STYLES, styleDefaultsYaml } from "../pandoc/styles";
import { KIT_DIR, makeStop } from "./lib/common";
import { getPandocPlugin } from "./lib/docxStyleStash";

const STYLE_ARG_RE = /^--defaults=.*([\\/]dist[\\/]pandoc[\\/][^\\/]+|[\\/]obsidian-docx-[^\\/]+[\\/]style[\\/]style)\.yaml$/u;

const num = (v: unknown): number | undefined => {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v.replace(",", ".")) : NaN;
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

/** Поля docx-* из frontmatter → параметры стиля; строка — ошибка в значении поля. */
const readOverrides = (fm: Record<string, unknown> | undefined): DocxOptions | string | undefined => {
  if (!fm) return undefined;
  const o: DocxOptions = {};
  if (fm["docx-font"] != null) o.font = String(fm["docx-font"]).trim();
  if (fm["docx-font-size"] != null) {
    o.size = num(fm["docx-font-size"]);
    if (!o.size) return `docx-font-size: «${String(fm["docx-font-size"])}» — нужен кегль в pt, например 14`;
  }
  if (fm["docx-line-spacing"] != null) {
    o.line = num(fm["docx-line-spacing"]);
    if (!o.line) return `docx-line-spacing: «${String(fm["docx-line-spacing"])}» — нужен множитель, например 1.5`;
  }
  if (fm["docx-margins"] != null) {
    const v = String(fm["docx-margins"]).trim().split(/\s+/u).map(num);
    if (v.some((x) => x === undefined) || ![1, 4].includes(v.length))
      return `docx-margins: «${String(fm["docx-margins"])}» — нужно «верх право низ лево» в см или одно число`;
    const [top, right = top, bottom = top, left = top] = v as number[];
    o.margins = { top, right, bottom, left };
  }
  return Object.keys(o).length ? o : undefined;
};

export default async (params: QuickAddParams): Promise<void> => {
  const { app, quickAddApi } = params;
  const stop = makeStop(params);

  const pandoc = getPandocPlugin(params);
  if (!pandoc) return stop("Export: плагин Pandoc не включён");
  const file = app.workspace.getActiveFile();
  if (!file) return stop("Export: нет активной заметки");

  // Хвост прошлого оборванного запуска: вернуть настройки плагина
  const stale = window.__quickaddDocxStyle;
  if (stale) {
    Object.assign(pandoc.settings, stale.orig);
    delete window.__quickaddDocxStyle;
  }

  const style = await quickAddApi.suggester(
    STYLES.map((s) => s.label),
    STYLES
  );
  if (!style) return stop("Export: стиль не выбран");

  const base = app.vault.adapter.getBasePath();
  const yaml = path.join(base, KIT_DIR, "dist", "pandoc", `${style.id}.yaml`);
  if (!fs.existsSync(yaml)) return stop(`Export: нет файла стиля ${yaml} — пересоберите кит (pixi run build)`);
  // плагин режет extraArguments по пробелам
  if (/\s/u.test(yaml)) return stop(`Export: в пути к стилю есть пробел — плагин Pandoc его не передаст: ${yaml}`);

  const overrides = readOverrides(app.metadataCache.getFileCache(file)?.frontmatter);
  if (typeof overrides === "string") return stop(`Export: ${overrides}`);
  const config = DOCX_CONFIGS[style.id];
  if (overrides && !config?.overridable)
    new params.obsidian.Notice(`Export: стиль «${style.name}» не принимает поля docx-* — они пропущены`, 8000);

  const cleanArgs = (pandoc.settings.extraArguments || "")
    .split("\n")
    .filter((l) => !STYLE_ARG_RE.test(l.trim()))
    .join("\n");
  const orig = { extraArguments: cleanArgs, outputFolder: pandoc.settings.outputFolder };
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "obsidian-docx-"));

  let defaults = yaml;
  if (overrides && config?.overridable) {
    // отдельная подпапка: в сам tmpDir pandoc пишет результат под именем заметки
    const dir = path.join(tmpDir, "style");
    const distDir = path.dirname(yaml);
    const referenceDoc = path.join(dir, "reference.docx");
    defaults = path.join(dir, "style.yaml");
    if (/\s/u.test(defaults)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
      return stop(`Export: во временном пути есть пробел — плагин Pandoc его не передаст: ${defaults}`);
    }
    fs.mkdirSync(dir);
    const baseDoc = fs.readFileSync(path.join(distDir, `reference-${style.id}.docx`));
    fs.writeFileSync(referenceDoc, buildReferenceDocx(baseDoc, config.make(overrides)));
    fs.writeFileSync(defaults, styleDefaultsYaml(style, { dir: distDir, referenceDoc }));
    new params.obsidian.Notice(`Export: стиль «${style.name}» с полями docx-* из frontmatter`, 5000);
  }

  window.__quickaddDocxStyle = {
    orig,
    style,
    tmpDir,
    startedAt: Date.now(),
    outName: `${file.basename}.docx`,
    targetDir: orig.outputFolder || path.dirname(path.join(base, file.path)),
  };
  pandoc.settings.extraArguments = `${cleanArgs}\n--defaults=${defaults}`;
  pandoc.settings.outputFolder = tmpDir;
};
