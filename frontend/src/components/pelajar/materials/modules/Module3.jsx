import { Fragment } from 'react';
import { useState } from 'react';
import { getMaterialSections } from '../parseMaterialSections.js';

const developerItgRelationshipImage = '/images/materi/developer-itg-relationship.jpeg';
const developerItgRelationshipDetails = [
  'D. Hubungan Pengembang dengan ITG',
  'Pengembang dan ITG tidak bekerja secara terpisah sepenuhnya. Keduanya harus bekerja sama selama proyek berlangsung.',
  'Pengembang tetap harus tersedia untuk memperbaiki kesalahan yang ditemukan oleh ITG.',
  'ITG juga dapat terlibat sejak tahap analisis dan desain dengan membantu merencanakan serta menentukan prosedur pengujian.',
  'Dalam banyak kasus, ITG melapor kepada organisasi Software Quality Assurance agar memiliki tingkat independensi yang lebih baik dari tim rekayasa perangkat lunak.',
];
const module3ImageRules = [
  {
    url: '/images/materi/principles-benefits.png',
    caption: 'Manfaat penerapan prinsip rekayasa perangkat lunak.',
    marker: /Menghasilkan\s+produk\s+yang\s+memberikan\s+manfaat\s+bagi\s+pengguna\.?/i,
    managedFlag: 'module3PrinciplesBenefitsImageManaged',
  },
  {
    url: '/images/materi/eight-development-principles.png',
    caption: 'Delapan prinsip dalam proses rekayasa perangkat lunak.',
    marker: /Terdapat\s+delapan\s+prinsip\s+yang\s+dapat\s+digunakan\s+sebagai\s+pedoman\s+dalam\s+proses\s+rekayasa\s+perangkat\s+lunak\.?/i,
    managedFlag: 'module3DevelopmentPrinciplesImageManaged',
  },
  {
    url: '/images/materi/technical-practice-principles.png',
    caption: 'Delapan prinsip yang memandu aktivitas teknis rekayasa perangkat lunak.',
    marker: /Selain\s+prinsip\s+proses,\s+terdapat\s+delapan\s+prinsip\s+yang\s+memandu\s+aktivitas\s+teknis\s+dalam\s+rekayasa\s+perangkat\s+lunak\.?/i,
    managedFlag: 'module3TechnicalPracticePrinciplesImageManaged',
  },
  {
    url: '/images/materi/divide-and-conquer-bookstore.png',
    caption: 'Contoh penerapan divide and conquer pada aplikasi toko buku.',
    marker: /(?:^|\r?\n)\s*(?:#{1,6}\s*)?\*{0,2}Aplikasi\s+Toko\s+Buku\*{0,2}\s*(?=\r?\n|$)/i,
    matchesHeading: (heading) => /^Aplikasi\s+Toko\s+Buku$/i.test(
      String(heading || '').replace(/^\s*#{1,6}\s*/, '').replace(/^\*+|\*+$/g, '').trim()
    ),
    afterHeading: true,
    managedFlag: 'module3DivideAndConquerImageManaged',
  },
  {
    url: '/images/materi/framework-activities-flow.png',
    caption: 'Alur framework activities dalam proses rekayasa perangkat lunak.',
    marker: /(?:^|\r?\n)\s*(?:#{1,6}\s*)?\*{0,2}Alur\s+framework\s+activities\*{0,2}\s*(?=\r?\n|$)/i,
    matchesHeading: (heading) => /^Alur\s+framework\s+activities$/i.test(
      String(heading || '').replace(/^\s*#{1,6}\s*/, '').replace(/^\*+|\*+$/g, '').trim()
    ),
    afterHeading: true,
    managedFlag: 'module3FrameworkActivitiesImageManaged',
  },
  {
    url: '/images/materi/testing-stages.png',
    caption: 'Tahapan pengujian perangkat lunak yang umum.',
    marker: /(?:^|\r?\n)\s*(?:#{1,6}\s*)?\*{0,2}Tahapan\s+pengujian\s+yang\s+umum:\*{0,2}\s*(?=\r?\n|$)/i,
    matchesHeading: (heading) => /^Tahapan\s+pengujian\s+yang\s+umum:?$/i.test(
      String(heading || '').replace(/^\s*#{1,6}\s*/, '').replace(/^\*+|\*+$/g, '').trim()
    ),
    afterHeading: true,
    managedFlag: 'module3TestingStagesImageManaged',
  },
  {
    url: '/images/materi/module-3-summary.png',
    caption: 'Rangkuman materi Modul 3.',
    marker: /(?:^|\r?\n)\s*(?:#{1,6}\s*)?\*{0,2}Rangkuman\*{0,2}\s*(?=\r?\n|$)/i,
    matchesHeading: (heading) => /^Rangkuman$/i.test(
      String(heading || '').replace(/^\s*#{1,6}\s*/, '').replace(/^\*+|\*+$/g, '').trim()
    ),
    afterHeading: true,
    topicOrderIndex: 4,
    managedFlag: 'module3SummaryImageManaged',
  },
];

function getImageMarkerEnd(text, rule) {
  const markerMatch = rule.marker.exec(text);
  if (!markerMatch) return -1;

  const markerEnd = markerMatch.index + markerMatch[0].length;
  if (!rule.afterHeading) return markerEnd;

  const lineEnd = text.indexOf('\n', markerEnd);
  return lineEnd < 0 ? markerEnd : lineEnd + 1;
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

function findImageBlockIndex(blocks, rule, sectionHeading) {
  let text = sectionHeading || '';

  for (let index = 0; index < blocks.length; index += 1) {
    const blockText = getBlockText(blocks[index]);
    if (blockText) text += `\n${blockText}`;
    if (getImageMarkerEnd(text, rule) >= 0) return index;
  }

  return -1;
}

function normalizeHeading(text) {
  return String(text || '')
    .replace(/^\s*#{1,6}\s*/, '')
    .replace(/^\*+|\*+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('id');
}

function removeLeadingDuplicateHeading(content, heading) {
  if (!heading) return content;

  const lines = content.split(/\r?\n/);
  const firstTextLineIndex = lines.findIndex((line) => line.trim());
  if (
    firstTextLineIndex >= 0 &&
    normalizeHeading(lines[firstTextLineIndex]) === normalizeHeading(heading)
  ) {
    lines.splice(firstTextLineIndex, 1);
    return lines.join('\n').trimStart();
  }
  return content;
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

function getDeveloperItgRelationshipEnd(text) {
  const lowerCaseText = text.toLocaleLowerCase('id');
  const headingIndex = lowerCaseText.indexOf('d. hubungan pengembang dengan itg');
  if (headingIndex < 0) return -1;

  const combinedParagraphEnd = lowerCaseText.indexOf(
    'dalam banyak kasus, itg melapor kepada organisasi software quality assurance',
    headingIndex + 'd. hubungan pengembang dengan itg'.length
  );
  if (combinedParagraphEnd >= 0) {
    const endIndex = text.indexOf(
      '.',
      combinedParagraphEnd +
        'dalam banyak kasus, itg melapor kepada organisasi software quality assurance'.length
    );
    return endIndex >= 0 ? endIndex + 1 : text.length;
  }

  let cursor = headingIndex + 'd. hubungan pengembang dengan itg'.length;
  for (const detail of developerItgRelationshipDetails.slice(1)) {
    const detailIndex = lowerCaseText.indexOf(detail.toLocaleLowerCase('id'), cursor);
    if (detailIndex < 0) return -1;
    cursor = detailIndex + detail.length;
  }

  return cursor;
}

function getDeveloperItgRelationshipBlockIndex(blocks, sectionHeading) {
  let text = sectionHeading || '';

  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index];
    if (block?.type === 'paragraph' && typeof block.text === 'string') {
      text += `\n${block.text}`;
    } else if (block?.type === 'list' && Array.isArray(block.items)) {
      text += `\n${block.items.join('\n')}`;
    }

    if (getDeveloperItgRelationshipEnd(text) >= 0) return index;
  }

  return -1;
}

function DeveloperItgRelationshipImage() {
  return (
    <MaterialImage
      block={{
        url: developerItgRelationshipImage,
        caption: 'Hubungan kerja antara pengembang, ITG, dan Software Quality Assurance.',
      }}
    />
  );
}

function renderImage(rule, key) {
  return (
    <MaterialImage
      key={key}
      block={{ url: rule.url, caption: rule.caption }}
    />
  );
}

function MaterialBlockWithImages({ block, rules }) {
  if (
    !['heading', 'paragraph'].includes(block?.type) ||
    typeof block.text !== 'string'
  ) {
    return <MaterialBlock block={block} />;
  }

  const insertions = rules
    .map((rule) => ({
      end: getImageMarkerEnd(block.text, rule),
      rule,
    }))
    .filter((insertion) => insertion.end >= 0)
    .sort((first, second) => first.end - second.end);
  if (!insertions.length) return <MaterialBlock block={block} />;

  const parts = [];
  let textStart = 0;
  insertions.forEach((insertion, index) => {
    const text = block.text.slice(textStart, insertion.end).trim();
    if (text) parts.push({ type: 'text', text, key: `text-${index}` });
    parts.push({ type: 'image', rule: insertion.rule, key: `image-${index}` });
    textStart = insertion.end;
  });
  const remainingText = block.text.slice(textStart).trim();
  if (remainingText) parts.push({ type: 'text', text: remainingText, key: 'text-after' });

  return (
    <>
      {parts.map((part) =>
        part.type === 'text' ? (
          <MaterialBlock block={{ ...block, text: part.text }} key={part.key} />
        ) : (
          renderImage(part.rule, part.key)
        )
      )}
    </>
  );
}

export default function Module3({
  content,
  submaterialOrderIndex,
  submaterialTitle,
}) {
  const topicImages = module3ImageRules.filter(
    (rule) => (rule.topicOrderIndex || 1) === Number(submaterialOrderIndex)
  );
  const sections = getMaterialSections(content);

  if (!sections) {
    if (typeof content !== 'string') return null;
    content = removeLeadingDuplicateHeading(content, submaterialTitle);

    const insertions = [
      ...(topicImages.length
        ? topicImages.map((rule) => ({
            end: getImageMarkerEnd(content, rule),
            rule,
          }))
        : []),
      {
        end: getDeveloperItgRelationshipEnd(content),
        rule: {
          url: developerItgRelationshipImage,
          caption: 'Hubungan kerja antara pengembang, ITG, dan Software Quality Assurance.',
        },
      },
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
      parts.push({ type: 'image', rule: insertion.rule, key: `image-${index}` });
      textStart = insertion.end;
    });
    const remainingText = content.slice(textStart).trim();
    if (remainingText) parts.push({ type: 'text', text: remainingText, key: 'text-after' });

    return (
      <>
        {parts.map((part) =>
          part.type === 'text'
            ? <p className="materials-plain-text" key={part.key}>{part.text}</p>
            : renderImage(part.rule, part.key)
        )}
      </>
    );
  }

  const managedFlags = Object.fromEntries(
    topicImages.map((rule) => [
      rule.managedFlag,
      sections.some((section) => section[rule.managedFlag] === true),
    ])
  );
  const existingImageUrls = new Set(
    sections.flatMap((section) =>
      section.blocks
        .filter((block) => block?.type === 'image')
        .map((block) => block.url)
    )
  );
  const sectionImagePlacements = sections.map((section) =>
    topicImages.length
      ? topicImages.map((rule) => {
          const sectionHeadingMatches = rule.matchesHeading?.(section.heading) || false;
          const blockIndex = sectionHeadingMatches
            ? -1
            : findImageBlockIndex(section.blocks, rule, section.heading);
          const hasTarget = sectionHeadingMatches || blockIndex >= 0;

          return {
            rule,
            sectionHeadingMatches,
            blockIndex,
            shouldRender:
              hasTarget &&
              (existingImageUrls.has(rule.url) || !managedFlags[rule.managedFlag]),
          };
        })
      : []
  );
  const relocatedImageUrls = new Set();
  sectionImagePlacements.forEach((placements) => {
    placements.forEach((placement) => {
      if (placement.shouldRender && existingImageUrls.has(placement.rule.url)) {
        relocatedImageUrls.add(placement.rule.url);
      }
    });
  });

  return (
    <div className="materials-content-sections">
      {sections.map((section, index) => {
        const duplicateSectionHeading =
          Boolean(section.heading) &&
          normalizeHeading(section.heading) === normalizeHeading(submaterialTitle);
        const firstTextBlockIndex = section.blocks.findIndex(
          (block) =>
            ['heading', 'paragraph'].includes(block?.type) &&
            typeof block.text === 'string' &&
            block.text.trim()
        );
        const firstTextBlockHeading = getBlockText(
          section.blocks[firstTextBlockIndex]
        );
        const duplicateHeadingBlockIndex =
          firstTextBlockIndex >= 0 &&
          [section.heading, submaterialTitle].some(
            (heading) =>
              heading &&
              normalizeHeading(firstTextBlockHeading) === normalizeHeading(heading)
          )
            ? firstTextBlockIndex
            : -1;
        const relationshipBlockIndex = getDeveloperItgRelationshipBlockIndex(
          section.blocks,
          section.heading
        );
        const alreadyHasRelationshipImage = section.blocks.some(
          (block) => block?.type === 'image' && block.url === developerItgRelationshipImage
        );
        const placements = sectionImagePlacements[index];
        const sectionImages = placements.filter(
          (placement) => placement.sectionHeadingMatches && placement.shouldRender
        );
        const blockImages = new Map();

        placements.forEach((placement) => {
          if (placement.blockIndex < 0 || !placement.shouldRender) return;

          const images = blockImages.get(placement.blockIndex) || [];
          images.push(placement.rule);
          blockImages.set(placement.blockIndex, images);
        });

        return (
          <section
            className="materials-content-section"
            key={`${section.sectionNumber || index}-${index}`}
          >
            {!duplicateSectionHeading && (
              <h3>{section.heading || `Bagian ${section.sectionNumber || index + 1}`}</h3>
            )}
            {sectionImages.map(({ rule }) => renderImage(rule, rule.url))}
            <div className="materials-content-blocks">
              {section.blocks.map((block, blockIndex) => {
                const rulesAfterBlock = blockImages.get(blockIndex) || [];
                const inlineRules = ['heading', 'paragraph'].includes(block?.type)
                  ? rulesAfterBlock.filter(
                      (rule) => getImageMarkerEnd(getBlockText(block), rule) >= 0
                    )
                  : [];
                const deferredRules = rulesAfterBlock.filter(
                  (rule) => !inlineRules.includes(rule)
                );
                const isRelocatedImage =
                  block?.type === 'image' && relocatedImageUrls.has(block.url);

                return (
                  <Fragment key={`${block?.type || 'block'}-${blockIndex}`}>
                    {!isRelocatedImage &&
                      duplicateHeadingBlockIndex !== blockIndex && (
                      inlineRules.length ? (
                        <MaterialBlockWithImages block={block} rules={inlineRules} />
                      ) : (
                        <MaterialBlock block={block} />
                      )
                    )}
                    {duplicateHeadingBlockIndex === blockIndex &&
                      inlineRules.map((rule) => renderImage(rule, rule.url))}
                    {deferredRules.map((rule) => renderImage(rule, rule.url))}
                    {blockIndex === relationshipBlockIndex && !alreadyHasRelationshipImage && (
                      <DeveloperItgRelationshipImage />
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
