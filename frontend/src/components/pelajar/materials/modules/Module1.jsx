import { Fragment, useState } from 'react';
import { getMaterialSections } from '../parseMaterialSections.js';

const softwareEngineeringLayersImage = {
  url: '/images/materi/lapisan-se.png',
  caption: 'Rekayasa perangkat lunak sebagai teknologi berlapis: fokus kualitas, proses, metode, dan tools.',
};
const softwareEngineeringLayersMarker = /empat[\s*_#]*lapisan[\s*_#]*utama/i;
const softwareEngineeringLayersHeading =
  /(?:1\.6\s*)?lapisan dalam software engineering/i;
const softwareEngineeringProcessImage = {
  url: '/images/materi/process-flow.png',
  caption: 'Lima aktivitas utama dalam proses rekayasa perangkat lunak.',
};
const softwareEngineeringProcessHeading =
  /(?:1\.7\s*)?proses rekayasa perangkat lunak/i;
const softwareEngineeringProcessMarker =
  /(?:5\.\s*)?deployment\s*:[\s\S]*?dukungan\./i;
const softwareEngineeringPrototypingImage = {
  url: '/images/materi/prototyping.png',
  caption: 'Tahapan Prototyping Model dalam proses rekayasa perangkat lunak.',
};
const softwareEngineeringPrototypingHeading = /2\.6\.2\s+prototyping\s+model/i;
const softwareEngineeringSpiralImage = {
  url: '/images/materi/spiral.png',
  caption: 'Tahapan Spiral Model dalam proses rekayasa perangkat lunak.',
};
const softwareEngineeringSpiralHeading =
  /(?:^|\r?\n)\s*(?:#{1,6}\s*)?\*{0,2}spiral\s+model\*{0,2}\s*(?=\r?\n|$)/i;
const softwareEngineeringUnifiedProcessImage = {
  url: '/images/materi/unified-process.png',
  caption: 'Tahapan Unified Process Model dalam proses rekayasa perangkat lunak.',
};
const softwareEngineeringUnifiedProcessHeading =
  /2\.6\.4\s+unified\s+process\s+model/i;

function getSoftwareEngineeringLayersTextEnd(text) {
  const markerMatch = softwareEngineeringLayersMarker.exec(text);
  if (!markerMatch) return -1;

  const sentenceEnd = text.indexOf('.', markerMatch.index);
  return sentenceEnd < 0
    ? markerMatch.index + markerMatch[0].length
    : sentenceEnd + 1;
}

function getSoftwareEngineeringProcessTextEnd(text) {
  const markerMatch = softwareEngineeringProcessMarker.exec(text);
  return markerMatch ? markerMatch.index + markerMatch[0].length : -1;
}

function getSoftwareEngineeringPrototypingTextEnd(text) {
  return getHeadingTextEnd(text, softwareEngineeringPrototypingHeading);
}

function getSoftwareEngineeringSpiralTextEnd(text) {
  return getHeadingTextEnd(text, softwareEngineeringSpiralHeading);
}

function getSoftwareEngineeringUnifiedProcessTextEnd(text) {
  return getHeadingTextEnd(text, softwareEngineeringUnifiedProcessHeading);
}

function getHeadingTextEnd(text, marker) {
  const markerMatch = marker.exec(text);
  if (!markerMatch) return -1;

  const headingEnd = markerMatch.index + markerMatch[0].length;
  const lineEnd = text.indexOf('\n', headingEnd);
  return lineEnd < 0 ? headingEnd : lineEnd + 1;
}

function isSoftwareEngineeringLayersHeading(text) {
  return typeof text === 'string' && softwareEngineeringLayersHeading.test(text);
}

function isSoftwareEngineeringProcessHeading(text) {
  return typeof text === 'string' && softwareEngineeringProcessHeading.test(text);
}

function isSoftwareEngineeringPrototypingHeading(text) {
  return typeof text === 'string' && softwareEngineeringPrototypingHeading.test(text);
}

function isSoftwareEngineeringSpiralHeading(text) {
  if (typeof text !== 'string') return false;
  const normalizedHeading = text
    .replace(/^\s*#{1,6}\s*/, '')
    .replace(/^\*+|\*+$/g, '')
    .trim();
  return /^spiral\s+model$/i.test(normalizedHeading);
}

function isSoftwareEngineeringUnifiedProcessHeading(text) {
  return typeof text === 'string' && softwareEngineeringUnifiedProcessHeading.test(text);
}

function normalizeHeading(text) {
  return String(text || '')
    .replace(/^\s*#{1,6}\s*/, '')
    .replace(/^\*+|\*+$/g, '')
    .trim()
    .toLocaleLowerCase('id');
}

function isDuplicateSubmaterialHeading(heading, submaterialTitle) {
  return Boolean(submaterialTitle) &&
    normalizeHeading(heading) === normalizeHeading(submaterialTitle);
}

function getBlockText(block) {
  if (['heading', 'paragraph'].includes(block?.type) && typeof block.text === 'string') {
    return block.text;
  }
  if (block?.type === 'list' && Array.isArray(block.items)) {
    return block.items.filter((item) => typeof item === 'string').join('\n');
  }
  return '';
}

function isModule1Illustration(block) {
  const imageUrl = typeof block?.url === 'string'
    ? block.url.toLocaleLowerCase('id').split(/[?#]/)[0]
    : '';
  return imageUrl.endsWith('/lapisan-se.png') ||
    imageUrl.endsWith('/process-flow.png') ||
    imageUrl.endsWith('/prototyping.png') ||
    imageUrl.endsWith('/spiral.png') ||
    imageUrl.endsWith('/unified-process.png');
}

function MaterialImage({ block }) {
  const [isAvailable, setIsAvailable] = useState(true);

  return (
    <figure className="materials-content-image">
      {isAvailable ? (
        <img
          src={block.url}
          alt={block.caption || 'Gambar materi'}
          loading="lazy"
          onError={() => setIsAvailable(false)}
        />
      ) : (
        <p className="materials-image-missing" role="status">
          Gambar materi belum tersedia: {block.url}
        </p>
      )}
      {block.caption && <figcaption>{block.caption}</figcaption>}
    </figure>
  );
}

function MaterialBlock({ block }) {
  if (!block || typeof block !== 'object') return null;

  if (block.type === 'heading' && typeof block.text === 'string') {
    return <h4 className="materials-content-heading">{block.text}</h4>;
  }

  if (block.type === 'paragraph' && typeof block.text === 'string') {
    return <p>{block.text}</p>;
  }

  if (block.type === 'code' && typeof block.code === 'string') {
    return (
      <pre className="materials-content-code">
        <code className={block.language ? `language-${block.language}` : undefined}>
          {block.code}
        </code>
      </pre>
    );
  }

  if (block.type === 'list' && Array.isArray(block.items)) {
    return (
      <ul className="materials-content-list">
        {block.items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    );
  }

  if (
    block.type === 'table' &&
    Array.isArray(block.headers) &&
    Array.isArray(block.rows)
  ) {
    const rows = block.rows.filter(Array.isArray);

    return (
      <div className="materials-content-table-wrap">
        <table className="materials-content-table">
          {block.caption && <caption>{block.caption}</caption>}
          <thead>
            <tr>
              {block.headers.map((header, index) => (
                <th scope="col" key={index}>{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (block.type === 'callout') {
    return (
      <aside className="materials-content-callout">
        {block.title && <strong>{block.title}</strong>}
        {block.text && <p>{block.text}</p>}
      </aside>
    );
  }

  if (block.type === 'image' && typeof block.url === 'string') {
    return <MaterialImage block={block} />;
  }

  return null;
}

function MaterialBlockWithLayersImage({ block, showImage }) {
  if (
    !showImage ||
    !['heading', 'paragraph'].includes(block?.type) ||
    typeof block.text !== 'string'
  ) {
    return <MaterialBlock block={block} />;
  }

  const textEnd = getSoftwareEngineeringLayersTextEnd(block.text);
  if (textEnd < 0) return <MaterialBlock block={block} />;

  const beforeImage = block.text.slice(0, textEnd).trim();
  const afterImage = block.text.slice(textEnd).trim();

  return (
    <>
      {beforeImage && <MaterialBlock block={{ ...block, text: beforeImage }} />}
      <MaterialImage block={softwareEngineeringLayersImage} />
      {afterImage && <MaterialBlock block={{ ...block, text: afterImage }} />}
    </>
  );
}

function MaterialBlockWithProcessFlowImage({ block, showImage }) {
  if (!showImage || block?.type !== 'paragraph' || typeof block.text !== 'string') {
    return <MaterialBlock block={block} />;
  }

  const textEnd = getSoftwareEngineeringProcessTextEnd(block.text);
  if (textEnd < 0) return <MaterialBlock block={block} />;

  const beforeImage = block.text.slice(0, textEnd).trim();
  const afterImage = block.text.slice(textEnd).trim();

  return (
    <>
      {beforeImage && <MaterialBlock block={{ ...block, text: beforeImage }} />}
      <MaterialImage block={softwareEngineeringProcessImage} />
      {afterImage && <MaterialBlock block={{ ...block, text: afterImage }} />}
    </>
  );
}

function MaterialBlockWithImages({ block, images }) {
  if (
    !images.length ||
    !['heading', 'paragraph'].includes(block?.type) ||
    typeof block.text !== 'string'
  ) {
    return <MaterialBlock block={block} />;
  }

  const insertions = images
    .map((image) => ({
      end: image.getTextEnd(block.text),
      image: image.image,
    }))
    .filter((insertion) => insertion.end >= 0)
    .sort((first, second) => first.end - second.end);
  if (!insertions.length) return <MaterialBlock block={block} />;

  const parts = [];
  let textStart = 0;
  insertions.forEach((insertion, index) => {
    const text = block.text.slice(textStart, insertion.end).trim();
    if (text) parts.push({ type: 'text', text, key: `text-${index}` });
    parts.push({ type: 'image', image: insertion.image, key: `image-${index}` });
    textStart = insertion.end;
  });
  const remainingText = block.text.slice(textStart).trim();
  if (remainingText) parts.push({ type: 'text', text: remainingText, key: 'text-after' });

  return (
    <Fragment>
      {parts.map((part) =>
        part.type === 'text' ? (
          <MaterialBlock block={{ ...block, text: part.text }} key={part.key} />
        ) : (
          <MaterialImage block={part.image} key={part.key} />
        )
      )}
    </Fragment>
  );
}

function renderPlainTextWithImages(
  content,
  showModule1Illustrations,
  submaterialTitle,
  showTopic2Images
) {
  const lines = content.split(/\r?\n/);
  const firstContentLineIndex = lines.findIndex((line) => line.trim());
  if (
    firstContentLineIndex >= 0 &&
    isDuplicateSubmaterialHeading(lines[firstContentLineIndex], submaterialTitle)
  ) {
    lines.splice(firstContentLineIndex, 1);
    content = lines.join('\n').trimStart();
  }

  if (!showModule1Illustrations && !showTopic2Images) {
    return <p className="materials-plain-text">{content}</p>;
  }

  const insertions = [
    ...(showModule1Illustrations
      ? [
          {
            end: getSoftwareEngineeringLayersTextEnd(content),
            image: softwareEngineeringLayersImage,
          },
          {
            end: getSoftwareEngineeringProcessTextEnd(content),
            image: softwareEngineeringProcessImage,
          },
        ]
      : []),
    ...(showTopic2Images
      ? [
          {
            end: getSoftwareEngineeringPrototypingTextEnd(content),
            image: softwareEngineeringPrototypingImage,
          },
          {
            end: getSoftwareEngineeringSpiralTextEnd(content),
            image: softwareEngineeringSpiralImage,
          },
          {
            end: getSoftwareEngineeringUnifiedProcessTextEnd(content),
            image: softwareEngineeringUnifiedProcessImage,
          },
        ]
      : []),
  ]
    .filter((insertion) => insertion.end >= 0)
    .sort((first, second) => first.end - second.end);

  if (!insertions.length) {
    return <p className="materials-plain-text">{content}</p>;
  }

  const parts = [];
  let textStart = 0;
  insertions.forEach((insertion, index) => {
    const text = content.slice(textStart, insertion.end).trim();
    if (text) parts.push({ type: 'text', text, key: `text-${index}` });
    parts.push({ type: 'image', image: insertion.image, key: `image-${index}` });
    textStart = insertion.end;
  });
  const remainingText = content.slice(textStart).trim();
  if (remainingText) parts.push({ type: 'text', text: remainingText, key: 'text-after' });

  return (
    <>
      {parts.map((part) =>
        part.type === 'text' ? (
          <p className="materials-plain-text" key={part.key}>{part.text}</p>
        ) : (
          <MaterialImage block={part.image} key={part.key} />
        )
      )}
    </>
  );
}

function renderMaterialSections(sections, submaterialTitle) {
  return (
    <div className="materials-content-sections">
      {sections.map((section, index) => (
        <section
          className="materials-content-section"
          key={`${section.sectionNumber || index}-${index}`}
        >
          {!isDuplicateSubmaterialHeading(section.heading, submaterialTitle) && (
            <h3>{section.heading || `Bagian ${section.sectionNumber || index + 1}`}</h3>
          )}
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

function renderTopic2Sections(sections, submaterialTitle, managedImages) {
  const topic2Images = [
    {
      image: softwareEngineeringPrototypingImage,
      getTextEnd: getSoftwareEngineeringPrototypingTextEnd,
      matchesHeading: isSoftwareEngineeringPrototypingHeading,
      managedFlag: 'module1PrototypingImageManaged',
    },
    {
      image: softwareEngineeringSpiralImage,
      getTextEnd: getSoftwareEngineeringSpiralTextEnd,
      matchesHeading: isSoftwareEngineeringSpiralHeading,
      managedFlag: 'module1SpiralImageManaged',
    },
    {
      image: softwareEngineeringUnifiedProcessImage,
      getTextEnd: getSoftwareEngineeringUnifiedProcessTextEnd,
      matchesHeading: isSoftwareEngineeringUnifiedProcessHeading,
      managedFlag: 'module1UnifiedProcessImageManaged',
    },
  ];

  return (
    <div className="materials-content-sections">
      {sections.map((section, index) => {
        const placements = topic2Images.map((image) => {
          const sectionHeadingMatches = image.matchesHeading(section.heading);
          const imageBlockIndex = sectionHeadingMatches
            ? -1
            : section.blocks.findIndex(
                (block) => image.getTextEnd(getBlockText(block)) >= 0
              );
          const storedImageIndex = section.blocks.findIndex(
            (block) =>
              block?.type === 'image' &&
              typeof block.url === 'string' &&
              block.url.toLocaleLowerCase('id').split(/[?#]/)[0] ===
                image.image.url
          );
          const hasTargetHeading = sectionHeadingMatches || imageBlockIndex >= 0;
          const shouldRenderImage =
            hasTargetHeading &&
            (storedImageIndex >= 0 || !managedImages[image.managedFlag]);

          return {
            ...image,
            imageBlockIndex,
            storedImageIndex,
            shouldRenderImage,
            insertAfterSectionHeading: sectionHeadingMatches && shouldRenderImage,
          };
        });

        return (
          <section
            className="materials-content-section"
            key={`${section.sectionNumber || index}-${index}`}
          >
            {!isDuplicateSubmaterialHeading(section.heading, submaterialTitle) && (
              <h3>{section.heading || `Bagian ${section.sectionNumber || index + 1}`}</h3>
            )}
            {placements
              .filter((placement) => placement.insertAfterSectionHeading)
              .map((placement) => (
                <MaterialImage block={placement.image} key={placement.image.url} />
              ))}
            <div className="materials-content-blocks">
              {section.blocks.map((block, blockIndex) => {
                const imagesAfterBlock = placements.filter(
                  (placement) =>
                    placement.imageBlockIndex === blockIndex &&
                    placement.shouldRenderImage
                );
                const shouldSkipStoredImage = placements.some(
                  (placement) =>
                    placement.storedImageIndex === blockIndex &&
                    placement.shouldRenderImage
                );
                const canInsertInline =
                  ['heading', 'paragraph'].includes(block?.type);

                return (
                  <Fragment key={`${block?.type || 'block'}-${blockIndex}`}>
                    {!shouldSkipStoredImage && (
                      canInsertInline ? (
                        <MaterialBlockWithImages
                          block={block}
                          images={imagesAfterBlock}
                        />
                      ) : (
                        <MaterialBlock block={block} />
                      )
                    )}
                    {!shouldSkipStoredImage &&
                      !canInsertInline &&
                      imagesAfterBlock.map((placement) => (
                        <MaterialImage
                          block={placement.image}
                          key={placement.image.url}
                        />
                      ))}
                  </Fragment>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export default function Module1({
  content,
  submaterialOrderIndex,
  submaterialTitle,
}) {
  const showModule1Illustrations = Number(submaterialOrderIndex) === 1;
  const showTopic2Images = Number(submaterialOrderIndex) === 2;
  const sections = getMaterialSections(content);

  if (!sections) {
    return typeof content === 'string'
      ? renderPlainTextWithImages(
          content,
          showModule1Illustrations,
          submaterialTitle,
          showTopic2Images
        )
      : null;
  }

  const module1IllustrationsManaged = sections.some(
    (section) => section.module1IllustrationsManaged === true
  );
  const module1PrototypingImageManaged = sections.some(
    (section) => section.module1PrototypingImageManaged === true
  );
  const module1SpiralImageManaged = sections.some(
    (section) => section.module1SpiralImageManaged === true
  );
  const module1UnifiedProcessImageManaged = sections.some(
    (section) => section.module1UnifiedProcessImageManaged === true
  );
  if (showTopic2Images) {
    return renderTopic2Sections(sections, submaterialTitle, {
      module1PrototypingImageManaged,
      module1SpiralImageManaged,
      module1UnifiedProcessImageManaged,
    });
  }
  if (!showModule1Illustrations || module1IllustrationsManaged) {
    return renderMaterialSections(sections, submaterialTitle);
  }

  return (
    <div className="materials-content-sections">
      {sections.map((section, index) => {
        const headingBlockIndex = section.blocks.findIndex((block) =>
          isSoftwareEngineeringLayersHeading(getBlockText(block))
        );
        const hasLayersHeading =
          isSoftwareEngineeringLayersHeading(section.heading) || headingBlockIndex >= 0;
        const layersTextBlockIndex = section.blocks.findIndex(
          (block) => getSoftwareEngineeringLayersTextEnd(getBlockText(block)) >= 0
        );
        const paragraphAfterHeadingIndex = hasLayersHeading
          ? section.blocks.findIndex(
              (block, blockIndex) =>
                blockIndex >= headingBlockIndex && block?.type === 'paragraph'
            )
          : -1;
        const imageBlockIndex = !showModule1Illustrations || index !== 0
          ? -1
          : layersTextBlockIndex >= 0
            ? layersTextBlockIndex
            : paragraphAfterHeadingIndex >= 0
              ? paragraphAfterHeadingIndex
              : hasLayersHeading
                ? Math.max(headingBlockIndex, section.blocks.length - 1)
                : -1;
        const showImageAfterSectionHeading =
          showModule1Illustrations &&
          index === 0 &&
          hasLayersHeading &&
          section.blocks.length === 0;
        const processHeadingBlockIndex = section.blocks.findIndex((block) =>
          isSoftwareEngineeringProcessHeading(getBlockText(block))
        );
        const hasProcessHeading =
          isSoftwareEngineeringProcessHeading(section.heading) ||
          processHeadingBlockIndex >= 0;
        const processTextBlockIndex = section.blocks.findIndex(
          (block) => getSoftwareEngineeringProcessTextEnd(getBlockText(block)) >= 0
        );
        const processBlockIndex = !showModule1Illustrations || index !== 0
          ? -1
          : processTextBlockIndex >= 0
            ? processTextBlockIndex
            : hasProcessHeading
              ? Math.max(processHeadingBlockIndex, section.blocks.length - 1)
              : index === 0
                ? section.blocks.length - 1
                : -1;

        return (
          <section
            className="materials-content-section"
            key={`${section.sectionNumber || index}-${index}`}
          >
            {!isDuplicateSubmaterialHeading(section.heading, submaterialTitle) && (
              <h3>{section.heading || `Bagian ${section.sectionNumber || index + 1}`}</h3>
            )}
            {showImageAfterSectionHeading && (
              <MaterialImage block={softwareEngineeringLayersImage} />
            )}
            {showModule1Illustrations && index === 0 && section.blocks.length === 0 && (
              <MaterialImage block={softwareEngineeringProcessImage} />
            )}
            <div className="materials-content-blocks">
              {section.blocks.map((block, blockIndex) => {
                if (
                  isModule1Illustration(block) &&
                  (!showModule1Illustrations || index !== 0)
                ) {
                  return null;
                }
                if (
                  block?.type === 'image' &&
                  block.url === softwareEngineeringLayersImage.url &&
                  imageBlockIndex >= 0
                ) {
                  return null;
                }
                if (
                  block?.type === 'image' &&
                  isModule1Illustration(block) &&
                  (imageBlockIndex >= 0 || processBlockIndex >= 0)
                ) {
                  return null;
                }

                const showImageAfterBlock =
                  imageBlockIndex >= 0 &&
                  blockIndex === imageBlockIndex &&
                  (hasLayersHeading || layersTextBlockIndex >= 0);
                const showProcessImageAfterBlock =
                  showModule1Illustrations &&
                  processBlockIndex >= 0 && blockIndex === processBlockIndex;
                const hasProcessImageMarker =
                  processTextBlockIndex === blockIndex &&
                  getSoftwareEngineeringProcessTextEnd(getBlockText(block)) >= 0;
                const processImageInline =
                  hasProcessImageMarker && block?.type === 'paragraph';

                return (
                  <Fragment key={`${block?.type || 'block'}-${blockIndex}`}>
                    {hasProcessImageMarker ? (
                      <MaterialBlockWithProcessFlowImage
                        block={block}
                        showImage={processImageInline && showProcessImageAfterBlock}
                      />
                    ) : (
                      <MaterialBlockWithLayersImage
                        block={block}
                        showImage={showImageAfterBlock && layersTextBlockIndex === blockIndex}
                      />
                    )}
                    {showImageAfterBlock && layersTextBlockIndex !== blockIndex && (
                      <MaterialImage block={softwareEngineeringLayersImage} />
                    )}
                    {showProcessImageAfterBlock &&
                      !processImageInline && (
                        <MaterialImage block={softwareEngineeringProcessImage} />
                      )}
                  </Fragment>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
