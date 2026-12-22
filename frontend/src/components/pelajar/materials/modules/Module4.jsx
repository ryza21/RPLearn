import { Fragment, useState } from 'react';
import { getMaterialSections } from '../parseMaterialSections.js';

const dfdSentence = 'Salah satu diagram yang digunakan adalah Data Flow Diagram (DFD).';
const dfdImage = {
  url: '/images/materi/data-flow-diagram-dfd-order-process.png',
  caption: 'Contoh Data Flow Diagram (DFD) untuk proses pemesanan.',
};
const bookstoreActorsPhrase = 'Administrator: mengelola akun dan hak akses.';
const bookstoreActorsImage = {
  url: '/images/materi/bookstore-actors.png',
  caption: 'Aktor-aktor pada aplikasi toko buku.',
};
const useCaseEllipseImage = {
  url: '/images/materi/use-case-ellipse.jpeg',
  caption: 'Contoh use case berbentuk elips.',
};
const systemBoundaryImage = {
  url: '/images/materi/system-boundary-diagram.jpeg',
  caption: 'Batas sistem pada diagram use case.',
};
const useCaseIncludeImage = {
  url: '/images/materi/use-case-include-example.jpeg',
  caption: 'Contoh relasi <<include>> pada proses checkout.',
};
const useCaseExtendImage = {
  url: '/images/materi/use-case-extend-example.jpeg',
  caption: 'Contoh relasi <<extend>> pada proses checkout.',
};
const actorGeneralizationImage = {
  url: '/images/materi/actor-generalization.jpeg',
  caption: 'Generalisasi aktor Pengguna, Pelanggan, dan Pegawai.',
};
const bookstoreUseCaseDiagramImage = {
  url: '/images/materi/bookstore-use-case-diagram.jpeg',
  caption: 'Diagram use case aplikasi toko buku.',
};
const classObjectBookImage = {
  url: '/images/materi/class-object-book-example.png',
  caption: 'Contoh class Buku dan object Pemrograman Web.',
};
const classBlueprintChairImage = {
  url: '/images/materi/class-blueprint-chair.png',
  caption: 'Analogi class sebagai cetak biru dan object sebagai hasilnya.',
};
const classMethodsImage = {
  url: '/images/materi/class-methods-example.jpeg',
  caption: 'Contoh method atau operasi pada class Pelanggan.',
};
const customerOrderRelationshipImage = {
  url: '/images/materi/customer-order-relationship.jpeg',
  caption: 'Relasi satu pelanggan dengan banyak pesanan.',
};
const classAssociationImage = {
  url: '/images/materi/class-association-example.jpeg',
  caption: 'Contoh association antara class Pelanggan dan Pesanan.',
};
const aggregationImage = {
  url: '/images/materi/aggregation-example.jpeg',
  caption: 'Contoh hubungan aggregation antara toko dan buku.',
};
const compositionImage = {
  url: '/images/materi/composition-relationship.jpeg',
  caption: 'Contoh hubungan composition antara Pesanan dan DetailPesanan.',
};
const classGeneralizationImage = {
  url: '/images/materi/class-generalization-inheritance.jpeg',
  caption: 'Pewarisan class Pelanggan dan Pegawai dari class Pengguna.',
};
const bookstoreClassDiagramImage = {
  url: '/images/materi/bookstore-class-diagram.jpeg',
  caption: 'Class diagram aplikasi toko buku.',
};
const orderStateMachineImage = {
  url: '/images/materi/order-state-machine.jpeg',
  caption: 'Status-status pada siklus pesanan.',
};
const bookstoreActivityDiagramImage = {
  url: '/images/materi/bookstore-activity-diagram.png',
  caption: 'Alur aktivitas proses pembelian buku.',
};
const activityDiagramSymbolsImage = {
  url: '/images/materi/activity-diagram-symbols.jpeg',
  caption: 'Simbol-simbol utama pada Activity Diagram.',
};
const bookPurchaseActivityDiagramImage = {
  url: '/images/materi/book-purchase-activity-diagram.png',
  caption: 'Activity Diagram proses pembelian buku.',
};
const useCaseBookstoreOnlineImage = {
  url: '/images/materi/use-case-toko-buku-online.jpeg',
  caption: 'Use Case Diagram aplikasi toko buku online.',
};
const classDiagramImage = {
  url: '/images/materi/class-diagram.jpeg',
  caption: 'Contoh Class Diagram.',
};
const stateMachineDiagramImage = {
  url: '/images/materi/state-machine-diagram.jpeg',
  caption: 'Contoh State Machine Diagram.',
};
const activityDiagramImage = {
  url: '/images/materi/activity-diagram.jpeg',
  caption: 'Contoh Activity Diagram.',
};
const section5ImageRules = [
  {
    sequence: [
      'Jadi, Buku merupakan class, sedangkan Pemrograman Web dengan nilai atribut tertentu merupakan contoh object dari class tersebut.',
      'Analogi sederhana',
    ],
    image: classObjectBookImage,
  },
  {
    sequence: ['Class', 'Rancangan atau cetak biru.'],
    image: classBlueprintChairImage,
  },
  {
    sequence: [
      'Method merupakan operasi atau perilaku yang dapat dilakukan oleh objek dari suatu class.',
      'Contoh class Pelanggan:',
      'lihatRiwayatPesanan()',
    ],
    image: classMethodsImage,
  },
  {
    sequence: [
      'Contoh:',
      'Seorang pelanggan dapat memiliki banyak pesanan, tetapi satu pesanan hanya dimiliki oleh satu pelanggan.',
    ],
    image: customerOrderRelationshipImage,
  },
  {
    sequence: [
      'Association merupakan hubungan umum antara dua class yang saling berinteraksi atau berhubungan.',
      'Contoh:',
      'Class Pelanggan berhubungan dengan class Pesanan karena pelanggan dapat membuat pesanan.',
    ],
    image: classAssociationImage,
  },
  {
    sequence: [
      'Aggregation merupakan hubungan bagian dan keseluruhan (part-whole) yang bersifat lemah. Bagian masih dapat berdiri sendiri meskipun tidak terhubung dengan keseluruhannya.',
      'Contoh konseptual:',
      'Sebuah toko memiliki beberapa buku dalam katalog. Data buku tetap dapat ada meskipun hubungan dengan toko tertentu dihapus.',
      'Simbol aggregation menggunakan bentuk belah ketupat kosong.',
    ],
    image: aggregationImage,
  },
  {
    sequence: [
      'Composition merupakan hubungan bagian dan keseluruhan yang lebih kuat. Bagian memiliki ketergantungan terhadap keseluruhannya dalam siklus hidup objek.',
      'Contoh:',
      'Sebuah Pesanan memiliki beberapa DetailPesanan. Dalam model ini, DetailPesanan merupakan bagian dari Pesanan dan tidak berdiri sendiri sebagai bagian pesanan yang terpisah.',
      'Simbol composition menggunakan bentuk belah ketupat berwarna penuh.',
    ],
    image: compositionImage,
  },
  {
    sequence: [
      'Generalization adalah hubungan pewarisan, yaitu sebuah class turunan memperoleh atribut dan method dari class induk.',
      'Contoh:',
      'Dalam aplikasi toko buku, kita dapat memiliki class induk Pengguna, kemudian class Pelanggan dan Pegawai sebagai turunannya.',
    ],
    image: classGeneralizationImage,
  },
  {
    sequence: [
      '6. Contoh Class Diagram Aplikasi Toko Buku',
      'Sekarang kita gabungkan konsep class, atribut, method, dan hubungan antarkelas ke dalam studi kasus aplikasi toko buku.',
      'Misalkan aplikasi memiliki empat class utama:',
      'Pelanggan: menyimpan informasi pelanggan.',
      'Buku: menyimpan informasi buku.',
      'Pesanan: menyimpan informasi transaksi pembelian.',
      'DetailPesanan: menyimpan rincian buku yang dibeli dalam suatu pesanan.',
    ],
    image: bookstoreClassDiagramImage,
  },
];
const section6ImageRules = [
  {
    sequence: [
      'Sebuah pesanan memiliki beberapa status:',
      'Menunggu Pembayaran',
      'Pembayaran Berhasil',
      'Diproses',
      'Dikirim',
      'Selesai',
    ],
    image: orderStateMachineImage,
  },
  {
    sequence: [
      'Proses pembelian buku:',
      'Pelanggan memilih buku.',
      'Pelanggan melakukan checkout.',
      'Sistem memeriksa stok.',
      'Jika stok tersedia, sistem melanjutkan proses pembayaran.',
      'Jika stok tidak tersedia, sistem menampilkan pemberitahuan.',
      'Jika pembayaran berhasil, pesanan dibuat atau dikonfirmasi sesuai rancangan sistem.',
    ],
    image: bookstoreActivityDiagramImage,
  },
  {
    sequence: [
      '5. Komponen dalam Activity Diagram',
      'Activity Diagram memiliki beberapa simbol penting.',
    ],
    image: activityDiagramSymbolsImage,
  },
  {
    sequence: [
      '6. Contoh Activity Diagram Proses Pembelian Buku',
      'Berikut contoh alur pembelian buku dengan keputusan berdasarkan ketersediaan stok.',
    ],
    image: bookPurchaseActivityDiagramImage,
  },
];
const diagramOverviewImageRules = [
  {
    sequence: [
      'Bagian IV sampai VI memperkenalkan beberapa diagram yang memiliki fungsi berbeda.',
      'Use Case Diagram',
    ],
    image: useCaseBookstoreOnlineImage,
  },
  {
    sequence: [
      'Menjelaskan siapa yang menggunakan sistem dan fungsi apa yang dapat dilakukan.',
      'Pertanyaan: Apa yang dapat dilakukan pengguna?',
      'Class Diagram',
    ],
    image: classDiagramImage,
  },
  {
    sequence: [
      'Menjelaskan kelas, atribut, method, dan hubungan antarkelas.',
      'Pertanyaan: Struktur apa yang membentuk sistem?',
      'State Machine Diagram',
    ],
    image: stateMachineDiagramImage,
  },
  {
    sequence: [
      'Menjelaskan perubahan status suatu objek akibat event.',
      'Pertanyaan: Bagaimana status objek berubah?',
      'Activity Diagram',
    ],
    image: activityDiagramImage,
  },
];
const section4ImageRules = [
  { phrase: bookstoreActorsPhrase, image: bookstoreActorsImage },
  {
    sequence: [
      'B. Use Case',
      'Use Case digambarkan menggunakan bentuk oval atau elips.',
      'Setiap oval berisi nama fungsi yang disediakan sistem.',
      'Contoh:',
      'Login',
      'Mencari Buku',
      'Melihat Detail Buku',
      'Checkout',
      'Mengelola Stok',
    ],
    image: useCaseEllipseImage,
  },
  {
    sequence: [
      'C. System Boundary',
      'System Boundary adalah batas yang menunjukkan ruang lingkup sistem yang sedang dimodelkan.',
      'Seluruh use case yang menjadi bagian dari aplikasi ditempatkan di dalam batas sistem, sedangkan aktor berada di luar batas tersebut.',
    ],
    image: systemBoundaryImage,
  },
  {
    sequence: [
      'A. Include (<<include>>)',
      '<<include>> menunjukkan bahwa suatu use case selalu membutuhkan atau menyertakan perilaku dari use case lain sebagai bagian dari prosesnya.',
      'Contoh:',
      'Ketika pelanggan melakukan checkout, sistem harus memeriksa ketersediaan stok buku.',
    ],
    image: useCaseIncludeImage,
  },
  {
    sequence: [
      'B. Extend (<<extend>>)',
      '<<extend>> menunjukkan perilaku tambahan yang dijalankan apabila kondisi tertentu terpenuhi.',
      'Perilaku tambahan ini tidak selalu dijalankan.',
      'Contoh:',
      'Ketika pelanggan melakukan checkout, pelanggan dapat memasukkan kode promo jika memilikinya.',
    ],
    image: useCaseExtendImage,
  },
  {
    sequence: [
      'C. Generalization',
      'Generalization menunjukkan hubungan pewarisan atau spesialisasi antara aktor atau use case.',
      'Contoh:',
      'Aktor Pengguna dapat memiliki spesialisasi menjadi Pelanggan dan Pegawai. Keduanya merupakan jenis pengguna dengan hak akses yang berbeda.',
    ],
    image: actorGeneralizationImage,
  },
  {
    phrase: 'Berikut representasi sederhananya:',
    always: true,
    image: bookstoreUseCaseDiagramImage,
  },
];

function findDfdSentenceEnd(text) {
  const index = text.toLocaleLowerCase('id').indexOf(dfdSentence.toLocaleLowerCase('id'));
  return index < 0 ? -1 : index + dfdSentence.length;
}

function normalizeHeading(text) {
  return String(text || '')
    .replace(/^\s*#{1,6}\s*/, '')
    .replace(/^\*+|\*+$/g, '')
    .trim()
    .toLocaleLowerCase('id');
}

function findPhraseEnd(text, phrase) {
  const expression = phrase
    .split(/\s+/)
    .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('\\s+');
  const match = new RegExp(expression, 'i').exec(text);
  return match ? match.index + match[0].length : -1;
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

function findImageAnchor(sections, phrase) {
  for (let sectionIndex = 0; sectionIndex < sections.length; sectionIndex += 1) {
    const { blocks } = sections[sectionIndex];
    for (let blockIndex = 0; blockIndex < blocks.length; blockIndex += 1) {
      const block = blocks[blockIndex];
      if (block?.type === 'paragraph' && typeof block.text === 'string') {
        const end = findPhraseEnd(block.text, phrase);
        if (end >= 0) return { sectionIndex, blockIndex, end };
      }

      if (block?.type === 'list' && Array.isArray(block.items)) {
        const itemIndex = block.items.findIndex(
          (item) => typeof item === 'string' && findPhraseEnd(item, phrase) >= 0
        );
        if (itemIndex >= 0) {
          return {
            sectionIndex,
            blockIndex,
            itemIndex,
            end: findPhraseEnd(block.items[itemIndex], phrase),
          };
        }
      }
    }
  }

  return null;
}

function findSequenceAnchor(sections, phrases) {
  const segments = [];
  sections.forEach((section, sectionIndex) => {
    if (typeof section.heading === 'string') {
      segments.push({ text: section.heading, sectionIndex, blockIndex: -1 });
    }

    section.blocks.forEach((block, blockIndex) => {
      if (
        (block?.type === 'heading' || block?.type === 'paragraph') &&
        typeof block.text === 'string'
      ) {
        segments.push({ text: block.text, sectionIndex, blockIndex });
      } else if (block?.type === 'list' && Array.isArray(block.items)) {
        block.items.forEach((item, itemIndex) => {
          if (typeof item === 'string') {
            segments.push({ text: item, sectionIndex, blockIndex, itemIndex });
          }
        });
      } else if (
        block?.type === 'table' &&
        Array.isArray(block.headers) &&
        Array.isArray(block.rows)
      ) {
        segments.push({
          text: block.headers.filter((cell) => typeof cell === 'string').join(' '),
          sectionIndex,
          blockIndex,
        });
        block.rows.filter(Array.isArray).forEach((row) => {
          segments.push({
            text: row
              .filter((cell) => typeof cell === 'string' || typeof cell === 'number')
              .join(' '),
            sectionIndex,
            blockIndex,
          });
        });
      }
    });
  });

  let segmentIndex = 0;
  let textOffset = 0;
  let finalAnchor = null;
  for (const phrase of phrases) {
    let found = false;
    for (let index = segmentIndex; index < segments.length; index += 1) {
      const segment = segments[index];
      const start = index === segmentIndex ? textOffset : 0;
      const relativeEnd = findPhraseEnd(segment.text.slice(start), phrase);
      if (relativeEnd < 0) continue;

      const end = start + relativeEnd;
      segmentIndex = index;
      textOffset = end;
      finalAnchor = {
        sectionIndex: segment.sectionIndex,
        blockIndex: segment.blockIndex,
        itemIndex: segment.itemIndex,
        end,
      };
      found = true;
      break;
    }
    if (!found) return null;
  }

  return finalAnchor;
}

function findPhraseSequenceEnd(text, phrases) {
  let textOffset = 0;
  for (const phrase of phrases) {
    const relativeEnd = findPhraseEnd(text.slice(textOffset), phrase);
    if (relativeEnd < 0) return -1;
    textOffset += relativeEnd;
  }
  return textOffset;
}

function addImageInsertion(insertions, anchor, image) {
  let insertion = insertions.find(
    (candidate) =>
      candidate.end === anchor.end &&
      candidate.itemIndex === anchor.itemIndex
  );
  if (!insertion) {
    insertion = { ...anchor, images: [] };
    insertions.push(insertion);
  }
  insertion.images.push(image);
}

function addTextImageInsertion(insertions, end, image) {
  let insertion = insertions.find((candidate) => candidate.end === end);
  if (!insertion) {
    insertion = { end, images: [] };
    insertions.push(insertion);
  }
  insertion.images.push(image);
}

function renderParagraphWithImages(text, insertions, key, className) {
  const parts = [];
  let textStart = 0;

  insertions
    .slice()
    .sort((first, second) => first.end - second.end)
    .forEach((insertion, index) => {
      const precedingText = text.slice(textStart, insertion.end).trim();
      if (precedingText) {
        parts.push(<p className={className} key={`text-${index}`}>{precedingText}</p>);
      }
      insertion.images.forEach((image) => {
        parts.push(<MaterialImage key={image.url} block={image} />);
      });
      textStart = insertion.end;
    });

  const followingText = text.slice(textStart).trim();
  if (followingText) {
    parts.push(<p className={className} key="text-after">{followingText}</p>);
  }
  return <Fragment key={key}>{parts}</Fragment>;
}

function renderListWithImages(items, insertions, key) {
  const parts = [];
  let pendingItems = [];
  let listIndex = 0;

  const flushList = () => {
    if (!pendingItems.length) return;
    parts.push(
      <ul className="materials-content-list" key={`list-${listIndex}`}>
        {pendingItems}
      </ul>
    );
    pendingItems = [];
    listIndex += 1;
  };

  items.forEach((item, itemIndex) => {
    const itemInsertions = insertions
      .filter((insertion) => insertion.itemIndex === itemIndex)
      .sort((first, second) => first.end - second.end);
    if (typeof item !== 'string' || !itemInsertions.length) {
      pendingItems.push(<li key={`item-${itemIndex}`}>{item}</li>);
      return;
    }

    let textStart = 0;
    itemInsertions.forEach((insertion, insertionIndex) => {
      const precedingText = item.slice(textStart, insertion.end).trim();
      if (precedingText) {
        pendingItems.push(
          <li key={`item-${itemIndex}-${insertionIndex}`}>{precedingText}</li>
        );
      }
      flushList();
      insertion.images.forEach((image) => {
        parts.push(<MaterialImage key={image.url} block={image} />);
      });
      textStart = insertion.end;
    });

    const followingText = item.slice(textStart).trim();
    if (followingText) {
      pendingItems.push(<li key={`item-${itemIndex}-after`}>{followingText}</li>);
    }
  });

  flushList();
  return <Fragment key={key}>{parts}</Fragment>;
}

export default function Module4({ content, submaterialOrderIndex, submaterialTitle }) {
  const sections = getMaterialSections(content);
  const showRequestedImages = Number(submaterialOrderIndex) === 4;
  const activeImageRules = [
    ...section4ImageRules.filter((rule) => showRequestedImages || rule.always),
    ...(Number(submaterialOrderIndex) === 5 ? section5ImageRules : []),
    ...(Number(submaterialOrderIndex) === 6 ? section6ImageRules : []),
    ...diagramOverviewImageRules,
  ];

  if (!sections) {
    if (typeof content !== 'string') return null;

    const sentenceEnd = findDfdSentenceEnd(content);
    const textInsertions = [];
    const fallbackImages = [];
    if (sentenceEnd >= 0) {
      addTextImageInsertion(textInsertions, sentenceEnd, dfdImage);
    }

    if (activeImageRules.length) {
      activeImageRules.forEach((rule) => {
        const end = rule.sequence
          ? findPhraseSequenceEnd(content, rule.sequence)
          : findPhraseEnd(content, rule.phrase);
        if (end >= 0) {
          addTextImageInsertion(textInsertions, end, rule.image);
        } else if (!rule.sequence && (showRequestedImages || !rule.always)) {
          fallbackImages.push(rule.image);
        }
      });
    }

    if (!textInsertions.length && !fallbackImages.length) {
      return <p className="materials-plain-text">{content}</p>;
    }

    const parts = [];
    let textStart = 0;
    textInsertions
      .sort((first, second) => first.end - second.end)
      .forEach((insertion, index) => {
        const precedingText = content.slice(textStart, insertion.end).trim();
        if (precedingText) {
          parts.push(
            <p className="materials-plain-text" key={`text-${index}`}>{precedingText}</p>
          );
        }
        insertion.images.forEach((image) => {
          parts.push(<MaterialImage key={image.url} block={image} />);
        });
        textStart = insertion.end;
      });
    const followingText = content.slice(textStart).trim();
    if (followingText) {
      parts.push(<p className="materials-plain-text" key="text-after">{followingText}</p>);
    }
    fallbackImages.forEach((image) => {
      parts.push(<MaterialImage key={image.url} block={image} />);
    });
    return <>{parts}</>;
  }

  const existingImageUrls = new Set(sections.flatMap((section) =>
    section.blocks
      .filter((block) => block?.type === 'image' && typeof block.url === 'string')
      .map((block) => block.url)
  ));
  const imageInsertionsByBlock = new Map();
  const fallbackImages = [];

  const insertImageAtAnchor = (anchor, image) => {
    const key = `${anchor.sectionIndex}-${anchor.blockIndex}`;
    const insertions = imageInsertionsByBlock.get(key) || [];
    addImageInsertion(insertions, anchor, image);
    imageInsertionsByBlock.set(key, insertions);
  };

  if (activeImageRules.length) {
    activeImageRules.forEach((rule) => {
      if (existingImageUrls.has(rule.image.url)) return;
      const anchor = rule.sequence
        ? findSequenceAnchor(sections, rule.sequence)
        : findImageAnchor(sections, rule.phrase);
      if (anchor) {
        insertImageAtAnchor(anchor, rule.image);
      } else if (!rule.sequence && (showRequestedImages || !rule.always)) {
        fallbackImages.push(rule.image);
      }
    });
  }

  if (!existingImageUrls.has(dfdImage.url)) {
    const anchor = findImageAnchor(sections, dfdSentence);
    if (anchor) insertImageAtAnchor(anchor, dfdImage);
  }

  return (
    <div className="materials-content-sections">
      {sections.map((section, index) => {
        const duplicateHeadingBlockIndex = section.blocks.findIndex(
          (block) =>
            block?.type === 'heading' &&
            typeof block.text === 'string' &&
            [section.heading, submaterialTitle]
              .filter(Boolean)
              .some((heading) => normalizeHeading(block.text) === normalizeHeading(heading))
        );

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
              {section.blocks.map((block, blockIndex) => {
                if (blockIndex === duplicateHeadingBlockIndex) return null;

                const key = `${block?.type || 'block'}-${blockIndex}`;
                const insertions = imageInsertionsByBlock.get(`${index}-${blockIndex}`);
                if (insertions?.length) {
                  if (block?.type === 'heading' && typeof block.text === 'string') {
                    return (
                      <Fragment key={key}>
                        <MaterialBlock block={block} />
                        {insertions.flatMap((insertion) =>
                          insertion.images.map((image) => (
                            <MaterialImage key={image.url} block={image} />
                          ))
                        )}
                      </Fragment>
                    );
                  }
                  if (block?.type === 'paragraph' && typeof block.text === 'string') {
                    return renderParagraphWithImages(block.text, insertions, key);
                  }
                  if (block?.type === 'list' && Array.isArray(block.items)) {
                    return renderListWithImages(block.items, insertions, key);
                  }
                }

                return <MaterialBlock key={key} block={block} />;
              })}
              {fallbackImages.length > 0 &&
                index === sections.length - 1 &&
                fallbackImages.map((image) => (
                  <MaterialImage key={image.url} block={image} />
                ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
