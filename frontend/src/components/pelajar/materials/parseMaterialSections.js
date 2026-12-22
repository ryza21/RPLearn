export function getMaterialSections(content) {
  let parsedContent = content;

  if (typeof content === 'string') {
    try {
      parsedContent = JSON.parse(content);
    } catch {
      return null;
    }
  }

  if (!Array.isArray(parsedContent)) return null;

  const sections = parsedContent.filter(
    (section) => section && typeof section === 'object' && Array.isArray(section.blocks)
  );

  return sections.length ? sections : null;
}
