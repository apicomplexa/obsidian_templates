// Собрано obsidian-kit из src/quickadd/docx-style-begin.ts — не править, правки вносить в исходник.
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/quickadd/docx-style-begin.ts
var docx_style_begin_exports = {};
__export(docx_style_begin_exports, {
  default: () => docx_style_begin_default
});
module.exports = __toCommonJS(docx_style_begin_exports);
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_os = __toESM(require("node:os"), 1);
var import_node_path = __toESM(require("node:path"), 1);

// src/pandoc/ooxml.ts
var CM = 567;
var cm = (value) => {
  const x2 = value * CM;
  const floor = Math.floor(x2);
  const diff = x2 - floor;
  if (diff > 0.5) return floor + 1;
  if (diff < 0.5) return floor;
  return floor % 2 === 0 ? floor : floor + 1;
};
var rpr = ({ font, sz, b, i: i2, color, u, caps = false } = {}) => {
  let x2 = "";
  if (font) x2 += `<w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:eastAsia="${font}" w:cs="${font}"/>`;
  if (b !== void 0) x2 += b ? "<w:b/><w:bCs/>" : '<w:b w:val="0"/><w:bCs w:val="0"/>';
  if (i2 !== void 0) x2 += i2 ? "<w:i/><w:iCs/>" : '<w:i w:val="0"/><w:iCs w:val="0"/>';
  if (caps) x2 += "<w:caps/>";
  if (color) x2 += `<w:color w:val="${color}"/>`;
  if (sz) x2 += `<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>`;
  if (u !== void 0) x2 += `<w:u w:val="${u}"/>`;
  return x2 ? `<w:rPr>${x2}</w:rPr>` : "";
};
var ppr = ({
  before,
  after,
  line,
  first,
  left,
  hanging,
  jc,
  keepNext = false,
  keepLines = false,
  pageBreak = false,
  outline,
  border,
  shade,
  widow = true
} = {}) => {
  let x2 = "";
  if (keepNext) x2 += "<w:keepNext/>";
  if (keepLines) x2 += "<w:keepLines/>";
  if (pageBreak) x2 += "<w:pageBreakBefore/>";
  if (widow) x2 += "<w:widowControl/>";
  if (border) x2 += `<w:pBdr>${border}</w:pBdr>`;
  if (shade) x2 += `<w:shd w:val="clear" w:color="auto" w:fill="${shade}"/>`;
  let sp = "";
  if (before !== void 0) sp += ` w:before="${before}"`;
  if (after !== void 0) sp += ` w:after="${after}"`;
  if (line !== void 0) sp += ` w:line="${line}" w:lineRule="auto"`;
  if (sp) x2 += `<w:spacing${sp}/>`;
  let ind = "";
  if (left !== void 0) ind += ` w:left="${left}"`;
  if (first !== void 0) ind += ` w:firstLine="${first}"`;
  if (hanging !== void 0) ind += ` w:hanging="${hanging}"`;
  if (ind) x2 += `<w:ind${ind}/>`;
  if (jc) x2 += `<w:jc w:val="${jc}"/>`;
  if (outline !== void 0) x2 += `<w:outlineLvl w:val="${outline}"/>`;
  return x2 ? `<w:pPr>${x2}</w:pPr>` : "";
};
var pstyle = (sid, name, { based = "Normal", next, p = "", r = "", custom = false, isDefault = false } = {}) => {
  let attrs = `w:type="paragraph" w:styleId="${sid}"`;
  if (isDefault) attrs += ' w:default="1"';
  if (custom) attrs += ' w:customStyle="1"';
  let x2 = `<w:style ${attrs}><w:name w:val="${name}"/>`;
  if (based) x2 += `<w:basedOn w:val="${based}"/>`;
  if (next) x2 += `<w:next w:val="${next}"/>`;
  if (sid.startsWith("TOC")) x2 += '<w:uiPriority w:val="39"/><w:unhideWhenUsed/>';
  return `${x2}<w:qFormat/>${p}${r}</w:style>`;
};
var cstyle = (sid, name, r = "") => `<w:style w:type="character" w:styleId="${sid}"><w:name w:val="${name}"/><w:basedOn w:val="DefaultParagraphFont"/>${r}</w:style>`;
var borders = (color, sz = 4, tag = "tblBorders", sides = ["top", "left", "bottom", "right", "insideH", "insideV"]) => {
  const inner = sides.map((s) => `<w:${s} w:val="single" w:sz="${sz}" w:space="0" w:color="${color}"/>`).join("");
  return `<w:${tag}>${inner}</w:${tag}>`;
};
var tstyle = ({ borderColor, cellV, cellH, sz, headFill, headColor, line }) => {
  const headR = rpr({ b: true, color: headColor });
  const cellP = line ? ppr({ before: 0, after: 0, line, first: 0, jc: "left" }) : "";
  return `<w:style w:type="table" w:default="1" w:styleId="Table"><w:name w:val="Table"/><w:basedOn w:val="TableNormal"/><w:qFormat/>${cellP}${rpr({ sz })}<w:tblPr><w:tblInd w:w="0" w:type="dxa"/>` + borders(borderColor) + `<w:tblCellMar><w:top w:w="${cellV}" w:type="dxa"/><w:left w:w="${cellH}" w:type="dxa"/><w:bottom w:w="${cellV}" w:type="dxa"/><w:right w:w="${cellH}" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblStylePr w:type="firstRow"><w:pPr><w:keepNext/><w:jc w:val="center"/></w:pPr>` + headR + `<w:tblPr/><w:trPr><w:tblHeader/></w:trPr><w:tcPr><w:shd w:val="clear" w:color="auto" w:fill="${headFill}"/><w:vAlign w:val="center"/></w:tcPr></w:tblStylePr></w:style>`;
};

// src/pandoc/docx/mobile.ts
var ACC = "1F4E5F";
var mobile = () => {
  const s = {
    Normal: pstyle("Normal", "Normal", { based: null, isDefault: true }),
    BodyText: pstyle("BodyText", "Body Text", { p: ppr({ before: 0, after: 140, line: 276, first: 0, jc: "left" }) }),
    FirstParagraph: pstyle("FirstParagraph", "First Paragraph", { based: "BodyText", next: "BodyText" }),
    Compact: pstyle("Compact", "Compact", {
      custom: true,
      p: ppr({ before: 0, after: 60, line: 252, first: 0, jc: "left" })
    }),
    Title: pstyle("Title", "Title", {
      next: "Subtitle",
      p: ppr({ before: 0, after: 120, line: 240, jc: "left" }),
      r: rpr({ b: true, sz: 32, color: ACC })
    }),
    Subtitle: pstyle("Subtitle", "Subtitle", {
      next: "Author",
      p: ppr({ before: 0, after: 200, line: 252, jc: "left" }),
      r: rpr({ sz: 23, color: "444444" })
    }),
    Author: pstyle("Author", "Author", {
      custom: true,
      p: ppr({ before: 0, after: 20, jc: "left" }),
      r: rpr({ i: true, sz: 19, color: "555555" })
    }),
    Date: pstyle("Date", "Date", {
      custom: true,
      p: ppr({
        before: 60,
        after: 200,
        jc: "left",
        border: `<w:bottom w:val="single" w:sz="6" w:space="8" w:color="${ACC}"/>`
      }),
      r: rpr({ sz: 19, color: "555555" })
    }),
    Heading1: pstyle("Heading1", "heading 1", {
      next: "BodyText",
      p: ppr({
        before: 440,
        after: 160,
        line: 240,
        keepNext: true,
        keepLines: true,
        outline: 0,
        border: `<w:bottom w:val="single" w:sz="6" w:space="3" w:color="${ACC}"/>`
      }),
      r: rpr({ b: true, sz: 28, color: ACC })
    }),
    Heading2: pstyle("Heading2", "heading 2", {
      next: "BodyText",
      p: ppr({ before: 300, after: 100, line: 240, keepNext: true, keepLines: true, outline: 1 }),
      r: rpr({ b: true, sz: 24, color: ACC })
    }),
    Heading3: pstyle("Heading3", "heading 3", {
      next: "BodyText",
      p: ppr({ before: 200, after: 80, line: 240, keepNext: true, keepLines: true, outline: 2 }),
      r: rpr({ b: true, sz: 22, color: "333333" })
    })
  };
  for (const n of [4, 5, 6]) {
    s[`Heading${n}`] = pstyle(`Heading${n}`, `heading ${n}`, {
      next: "BodyText",
      p: ppr({ before: 160, after: 60, keepNext: true, outline: n - 1 }),
      r: rpr({ b: true, i: true, sz: 22, color: "333333" })
    });
  }
  Object.assign(s, {
    TOCHeading: pstyle("TOCHeading", "TOC Heading", { based: "Heading1", next: "BodyText", p: ppr({ outline: 9 }) }),
    TOC1: pstyle("TOC1", "toc 1", { next: "Normal", p: ppr({ before: 60, after: 20 }) }),
    TOC2: pstyle("TOC2", "toc 2", { next: "Normal", p: ppr({ before: 0, after: 0, left: 200 }) }),
    BlockText: pstyle("BlockText", "Block Text", {
      based: "BodyText",
      p: ppr({
        left: 170,
        first: 0,
        before: 60,
        after: 120,
        shade: "F1F5F7",
        border: '<w:left w:val="single" w:sz="18" w:space="6" w:color="9DB9C4"/>'
      }),
      r: rpr({ sz: 21 })
    }),
    FootnoteText: pstyle("FootnoteText", "footnote text", { p: ppr({ after: 0, line: 240 }), r: rpr({ sz: 18 }) }),
    TableCaption: pstyle("TableCaption", "Table Caption", {
      custom: true,
      p: ppr({ before: 200, after: 80, line: 240, first: 0, jc: "left", keepNext: true }),
      r: rpr({ sz: 20, color: ACC })
    }),
    ImageCaption: pstyle("ImageCaption", "Image Caption", {
      custom: true,
      p: ppr({ before: 60, after: 200, line: 240, first: 0, jc: "center" }),
      r: rpr({ i: true, sz: 18, color: "555555" })
    }),
    Figure: pstyle("Figure", "Figure", {
      custom: true,
      p: ppr({ before: 120, after: 0, line: 240, first: 0, jc: "center", keepNext: true })
    }),
    CaptionedFigure: pstyle("CaptionedFigure", "Captioned Figure", { based: "Figure", custom: true }),
    Bibliography: pstyle("Bibliography", "Bibliography", {
      next: "Bibliography",
      p: ppr({ before: 0, after: 100, line: 252 }),
      r: rpr({ sz: 19 })
    }),
    Table: tstyle({ borderColor: "BFBFBF", cellV: 50, cellH: 70, sz: 18, headFill: "DCE8EC", headColor: ACC }),
    Hyperlink: cstyle("Hyperlink", "Hyperlink", rpr({ color: "1F6F8B", u: "single" })),
    VerbatimChar: cstyle("VerbatimChar", "Verbatim Char", rpr({ font: "Courier New", sz: 19 }))
  });
  return {
    font: "Arial",
    size: 22,
    color: "1A1A1A",
    styles: s,
    // 9,5 × 19 см — ширина колонки ≈ 8 см, ~35–40 знаков в строке на экране телефона
    page: { w: cm(9.5), h: cm(19), top: cm(0.8), bottom: cm(0.8), left: cm(0.7), right: cm(0.7), header: 284, footer: 284 },
    footer: false,
    updateFields: false
  };
};

// src/pandoc/docx/official.ts
var official = (o = {}) => {
  const font = o.font ?? "Times New Roman";
  const base = o.size ?? 12;
  const sz = (delta) => Math.round((base + delta) * 2);
  const line = Math.round((o.line ?? 1.15) * 240);
  const dense = o.line === void 0 ? 264 : line;
  const m = o.margins ?? { top: 1.5, right: 1, bottom: 1.5, left: 2 };
  const body = {
    before: 0,
    after: Math.round((o.after ?? 6) * 20),
    line,
    first: cm(o.indent ?? 0.75),
    jc: "both"
  };
  const s = {
    Normal: pstyle("Normal", "Normal", { based: null, isDefault: true }),
    BodyText: pstyle("BodyText", "Body Text", { p: ppr(body) }),
    FirstParagraph: pstyle("FirstParagraph", "First Paragraph", { based: "BodyText", next: "BodyText" }),
    // Compact — пункты тесных списков и текст в ячейках таблиц
    Compact: pstyle("Compact", "Compact", {
      custom: true,
      p: ppr({ before: 0, after: 60, line: dense, first: 0, jc: "left" })
    }),
    Title: pstyle("Title", "Title", {
      next: "Subtitle",
      p: ppr({ before: 3400, after: 240, line: 240, jc: "center", keepNext: true }),
      r: rpr({ b: true, sz: sz(8), color: "000000" })
    }),
    Subtitle: pstyle("Subtitle", "Subtitle", {
      next: "Author",
      p: ppr({ before: 0, after: 900, jc: "center", keepNext: true }),
      r: rpr({ sz: sz(2) })
    }),
    Author: pstyle("Author", "Author", {
      custom: true,
      p: ppr({ before: 0, after: 120, jc: "center", keepNext: true }),
      r: rpr({ i: true, sz: sz(1) })
    }),
    Date: pstyle("Date", "Date", { custom: true, p: ppr({ before: 2400, after: 0, jc: "center" }), r: rpr({ sz: sz(0) }) }),
    Heading1: pstyle("Heading1", "heading 1", {
      next: "BodyText",
      p: ppr({ before: 0, after: 240, line: 240, jc: "left", keepNext: true, keepLines: true, pageBreak: true, outline: 0 }),
      r: rpr({ b: true, sz: sz(3), color: "000000" })
    }),
    Heading2: pstyle("Heading2", "heading 2", {
      next: "BodyText",
      p: ppr({ before: 260, after: 140, line: 240, keepNext: true, keepLines: true, outline: 1 }),
      r: rpr({ b: true, sz: sz(1), color: "000000" })
    }),
    Heading3: pstyle("Heading3", "heading 3", {
      next: "BodyText",
      p: ppr({ before: 200, after: 80, line: 240, keepNext: true, keepLines: true, outline: 2 }),
      r: rpr({ b: true, i: true, sz: sz(0), color: "000000" })
    })
  };
  for (const n of [4, 5, 6]) {
    s[`Heading${n}`] = pstyle(`Heading${n}`, `heading ${n}`, {
      next: "BodyText",
      p: ppr({ before: 160, after: 60, keepNext: true, outline: n - 1 }),
      r: rpr({ i: true, sz: sz(0), color: "000000" })
    });
  }
  Object.assign(s, {
    TOCHeading: pstyle("TOCHeading", "TOC Heading", {
      based: "Heading1",
      next: "BodyText",
      p: ppr({ outline: 9 }),
      r: rpr({ b: true, color: "000000" })
    }),
    TOC1: pstyle("TOC1", "toc 1", { next: "Normal", p: ppr({ before: 60, after: 40 }) }),
    TOC2: pstyle("TOC2", "toc 2", { next: "Normal", p: ppr({ before: 0, after: 20, left: 280 }) }),
    TOC3: pstyle("TOC3", "toc 3", { next: "Normal", p: ppr({ before: 0, after: 0, left: 560 }) }),
    BlockText: pstyle("BlockText", "Block Text", {
      based: "BodyText",
      p: ppr({ left: 567, first: 0, before: 60, after: 120 }),
      r: rpr({ sz: sz(-1) })
    }),
    FootnoteText: pstyle("FootnoteText", "footnote text", {
      p: ppr({ after: 0, line: 240, jc: "both" }),
      r: rpr({ sz: sz(-2) })
    }),
    TableCaption: pstyle("TableCaption", "Table Caption", {
      custom: true,
      p: ppr({ before: 200, after: 80, line: 240, first: 0, jc: "left", keepNext: true }),
      r: rpr({ sz: sz(-1) })
    }),
    ImageCaption: pstyle("ImageCaption", "Image Caption", {
      custom: true,
      p: ppr({ before: 80, after: 240, line: 240, first: 0, jc: "center" }),
      r: rpr({ i: true, sz: sz(-2) })
    }),
    Figure: pstyle("Figure", "Figure", {
      custom: true,
      p: ppr({ before: 120, after: 0, line: 240, first: 0, jc: "center", keepNext: true })
    }),
    CaptionedFigure: pstyle("CaptionedFigure", "Captioned Figure", { based: "Figure", custom: true }),
    Bibliography: pstyle("Bibliography", "Bibliography", {
      next: "Bibliography",
      p: ppr({ before: 0, after: 80, line: dense, jc: "both" })
    }),
    // Титульный лист из поля titlepage во frontmatter — собирает docx-titlepage.lua
    TitlePageHeader: pstyle("TitlePageHeader", "Title Page Header", {
      custom: true,
      p: ppr({ before: 0, after: 0, line: 276, first: 0, jc: "center" }),
      r: rpr({ sz: sz(0) })
    }),
    TitlePageWork: pstyle("TitlePageWork", "Title Page Work", {
      custom: true,
      p: ppr({ before: 3400, after: 120, line: 240, first: 0, jc: "center", keepNext: true }),
      r: rpr({ b: true, caps: true, sz: sz(4) })
    }),
    TitlePageTopic: pstyle("TitlePageTopic", "Title Page Topic", {
      custom: true,
      p: ppr({ before: 0, after: 2400, line: 276, first: 0, jc: "center", keepNext: true }),
      r: rpr({ b: true, sz: sz(2) })
    }),
    TitlePageSignature: pstyle("TitlePageSignature", "Title Page Signature", {
      custom: true,
      p: ppr({ before: 0, after: 120, line: 276, first: 0, left: cm(9), jc: "left" }),
      r: rpr({ sz: sz(0) })
    }),
    TitlePageFooter: pstyle("TitlePageFooter", "Title Page Footer", {
      custom: true,
      p: ppr({ before: 2400, after: 0, line: 240, first: 0, jc: "center" }),
      r: rpr({ sz: sz(0) })
    }),
    Table: tstyle({ borderColor: "000000", cellV: 40, cellH: 85, sz: sz(-2), headFill: "E8E8E8" }),
    Hyperlink: cstyle("Hyperlink", "Hyperlink", rpr({ color: "000000" })),
    VerbatimChar: cstyle("VerbatimChar", "Verbatim Char", rpr({ font: "Courier New", sz: sz(-2) }))
  });
  return {
    font,
    size: sz(0),
    color: "000000",
    styles: s,
    page: {
      w: 11906,
      h: 16838,
      top: cm(m.top),
      bottom: cm(m.bottom),
      left: cm(m.left),
      right: cm(m.right),
      header: 425,
      footer: 425
    },
    footer: true,
    updateFields: true
  };
};

// src/pandoc/docx/referat.ts
var REFERAT = {
  font: "Times New Roman",
  size: 12,
  line: 1.5,
  indent: 1.25,
  after: 0,
  margins: { top: 2, right: 1.5, bottom: 2, left: 3 }
};
var referat = (o = {}) => official({ ...REFERAT, ...o });

// src/pandoc/configs.ts
var DOCX_CONFIGS = {
  official: { make: official, overridable: true },
  referat: { make: referat, overridable: true },
  mobile: { make: () => mobile(), overridable: false }
};

// node_modules/fflate/esm/index.mjs
var import_module = require("module");
var require2 = (0, import_module.createRequire)("/");
var _a;
var Worker;
var isMarkedAsUntransferable;
try {
  _a = require2("worker_threads"), Worker = _a.Worker, isMarkedAsUntransferable = _a.isMarkedAsUntransferable;
} catch (e) {
}
var u8 = Uint8Array;
var u16 = Uint16Array;
var i32 = Int32Array;
var fleb = new u8([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]);
var fdeb = new u8([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]);
var clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
var freb = function(eb, start) {
  var b = new u16(31);
  for (var i2 = 0; i2 < 31; ++i2) {
    b[i2] = start += 1 << eb[i2 - 1];
  }
  var r = new i32(b[30]);
  for (var i2 = 1; i2 < 30; ++i2) {
    for (var j = b[i2]; j < b[i2 + 1]; ++j) {
      r[j] = j - b[i2] << 5 | i2;
    }
  }
  return { b, r };
};
var _a = freb(fleb, 2);
var fl = _a.b;
var revfl = _a.r;
fl[28] = 258, revfl[258] = 28;
var _b = freb(fdeb, 0);
var fd = _b.b;
var revfd = _b.r;
var rev = new u16(32768);
for (i = 0; i < 32768; ++i) {
  x = (i & 43690) >> 1 | (i & 21845) << 1;
  x = (x & 52428) >> 2 | (x & 13107) << 2;
  x = (x & 61680) >> 4 | (x & 3855) << 4;
  rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
}
var x;
var i;
var hMap = (function(cd, mb, r) {
  var s = cd.length;
  var i2 = 0;
  var l = new u16(mb);
  for (; i2 < s; ++i2) {
    if (cd[i2])
      ++l[cd[i2] - 1];
  }
  var le = new u16(mb);
  for (i2 = 1; i2 < mb; ++i2) {
    le[i2] = le[i2 - 1] + l[i2 - 1] << 1;
  }
  var co;
  if (r) {
    co = new u16(1 << mb);
    var rvb = 15 - mb;
    for (i2 = 0; i2 < s; ++i2) {
      if (cd[i2]) {
        var sv = i2 << 4 | cd[i2];
        var r_1 = mb - cd[i2];
        var v = le[cd[i2] - 1]++ << r_1;
        for (var m = v | (1 << r_1) - 1; v <= m; ++v) {
          co[rev[v] >> rvb] = sv;
        }
      }
    }
  } else {
    co = new u16(s);
    for (i2 = 0; i2 < s; ++i2) {
      if (cd[i2]) {
        co[i2] = rev[le[cd[i2] - 1]++] >> 15 - cd[i2];
      }
    }
  }
  return co;
});
var flt = new u8(288);
for (i = 0; i < 144; ++i)
  flt[i] = 8;
var i;
for (i = 144; i < 256; ++i)
  flt[i] = 9;
var i;
for (i = 256; i < 280; ++i)
  flt[i] = 7;
var i;
for (i = 280; i < 288; ++i)
  flt[i] = 8;
var i;
var fdt = new u8(32);
for (i = 0; i < 32; ++i)
  fdt[i] = 5;
var i;
var flm = /* @__PURE__ */ hMap(flt, 9, 0);
var flrm = /* @__PURE__ */ hMap(flt, 9, 1);
var fdm = /* @__PURE__ */ hMap(fdt, 5, 0);
var fdrm = /* @__PURE__ */ hMap(fdt, 5, 1);
var max = function(a) {
  var m = a[0];
  for (var i2 = 1; i2 < a.length; ++i2) {
    if (a[i2] > m)
      m = a[i2];
  }
  return m;
};
var bits = function(d, p, m) {
  var o = p / 8 | 0;
  return (d[o] | d[o + 1] << 8) >> (p & 7) & m;
};
var bits16 = function(d, p) {
  var o = p / 8 | 0;
  return (d[o] | d[o + 1] << 8 | d[o + 2] << 16) >> (p & 7);
};
var shft = function(p) {
  return (p + 7) / 8 | 0;
};
var slc = function(v, s, e) {
  if (s == null || s < 0)
    s = 0;
  if (e == null || e > v.length)
    e = v.length;
  return new u8(v.subarray(s, e));
};
var ec = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  // determined by compression function
  "no callback",
  "invalid UTF-8 data",
  "extra field too long",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data"
  // determined by unknown compression method
];
var err = function(ind, msg, nt) {
  var e = new Error(msg || ec[ind]);
  e.code = ind;
  if (Error.captureStackTrace)
    Error.captureStackTrace(e, err);
  if (!nt)
    throw e;
  return e;
};
var inflt = function(dat, st, buf, dict) {
  var sl = dat.length, dl = dict ? dict.length : 0;
  if (!sl || st.f && !st.l)
    return buf || new u8(0);
  var noBuf = !buf;
  var resize = noBuf || st.i != 2;
  var noSt = st.i;
  if (noBuf)
    buf = new u8(sl * 3);
  var cbuf = function(l2) {
    var bl = buf.length;
    if (l2 > bl) {
      var nbuf = new u8(Math.max(bl * 2, l2));
      nbuf.set(buf);
      buf = nbuf;
    }
  };
  var final = st.f || 0, pos = st.p || 0, bt = st.b || 0, lm = st.l, dm = st.d, lbt = st.m, dbt = st.n;
  var tbts = sl * 8;
  do {
    if (!lm) {
      final = bits(dat, pos, 1);
      var type = bits(dat, pos + 1, 3);
      pos += 3;
      if (!type) {
        var s = shft(pos) + 4, l = dat[s - 4] | dat[s - 3] << 8, t = s + l;
        if (t > sl) {
          if (noSt)
            err(0);
          break;
        }
        if (resize)
          cbuf(bt + l);
        buf.set(dat.subarray(s, t), bt);
        st.b = bt += l, st.p = pos = t * 8, st.f = final;
        continue;
      } else if (type == 1)
        lm = flrm, dm = fdrm, lbt = 9, dbt = 5;
      else if (type == 2) {
        var hLit = bits(dat, pos, 31) + 257, hcLen = bits(dat, pos + 10, 15) + 4;
        var tl = hLit + bits(dat, pos + 5, 31) + 1;
        pos += 14;
        var ldt = new u8(tl);
        var clt = new u8(19);
        for (var i2 = 0; i2 < hcLen; ++i2) {
          clt[clim[i2]] = bits(dat, pos + i2 * 3, 7);
        }
        pos += hcLen * 3;
        var clb = max(clt), clbmsk = (1 << clb) - 1;
        var clm = hMap(clt, clb, 1);
        for (var i2 = 0; i2 < tl; ) {
          var r = clm[bits(dat, pos, clbmsk)];
          pos += r & 15;
          var s = r >> 4;
          if (s < 16) {
            ldt[i2++] = s;
          } else {
            var c = 0, n = 0;
            if (s == 16)
              n = 3 + bits(dat, pos, 3), pos += 2, c = ldt[i2 - 1];
            else if (s == 17)
              n = 3 + bits(dat, pos, 7), pos += 3;
            else if (s == 18)
              n = 11 + bits(dat, pos, 127), pos += 7;
            while (n--)
              ldt[i2++] = c;
          }
        }
        var lt = ldt.subarray(0, hLit), dt = ldt.subarray(hLit);
        lbt = max(lt);
        dbt = max(dt);
        lm = hMap(lt, lbt, 1);
        dm = hMap(dt, dbt, 1);
      } else
        err(1);
      if (pos > tbts) {
        if (noSt)
          err(0);
        break;
      }
    }
    if (resize)
      cbuf(bt + 131072);
    var lms = (1 << lbt) - 1, dms = (1 << dbt) - 1;
    var lpos = pos;
    for (; ; lpos = pos) {
      var c = lm[bits16(dat, pos) & lms], sym = c >> 4;
      pos += c & 15;
      if (pos > tbts) {
        if (noSt)
          err(0);
        break;
      }
      if (!c)
        err(2);
      if (sym < 256)
        buf[bt++] = sym;
      else if (sym == 256) {
        lpos = pos, lm = null;
        break;
      } else {
        var add = sym - 254;
        if (sym > 264) {
          var i2 = sym - 257, b = fleb[i2];
          add = bits(dat, pos, (1 << b) - 1) + fl[i2];
          pos += b;
        }
        var d = dm[bits16(dat, pos) & dms], dsym = d >> 4;
        if (!d)
          err(3);
        pos += d & 15;
        var dt = fd[dsym];
        if (dsym > 3) {
          var b = fdeb[dsym];
          dt += bits16(dat, pos) & (1 << b) - 1, pos += b;
        }
        if (pos > tbts) {
          if (noSt)
            err(0);
          break;
        }
        if (resize)
          cbuf(bt + 131072);
        var end = bt + add;
        if (bt < dt) {
          var shift = dl - dt, dend = Math.min(dt, end);
          if (shift + bt < 0)
            err(3);
          for (; bt < dend; ++bt)
            buf[bt] = dict[shift + bt];
        }
        for (; bt < end; ++bt)
          buf[bt] = buf[bt - dt];
      }
    }
    st.l = lm, st.p = lpos, st.b = bt, st.f = final;
    if (lm)
      final = 1, st.m = lbt, st.d = dm, st.n = dbt;
  } while (!final);
  return bt != buf.length && noBuf ? slc(buf, 0, bt) : buf.subarray(0, bt);
};
var wbits = function(d, p, v) {
  v <<= p & 7;
  var o = p / 8 | 0;
  d[o] |= v;
  d[o + 1] |= v >> 8;
};
var wbits16 = function(d, p, v) {
  v <<= p & 7;
  var o = p / 8 | 0;
  d[o] |= v;
  d[o + 1] |= v >> 8;
  d[o + 2] |= v >> 16;
};
var hTree = function(d, mb) {
  var t = [];
  for (var i2 = 0; i2 < d.length; ++i2) {
    if (d[i2])
      t.push({ s: i2, f: d[i2] });
  }
  var s = t.length;
  var t2 = t.slice();
  if (!s)
    return { t: et, l: 0 };
  if (s == 1) {
    var v = new u8(t[0].s + 1);
    v[t[0].s] = 1;
    return { t: v, l: 1 };
  }
  t.sort(function(a, b) {
    return a.f - b.f;
  });
  t.push({ s: -1, f: 25001 });
  var l = t[0], r = t[1], i0 = 0, i1 = 1, i22 = 2;
  t[0] = { s: -1, f: l.f + r.f, l, r };
  while (i1 != s - 1) {
    l = t[t[i0].f < t[i22].f ? i0++ : i22++];
    r = t[i0 != i1 && t[i0].f < t[i22].f ? i0++ : i22++];
    t[i1++] = { s: -1, f: l.f + r.f, l, r };
  }
  var maxSym = t2[0].s;
  for (var i2 = 1; i2 < s; ++i2) {
    if (t2[i2].s > maxSym)
      maxSym = t2[i2].s;
  }
  var tr = new u16(maxSym + 1);
  var mbt = ln(t[i1 - 1], tr, 0);
  if (mbt > mb) {
    var i2 = 0, dt = 0;
    var lft = mbt - mb, cst = 1 << lft;
    t2.sort(function(a, b) {
      return tr[b.s] - tr[a.s] || a.f - b.f;
    });
    for (; i2 < s; ++i2) {
      var i2_1 = t2[i2].s;
      if (tr[i2_1] > mb) {
        dt += cst - (1 << mbt - tr[i2_1]);
        tr[i2_1] = mb;
      } else
        break;
    }
    dt >>= lft;
    while (dt > 0) {
      var i2_2 = t2[i2].s;
      if (tr[i2_2] < mb)
        dt -= 1 << mb - tr[i2_2]++ - 1;
      else
        ++i2;
    }
    for (; i2 >= 0 && dt; --i2) {
      var i2_3 = t2[i2].s;
      if (tr[i2_3] == mb) {
        --tr[i2_3];
        ++dt;
      }
    }
    mbt = mb;
  }
  return { t: new u8(tr), l: mbt };
};
var ln = function(n, l, d) {
  return n.s == -1 ? Math.max(ln(n.l, l, d + 1), ln(n.r, l, d + 1)) : l[n.s] = d;
};
var lc = function(c) {
  var s = c.length;
  while (s && !c[--s])
    ;
  var cl = new u16(++s);
  var cli = 0, cln = c[0], cls = 1;
  var w = function(v) {
    cl[cli++] = v;
  };
  for (var i2 = 1; i2 <= s; ++i2) {
    if (c[i2] == cln && i2 != s)
      ++cls;
    else {
      if (!cln && cls > 2) {
        for (; cls > 138; cls -= 138)
          w(32754);
        if (cls > 2) {
          w(cls > 10 ? cls - 11 << 5 | 28690 : cls - 3 << 5 | 12305);
          cls = 0;
        }
      } else if (cls > 3) {
        w(cln), --cls;
        for (; cls > 6; cls -= 6)
          w(8304);
        if (cls > 2)
          w(cls - 3 << 5 | 8208), cls = 0;
      }
      while (cls--)
        w(cln);
      cls = 1;
      cln = c[i2];
    }
  }
  return { c: cl.subarray(0, cli), n: s };
};
var clen = function(cf, cl) {
  var l = 0;
  for (var i2 = 0; i2 < cl.length; ++i2)
    l += cf[i2] * cl[i2];
  return l;
};
var wfblk = function(out, pos, dat) {
  var s = dat.length;
  var o = shft(pos + 2);
  out[o] = s & 255;
  out[o + 1] = s >> 8;
  out[o + 2] = out[o] ^ 255;
  out[o + 3] = out[o + 1] ^ 255;
  for (var i2 = 0; i2 < s; ++i2)
    out[o + i2 + 4] = dat[i2];
  return (o + 4 + s) * 8;
};
var wblk = function(dat, out, final, syms, lf, df, eb, li, bs, bl, p) {
  wbits(out, p++, final);
  ++lf[256];
  var _a2 = hTree(lf, 15), dlt = _a2.t, mlb = _a2.l;
  var _b2 = hTree(df, 15), ddt = _b2.t, mdb = _b2.l;
  var _c = lc(dlt), lclt = _c.c, nlc = _c.n;
  var _d = lc(ddt), lcdt = _d.c, ndc = _d.n;
  var lcfreq = new u16(19);
  for (var i2 = 0; i2 < lclt.length; ++i2)
    ++lcfreq[lclt[i2] & 31];
  for (var i2 = 0; i2 < lcdt.length; ++i2)
    ++lcfreq[lcdt[i2] & 31];
  var _e = hTree(lcfreq, 7), lct = _e.t, mlcb = _e.l;
  var nlcc = 19;
  for (; nlcc > 4 && !lct[clim[nlcc - 1]]; --nlcc)
    ;
  var flen = bl + 5 << 3;
  var ftlen = clen(lf, flt) + clen(df, fdt) + eb;
  var dtlen = clen(lf, dlt) + clen(df, ddt) + eb + 14 + 3 * nlcc + clen(lcfreq, lct) + 2 * lcfreq[16] + 3 * lcfreq[17] + 7 * lcfreq[18];
  if (bs >= 0 && flen <= ftlen && flen <= dtlen)
    return wfblk(out, p, dat.subarray(bs, bs + bl));
  var lm, ll, dm, dl;
  wbits(out, p, 1 + (dtlen < ftlen)), p += 2;
  if (dtlen < ftlen) {
    lm = hMap(dlt, mlb, 0), ll = dlt, dm = hMap(ddt, mdb, 0), dl = ddt;
    var llm = hMap(lct, mlcb, 0);
    wbits(out, p, nlc - 257);
    wbits(out, p + 5, ndc - 1);
    wbits(out, p + 10, nlcc - 4);
    p += 14;
    for (var i2 = 0; i2 < nlcc; ++i2)
      wbits(out, p + 3 * i2, lct[clim[i2]]);
    p += 3 * nlcc;
    var lcts = [lclt, lcdt];
    for (var it = 0; it < 2; ++it) {
      var clct = lcts[it];
      for (var i2 = 0; i2 < clct.length; ++i2) {
        var len = clct[i2] & 31;
        wbits(out, p, llm[len]), p += lct[len];
        if (len > 15)
          wbits(out, p, clct[i2] >> 5 & 127), p += clct[i2] >> 12;
      }
    }
  } else {
    lm = flm, ll = flt, dm = fdm, dl = fdt;
  }
  for (var i2 = 0; i2 < li; ++i2) {
    var sym = syms[i2];
    if (sym > 255) {
      var len = sym >> 18 & 31;
      wbits16(out, p, lm[len + 257]), p += ll[len + 257];
      if (len > 7)
        wbits(out, p, sym >> 23 & 31), p += fleb[len];
      var dst = sym & 31;
      wbits16(out, p, dm[dst]), p += dl[dst];
      if (dst > 3)
        wbits16(out, p, sym >> 5 & 8191), p += fdeb[dst];
    } else {
      wbits16(out, p, lm[sym]), p += ll[sym];
    }
  }
  wbits16(out, p, lm[256]);
  return p + ll[256];
};
var deo = /* @__PURE__ */ new i32([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]);
var et = /* @__PURE__ */ new u8(0);
var dflt = function(dat, lvl, plvl, pre, post, st) {
  var s = st.z || dat.length;
  var o = new u8(pre + s + 5 * (1 + Math.ceil(s / 7e3)) + post);
  var w = o.subarray(pre, o.length - post);
  var lst = st.l;
  var pos = (st.r || 0) & 7;
  if (lvl) {
    if (pos)
      w[0] = st.r >> 3;
    var opt = deo[lvl - 1];
    var n = opt >> 13, c = opt & 8191;
    var msk_1 = (1 << plvl) - 1;
    var prev = st.p || new u16(32768), head = st.h || new u16(msk_1 + 1);
    var bs1_1 = Math.ceil(plvl / 3), bs2_1 = 2 * bs1_1;
    var hsh = function(i3) {
      return (dat[i3] ^ dat[i3 + 1] << bs1_1 ^ dat[i3 + 2] << bs2_1) & msk_1;
    };
    var syms = new i32(25e3);
    var lf = new u16(288), df = new u16(32);
    var lc_1 = 0, eb = 0, i2 = st.i || 0, li = 0, wi = st.w || 0, bs = 0;
    for (; i2 + 2 < s; ++i2) {
      var hv = hsh(i2);
      var imod = i2 & 32767, pimod = head[hv];
      prev[imod] = pimod;
      head[hv] = imod;
      if (wi <= i2) {
        var rem = s - i2;
        if ((lc_1 > 7e3 || li > 24576) && (rem > 423 || !lst)) {
          pos = wblk(dat, w, 0, syms, lf, df, eb, li, bs, i2 - bs, pos);
          li = lc_1 = eb = 0, bs = i2;
          for (var j = 0; j < 286; ++j)
            lf[j] = 0;
          for (var j = 0; j < 30; ++j)
            df[j] = 0;
        }
        var l = 2, d = 0, ch_1 = c, dif = imod - pimod & 32767;
        if (rem > 2 && hv == hsh(i2 - dif)) {
          var maxn = Math.min(n, rem) - 1;
          var maxd = Math.min(32767, i2);
          var ml = Math.min(258, rem);
          while (dif <= maxd && --ch_1 && imod != pimod) {
            if (dat[i2 + l] == dat[i2 + l - dif]) {
              var nl = 0;
              for (; nl < ml && dat[i2 + nl] == dat[i2 + nl - dif]; ++nl)
                ;
              if (nl > l) {
                l = nl, d = dif;
                if (nl > maxn)
                  break;
                var mmd = Math.min(dif, nl - 2);
                var md = 0;
                for (var j = 0; j < mmd; ++j) {
                  var ti = i2 - dif + j & 32767;
                  var pti = prev[ti];
                  var cd = ti - pti & 32767;
                  if (cd > md)
                    md = cd, pimod = ti;
                }
              }
            }
            imod = pimod, pimod = prev[imod];
            dif += imod - pimod & 32767;
          }
        }
        if (d) {
          syms[li++] = 268435456 | revfl[l] << 18 | revfd[d];
          var lin = revfl[l] & 31, din = revfd[d] & 31;
          eb += fleb[lin] + fdeb[din];
          ++lf[257 + lin];
          ++df[din];
          wi = i2 + l;
          ++lc_1;
        } else {
          syms[li++] = dat[i2];
          ++lf[dat[i2]];
        }
      }
    }
    for (i2 = Math.max(i2, wi); i2 < s; ++i2) {
      syms[li++] = dat[i2];
      ++lf[dat[i2]];
    }
    pos = wblk(dat, w, lst, syms, lf, df, eb, li, bs, i2 - bs, pos);
    if (!lst) {
      st.r = pos & 7 | w[pos / 8 | 0] << 3;
      pos -= 7;
      st.h = head, st.p = prev, st.i = i2, st.w = wi;
    }
  } else {
    for (var i2 = st.w || 0; i2 < s + lst; i2 += 65535) {
      var e = i2 + 65535;
      if (e >= s) {
        w[pos / 8 | 0] = lst;
        e = s;
      }
      pos = wfblk(w, pos + 1, dat.subarray(i2, e));
    }
    st.i = s;
  }
  return slc(o, 0, pre + shft(pos) + post);
};
var crct = /* @__PURE__ */ (function() {
  var t = new Int32Array(256);
  for (var i2 = 0; i2 < 256; ++i2) {
    var c = i2, k = 9;
    while (--k)
      c = (c & 1 && -306674912) ^ c >>> 1;
    t[i2] = c;
  }
  return t;
})();
var crc = function() {
  var c = -1;
  return {
    p: function(d) {
      var cr = c;
      for (var i2 = 0; i2 < d.length; ++i2)
        cr = crct[cr & 255 ^ d[i2]] ^ cr >>> 8;
      c = cr;
    },
    d: function() {
      return ~c;
    }
  };
};
var dopt = function(dat, opt, pre, post, st) {
  if (!st) {
    st = { l: 1 };
    if (opt.dictionary) {
      var dict = opt.dictionary.subarray(-32768);
      var newDat = new u8(dict.length + dat.length);
      newDat.set(dict);
      newDat.set(dat, dict.length);
      dat = newDat;
      st.w = dict.length;
    }
  }
  return dflt(dat, opt.level == null ? 6 : opt.level, opt.mem == null ? st.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(dat.length))) * 1.5) : 20 : 12 + opt.mem, pre, post, st);
};
var mrg = function(a, b) {
  var o = {};
  for (var k in a)
    o[k] = a[k];
  for (var k in b)
    o[k] = b[k];
  return o;
};
var b2 = function(d, b) {
  return d[b] | d[b + 1] << 8;
};
var b4 = function(d, b) {
  return (d[b] | d[b + 1] << 8 | d[b + 2] << 16 | d[b + 3] << 24) >>> 0;
};
var b8 = function(d, b) {
  return b4(d, b) + b4(d, b + 4) * 4294967296;
};
var wbytes = function(d, b, v) {
  for (; v; ++b)
    d[b] = v, v >>>= 8;
};
function deflateSync(data, opts) {
  return dopt(data, opts || {}, 0, 0);
}
function inflateSync(data, opts) {
  return inflt(data, { i: 2 }, opts && opts.out, opts && opts.dictionary);
}
var fltn = function(d, p, t, o) {
  for (var k in d) {
    var val = d[k], n = p + k, op = o;
    if (Array.isArray(val))
      op = mrg(o, val[1]), val = val[0];
    if (ArrayBuffer.isView(val))
      t[n] = [val, op];
    else {
      t[n += "/"] = [new u8(0), op];
      fltn(val, n, t, o);
    }
  }
};
var te = typeof TextEncoder != "undefined" && /* @__PURE__ */ new TextEncoder();
var td = typeof TextDecoder != "undefined" && /* @__PURE__ */ new TextDecoder();
var tds = 0;
try {
  td.decode(et, { stream: true });
  tds = 1;
} catch (e) {
}
var dutf8 = function(d) {
  for (var r = "", i2 = 0; ; ) {
    var c = d[i2++];
    var eb = (c > 127) + (c > 223) + (c > 239);
    if (i2 + eb > d.length)
      return { s: r, r: slc(d, i2 - 1) };
    if (!eb)
      r += String.fromCharCode(c);
    else if (eb == 3) {
      c = ((c & 15) << 18 | (d[i2++] & 63) << 12 | (d[i2++] & 63) << 6 | d[i2++] & 63) - 65536, r += String.fromCharCode(55296 | c >> 10, 56320 | c & 1023);
    } else if (eb & 1)
      r += String.fromCharCode((c & 31) << 6 | d[i2++] & 63);
    else
      r += String.fromCharCode((c & 15) << 12 | (d[i2++] & 63) << 6 | d[i2++] & 63);
  }
};
function strToU8(str, latin1) {
  if (latin1) {
    var ar_1 = new u8(str.length);
    for (var i2 = 0; i2 < str.length; ++i2)
      ar_1[i2] = str.charCodeAt(i2);
    return ar_1;
  }
  if (te)
    return te.encode(str);
  var l = str.length;
  var ar = new u8(str.length + (str.length >> 1));
  var ai = 0;
  var w = function(v) {
    ar[ai++] = v;
  };
  for (var i2 = 0; i2 < l; ++i2) {
    if (ai + 5 > ar.length) {
      var n = new u8(ai + 8 + (l - i2 << 1));
      n.set(ar);
      ar = n;
    }
    var c = str.charCodeAt(i2);
    if (c < 128 || latin1)
      w(c);
    else if (c < 2048)
      w(192 | c >> 6), w(128 | c & 63);
    else if (c > 55295 && c < 57344)
      c = 65536 + (c & 1023 << 10) | str.charCodeAt(++i2) & 1023, w(240 | c >> 18), w(128 | c >> 12 & 63), w(128 | c >> 6 & 63), w(128 | c & 63);
    else
      w(224 | c >> 12), w(128 | c >> 6 & 63), w(128 | c & 63);
  }
  return slc(ar, 0, ai);
}
function strFromU8(dat, latin1) {
  if (latin1) {
    var r = "";
    for (var i2 = 0; i2 < dat.length; i2 += 16384)
      r += String.fromCharCode.apply(null, dat.subarray(i2, i2 + 16384));
    return r;
  } else if (td) {
    return td.decode(dat);
  } else {
    var _a2 = dutf8(dat), s = _a2.s, r = _a2.r;
    if (r.length)
      err(8);
    return s;
  }
}
var slzh = function(d, b) {
  return b + 30 + b2(d, b + 26) + b2(d, b + 28);
};
var zh = function(d, b, z) {
  var fnl = b2(d, b + 28), efl = b2(d, b + 30), fn = strFromU8(d.subarray(b + 46, b + 46 + fnl), !(b2(d, b + 8) & 2048)), es = b + 46 + fnl;
  var _a2 = z64hs(d, es, efl, z, b4(d, b + 20), b4(d, b + 24), b4(d, b + 42)), sc = _a2[0], su = _a2[1], off = _a2[2];
  return [b2(d, b + 10), sc, su, fn, es + efl + b2(d, b + 32), off];
};
var z64hs = function(d, b, l, z, sc, su, off) {
  var nsc = sc == 4294967295, nsu = su == 4294967295, noff = off == 4294967295, e = b + l;
  var nf = nsc + nsu + noff;
  if (z && nf) {
    for (; b + 4 < e; b += 4 + b2(d, b + 2)) {
      if (b2(d, b) == 1) {
        return [
          nsc ? b8(d, b + 4 + 8 * nsu) : sc,
          nsu ? b8(d, b + 4) : su,
          noff ? b8(d, b + 4 + 8 * (nsu + nsc)) : off,
          1
        ];
      }
    }
    if (z < 2)
      err(13);
  }
  return [sc, su, off, 0];
};
var exfl = function(ex) {
  var le = 0;
  if (ex) {
    for (var k in ex) {
      var l = ex[k].length;
      if (l > 65535)
        err(9);
      le += l + 4;
    }
  }
  return le;
};
var wzh = function(d, b, f, fn, u, c, ce, co) {
  var fl2 = fn.length, ex = f.extra, col = co && co.length;
  var exl = exfl(ex);
  wbytes(d, b, ce != null ? 33639248 : 67324752), b += 4;
  if (ce != null)
    d[b++] = 20, d[b++] = f.os;
  d[b] = 20, b += 2;
  d[b++] = f.flag << 1 | (c < 0 && 8), d[b++] = u && 8;
  d[b++] = f.compression & 255, d[b++] = f.compression >> 8;
  var dt = new Date(f.mtime == null ? Date.now() : f.mtime), y = dt.getFullYear() - 1980;
  if (y < 0 || y > 119)
    err(10);
  wbytes(d, b, y << 25 | dt.getMonth() + 1 << 21 | dt.getDate() << 16 | dt.getHours() << 11 | dt.getMinutes() << 5 | dt.getSeconds() >> 1), b += 4;
  if (c != -1) {
    wbytes(d, b, f.crc);
    wbytes(d, b + 4, c < 0 ? -c - 2 : c);
    wbytes(d, b + 8, f.size);
  }
  wbytes(d, b + 12, fl2);
  wbytes(d, b + 14, exl), b += 16;
  if (ce != null) {
    wbytes(d, b, col);
    wbytes(d, b + 6, f.attrs);
    wbytes(d, b + 10, ce), b += 14;
  }
  d.set(fn, b);
  b += fl2;
  if (exl) {
    for (var k in ex) {
      var exf = ex[k], l = exf.length;
      wbytes(d, b, +k);
      wbytes(d, b + 2, l);
      d.set(exf, b + 4), b += 4 + l;
    }
  }
  if (col)
    d.set(co, b), b += col;
  return b;
};
var wzf = function(o, b, c, d, e) {
  wbytes(o, b, 101010256);
  wbytes(o, b + 8, c);
  wbytes(o, b + 10, c);
  wbytes(o, b + 12, d);
  wbytes(o, b + 16, e);
};
function zipSync(data, opts) {
  if (!opts)
    opts = {};
  var r = {};
  var files = [];
  fltn(data, "", r, opts);
  var o = 0;
  var tot = 0;
  for (var fn in r) {
    var _a2 = r[fn], file = _a2[0], p = _a2[1];
    var compression = p.level == 0 ? 0 : 8;
    var f = strToU8(fn), s = f.length;
    var com = p.comment, m = com && strToU8(com), ms = m && m.length;
    var exl = exfl(p.extra);
    if (s > 65535)
      err(11);
    var d = compression ? deflateSync(file, p) : file, l = d.length;
    var c = crc();
    c.p(file);
    files.push(mrg(p, {
      size: file.length,
      crc: c.d(),
      c: d,
      f,
      m,
      u: s != fn.length || m && com.length != ms,
      o,
      compression
    }));
    o += 30 + s + exl + l;
    tot += 76 + 2 * (s + exl) + (ms || 0) + l;
  }
  var out = new u8(tot + 22), oe = o, cdl = tot - o;
  for (var i2 = 0; i2 < files.length; ++i2) {
    var f = files[i2];
    wzh(out, f.o, f, f.f, f.u, f.c.length);
    var badd = 30 + f.f.length + exfl(f.extra);
    out.set(f.c, f.o + badd);
    wzh(out, o, f, f.f, f.u, f.c.length, f.o, f.m), o += 16 + badd + (f.m ? f.m.length : 0);
  }
  wzf(out, o, files.length, cdl, oe);
  return out;
}
function unzipSync(data, opts) {
  var files = {};
  var e = data.length - 22;
  for (; b4(data, e) != 101010256; --e) {
    if (!e || data.length - e > 65558)
      err(13);
  }
  ;
  var c = b2(data, e + 8);
  if (!c)
    return {};
  var o = b4(data, e + 16);
  var z = b4(data, e - 20) == 117853008;
  if (z) {
    var ze = b4(data, e - 12);
    z = b4(data, ze) == 101075792;
    if (z) {
      c = b4(data, ze + 32);
      o = b4(data, ze + 48);
    }
  }
  var fltr = opts && opts.filter;
  for (var i2 = 0; i2 < c; ++i2) {
    var _a2 = zh(data, o, z), c_2 = _a2[0], sc = _a2[1], su = _a2[2], fn = _a2[3], no = _a2[4], off = _a2[5], b = slzh(data, off);
    o = no;
    if (!fltr || fltr({
      name: fn,
      size: sc,
      originalSize: su,
      compression: c_2
    })) {
      if (!c_2)
        files[fn] = slc(data, b, b + sc);
      else if (c_2 == 8)
        files[fn] = inflateSync(data.subarray(b, b + sc), { out: new u8(su) });
      else
        err(14, "unknown compression type " + c_2);
    }
  }
  return files;
}

// src/pandoc/referenceDocx.ts
var ZIP_MTIME = /* @__PURE__ */ new Date("2000-01-01T00:00:00Z");
var FOOTER_XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>1</w:t></w:r><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>';
var escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
var replaceOnce = (xml, re, replacement, what) => {
  const count = xml.match(new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g"))?.length ?? 0;
  if (count !== 1) throw new Error(`${what}: ожидалось одно вхождение, найдено ${count}`);
  return xml.replace(re, () => replacement);
};
var patchStyles = (xml, cfg) => {
  const { font, size, color } = cfg;
  const defaults = `<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:eastAsia="${font}" w:cs="${font}"/><w:color w:val="${color}"/><w:sz w:val="${size}"/><w:szCs w:val="${size}"/><w:lang w:val="ru-RU" w:eastAsia="ru-RU" w:bidi="ar-SA"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>`;
  xml = replaceOnce(xml, /<w:docDefaults>.*?<\/w:docDefaults>/s, defaults, "docDefaults");
  for (const [sid, style] of Object.entries(cfg.styles)) {
    const re = new RegExp(`<w:style\\b[^>]*w:styleId="${escapeRegExp(sid)}".*?</w:style>`, "s");
    xml = re.test(xml) ? xml.replace(re, () => style) : xml.replace("</w:styles>", () => style + "</w:styles>");
  }
  return xml;
};
var patchTheme = (xml, font) => xml.replace(
  /<a:(major|minor)Font>.*?<\/a:\1Font>/gs,
  (block) => block.replace(/<a:latin typeface="[^"]*"/g, () => `<a:latin typeface="${font}"`)
);
var patchDocument = (xml, cfg) => {
  const p = cfg.page;
  const footer = cfg.footer ? '<w:footerReference w:type="default" r:id="rIdStyleFooter1"/>' : "";
  const titlePg = cfg.footer ? "<w:titlePg/>" : "";
  const sect = `<w:sectPr>${footer}<w:footnotePr><w:numRestart w:val="eachSect"/></w:footnotePr><w:pgSz w:w="${p.w}" w:h="${p.h}"/><w:pgMar w:top="${p.top}" w:right="${p.right}" w:bottom="${p.bottom}" w:left="${p.left}" w:header="${p.header}" w:footer="${p.footer}" w:gutter="0"/><w:cols w:space="720"/>${titlePg}</w:sectPr>`;
  xml = replaceOnce(xml, /<w:sectPr>.*?<\/w:sectPr>/s, sect, "sectPr");
  if (!xml.slice(0, 2e3).includes("xmlns:r=")) {
    xml = xml.replace(
      "<w:document ",
      '<w:document xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
    );
  }
  return xml;
};
var patchSettings = (xml, cfg) => {
  xml = xml.replace(/<w:updateFields[^>]*\/>/g, "");
  if (cfg.updateFields) {
    const tag = '<w:updateFields w:val="true"/>';
    const m = /<w:(hdrShapeDefaults|footnotePr|endnotePr|compat|docVars|rsids|m:mathPr|themeFontLang)\b/.exec(xml);
    xml = m ? xml.slice(0, m.index) + tag + xml.slice(m.index) : xml.replace("</w:settings>", tag + "</w:settings>");
  }
  return xml;
};
var buildReferenceDocx = (base, cfg) => {
  const patchers = {
    "word/styles.xml": (x2) => patchStyles(x2, cfg),
    "word/theme/theme1.xml": (x2) => patchTheme(x2, cfg.font),
    "word/document.xml": (x2) => patchDocument(x2, cfg),
    "word/settings.xml": (x2) => patchSettings(x2, cfg)
  };
  if (cfg.footer) {
    patchers["word/_rels/document.xml.rels"] = (x2) => x2.includes('Id="rIdStyleFooter1"') ? x2 : x2.replace(
      "</Relationships>",
      '<Relationship Id="rIdStyleFooter1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>'
    );
    patchers["[Content_Types].xml"] = (x2) => x2.includes('PartName="/word/footer1.xml"') ? x2 : x2.replace(
      "</Types>",
      '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>'
    );
  }
  const out = {};
  for (const [name, data] of Object.entries(unzipSync(base))) {
    const patch = patchers[name];
    out[name] = [patch ? strToU8(patch(strFromU8(data))) : data, { mtime: ZIP_MTIME }];
  }
  if (cfg.footer) out["word/footer1.xml"] = [strToU8(FOOTER_XML), { mtime: ZIP_MTIME }];
  return zipSync(out, { level: 6 });
};

// src/pandoc/styles.ts
var STYLES = [
  {
    id: "official",
    label: "📄 Официальный — A4, Times New Roman 12, разделы с новой страницы, оглавление",
    name: "официальный",
    suffix: "",
    titlePage: true
  },
  {
    id: "referat",
    label: "🎓 Реферат — A4, Times New Roman 12, интервал 1,5, поля 3/1,5/2/2 см, титульный лист",
    name: "реферат",
    suffix: " (реферат)",
    titlePage: true
  },
  {
    id: "mobile",
    label: "📱 Для телефона — узкая страница, Arial, без разрывов и оглавления",
    name: "для телефона",
    suffix: " (телефон)",
    // Оглавление-поле на телефоне не обновить (нет F9); навигация по заголовкам
    // в мобильном Word есть и без него. Значение из defaults перекрывает toc во frontmatter.
    metadata: { toc: false }
  }
];
var yamlPath = (p) => /^[\w${}./:-]+$/u.test(p) ? p : JSON.stringify(p);
var styleDefaultsYaml = (style, { dir = "${.}", referenceDoc = `${dir}/reference-${style.id}.docx` } = {}) => {
  const lines = [
    `# Стиль экспорта «${style.name}» — подключается макросом «Export: DOC» (docx-style-begin)`,
    "# поверх pandoc-defaults.yaml хранилища. Собрано obsidian-kit из src/pandoc — не править.",
    `reference-doc: ${yamlPath(referenceDoc)}`,
    "filters:",
    `  - ${yamlPath(`${dir}/docx-captions.lua`)}`
  ];
  if (style.titlePage) lines.push(`  - ${yamlPath(`${dir}/docx-titlepage.lua`)}`);
  if (style.metadata) {
    lines.push("metadata:");
    for (const [key, value] of Object.entries(style.metadata)) lines.push(`  ${key}: ${JSON.stringify(value)}`);
  }
  return lines.join("\n") + "\n";
};

// src/quickadd/lib/common.ts
var KIT_DIR = "_.Settings/obsidian-kit";
var makeStop = (params) => (message) => {
  new params.obsidian.Notice(message, 15e3);
  return params.abort(message);
};

// src/quickadd/lib/docxStyleStash.ts
var getPandocPlugin = (params) => params.app.plugins.plugins["obsidian-pandoc"];

// src/quickadd/docx-style-begin.ts
var STYLE_ARG_RE = /^--defaults=.*([\\/]dist[\\/]pandoc[\\/][^\\/]+|[\\/]obsidian-docx-[^\\/]+[\\/]style[\\/]style)\.yaml$/u;
var num = (v) => {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v.replace(",", ".")) : NaN;
  return Number.isFinite(n) && n > 0 ? n : void 0;
};
var readOverrides = (fm) => {
  if (!fm) return void 0;
  const o = {};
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
    if (v.some((x2) => x2 === void 0) || ![1, 4].includes(v.length))
      return `docx-margins: «${String(fm["docx-margins"])}» — нужно «верх право низ лево» в см или одно число`;
    const [top, right = top, bottom = top, left = top] = v;
    o.margins = { top, right, bottom, left };
  }
  return Object.keys(o).length ? o : void 0;
};
var docx_style_begin_default = async (params) => {
  const { app, quickAddApi } = params;
  const stop = makeStop(params);
  const pandoc = getPandocPlugin(params);
  if (!pandoc) return stop("Export: плагин Pandoc не включён");
  const file = app.workspace.getActiveFile();
  if (!file) return stop("Export: нет активной заметки");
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
  const yaml = import_node_path.default.join(base, KIT_DIR, "dist", "pandoc", `${style.id}.yaml`);
  if (!import_node_fs.default.existsSync(yaml)) return stop(`Export: нет файла стиля ${yaml} — пересоберите кит (pixi run build)`);
  if (/\s/u.test(yaml)) return stop(`Export: в пути к стилю есть пробел — плагин Pandoc его не передаст: ${yaml}`);
  const overrides = readOverrides(app.metadataCache.getFileCache(file)?.frontmatter);
  if (typeof overrides === "string") return stop(`Export: ${overrides}`);
  const config = DOCX_CONFIGS[style.id];
  if (overrides && !config?.overridable)
    new params.obsidian.Notice(`Export: стиль «${style.name}» не принимает поля docx-* — они пропущены`, 8e3);
  const cleanArgs = (pandoc.settings.extraArguments || "").split("\n").filter((l) => !STYLE_ARG_RE.test(l.trim())).join("\n");
  const orig = { extraArguments: cleanArgs, outputFolder: pandoc.settings.outputFolder };
  const tmpDir = import_node_fs.default.mkdtempSync(import_node_path.default.join(import_node_os.default.tmpdir(), "obsidian-docx-"));
  let defaults = yaml;
  if (overrides && config?.overridable) {
    const dir = import_node_path.default.join(tmpDir, "style");
    const distDir = import_node_path.default.dirname(yaml);
    const referenceDoc = import_node_path.default.join(dir, "reference.docx");
    defaults = import_node_path.default.join(dir, "style.yaml");
    if (/\s/u.test(defaults)) {
      import_node_fs.default.rmSync(tmpDir, { recursive: true, force: true });
      return stop(`Export: во временном пути есть пробел — плагин Pandoc его не передаст: ${defaults}`);
    }
    import_node_fs.default.mkdirSync(dir);
    const baseDoc = import_node_fs.default.readFileSync(import_node_path.default.join(distDir, `reference-${style.id}.docx`));
    import_node_fs.default.writeFileSync(referenceDoc, buildReferenceDocx(baseDoc, config.make(overrides)));
    import_node_fs.default.writeFileSync(defaults, styleDefaultsYaml(style, { dir: distDir, referenceDoc }));
    new params.obsidian.Notice(`Export: стиль «${style.name}» с полями docx-* из frontmatter`, 5e3);
  }
  window.__quickaddDocxStyle = {
    orig,
    style,
    tmpDir,
    startedAt: Date.now(),
    outName: `${file.basename}.docx`,
    targetDir: orig.outputFolder || import_node_path.default.dirname(import_node_path.default.join(base, file.path))
  };
  pandoc.settings.extraArguments = `${cleanArgs}
--defaults=${defaults}`;
  pandoc.settings.outputFolder = tmpDir;
};
module.exports = module.exports.default;
