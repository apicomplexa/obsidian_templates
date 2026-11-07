// Оформление стилей экспорта: id стиля (styles.ts) → генератор конфигурации reference.docx.
// Общий для сборки (build.ts) и для экспорта с полями docx-* из frontmatter (docx-style-begin).

import { mobile } from "./docx/mobile";
import { official } from "./docx/official";
import { referat } from "./docx/referat";
import type { DocxConfig, DocxOptions } from "./ooxml";

export interface DocxStyleConfig {
  make: (o?: DocxOptions) => DocxConfig;
  /** Принимает ли стиль поля docx-* из frontmatter. */
  overridable: boolean;
}

export const DOCX_CONFIGS: Record<string, DocxStyleConfig> = {
  official: { make: official, overridable: true },
  referat: { make: referat, overridable: true },
  mobile: { make: () => mobile(), overridable: false },
};
