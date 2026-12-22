import { Fragment, useState } from 'react';
import { getMaterialSections } from '../parseMaterialSections.js';

const module2ImageRules = [
  {
    url: '/images/materi/agility-cost-of-change.jpeg',
    caption: 'Perbandingan biaya perubahan dalam pendekatan tradisional dan agile.',
    marker: /Pendekatan\s+agile\s+berusaha\s+mengurangi\s+peningkatan\s+biaya\s+perubahan\s+melalui\s+pengembangan\s+bertahap,\s+umpan\s+balik\s+pelanggan,\s+pengujian\s+berkelanjutan,\s+dan\s+praktik\s+seperti\s+pair\s+programming\.?/i,
    managedFlag: 'module2AgilityCostImageManaged',
  },
  {
    url: '/images/materi/scrum-framework.png',
    caption: 'Kerangka kerja Scrum dalam pengembangan agile.',
    marker: /#{0,6}\s*4\.\s*Scrum\b/i,
    matchesHeading: (heading) => /#{0,6}\s*4\.\s*Scrum\b/i.test(heading || ''),
    afterHeading: true,
    managedFlag: 'module2ScrumFrameworkImageManaged',
  },
  {
    url: '/images/materi/xp-principles.png',
    caption: 'Praktik-praktik utama Extreme Programming (XP).',
    marker: /Acceptance\s+Testing:\s*pengujian\s+berdasarkan\s+kriteria\s+penerimaan\s+yang\s+ditentukan\s+pelanggan\.?/i,
    managedFlag: 'module2XpPrinciplesImageManaged',
  },
  {
    url: '/images/materi/kanban-board.jpeg',
    caption: 'Papan Kanban untuk memvisualisasikan alur pekerjaan tim.',
    marker: /Kanban\s+membantu\s+tim\s+mengetahui\s+pekerjaan\s+yang\s+sedang\s+berlangsung,\s+pekerjaan\s+yang\s+terhambat,\s+dan\s+pekerjaan\s+yang\s+perlu\s+diprioritaskan\.?/i,
    managedFlag: 'module2KanbanBoardImageManaged',
  },
  {
    url: '/images/materi/devops-lifecycle.png',
    caption: 'Siklus hidup DevOps dari perencanaan hingga pemantauan.',
    marker: /DevOps\s+membantu\s+mempercepat\s+proses\s+penyampaian\s+perangkat\s+lunak\s+dan\s+meningkatkan\s+pemantauan\s+setelah\s+sistem\s+digunakan\.?/i,
    managedFlag: 'module2DevopsLifecycleImageManaged',
  },
  {
    url: '/images/materi/requirements-definition-user-story.jpeg',
    caption: 'Requirements definition melalui user story.',
    marker: /#{0,6}\s*8\.\s*Requirements\s+Definition\b/i,
    matchesHeading: (heading) => /#{0,6}\s*8\.\s*Requirements\s+Definition\b/i.test(heading || ''),
    afterHeading: true,
    topicOrderIndex: 2,
    managedFlag: 'module2RequirementsDefinitionImageManaged',
  },
  {
    url: '/images/materi/prototyping-lifecycle.jpeg',
    caption: 'Siklus hidup pengembangan dan evaluasi prototype.',
    marker: /Setelah\s+antarmuka\s+disepakati,\s+tim\s+dapat\s+membuat\s+prototype\s+yang\s+memiliki\s+input\s+dan\s+output,\s+mengembangkan\s+algoritma,\s+lalu\s+menguji\s+fungsinya\.?/i,
    topicOrderIndex: 2,
    managedFlag: 'module2PrototypingLifecycleImageManaged',
  },
  {
    url: '/images/materi/prototype-evaluation.png',
    caption: 'Tahapan evaluasi prototype.',
    marker: /#{0,6}\s*12\.\s*Prototype\s+Evaluation\b/i,
    matchesHeading: (heading) => /#{0,6}\s*12\.\s*Prototype\s+Evaluation\b/i.test(heading || ''),
    afterHeading: true,
    topicOrderIndex: 2,
    managedFlag: 'module2PrototypeEvaluationImageManaged',
  },
  {
    url: '/images/materi/go-no-go-decision.jpeg',
    caption: 'Faktor-faktor dalam keputusan go/no-go prototype.',
    marker: /Keputusan\s+tersebut\s+perlu\s+mempertimbangkan\s+kualitas\s+prototype,\s+estimasi\s+waktu\s+dan\s+biaya,\s+risiko,\s+serta\s+komitmen\s+stakeholder\.?/i,
    topicOrderIndex: 2,
    managedFlag: 'module2GoNoGoDecisionImageManaged',
  },
  {
    url: '/images/materi/recommended-process-model-summary.jpeg',
    caption: 'Ringkasan recommended software process model.',
    marker: /#{0,6}\s*17\.\s*Ringkasan\s+Recommended\s+Software\s+Process\s+Model\b/i,
    matchesHeading: (heading) => /#{0,6}\s*17\.\s*Ringkasan\s+Recommended\s+Software\s+Process\s+Model\b/i.test(heading || ''),
    afterHeading: true,
    topicOrderIndex: 2,
    managedFlag: 'module2RecommendedProcessSummaryImageManaged',
  },
];

function getMarkerEnd(text, rule) {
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

function normalizeHeading(text) {
  return String(text || '')
    .replace(/^\s*#{1,6}\s*/, '')
    .replace(/^\*+|\*+$/g, '')
    .trim()
    .toLocaleLowerCase('id');
}

function findRuleBlockIndex(blocks, rule, sectionHeading) {
  let text = sectionHeading || '';

  for (let index = 0; index < blocks.length; index += 1) {
    const blockText = getBlockText(blocks[index]);
    if (blockText) text += `\n${blockText}`;
    if (getMarkerEnd(text, rule) >= 0) return index;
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

function renderImage(rule, key) {
  return (
    <MaterialImage
      key={key}
      block={{ url: rule.url, caption: rule.caption }}
    />
  );
}

export default function Module2({
  content,
  submaterialOrderIndex,
  submaterialTitle,
}) {
  const topicImages = module2ImageRules.filter(
    (rule) =>
      !rule.topicOrderIndex ||
      Number(rule.topicOrderIndex) === Number(submaterialOrderIndex)
  );
  const sections = getMaterialSections(content);

  if (!sections) {
    if (typeof content !== 'string') return null;

    const insertions = topicImages
      .map((rule) => ({ rule, end: getMarkerEnd(content, rule) }))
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
  const fallbackRules = topicImages.filter(
    (rule) => !managedFlags[rule.managedFlag] && !existingImageUrls.has(rule.url)
  );

  return (
    <div className="materials-content-sections">
      {sections.map((section, index) => {
        const sectionImages = [];
        const blockImages = new Map();
        const firstTextBlockIndex = section.blocks.findIndex(
          (block) =>
            ['heading', 'paragraph'].includes(block?.type) &&
            typeof block.text === 'string' &&
            block.text.trim()
        );
        const duplicateHeadingBlockIndex =
          firstTextBlockIndex >= 0 &&
          normalizeHeading(getBlockText(section.blocks[firstTextBlockIndex])) ===
            normalizeHeading(section.heading)
            ? firstTextBlockIndex
            : -1;

        fallbackRules.forEach((rule) => {
          if (rule.matchesHeading?.(section.heading)) {
            sectionImages.push(rule);
            return;
          }

          const blockIndex = findRuleBlockIndex(section.blocks, rule, section.heading);
          if (blockIndex < 0) return;

          const images = blockImages.get(blockIndex) || [];
          images.push(rule);
          blockImages.set(blockIndex, images);
        });

        return (
          <section
            className="materials-content-section"
            key={`${section.sectionNumber || index}-${index}`}
          >
            {(!section.heading ||
              normalizeHeading(section.heading) !== normalizeHeading(submaterialTitle)) && (
              <h3>{section.heading || `Bagian ${section.sectionNumber || index + 1}`}</h3>
            )}
            {sectionImages.map((rule) => renderImage(rule, rule.url))}
            <div className="materials-content-blocks">
              {section.blocks.map((block, blockIndex) => (
                duplicateHeadingBlockIndex === blockIndex ? null : (
                  <Fragment key={`${block?.type || 'block'}-${blockIndex}`}>
                    <MaterialBlock block={block} />
                    {(blockImages.get(blockIndex) || []).map((rule) =>
                      renderImage(rule, rule.url)
                    )}
                  </Fragment>
                )
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
