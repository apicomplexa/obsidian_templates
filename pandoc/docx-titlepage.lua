-- Титульный лист для DOCX-экспорта (подключается из official.yaml / referat.yaml).
-- Срабатывает, только если во frontmatter заметки есть поле titlepage:
--
--   titlepage:
--     university:              # строка или список строк — шапка по центру
--       - ФГБОУ ВО «Северный государственный медицинский университет» Минздрава России
--     department: Кафедра патологической физиологии
--     work: Реферат            # вид работы, по умолчанию «Реферат»
--     discipline: Патофизиология          # необязательно → «по дисциплине «…»»
--     topic: Повреждающее действие гипобарии
--     author:                  # блок «Выполнил:» справа
--       - студент 3 курса, группа 1
--       - Иванов И. И.
--     supervisor:              # блок «Проверил:»
--       - к. м. н., доцент
--       - Петров П. П.
--     city: Архангельск
--     year: 2026
--
-- Титул заменяет штатный блок pandoc (title/subtitle/author/date). Оглавление (toc: true)
-- фильтр вставляет сам — полем Word после титула, иначе pandoc поставил бы его перед титулом.

local stringify = pandoc.utils.stringify

local function as_lines(v)
  if v == nil then return {} end
  if pandoc.utils.type(v) == "List" then
    local out = {}
    for _, x in ipairs(v) do table.insert(out, stringify(x)) end
    return out
  end
  return { stringify(v) }
end

local function para(style, text)
  return pandoc.Div({ pandoc.Para(pandoc.Inlines(text)) }, pandoc.Attr("", {}, { ["custom-style"] = style }))
end

local function xml_escape(s)
  return (s:gsub("&", "&amp;"):gsub("<", "&lt;"):gsub(">", "&gt;"))
end

local PAGE_BREAK = '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'

local function toc_blocks(title)
  return {
    pandoc.RawBlock("openxml",
      '<w:p><w:pPr><w:pStyle w:val="TOCHeading"/></w:pPr><w:r><w:t xml:space="preserve">'
      .. xml_escape(title) .. "</w:t></w:r></w:p>"),
    pandoc.RawBlock("openxml",
      '<w:p><w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r>'
      .. '<w:r><w:instrText xml:space="preserve"> TOC \\o "1-3" \\h \\z \\u </w:instrText></w:r>'
      .. '<w:r><w:fldChar w:fldCharType="separate"/></w:r>'
      .. "<w:r><w:t>Оглавление появится после обновления полей (F9)</w:t></w:r>"
      .. '<w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>'),
  }
end

function Pandoc(doc)
  local tp = doc.meta.titlepage
  if tp == nil or FORMAT ~= "docx" then return nil end

  local blocks = {}
  local function add(style, lines)
    for _, l in ipairs(lines) do table.insert(blocks, para(style, l)) end
  end

  add("Title Page Header", as_lines(tp.university))
  add("Title Page Header", as_lines(tp.department))

  local work = tp.work and stringify(tp.work) or "Реферат"
  table.insert(blocks, para("Title Page Work", work))
  if tp.discipline then
    table.insert(blocks, para("Title Page Header", "по дисциплине «" .. stringify(tp.discipline) .. "»"))
  end
  local topic = tp.topic or doc.meta.title
  table.insert(blocks, para("Title Page Topic", topic and ("на тему: «" .. stringify(topic) .. "»") or "на тему: «‹тема›»"))

  local function signature(label, v)
    local lines = as_lines(v)
    if #lines == 0 then return end
    table.insert(blocks, para("Title Page Signature", label))
    add("Title Page Signature", lines)
  end
  signature("Выполнил(а):", tp.author)
  -- пустой абзац pandoc выбрасывает — разделитель из неразрывного пробела
  if tp.author and tp.supervisor then table.insert(blocks, para("Title Page Signature", "\u{00A0}")) end
  signature("Проверил(а):", tp.supervisor)

  local footer = {}
  if tp.city then table.insert(footer, stringify(tp.city)) end
  if tp.year then table.insert(footer, stringify(tp.year)) end
  if #footer > 0 then table.insert(blocks, para("Title Page Footer", table.concat(footer, " "))) end

  -- TOC Heading и Heading 1 сами начинаются с новой страницы; иначе нужен явный разрыв
  local toc = doc.meta.toc
  if toc == true or (toc ~= nil and stringify(toc) == "true") then
    local title = doc.meta["toc-title"] and stringify(doc.meta["toc-title"]) or "Содержание"
    for _, b in ipairs(toc_blocks(title)) do table.insert(blocks, b) end
  else
    local first = doc.blocks[1]
    if not (first and first.t == "Header" and first.level == 1) then
      table.insert(blocks, pandoc.RawBlock("openxml", PAGE_BREAK))
    end
  end

  for _, key in ipairs({ "title", "subtitle", "author", "date", "toc" }) do doc.meta[key] = nil end
  doc.meta.toc = false
  local all = pandoc.Blocks(blocks)
  all:extend(doc.blocks)
  doc.blocks = all
  return doc
end
