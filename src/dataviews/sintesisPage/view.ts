// Страница типа 🔗sintesis: заметки на пересечении нескольких метатегов.
//
// Каждый emoji-ключ во frontmatter страницы — условие; все условия соединяются по AND.
// Значения ключа — субиндексы, которые заметка обязана иметь (тоже AND):
//   📊Transcriptomics:          # пусто или `index` — любая заметка с этим метатегом
//     - normalisation           # только заметки с субиндексом normalisation
//   📊Statistic:

import { displayPinnedNotes } from "../indexPage/views/pinnedNotes";
import { displayRecentNotes } from "../indexPage/views/recentNotes";
import { obsidianQueryTemplate } from "../indexPage/views/searchTemplate";

const METATAG = /^\p{Extended_Pictographic}/u;

const toArray = (value: unknown): string[] =>
  value == null ? [] : Array.isArray(value) ? value.map(String) : [String(value)];

const pill = (label: string): string =>
  `<span class="text_pill bordered" style="--pill-color: rgba(var(--ctp-accent), 0.5)">${label}</span>`;

const currentFm = dv.current().file.frontmatter;

const conditions = Object.keys(currentFm)
  .filter((key) => METATAG.test(key))
  .map((index) => ({
    index,
    required: toArray(currentFm[index]).filter((si) => si !== "index"),
  }));

dv.paragraph(`> [!$] ${dv.current().file.name}\n${(dv.current().summary ?? "").replace(/^/gm, "> ")}`);

if (conditions.length < 2) {
  dv.paragraph("*Для пересечения нужно минимум два метатега во frontmatter.*");
} else {
  const title = conditions
    .map(({ index, required }) => (required.length ? `${index}: ${required.join(", ")}` : index))
    .join(" ∩ ");
  dv.header(1, `\`${title}\``);

  const matched = dv
    .pages("-#dv_exclude")
    .filter((p: Note) =>
      conditions.every(({ index, required }) => {
        if (!Object.keys(p.file.frontmatter).includes(index)) return false;
        const have = toArray(p.file.frontmatter[index]);
        return required.every((si) => have.includes(si));
      })
    );

  dv.paragraph(`Найдено заметок: **${matched.length}**`);

  // Чем можно сузить пересечение: субиндексы каждого метатега среди найденных заметок.
  const refine = conditions.map(({ index, required }) => {
    const counts = new Map<string, number>();
    for (const p of matched) {
      for (const si of toArray(p.file.frontmatter[index])) {
        if (si === "index" || required.includes(si)) continue;
        counts.set(si, (counts.get(si) ?? 0) + 1);
      }
    }
    const links = [...counts.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([si, n]) => obsidianQueryTemplate(si, `"${index}":"${si}"`, n));
    return `**${index}**: ${links.length ? links.join(" · ") : "—"}`;
  });
  dv.list(refine);

  dv.table(
    ["Заметка", "Summary", ...conditions.map((c) => c.index)],
    matched
      .sort((p: Note) => p.file.name, "asc")
      .map((p: Note) => [
        p.file.link,
        `<span style="text-align: left !important">${p.summary ?? ""}</span>`,
        ...conditions.map(({ index }) => toArray(p.file.frontmatter[index]).map(pill).join(" ")),
      ])
  );

  displayPinnedNotes(matched);
  displayRecentNotes(matched);
}
