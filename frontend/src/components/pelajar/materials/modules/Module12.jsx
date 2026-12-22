import { Fragment, useState } from 'react';
import { getMaterialSections } from '../parseMaterialSections.js';

const imageRules = [
  {
    image: {
      url: '/images/materi/black-white-box-testing-comparison.jpeg',
      caption: 'Perbandingan fokus Black-Box Testing dan White-Box Testing.',
    },
    phrases: ['Perbandingan dua pendekatan pengujian'],
  },
  {
    image: {
      url: '/images/materi/marketplace-integration-components.jpeg',
      caption: 'Alur integrasi komponen Cart, Payment, dan Order pada marketplace.',
    },
    phrases: [
      'Contoh pada aplikasi marketplace:',
      'Misalnya, aplikasi memiliki tiga komponen yang saling berhubungan:',
    ],
  },
  {
    image: {
      url: '/images/materi/big-bang-integration.jpeg',
      caption: 'Ilustrasi pendekatan Big Bang Integration.',
    },
    phrases: [
      'Big Bang Integration (Nonincremental)',
      'Big Bang Integration merupakan pendekatan integrasi dengan menggabungkan seluruh komponen terlebih dahulu, kemudian menguji keseluruhan program sekaligus.',
    ],
  },
  {
    image: {
      url: '/images/materi/incremental-integration-testing.jpeg',
      caption: 'Ilustrasi pengujian integrasi secara bertahap.',
    },
    phrases: [
      'incremental integration',
      'Incremental Integration merupakan pendekatan yang membangun dan menguji program secara bertahap dalam bagian-bagian kecil.',
    ],
  },
  {
    image: {
      url: '/images/materi/top-down-integration.jpeg',
      caption: 'Ilustrasi integrasi Top-Down dengan penggantian stub secara bertahap.',
    },
    phrases: [
      'Top-Down Integration',
      'Top-Down Integration adalah strategi integrasi yang dimulai dari modul utama (main control module), kemudian bergerak ke modul-modul di bawahnya dalam hierarki kontrol program.',
      'Pengujian dimulai dari bagian atas struktur program dan dilanjutkan ke bagian yang lebih rendah.',
    ],
    includeSectionHeading: true,
  },
  {
    image: {
      url: '/images/materi/bottom-up-integration.jpeg',
      caption: 'Ilustrasi integrasi Bottom-Up dengan penggabungan komponen dari bawah ke atas.',
    },
    phrases: [
      'Bottom-Up Integration',
      'Bottom-Up Integration merupakan strategi integrasi yang dimulai dari komponen paling bawah atau komponen paling dasar (atomic modules) dalam struktur program, kemudian bergerak ke tingkat yang lebih tinggi.',
      'Berbeda dengan Top-Down Integration, pendekatan ini menguji komponen dasar terlebih dahulu sebelum menggabungkannya dengan komponen utama.',
    ],
    includeSectionHeading: true,
  },
  {
    image: {
      url: '/images/materi/continuous-integration.jpeg',
      caption: 'Alur Continuous Integration dari perubahan kode hingga proses build dan pengujian.',
    },
    phrases: [
      'Continuous Integration',
      'Continuous Integration (CI) merupakan praktik mengintegrasikan perubahan kode secara berkala ke dalam satu lingkungan atau basis kode bersama, disertai proses pembangunan dan pengujian.',
      'Tujuannya adalah agar masalah integrasi dapat diketahui lebih awal, bukan menunggu sampai seluruh pengembangan selesai.',
    ],
    includeSectionHeading: true,
  },
  {
    image: {
      url: '/images/materi/smoke-testing.jpeg',
      caption: 'Contoh skenario pengujian Smoke Testing pada fitur utama aplikasi.',
    },
    phrases: [
      'Smoke Testing',
      'Smoke Testing merupakan pengujian awal untuk memastikan bahwa build perangkat lunak memiliki kestabilan dasar dan fungsi-fungsi pentingnya dapat berjalan.',
      'Tujuannya adalah menemukan masalah serius sejak awal sebelum tim melanjutkan pengujian yang lebih mendalam.',
    ],
    includeSectionHeading: true,
  },
  {
    image: {
      url: '/images/materi/regression-testing.jpeg',
      caption: 'Berbagai perubahan pada sistem menjadi pemicu untuk menjalankan regression test.',
    },
    phrases: [
      'Regression Testing',
      'Regression Testing adalah proses menjalankan kembali sekumpulan test case yang telah dipilih setelah terjadi perubahan pada sistem.',
      'Tujuannya adalah memastikan bahwa perubahan yang dilakukan tidak menyebabkan perilaku yang tidak diinginkan atau menimbulkan kesalahan tambahan.',
    ],
    includeSectionHeading: true,
  },
  {
    image: {
      url: '/images/materi/thread-based-testing.jpeg',
      caption: 'Urutan interaksi kelas saat aktivitas checkout pada aplikasi marketplace.',
    },
    phrases: [
      'Ketika pengguna melakukan checkout, kelas-kelas tersebut harus bekerja sama untuk menyelesaikan satu aktivitas.',
    ],
  },
  {
    image: {
      url: '/images/materi/oo-integration-testing-overview.png',
      caption: 'Gambaran strategi pengujian integrasi pada sistem berorientasi objek.',
    },
    phrases: ['Urutan pengujiannya dapat digambarkan sebagai berikut:'],
  },
  {
    image: {
      url: '/images/materi/cluster-testing.jpeg',
      caption: 'Contoh cluster kelas yang berkolaborasi pada fitur keranjang belanja.',
    },
    phrases: [
      'Ketiga kelas tersebut diuji bersama untuk memastikan bahwa informasi produk dan total belanja dapat diteruskan dengan benar hingga proses pembayaran.',
    ],
  },
  {
    image: {
      url: '/images/materi/scenario-based-testing.jpeg',
      caption: 'Alur aktivitas pengguna saat membeli produk melalui marketplace.',
    },
    phrases: [
      'Sistem menampilkan informasi pesanan kepada pengguna.',
    ],
    appendToList: true,
  },
  {
    image: {
      url: '/images/materi/collaborative-coding-design-workspace.png',
      caption: 'Dua pengembang berkolaborasi dalam proses coding dan desain.',
    },
    phrases: ['PairTesting'],
    sectionHeading: 'Testing Patterns',
  },
  {
    image: {
      url: '/images/materi/abap-unit-test-injection-flowchart.png',
      caption: 'Alur injeksi test-friendly code untuk pengujian unit.',
    },
    phrases: ['SeparateTestInterface'],
    sectionHeading: 'Testing Patterns',
  },
  {
    image: {
      url: '/images/materi/ux-design-workflow-at-work.png',
      caption: 'Ilustrasi alur kerja perancangan UX pada aplikasi.',
    },
    phrases: ['Scenario Testing'],
    sectionHeading: 'Testing Patterns',
  },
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

function findSequenceEnd(text, phrases) {
  let cursor = 0;

  for (const phrase of phrases) {
    const match = findPhraseMatch(text, phrase, cursor);
    if (!match) return -1;
    cursor = match.end;
  }

  return cursor;
}

function getRuleBlockIndex(blocks, heading, rule) {
  let text = rule.includeSectionHeading ? heading || '' : '';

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

    if (findSequenceEnd(text, rule.phrases) >= 0) return index;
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

function normalizeHeading(text) {
  return String(text || '')
    .replace(/^\s*#{1,6}\s*/, '')
    .replace(/^\*+|\*+$/g, '')
    .trim()
    .toLocaleLowerCase('id');
}

function MaterialBlockWithImage({ block, rule }) {
  if (!rule) return <MaterialBlock block={block} />;

  if (block?.type === 'heading') {
    return (
      <>
        <MaterialBlock block={block} />
        <MaterialImage block={rule.image} />
      </>
    );
  }

  if (rule.appendToList && block?.type === 'list' && Array.isArray(block.items)) {
    const containsConclusion = block.items.some(
      (item) =>
        typeof item === 'string' &&
        item.toLocaleLowerCase('id').includes(
          rule.phrases[rule.phrases.length - 1].toLocaleLowerCase('id')
        )
    );
    if (containsConclusion) {
      return (
        <>
          <MaterialBlock block={block} />
          <MaterialImage block={rule.image} />
        </>
      );
    }
  }

  if (block?.type !== 'paragraph' || typeof block.text !== 'string') {
    return <MaterialBlock block={block} />;
  }

  const marker = rule.phrases[rule.phrases.length - 1];
  const markerMatch = findPhraseMatch(block.text, marker);
  if (!markerMatch) return <MaterialBlock block={block} />;

  const markerEnd = markerMatch.end;
  const beforeImage = block.text.slice(0, markerEnd).trim();
  const afterImage = block.text.slice(markerEnd).trim();

  return (
    <>
      {beforeImage && <p>{beforeImage}</p>}
      <MaterialImage block={rule.image} />
      {afterImage && <p>{afterImage}</p>}
    </>
  );
}

function renderPlainText(content) {
  const insertions = imageRules
    .map((rule) => ({
      end: findSequenceEnd(content, rule.phrases),
      image: rule.image,
    }))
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

export default function Module12({ content, submaterialTitle }) {
  const sections = getMaterialSections(content);

  if (!sections) {
    return typeof content === 'string' ? renderPlainText(content) : null;
  }

  return (
    <div className="materials-content-sections">
      {sections.map((section, index) => {
        const existingImageUrls = new Set(
          section.blocks
            .filter((block) => block?.type === 'image')
            .map((block) => block.url)
        );
        const sectionImages = imageRules.filter(
          (rule) =>
            rule.renderAtSectionStart &&
            normalizeHeading(rule.sectionHeading) === normalizeHeading(section.heading) &&
            !existingImageUrls.has(rule.image.url)
        );
        const ruleIndexes = imageRules.map((rule) => {
          if (
            rule.sectionHeading &&
            normalizeHeading(rule.sectionHeading) !== normalizeHeading(section.heading)
          ) {
            return -1;
          }
          if (rule.renderAtSectionStart) return -1;
          return getRuleBlockIndex(section.blocks, section.heading, rule);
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
              {sectionImages.map((rule) => (
                <MaterialImage key={rule.image.url} block={rule.image} />
              ))}
              {section.blocks.map((block, blockIndex) => {
                const ruleIndex = ruleIndexes.findIndex(
                  (matchedIndex, index) =>
                    matchedIndex === blockIndex &&
                    !existingImageUrls.has(imageRules[index].image.url)
                );
                const rule = ruleIndex < 0 ? null : imageRules[ruleIndex];

                return (
                  <Fragment key={`${block?.type || 'block'}-${blockIndex}`}>
                    <MaterialBlockWithImage block={block} rule={rule} />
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
