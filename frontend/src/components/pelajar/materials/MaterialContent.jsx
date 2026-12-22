import MaterialBlock from './MaterialBlock.jsx';
import { getMaterialSections } from './parseMaterialSections.js';

export default function MaterialContent({ content }) {
  const sections = getMaterialSections(content);

  if (!sections) {
    return typeof content === 'string'
      ? <p className="materials-plain-text">{content}</p>
      : null;
  }

  return (
    <div className="materials-content-sections">
      {sections.map((section, index) => (
        <section
          className="materials-content-section"
          key={`${section.sectionNumber || index}-${index}`}
        >
          <h3>{section.heading || `Bagian ${section.sectionNumber || index + 1}`}</h3>
          <div className="materials-content-blocks">
            {section.blocks.map((block, blockIndex) => (
              <MaterialBlock
                key={`${block?.type || 'block'}-${blockIndex}`}
                block={block}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
