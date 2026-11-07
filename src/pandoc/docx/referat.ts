// «Реферат»: «Официальный» с параметрами учебной работы — Times New Roman 12, полуторный интервал,
// абзацный отступ 1,25 см без отбивки, поля 2/1,5/2/3 см (верх/право/низ/лево), титульный лист из titlepage.

import type { DocxConfig, DocxOptions } from "../ooxml";
import { official } from "./official";

export const REFERAT: DocxOptions = {
  font: "Times New Roman",
  size: 12,
  line: 1.5,
  indent: 1.25,
  after: 0,
  margins: { top: 2, right: 1.5, bottom: 2, left: 3 },
};

export const referat = (o: DocxOptions = {}): DocxConfig => official({ ...REFERAT, ...o });
