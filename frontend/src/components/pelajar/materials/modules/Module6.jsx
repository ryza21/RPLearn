import { Fragment, useState } from 'react';
import { getMaterialSections } from '../parseMaterialSections.js';

const bookstoreUxJourneyDetails = [
  'Ketika pengguna membeli buku melalui aplikasi toko buku, pengalaman pengguna mencakup:',
  'Kemudahan mencari buku.',
  'Kemudahan membaca informasi produk.',
  'Kemudahan menambahkan buku ke keranjang.',
  'Kemudahan melakukan pembayaran.',
  'Kejelasan informasi status pesanan.',
  'Aplikasi yang memiliki fitur lengkap belum tentu memiliki UX yang baik apabila pengguna kesulitan menggunakannya.',
];
const uxFiveElementsDetails =
  'Chapter 12 menggunakan pendekatan Jesse James Garrett yang membagi UX menjadi lima elemen.';
const uiDesignPatternImages = [
  {
    url: '/images/materi/ui-pattern-date-filter.jpeg',
    caption: 'Contoh kontrol filter rentang tanggal pada dashboard.',
  },
  {
    url: '/images/materi/ui-pattern-search-overlay.jpeg',
    caption: 'Contoh pola pencarian produk pada antarmuka toko.',
  },
  {
    url: '/images/materi/ui-pattern-navigation-header.jpeg',
    caption: 'Contoh pola navigasi, breadcrumb, tab, dan header.',
  },
];
const uiDesignPatternEnd = 'Tab untuk mengelompokkan konten.';
const uxPurchaseFlowDetails =
  'Sementara itu, dari sisi UX, kita merancang bagaimana pengguna menjalankan proses pembelian.';
const shoppingCartComponentDetails =
  'Pada tahap Component-Level Design, setiap komponen tersebut dirinci. Contohnya, komponen Shopping Cart memiliki operasi untuk menambahkan produk, menghapus produk, mengubah jumlah barang, dan menghitung total harga.';
const dependencyInversionExampleDetails =
  'Order Management tidak perlu bergantung langsung pada implementasi pembayaran tertentu seperti BankTransfer atau EWallet. Order Management cukup bergantung pada interface PaymentService.';

function findPhraseEnd(text, phrase, caseSensitive = false) {
  const pattern = phrase
    .trim()
    .split(/\s+/)
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('\\s+');
  const match = new RegExp(pattern, caseSensitive ? '' : 'i').exec(text);
  return match ? match.index + match[0].length : -1;
}

function findSequenceEnd(text, heading, details, caseSensitive = false) {
  let cursor = findPhraseEnd(text, heading, caseSensitive);
  if (cursor < 0) return -1;

  for (const detail of details) {
    const detailEnd = findPhraseEnd(text.slice(cursor), detail, caseSensitive);
    if (detailEnd < 0) return -1;
    cursor += detailEnd;
  }

  return cursor;
}

const module6ImageRules = [
  {
    images: [{
      url: '/images/materi/bookstore-ux-journey.jpeg',
      caption: 'Contoh pengalaman pengguna saat berbelanja melalui aplikasi.',
    }],
    findEnd: (text) =>
      findSequenceEnd(
        text,
        bookstoreUxJourneyDetails[0],
        bookstoreUxJourneyDetails.slice(1)
      ),
  },
  {
    images: [{
      url: '/images/materi/ux-five-elements.jpeg',
      caption: 'Lima bidang UX menurut pendekatan Jesse James Garrett.',
    }],
    findEnd: (text) =>
      findSequenceEnd(
        text,
        'lima elemen user experience design',
        [uxFiveElementsDetails]
      ),
  },
  {
    images: uiDesignPatternImages,
    findEnd: (text) => findPhraseEnd(text, uiDesignPatternEnd),
  },
  {
    images: [{
      url: '/images/materi/ux-purchase-flow.jpeg',
      caption: 'Contoh rancangan pengalaman pengguna dalam proses pembelian buku.',
    }],
    findEnd: (text) => findPhraseEnd(text, uxPurchaseFlowDetails),
    includeSectionHeading: false,
  },
  {
    images: [{
      url: '/images/materi/shopping-cart-component-design.jpeg',
      caption: 'Struktur subsistem dan komponen pada aplikasi belanja daring.',
    }],
    findEnd: (text) => findPhraseEnd(text, shoppingCartComponentDetails),
    includeSectionHeading: false,
  },
  {
    images: [{
      url: '/images/materi/dependency-inversion-principle.jpeg',
      caption: 'Penerapan Dependency Inversion Principle melalui interface PaymentService.',
    }],
    findEnd: (text) => findPhraseEnd(text, dependencyInversionExampleDetails),
    includeSectionHeading: false,
  },
];

function findBlockAnchor(blocks, rule, sectionHeading) {
  let text = rule.includeSectionHeading === false ? '' : sectionHeading || '';

  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index];
    let blockText = '';
    if (
      (block?.type === 'heading' || block?.type === 'paragraph') &&
      typeof block.text === 'string'
    ) {
      blockText = block.text;
    } else if (block?.type === 'list' && Array.isArray(block.items)) {
      blockText = block.items.join('\n');
    }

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

function renderRuleImages(rule, key, existingUrls = new Set()) {
  return (
    <Fragment key={key}>
      {rule.images
        .filter((image) => !existingUrls.has(image.url))
        .map((image) => <MaterialImage key={image.url} block={image} />)}
    </Fragment>
  );
}

function renderBlockWithImages(block, images, key, existingUrls) {
  if (block?.type === 'paragraph' && typeof block.text === 'string' && images.length) {
    const parts = [];
    let textStart = 0;
    const sortedImages = [...images].sort(
      (first, second) => first.blockOffset - second.blockOffset
    );

    sortedImages.forEach(({ rule, blockOffset }, index) => {
      const text = block.text.slice(textStart, blockOffset).trim();
      if (text) parts.push(<p key={`text-${index}`}>{text}</p>);
      parts.push(renderRuleImages(rule, `${key}-image-${index}`, existingUrls));
      textStart = blockOffset;
    });

    const remainingText = block.text.slice(textStart).trim();
    if (remainingText) parts.push(<p key="text-after">{remainingText}</p>);

    return <Fragment key={key}>{parts}</Fragment>;
  }

  return (
    <Fragment key={key}>
      <MaterialBlock block={block} />
      {images.map(({ rule }, index) =>
        renderRuleImages(rule, `${key}-image-${index}`, existingUrls)
      )}
    </Fragment>
  );
}

function normalizeHeading(text) {
  return String(text || '')
    .replace(/^\s*#{1,6}\s*/, '')
    .replace(/^\*+|\*+$/g, '')
    .trim()
    .toLocaleLowerCase('id');
}

export default function Module6({ content, submaterialTitle }) {
  const sections = getMaterialSections(content);

  if (!sections) {
    if (typeof content !== 'string') return null;

    const insertions = module6ImageRules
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
            : renderRuleImages(part.rule, part.key)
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
        const blockImages = new Map();

        module6ImageRules.forEach((rule) => {
          if (rule.images.every((image) => existingImageUrls.has(image.url))) return;

          const anchor = findBlockAnchor(section.blocks, rule, section.heading);
          if (!anchor) return;

          const rules = blockImages.get(anchor.blockIndex) || [];
          rules.push({ rule, blockOffset: anchor.blockOffset });
          blockImages.set(anchor.blockIndex, rules);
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
            <div className="materials-content-blocks">
              {section.blocks.map((block, blockIndex) => (
                renderBlockWithImages(
                  block,
                  blockImages.get(blockIndex) || [],
                  `${block?.type || 'block'}-${blockIndex}`,
                  existingImageUrls
                )
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
