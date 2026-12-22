import { Fragment, useState } from 'react';
import { getMaterialSections } from '../parseMaterialSections.js';

const designExampleDetails = [
  'Penjelasan',
  'Contoh',
  'Data/Class Design',
  'Menentukan struktur data dan kelas yang dibutuhkan',
  'Tabel User, Buku, Pesanan',
  'Architectural Design',
  'Menentukan struktur utama dan hubungan komponen sistem',
  'Frontend, Backend, Database',
  'Interface Design',
  'Menentukan komunikasi antara pengguna, sistem, dan komponen lain',
  'Halaman login, REST API',
  'Component-Level Design',
  'Menentukan detail internal dan prosedur setiap komponen',
  'Algoritma login dan perhitungan total',
];
const designProcessDetails = [
  'Menentukan gambaran umum sistem.',
  'Menentukan struktur arsitektur.',
  'Menentukan struktur data dan kelas.',
  'Merancang antarmuka.',
  'Merancang detail komponen.',
  'Melakukan peninjauan dan perbaikan.',
];
const dataCenteredArchitectureDetails = [
  'Arsitektur yang menempatkan penyimpanan data sebagai pusat sistem.',
  'Komponen lain mengakses repository atau database untuk membaca maupun mengubah data.',
];
const dataFlowArchitectureDetails = [
  'Arsitektur yang mengolah data melalui serangkaian komponen hingga menghasilkan keluaran.',
  'Salah satu bentuknya adalah Pipe-and-Filter.',
  'Filter: komponen yang memproses data.',
  'Pipe: jalur yang mengirimkan data antarkomponen.',
];
const remoteProcedureCallDetails =
  'Remote Procedure Call (RPC): pemanggilan prosedur dilakukan pada komponen yang tersebar di beberapa komputer melalui jaringan.';
const layeredArchitectureDetails =
  'Layered Architecture adalah arsitektur yang membagi sistem menjadi beberapa lapisan berdasarkan tanggung jawabnya.';
const mvcArchitectureDetails = [
  'MVC merupakan pola arsitektur yang memisahkan sistem menjadi tiga bagian:',
  'Model: mengelola data dan logika yang berkaitan dengan data.',
  'View: menampilkan informasi kepada pengguna.',
  'Controller: menerima input pengguna dan mengatur alur interaksi antara Model dan View.',
];
const dependencyInversionDetails = [
  'DIP menyatakan bahwa modul tingkat tinggi tidak seharusnya bergantung langsung pada modul tingkat rendah. Keduanya sebaiknya bergantung pada abstraksi.',
  'Contoh:',
  'Order Management tidak perlu bergantung langsung pada implementasi pembayaran tertentu seperti BankTransfer atau EWallet. Order Management cukup bergantung pada interface PaymentService.',
];

const module5ImageRules = [
  {
    url: '/images/materi/analysis-to-design.jpeg',
    caption: 'Hubungan elemen analisis dan desain pada aplikasi toko buku.',
    findEnd: (text) =>
      findSequenceEnd(text, 'Elemen desain', designExampleDetails, false),
    includeSectionHeading: false,
  },
  {
    url: '/images/materi/system-design-process.jpeg',
    caption: 'Tahapan proses perancangan sistem perangkat lunak.',
    findEnd: (text) =>
      findSequenceEnd(text, 'Contoh tahapan:', designProcessDetails, false),
  },
  {
    url: '/images/materi/data-centered-architecture.png',
    caption: 'Arsitektur Data-Centered dengan data store sebagai pusat sistem.',
    findEnd: (text) =>
      findSequenceEnd(
        text,
        'A. Data-Centered Architecture',
        dataCenteredArchitectureDetails,
        false
      ),
  },
  {
    url: '/images/materi/data-flow-architecture.jpeg',
    caption: 'Arsitektur Pipe-and-Filter yang mengalirkan data melalui beberapa filter.',
    findEnd: (text) =>
      findSequenceEnd(
        text,
        'B. Data-Flow Architecture',
        dataFlowArchitectureDetails,
        false
      ),
  },
  {
    url: '/images/materi/main-program-subprogram.jpeg',
    caption: 'Struktur pemanggilan main program dan subprogram.',
    findEnd: (text) =>
      findSequenceEnd(
        text,
        remoteProcedureCallDetails,
        [],
        false
      ),
  },
  {
    url: '/images/materi/layered-architecture.jpeg',
    caption: 'Lapisan pada arsitektur perangkat lunak.',
    findEnd: (text) =>
      findSequenceEnd(
        text,
        'e. layered architecture',
        [layeredArchitectureDetails, 'Contoh umum:'],
        false
      ),
  },
  {
    url: '/images/materi/model-view-controller.jpeg',
    caption: 'Hubungan Model, View, dan Controller dalam pola MVC.',
    findEnd: (text) =>
      findSequenceEnd(
        text,
        'f. model-view-controller (mvc)',
        mvcArchitectureDetails,
        false
      ),
  },
  {
    url: '/images/materi/architecture-overview.jpeg',
    caption: 'Gambaran arsitektur perangkat lunak berlapis layanan.',
    findEnd: (text) =>
      findSequenceEnd(text, '3. Rancangan arsitektur', [], false),
    isSectionHeading: (heading) =>
      typeof heading === 'string' &&
      heading.replace(/^#+\s*/, '').trim().toLocaleLowerCase('id') === '3. rancangan arsitektur',
    includeSectionHeading: false,
  },
  {
    url: '/images/materi/dependency-inversion-principle.jpeg',
    caption: 'Ringkasan prinsip SOLID, termasuk Dependency Inversion Principle.',
    findEnd: (text) =>
      findSequenceEnd(
        text,
        'd. dependency inversion principle (dip)',
        dependencyInversionDetails,
        false
      ),
  },
];

function findSequenceEnd(text, heading, details, caseSensitive = true) {
  const findPhraseEnd = (phrase, start) => {
    const pattern = phrase
      .trim()
      .split(/\s+/)
      .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('\\s+');
    const match = new RegExp(pattern, caseSensitive ? '' : 'i').exec(text.slice(start));
    return match ? start + match.index + match[0].length : -1;
  };

  let cursor = findPhraseEnd(heading, 0);
  if (cursor < 0) return -1;

  for (const detail of details) {
    cursor = findPhraseEnd(detail, cursor);
    if (cursor < 0) return -1;
  }

  return cursor;
}

function getBlockSearchText(block) {
  if (
    (block?.type === 'heading' || block?.type === 'paragraph') &&
    typeof block.text === 'string'
  ) {
    return block.text;
  }
  if (block?.type === 'list' && Array.isArray(block.items)) {
    return block.items.join('\n');
  }
  if (
    block?.type === 'table' &&
    Array.isArray(block.headers) &&
    Array.isArray(block.rows)
  ) {
    const cells = [...block.headers, ...block.rows.filter(Array.isArray).flat()];
    return cells.filter((cell) => typeof cell === 'string').join('\n');
  }
  return '';
}

function findBlockAnchor(blocks, rule, sectionHeading) {
  let text = rule.includeSectionHeading === false ? '' : sectionHeading || '';

  for (let index = 0; index < blocks.length; index += 1) {
    const blockText = getBlockSearchText(blocks[index]);
    text += `\n${blockText}`;
    const end = rule.findEnd(text);
    if (end >= 0) {
      return {
        blockIndex: index,
        blockOffset: end - (text.length - blockText.length),
      };
    }
  }

  return null;
}

function renderBlockWithImages(block, images, key) {
  if (block?.type !== 'paragraph' || typeof block.text !== 'string') {
    return (
      <Fragment key={key}>
        <MaterialBlock block={block} />
        {images.map(({ rule }) => renderImage(rule, rule.url))}
      </Fragment>
    );
  }

  const sortedImages = [...images].sort(
    (first, second) => first.blockOffset - second.blockOffset
  );
  const parts = [];
  let textStart = 0;

  sortedImages.forEach(({ rule, blockOffset }, index) => {
    const text = block.text.slice(textStart, blockOffset).trim();
    if (text) parts.push(<p key={`text-${index}`}>{text}</p>);
    parts.push(renderImage(rule, rule.url));
    textStart = blockOffset;
  });

  const remainingText = block.text.slice(textStart).trim();
  if (remainingText) parts.push(<p key="text-after">{remainingText}</p>);

  return <Fragment key={key}>{parts}</Fragment>;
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

function normalizeHeading(text) {
  return String(text || '')
    .replace(/^\s*#{1,6}\s*/, '')
    .replace(/^\*+|\*+$/g, '')
    .trim()
    .toLocaleLowerCase('id');
}

export default function Module5({ content, submaterialTitle }) {
  const sections = getMaterialSections(content);

  if (!sections) {
    if (typeof content !== 'string') return null;

    const insertions = module5ImageRules
      .map((rule) => ({ rule, end: rule.findEnd(content) }))
      .filter((insertion) => insertion.end >= 0)
      .sort((first, second) => first.end - second.end);

    if (!insertions.length) {
      return <p className="materials-plain-text">{content}</p>;
    }

    const contentParts = [];
    let textStart = 0;
    insertions.forEach((insertion, index) => {
      const text = content.slice(textStart, insertion.end).trim();
      if (text) contentParts.push({ type: 'text', text, key: `text-${index}` });
      contentParts.push({ type: 'image', rule: insertion.rule, key: `image-${index}` });
      textStart = insertion.end;
    });
    const remainingText = content.slice(textStart).trim();
    if (remainingText) contentParts.push({ type: 'text', text: remainingText, key: 'text-after' });

    return (
      <>
        {contentParts.map((part) =>
          part.type === 'text'
            ? <p className="materials-plain-text" key={part.key}>{part.text}</p>
            : renderImage(part.rule, part.key)
        )}
      </>
    );
  }

  return (
    <div className="materials-content-sections">
      {sections.map((section, index) => {
        const existingImageUrls = new Set(
          section.blocks
            .filter((block) => block?.type === 'image')
            .map((block) => block.url)
        );
        const sectionImages = [];
        const blockImages = new Map();

        module5ImageRules.forEach((rule) => {
          if (existingImageUrls.has(rule.url)) return;

          if (rule.isSectionHeading?.(section.heading)) {
            sectionImages.push(rule);
            return;
          }

          const anchor = findBlockAnchor(section.blocks, rule, section.heading);
          if (!anchor) return;

          const images = blockImages.get(anchor.blockIndex) || [];
          images.push({ rule, blockOffset: anchor.blockOffset });
          blockImages.set(anchor.blockIndex, images);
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
                renderBlockWithImages(
                  block,
                  blockImages.get(blockIndex) || [],
                  `${block?.type || 'block'}-${blockIndex}`
                )
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
