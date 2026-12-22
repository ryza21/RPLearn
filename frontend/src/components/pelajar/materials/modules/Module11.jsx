import { Fragment, useState } from 'react';
import { getMaterialSections } from '../parseMaterialSections.js';

const flowGraphImage = {
  url: '/images/materi/flow-graph-notation.jpeg',
  caption: 'Flow graph yang menunjukkan node, edge, dan region.',
};
const flowGraphDescription =
  'Satu atau beberapa kotak proses dan simbol keputusan pada flowchart dapat direpresentasikan sebagai satu node dalam flow graph.';
const loopTestingImage = {
  url: '/images/materi/loop-testing-structures.jpeg',
  caption: 'Ilustrasi struktur simple loop, nested loops, concatenated loops, dan unstructured loops.',
};
const loopTestingDescription =
  'Loop testing merupakan teknik white-box testing yang secara khusus berfokus pada validitas struktur perulangan (loop) dalam program.';
const loopTestingEndings = [
  '2. Nested loops atau perulangan bersarang.',
  'Nested loops atau perulangan bersarang.',
  'Nested loops (perulangan bersarang).',
];
const twoTestingApproachesImage = {
  url: '/images/materi/black-white-box-testing-comparison.jpeg',
  caption: 'Perbandingan fokus Black-Box Testing dan White-Box Testing.',
};
const developerItgRelationshipImage = {
  url: '/images/materi/developer-itg-relationship.jpeg',
  caption: 'Ilustrasi hubungan pengembang perangkat lunak dan ITG.',
};
const twoTestingApproachesDetails = [
  '3 Dua Pendekatan dalam Software Testing',
  'Buku menjelaskan bahwa pengujian perangkat lunak dapat dilakukan melalui dua pendekatan berdasarkan sudut pandang penguji:',
  'Black-Box Testing — pengujian dari sudut pandang eksternal.',
  'White-Box Testing — pengujian dari sudut pandang internal.',
  'Keduanya berguna dalam proses pengujian, termasuk pada tahap integration testing.',
];

function findPhraseMatch(text, phrase, startIndex = 0) {
  const pattern = phrase
    .trim()
    .split(/\s+/)
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('\\s+');
  const match = new RegExp(pattern, 'i').exec(text.slice(startIndex));
  return match
    ? {
        index: startIndex + match.index,
        end: startIndex + match.index + match[0].length,
      }
    : null;
}

function getFlowGraphEnd(text) {
  const heading = findPhraseMatch(text, 'a. flow graph');
  if (!heading) return -1;

  const description = findPhraseMatch(text, flowGraphDescription, heading.end);
  return description ? description.end : -1;
}

function getLoopTestingEnd(text) {
  const description = findPhraseMatch(text, loopTestingDescription);
  if (!description) return -1;

  const simpleLoops = findPhraseMatch(text, 'simple loops', description.end);
  if (!simpleLoops) return -1;

  const endingMatches = loopTestingEndings
    .map((ending) => findPhraseMatch(text, ending, simpleLoops.end)?.end)
    .filter((end) => end !== undefined);

  return endingMatches.length ? Math.min(...endingMatches) : -1;
}

function getTwoTestingApproachesEnd(text) {
  const lowerCaseText = text.toLocaleLowerCase('id');
  const heading = twoTestingApproachesDetails[0].toLocaleLowerCase('id');
  const headingIndex = lowerCaseText.indexOf(heading);
  if (headingIndex < 0) return -1;

  let cursor = headingIndex + heading.length;
  for (const detail of twoTestingApproachesDetails.slice(1)) {
    const detailIndex = lowerCaseText.indexOf(detail.toLocaleLowerCase('id'), cursor);
    if (detailIndex < 0) return -1;
    cursor = detailIndex + detail.length;
  }

  return cursor;
}

function getDeveloperItgRelationshipEnd(text) {
  const phrase = 'Ilustrasi hubungan pengembang dan ITG:';
  const index = text.toLocaleLowerCase('id').indexOf(phrase.toLocaleLowerCase('id'));
  return index < 0 ? -1 : index + phrase.length;
}

function getBlockIndex(blocks, sectionHeading, getEnd) {
  let text = sectionHeading || '';

  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index];
    if (
      (block?.type === 'heading' || block?.type === 'paragraph') &&
      typeof block.text === 'string'
    ) {
      text += `\n${block.text}`;
    } else if (block?.type === 'list' && Array.isArray(block.items)) {
      text += `\n${block.items.join('\n')}`;
    }

    if (getEnd(text) >= 0) return index;
  }

  return -1;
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

function MaterialBlockWithFlowGraphImage({ block }) {
  if (block?.type !== 'paragraph' || typeof block.text !== 'string') {
    return <MaterialBlock block={block} />;
  }

  const sentence = findPhraseMatch(block.text, flowGraphDescription);
  if (!sentence) return <MaterialBlock block={block} />;

  const beforeImage = block.text.slice(0, sentence.end).trim();
  const afterImage = block.text.slice(sentence.end).trim();

  return (
    <>
      {beforeImage && <p>{beforeImage}</p>}
      <MaterialImage block={flowGraphImage} />
      {afterImage && <p>{afterImage}</p>}
    </>
  );
}

function renderPlainText(content) {
  const insertions = [
    { end: getFlowGraphEnd(content), image: flowGraphImage },
    { end: getLoopTestingEnd(content), image: loopTestingImage },
    { end: getTwoTestingApproachesEnd(content), image: twoTestingApproachesImage },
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

function normalizeHeading(text) {
  return String(text || '')
    .replace(/^\s*#{1,6}\s*/, '')
    .replace(/^\*+|\*+$/g, '')
    .trim()
    .toLocaleLowerCase('id');
}

export default function Module11({ content, submaterialTitle }) {
  const sections = getMaterialSections(content);

  if (!sections) {
    return typeof content === 'string' ? renderPlainText(content) : null;
  }

  return (
    <div className="materials-content-sections">
      {sections.map((section, index) => {
        const flowGraphBlockIndex = getBlockIndex(
          section.blocks,
          section.heading,
          getFlowGraphEnd
        );
        const loopTestingBlockIndex = getBlockIndex(
          section.blocks,
          section.heading,
          getLoopTestingEnd
        );
        const twoTestingApproachesBlockIndex = getBlockIndex(
          section.blocks,
          section.heading,
          getTwoTestingApproachesEnd
        );
        const developerItgRelationshipBlockIndex = getBlockIndex(
          section.blocks,
          section.heading,
          getDeveloperItgRelationshipEnd
        );
        const existingImageUrls = section.blocks
          .filter((block) => block?.type === 'image')
          .map((block) => block.url);

        return (
          <section
            className="materials-content-section"
            key={`${section.sectionNumber || index}-${index}`}
          >
            {(!section.heading ||
              normalizeHeading(section.heading) !== normalizeHeading(submaterialTitle)) && (
              <h3>{section.heading || `Bagian ${section.sectionNumber || index + 1}`}</h3>
            )}
            <div className="materials-content-blocks">
              {section.blocks.map((block, blockIndex) => (
                <Fragment key={`${block?.type || 'block'}-${blockIndex}`}>
                  {blockIndex === flowGraphBlockIndex &&
                  !existingImageUrls.includes(flowGraphImage.url) ? (
                    <MaterialBlockWithFlowGraphImage block={block} />
                  ) : (
                    <MaterialBlock block={block} />
                  )}
                  {blockIndex === loopTestingBlockIndex &&
                    !existingImageUrls.includes(loopTestingImage.url) && (
                      <MaterialImage block={loopTestingImage} />
                    )}
                  {blockIndex === twoTestingApproachesBlockIndex &&
                    !existingImageUrls.includes(twoTestingApproachesImage.url) && (
                      <MaterialImage block={twoTestingApproachesImage} />
                    )}
                  {blockIndex === developerItgRelationshipBlockIndex &&
                    !existingImageUrls.includes(developerItgRelationshipImage.url) && (
                      <MaterialImage block={developerItgRelationshipImage} />
                    )}
                </Fragment>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
