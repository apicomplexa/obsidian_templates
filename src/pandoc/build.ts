// Генерация стилей экспорта DOCX: для каждого стиля из styles.ts — reference-<id>.docx и <id>.yaml.
// Вызывается из build.mjs; базовый reference.docx берётся у pandoc из PATH (в pixi-окружении — закреплённый).

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { DOCX_CONFIGS } from "./configs";
import { buildReferenceDocx } from "./referenceDocx";
import { STYLES, styleDefaultsYaml } from "./styles";

export const buildPandocStyles = (outDir: string): string[] => {
  let base: Uint8Array;
  try {
    base = execFileSync("pandoc", ["--print-default-data-file", "reference.docx"]);
  } catch (e) {
    throw new Error(`не удалось получить reference.docx от pandoc (запускать через \`pixi run build\`): ${e}`);
  }
  return STYLES.map((style) => {
    const config = DOCX_CONFIGS[style.id];
    if (!config) throw new Error(`для стиля «${style.id}» нет оформления в src/pandoc/configs.ts`);
    fs.writeFileSync(path.join(outDir, `reference-${style.id}.docx`), buildReferenceDocx(base, config.make()));
    fs.writeFileSync(path.join(outDir, `${style.id}.yaml`), styleDefaultsYaml(style));
    return style.id;
  });
};
