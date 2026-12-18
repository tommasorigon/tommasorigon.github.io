-- Turn links written as [[Label]](url) into compact tags: <a class="link-tag">Label</a>.
-- A full stop right after such a tag (as in "[[Link]](url).") is dropped.
function Inlines(inlines)
  local i = 1
  while i <= #inlines do
    local el = inlines[i]
    if el.t == "Link" then
      local label = pandoc.utils.stringify(el.content):match("^%[(.+)%]$")
      if label then
        el.content = pandoc.Inlines(label)
        el.classes:insert("link-tag")
        local nxt = inlines[i + 1]
        if nxt and nxt.t == "Str" and nxt.text == "." then
          inlines:remove(i + 1)
        end
      end
    end
    i = i + 1
  end
  return inlines
end
