// Собрано obsidian-kit из src/dataviews/sintesisPage/view.ts — не править, правки вносить в исходник.
"use strict";
(() => {
  // src/dataviews/indexPage/views/pinnedNotes.ts
  var displayPinnedNotes = (notes) => {
    dv.header(2, "📌 Pinned notes");
    const pinned = notes.filter((n) => n.tags?.includes("📌pin") ?? false).map((n) => n.file.link);
    if (pinned.length > 0) dv.list(pinned);
    else dv.paragraph("*no pinned notes*");
  };

  // src/dataviews/indexPage/views/recentNotes.ts
  var displayRecentNotes = (notes, limit = 10) => {
    dv.header(2, "⌚ Recently updated");
    dv.list(
      notes.sort((note) => note.file.mtime, "desc").slice(0, limit).map((n) => `${n.file.link} \`(${new Date(n.file.mtime).toLocaleString()})\``)
    );
  };

  // src/dataviews/indexPage/views/searchTemplate.ts
  var obsidianQueryTemplate = (text, q, count) => `[${text}](obsidian://search?query=[${q}]) \`${count}\``;

  // src/dataviews/sintesisPage/view.ts
  var METATAG = /^\p{Extended_Pictographic}/u;
  var toArray = (value) => value == null ? [] : Array.isArray(value) ? value.map(String) : [String(value)];
  var pill = (label) => `<span class="text_pill bordered" style="--pill-color: rgba(var(--ctp-accent), 0.5)">${label}</span>`;
  var currentFm = dv.current().file.frontmatter;
  var conditions = Object.keys(currentFm).filter((key) => METATAG.test(key)).map((index) => ({
    index,
    required: toArray(currentFm[index]).filter((si) => si !== "index")
  }));
  dv.paragraph(`> [!$] ${dv.current().file.name}
${(dv.current().summary ?? "").replace(/^/gm, "> ")}`);
  if (conditions.length < 2) {
    dv.paragraph("*Для пересечения нужно минимум два метатега во frontmatter.*");
  } else {
    const title = conditions.map(({ index, required }) => required.length ? `${index}: ${required.join(", ")}` : index).join(" ∩ ");
    dv.header(1, `\`${title}\``);
    const matched = dv.pages("-#dv_exclude").filter(
      (p) => conditions.every(({ index, required }) => {
        if (!Object.keys(p.file.frontmatter).includes(index)) return false;
        const have = toArray(p.file.frontmatter[index]);
        return required.every((si) => have.includes(si));
      })
    );
    dv.paragraph(`Найдено заметок: **${matched.length}**`);
    const refine = conditions.map(({ index, required }) => {
      const counts = /* @__PURE__ */ new Map();
      for (const p of matched) {
        for (const si of toArray(p.file.frontmatter[index])) {
          if (si === "index" || required.includes(si)) continue;
          counts.set(si, (counts.get(si) ?? 0) + 1);
        }
      }
      const links = [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([si, n]) => obsidianQueryTemplate(si, `"${index}":"${si}"`, n));
      return `**${index}**: ${links.length ? links.join(" · ") : "—"}`;
    });
    dv.list(refine);
    dv.table(
      ["Заметка", "Summary", ...conditions.map((c) => c.index)],
      matched.sort((p) => p.file.name, "asc").map((p) => [
        p.file.link,
        `<span style="text-align: left !important">${p.summary ?? ""}</span>`,
        ...conditions.map(({ index }) => toArray(p.file.frontmatter[index]).map(pill).join(" "))
      ])
    );
    displayPinnedNotes(matched);
    displayRecentNotes(matched);
  }
})();
