function splitParagraphs(content: string): string[] {
  return content
    .split(/\n\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function mergeSelectedText(draftContent: string, selectedText: string): string {
  const content = selectedText.trimEnd().replace(/^(?:[ \t]*\n)+/, '');
  const trimmed = content.includes('\n') ? content : content.replace(/^ {1,3}(?! )/, '');
  if (!trimmed) return draftContent;

  const draftParagraphs = splitParagraphs(draftContent);
  const selectedParagraphs = splitParagraphs(trimmed);

  // If any paragraph from the selection already exists in the draft, treat the
  // whole selection as a duplicate to avoid partial repeats.
  const hasDuplicate = selectedParagraphs.some((selectedParagraph) =>
    draftParagraphs.some((draftParagraph) => draftParagraph === selectedParagraph),
  );

  if (hasDuplicate) {
    return draftContent;
  }

  if (!draftContent) return trimmed;
  const separator = draftContent.endsWith('\n\n') ? '' : draftContent.endsWith('\n') ? '\n' : '\n\n';
  return draftContent + separator + trimmed;
}

// Only normalize imported text. Existing notes and explicitly formatted code stay intact.
export function normalizeParagraphSpacing(text: string): string {
  if (!text.includes('\n') || !text.trim()) return text;
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const output: string[] = [];
  let fence = '';
  let blanks = 0;
  let indented = false;
  for (const line of lines) {
    if (fence) {
      output.push(line);
      const end = line.trim();
      if (end.startsWith(fence) && [...end].every(char => char === fence[0])) fence = '';
      continue;
    }
    if (!line.trim()) {
      blanks++;
      continue;
    }
    const codeLine = /^(?: {4}|\t)/.test(line);
    if (blanks) {
      const count = indented && codeLine ? blanks : 1;
      for (let i = 0; i < count; i++) output.push('');
      blanks = 0;
    }
    indented = codeLine;
    fence = line.match(/^ {0,3}(`{3,}|~{3,})/)?.[1] ?? '';
    output.push(line);
  }
  if (blanks) output.push(...lines.slice(-Math.min(blanks, 2)));
  return output.join('\n');
}
