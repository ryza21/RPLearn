import { useEffect, useState } from 'react';
import InstructorSidebar from '../../components/mentor/InstructorSidebar';
import InstructorTopbar from '../../components/mentor/InstructorTopbar';
import { api } from '../../services/api';
import './InstructorDashboardPage.css';
import './InstructorMaterialsPage.css';

const emptyTextBlock = () => ({ type: 'paragraph', text: '' });
const emptyTopic = () => ({ title: '', blocks: [emptyTextBlock()] });

const module1DefaultImages = [
  {
    url: '/images/materi/lapisan-se.png',
    caption: 'Rekayasa perangkat lunak sebagai teknologi berlapis: fokus kualitas, proses, metode, dan tools.',
    marker: /empat[\s*_#]*lapisan[\s*_#]*utama/i,
  },
  {
    url: '/images/materi/process-flow.png',
    caption: 'Lima aktivitas utama dalam proses rekayasa perangkat lunak.',
    marker: /(?:5\.\s*)?deployment\s*:[\s\S]*?dukungan\./i,
  },
  {
    url: '/images/materi/prototyping.png',
    caption: 'Tahapan Prototyping Model dalam proses rekayasa perangkat lunak.',
    marker: /2\.6\.2\s+prototyping\s+model/i,
    topicOrderIndex: 2,
    afterHeading: true,
    managedFlag: 'module1PrototypingImageManaged',
  },
  {
    url: '/images/materi/spiral.png',
    caption: 'Tahapan Spiral Model dalam proses rekayasa perangkat lunak.',
    marker: /(?:^|\r?\n)\s*(?:#{1,6}\s*)?\*{0,2}spiral\s+model\*{0,2}\s*(?=\r?\n|$)/i,
    topicOrderIndex: 2,
    afterHeading: true,
    managedFlag: 'module1SpiralImageManaged',
  },
  {
    url: '/images/materi/unified-process.png',
    caption: 'Tahapan Unified Process Model dalam proses rekayasa perangkat lunak.',
    marker: /2\.6\.4\s+unified\s+process\s+model/i,
    topicOrderIndex: 2,
    afterHeading: true,
    managedFlag: 'module1UnifiedProcessImageManaged',
  },
];

const module2DefaultImages = [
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

const module3DefaultImages = [
  {
    url: '/images/materi/principles-benefits.png',
    caption: 'Manfaat penerapan prinsip rekayasa perangkat lunak.',
    marker: /Menghasilkan\s+produk\s+yang\s+memberikan\s+manfaat\s+bagi\s+pengguna\.?/i,
    topicOrderIndex: 1,
    managedFlag: 'module3PrinciplesBenefitsImageManaged',
  },
  {
    url: '/images/materi/eight-development-principles.png',
    caption: 'Delapan prinsip dalam proses rekayasa perangkat lunak.',
    marker: /Terdapat\s+delapan\s+prinsip\s+yang\s+dapat\s+digunakan\s+sebagai\s+pedoman\s+dalam\s+proses\s+rekayasa\s+perangkat\s+lunak\.?/i,
    topicOrderIndex: 1,
    managedFlag: 'module3DevelopmentPrinciplesImageManaged',
  },
  {
    url: '/images/materi/technical-practice-principles.png',
    caption: 'Delapan prinsip yang memandu aktivitas teknis rekayasa perangkat lunak.',
    marker: /Selain\s+prinsip\s+proses,\s+terdapat\s+delapan\s+prinsip\s+yang\s+memandu\s+aktivitas\s+teknis\s+dalam\s+rekayasa\s+perangkat\s+lunak\.?/i,
    topicOrderIndex: 1,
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
    topicOrderIndex: 1,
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
    topicOrderIndex: 1,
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
    topicOrderIndex: 1,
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

function getTopicBlockText(block) {
  if (['heading', 'paragraph'].includes(block?.type) && typeof block.text === 'string') {
    return block.text;
  }
  if (block?.type === 'list' && Array.isArray(block.items)) {
    return block.items.filter((item) => typeof item === 'string').join('\n');
  }
  return '';
}

function addDefaultImageBlock(blocks, image) {
  if (blocks.some((block) => block?.type === 'image' && block.url === image.url)) {
    return blocks;
  }

  const blockIndex = blocks.findIndex((block) => image.marker.test(getTopicBlockText(block)));
  if (blockIndex < 0) return blocks;

  const block = blocks[blockIndex];
  if (block.type !== 'paragraph') {
    return [
      ...blocks.slice(0, blockIndex + 1),
      { type: 'image', url: image.url, caption: image.caption },
      ...blocks.slice(blockIndex + 1),
    ];
  }

  const match = image.marker.exec(block.text);
  let textEnd = match.index + match[0].length;
  if (image.afterHeading) {
    const lineEnd = block.text.indexOf('\n', textEnd);
    if (lineEnd >= 0) textEnd = lineEnd + 1;
  } else if (image.url === '/images/materi/lapisan-se.png') {
    const sentenceEnd = block.text.indexOf('.', textEnd);
    if (sentenceEnd >= 0) textEnd = sentenceEnd + 1;
  }

  const beforeImage = block.text.slice(0, textEnd).trim();
  const afterImage = block.text.slice(textEnd).trim();
  return [
    ...blocks.slice(0, blockIndex),
    ...(beforeImage ? [{ ...block, text: beforeImage }] : []),
    { type: 'image', url: image.url, caption: image.caption },
    ...(afterImage ? [{ ...block, text: afterImage }] : []),
    ...blocks.slice(blockIndex + 1),
  ];
}

function readTopicData(
  content,
  preserveTopic2ImageHeadings = false,
  preserveModule2ImageHeadings = false,
  preserveModule3ImageHeadings = false
) {
  if (!content) {
    return {
      blocks: [emptyTextBlock()],
      module1IllustrationsManaged: false,
      module1PrototypingImageManaged: false,
      module1SpiralImageManaged: false,
      module1UnifiedProcessImageManaged: false,
      module2ImageManagedFlags: {},
      module3ImageManagedFlags: {},
    };
  }
  if (typeof content === 'string') {
    try {
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) {
        const topic2Images = module1DefaultImages.filter(
          (image) => image.topicOrderIndex === 2
        );
        const preservedHeadings = [
          ...(preserveTopic2ImageHeadings ? topic2Images : []),
          ...(preserveModule2ImageHeadings ? module2DefaultImages : []),
          ...(preserveModule3ImageHeadings ? module3DefaultImages : []),
        ];
        const blocks = parsed.flatMap((section) => {
          const sectionBlocks = Array.isArray(section?.blocks) ? section.blocks : [];
          const sectionHeadingImage = preservedHeadings.find((image) =>
            image.matchesHeading?.(section?.heading) ||
            image.marker.test(section?.heading || '')
          );
          const headingIsInBlocks = sectionHeadingImage && sectionBlocks.some((block) =>
            sectionHeadingImage.marker.test(getTopicBlockText(block))
          );
          if (
            (
              preserveTopic2ImageHeadings ||
              preserveModule2ImageHeadings ||
              preserveModule3ImageHeadings
            ) &&
            sectionHeadingImage &&
            !headingIsInBlocks
          ) {
            return [{ type: 'heading', text: section.heading }, ...sectionBlocks];
          }
          return sectionBlocks;
        });
        if (parsed.some((section) => Array.isArray(section?.blocks))) {
          return {
            blocks: blocks.length ? blocks : [emptyTextBlock()],
            module1IllustrationsManaged: parsed.some(
              (section) => section?.module1IllustrationsManaged === true
            ),
            module1PrototypingImageManaged: parsed.some(
              (section) => section?.module1PrototypingImageManaged === true
            ),
            module1SpiralImageManaged: parsed.some(
              (section) => section?.module1SpiralImageManaged === true
            ),
            module1UnifiedProcessImageManaged: parsed.some(
              (section) => section?.module1UnifiedProcessImageManaged === true
            ),
            module2ImageManagedFlags: module2DefaultImages.reduce(
              (flags, image) => ({
                ...flags,
                [image.managedFlag]: parsed.some(
                  (section) => section?.[image.managedFlag] === true
                ),
              }),
              {}
            ),
            module3ImageManagedFlags: module3DefaultImages.reduce(
              (flags, image) => ({
                ...flags,
                [image.managedFlag]: parsed.some(
                  (section) => section?.[image.managedFlag] === true
                ),
              }),
              {}
            ),
          };
        }
      }
    } catch {
      return {
        blocks: [{ type: 'paragraph', text: content }],
        module1IllustrationsManaged: false,
        module1PrototypingImageManaged: false,
        module1SpiralImageManaged: false,
        module1UnifiedProcessImageManaged: false,
        module2ImageManagedFlags: {},
        module3ImageManagedFlags: {},
      };
    }
  }
  return {
    blocks: [emptyTextBlock()],
    module1IllustrationsManaged: false,
    module1PrototypingImageManaged: false,
    module1SpiralImageManaged: false,
    module1UnifiedProcessImageManaged: false,
    module2ImageManagedFlags: {},
    module3ImageManagedFlags: {},
  };
}

function prepareModule1TopicBlocks(blocks, topicOrderIndex, managedImages = {}) {
  return module1DefaultImages
    .filter(
      (image) =>
        (image.topicOrderIndex || 1) === Number(topicOrderIndex) &&
        (!image.managedFlag || !managedImages[image.managedFlag])
    )
    .reduce(addDefaultImageBlock, blocks);
}

function prepareModule2TopicBlocks(blocks, topicOrderIndex, managedImages = {}) {
  return module2DefaultImages
    .filter(
      (image) =>
        (!image.topicOrderIndex || image.topicOrderIndex === Number(topicOrderIndex)) &&
        !managedImages[image.managedFlag]
    )
    .reduce(addDefaultImageBlock, blocks);
}

function prepareModule3TopicBlocks(blocks, topicOrderIndex, managedImages = {}) {
  return module3DefaultImages
    .filter(
      (image) =>
        image.topicOrderIndex === Number(topicOrderIndex) &&
        !managedImages[image.managedFlag]
    )
    .reduce(addDefaultImageBlock, blocks);
}

export default function InstructorMaterialsPage({ initialUser, onLogout, onNavigate }) {
  const [user, setUser] = useState(initialUser || null);
  const [meetings, setMeetings] = useState([]);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [view, setView] = useState('list');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [deleteMeetingNumber, setDeleteMeetingNumber] = useState(null);
  const [currentMaterialsPage, setCurrentMaterialsPage] = useState(1);
  const [editingTopicIndex, setEditingTopicIndex] = useState(null);
  const [isAddingTopic, setIsAddingTopic] = useState(false);
  const [draft, setDraft] = useState({
    meeting_number: '',
    title: '',
    description: '',
    submaterials: [emptyTopic()],
  });

  async function loadMeetings() {
    setIsLoading(true);
    try {
      const response = await api.getMeetings();
      setMeetings(response?.data || []);
    } catch (error) {
      setErrorMessage(error.message || 'Gagal memuat daftar modul.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let isCurrent = true;

    async function loadPage() {
      const [meetingsResult, userResult] = await Promise.allSettled([
        api.getMeetings(),
        initialUser ? Promise.resolve({ data: { user: initialUser } }) : api.getMe(),
      ]);

      if (!isCurrent) return;
      if (meetingsResult.status === 'fulfilled') {
        setMeetings(meetingsResult.value?.data || []);
      } else {
        setErrorMessage(meetingsResult.reason?.message || 'Gagal memuat daftar modul.');
      }
      if (userResult.status === 'fulfilled') {
        setUser(userResult.value?.data?.user || initialUser || null);
      }
      setIsLoading(false);
    }

    loadPage();
    return () => {
      isCurrent = false;
    };
  }, [initialUser]);

  function openAddForm() {
    setErrorMessage('');
    setSelectedMeeting(null);
    setEditingTopicIndex(null);
    setIsAddingTopic(false);
    setDraft({
      meeting_number: '',
      title: '',
      description: '',
      submaterials: [{ ...emptyTopic(), blocks: [emptyTextBlock()] }],
    });
    setView('add');
  }

  async function openDetail(meeting) {
    setErrorMessage('');
    setIsLoading(true);
    try {
      const response = await api.getMeetingDetail(meeting.meeting_number);
      setSelectedMeeting(response?.data?.meeting
        ? {
            ...response.data.meeting,
            submaterials: response.data.submaterials || [],
            exam_check_id: response.data.exam_check?.id || null,
          }
        : meeting);
      setView('detail');
    } catch (error) {
      setErrorMessage(error.message || 'Gagal memuat detail modul.');
    } finally {
      setIsLoading(false);
    }
  }

  async function openEdit(meeting, topicIndex = null, addNewTopic = false) {
    setErrorMessage('');
    setIsLoading(true);
    try {
      const response = await api.getMeetingDetail(meeting.meeting_number);
      const detail = response?.data;
      const meetingData = detail?.meeting || meeting;
      const submaterials = (detail?.submaterials || []).map((topic) => {
        const isModule1 = Number(meetingData.meeting_number) === 1;
        const isModule2 = Number(meetingData.meeting_number) === 2;
        const isModule3 = Number(meetingData.meeting_number) === 3;
        const isModule1Topic2 = isModule1 && Number(topic.order_index) === 2;
        const topicData = readTopicData(
          topic.content,
          isModule1Topic2,
          isModule2,
          isModule3 && [1, 4].includes(Number(topic.order_index))
        );
        const isModule1IllustrationTopic =
          isModule1 && Number(topic.order_index) <= 2;
        const shouldPrepareModule1Images =
          isModule1IllustrationTopic &&
          (isModule1Topic2 || !topicData.module1IllustrationsManaged);
        const blocks = isModule3
          ? prepareModule3TopicBlocks(
              topicData.blocks,
              topic.order_index,
              topicData.module3ImageManagedFlags
            )
          : isModule2
          ? prepareModule2TopicBlocks(
              topicData.blocks,
              topic.order_index,
              topicData.module2ImageManagedFlags
            )
          : shouldPrepareModule1Images
            ? prepareModule1TopicBlocks(topicData.blocks, topic.order_index, {
                module1PrototypingImageManaged:
                  topicData.module1PrototypingImageManaged,
                module1SpiralImageManaged: topicData.module1SpiralImageManaged,
                module1UnifiedProcessImageManaged:
                  topicData.module1UnifiedProcessImageManaged,
              })
            : topicData.blocks;

        return {
          id: topic.id,
          title: topic.title || '',
          content: topic.content || '',
          blocks,
          module1IllustrationsManaged: topicData.module1IllustrationsManaged,
          module1PrototypingImageManaged: topicData.module1PrototypingImageManaged,
          module1SpiralImageManaged: topicData.module1SpiralImageManaged,
          module1UnifiedProcessImageManaged:
            topicData.module1UnifiedProcessImageManaged,
          module2ImageManagedFlags: topicData.module2ImageManagedFlags,
          module3ImageManagedFlags: topicData.module3ImageManagedFlags,
        };
      });
      if (addNewTopic || !submaterials.length) {
        submaterials.push({ ...emptyTopic(), blocks: [emptyTextBlock()] });
      }
      const activeTopicIndex = addNewTopic ? submaterials.length - 1 : topicIndex;
      setSelectedMeeting({
        ...meetingData,
        submaterials: detail?.submaterials || [],
        exam_check_id: detail?.exam_check?.id || null,
      });
      setEditingTopicIndex(activeTopicIndex);
      setIsAddingTopic(addNewTopic);
      setDraft({
        meeting_number: String(meetingData.meeting_number),
        title: meetingData.title || '',
        description: meetingData.description || '',
        submaterials,
      });
      setView('edit');
    } catch (error) {
      setErrorMessage(error.message || 'Gagal memuat data modul.');
    } finally {
      setIsLoading(false);
    }
  }

  function updateDraft(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function updateTopic(index, field, value) {
    setDraft((current) => ({
      ...current,
      submaterials: current.submaterials.map((topic, topicIndex) =>
        topicIndex === index ? { ...topic, [field]: value } : topic
      ),
    }));
  }

  function addTopic() {
    setDraft((current) => ({
      ...current,
      submaterials: [
        ...current.submaterials,
        { ...emptyTopic(), blocks: [emptyTextBlock()] },
      ],
    }));
  }

  function removeTopic(index) {
    setDraft((current) => ({
      ...current,
      submaterials: current.submaterials.filter((_, topicIndex) => topicIndex !== index),
    }));
  }

  function updateBlock(topicIndex, blockIndex, field, value) {
    setDraft((current) => ({
      ...current,
      submaterials: current.submaterials.map((topic, currentTopicIndex) =>
        currentTopicIndex !== topicIndex
          ? topic
          : {
              ...topic,
              blocks: (topic.blocks || []).map((block, currentBlockIndex) =>
                currentBlockIndex === blockIndex
                  ? { ...block, [field]: value }
                  : block
              ),
            }
      ),
    }));
  }

  function addBlock(topicIndex, type) {
    setDraft((current) => ({
      ...current,
      submaterials: current.submaterials.map((topic, currentTopicIndex) =>
        currentTopicIndex !== topicIndex
          ? topic
          : {
              ...topic,
              blocks: [
                ...(topic.blocks || []),
                type === 'image'
                  ? { type: 'image', url: '', caption: '' }
                  : type === 'heading'
                    ? { type: 'heading', text: '' }
                    : type === 'code'
                      ? { type: 'code', code: '', language: '' }
                      : type === 'list'
                        ? { type: 'list', items: [''] }
                        : type === 'table'
                          ? {
                              type: 'table',
                              caption: '',
                              headers: ['Kolom 1', 'Kolom 2'],
                              rows: [['', '']],
                            }
                          : type === 'callout'
                            ? { type: 'callout', title: '', text: '' }
                            : emptyTextBlock(),
              ],
            }
      ),
    }));
  }

  function updateListItem(topicIndex, blockIndex, itemIndex, value) {
    setDraft((current) => ({
      ...current,
      submaterials: current.submaterials.map((topic, currentTopicIndex) =>
        currentTopicIndex !== topicIndex
          ? topic
          : {
              ...topic,
              blocks: (topic.blocks || []).map((block, currentBlockIndex) => {
                if (currentBlockIndex !== blockIndex || block.type !== 'list') return block;
                const items = [...(block.items || [])];
                items[itemIndex] = value;
                return { ...block, items };
              }),
            }
      ),
    }));
  }

  function addListItem(topicIndex, blockIndex) {
    setDraft((current) => ({
      ...current,
      submaterials: current.submaterials.map((topic, currentTopicIndex) =>
        currentTopicIndex !== topicIndex
          ? topic
          : {
              ...topic,
              blocks: (topic.blocks || []).map((block, currentBlockIndex) =>
                currentBlockIndex === blockIndex && block.type === 'list'
                  ? { ...block, items: [...(block.items || []), ''] }
                  : block
              ),
            }
      ),
    }));
  }

  function updateTableCell(topicIndex, blockIndex, rowIndex, columnIndex, value) {
    setDraft((current) => ({
      ...current,
      submaterials: current.submaterials.map((topic, currentTopicIndex) =>
        currentTopicIndex !== topicIndex
          ? topic
          : {
              ...topic,
              blocks: (topic.blocks || []).map((block, currentBlockIndex) => {
                if (currentBlockIndex !== blockIndex || block.type !== 'table') return block;
                if (rowIndex === -1) {
                  const headers = [...(block.headers || [])];
                  headers[columnIndex] = value;
                  return { ...block, headers };
                }
                const rows = (block.rows || []).map((row, index) =>
                  index === rowIndex ? [...row] : row
                );
                rows[rowIndex][columnIndex] = value;
                return { ...block, rows };
              }),
            }
      ),
    }));
  }

  function addTableRow(topicIndex, blockIndex) {
    setDraft((current) => ({
      ...current,
      submaterials: current.submaterials.map((topic, currentTopicIndex) =>
        currentTopicIndex !== topicIndex
          ? topic
          : {
              ...topic,
              blocks: (topic.blocks || []).map((block, currentBlockIndex) =>
                currentBlockIndex === blockIndex && block.type === 'table'
                  ? {
                      ...block,
                      rows: [
                        ...(block.rows || []),
                        (block.headers || []).map(() => ''),
                      ],
                    }
                  : block
              ),
            }
      ),
    }));
  }

  function addTableColumn(topicIndex, blockIndex) {
    setDraft((current) => ({
      ...current,
      submaterials: current.submaterials.map((topic, currentTopicIndex) =>
        currentTopicIndex !== topicIndex
          ? topic
          : {
              ...topic,
              blocks: (topic.blocks || []).map((block, currentBlockIndex) => {
                if (currentBlockIndex !== blockIndex || block.type !== 'table') return block;
                const headers = [...(block.headers || [])];
                headers.push(`Kolom ${headers.length + 1}`);
                return {
                  ...block,
                  headers,
                  rows: (block.rows || []).map((row) => [...(row || []), '']),
                };
              }),
            }
      ),
    }));
  }

  function removeBlock(topicIndex, blockIndex) {
    setDraft((current) => ({
      ...current,
      submaterials: current.submaterials.map((topic, currentTopicIndex) => {
        if (currentTopicIndex !== topicIndex) return topic;
        const nextBlocks = (topic.blocks || []).filter((_, index) => index !== blockIndex);
        return {
          ...topic,
          blocks: nextBlocks.length ? nextBlocks : [emptyTextBlock()],
        };
      }),
    }));
  }

  function handleImageFile(topicIndex, blockIndex, file) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrorMessage('Gambar harus berformat JPG, PNG, atau WebP.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setErrorMessage('Ukuran gambar maksimal 4 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      updateBlock(topicIndex, blockIndex, 'url', String(reader.result || ''));
    };
    reader.readAsDataURL(file);
  }

  async function handleSave(event) {
    event.preventDefault();
    setErrorMessage('');
    setIsSaving(true);

    const submaterials = draft.submaterials
      .filter((topic) => String(topic.title || '').trim())
      .map((topic, topicIndex) => ({
        id: topic.id,
        title: String(topic.title).trim(),
        content: JSON.stringify([{
          sectionNumber: 1,
          heading: String(topic.title).trim(),
          ...(Number(draft.meeting_number) === 1 && topicIndex < 2
            ? { module1IllustrationsManaged: true }
            : {}),
          ...(Number(draft.meeting_number) === 1 && topicIndex === 1
            ? {
                module1PrototypingImageManaged: true,
                module1SpiralImageManaged: true,
                module1UnifiedProcessImageManaged: true,
              }
            : {}),
          ...(Number(draft.meeting_number) === 2
            ? module2DefaultImages.reduce(
                (flags, image) => ({
                  ...flags,
                  [image.managedFlag]: true,
                }),
                {}
              )
            : {}),
          ...(Number(draft.meeting_number) === 3 && [0, 3].includes(topicIndex)
            ? module3DefaultImages
                .filter((image) => image.topicOrderIndex === topicIndex + 1)
                .reduce(
                  (flags, image) => ({
                    ...flags,
                    [image.managedFlag]: true,
                  }),
                  {}
                )
            : {}),
          blocks: (topic.blocks || []).filter((block) =>
            block.type === 'image'
              ? Boolean(block.url)
              : block.type === 'code'
                ? Boolean(String(block.code || '').trim())
                : block.type === 'list'
                  ? (block.items || []).some((item) => String(item || '').trim())
                  : block.type === 'table'
                    ? (block.headers || []).some((header) => String(header || '').trim())
                      || (block.rows || []).some((row) =>
                        (row || []).some((cell) => String(cell || '').trim())
                      )
                    : block.type === 'heading'
                      ? Boolean(String(block.text || '').trim())
                      : block.type === 'callout'
                        ? Boolean(String(block.text || block.title || '').trim())
                        : typeof block.text === 'string' && block.text.trim()
          ),
        }]),
      }));
    const payload = {
      meeting_number: Number(draft.meeting_number),
      title: draft.title.trim(),
      description: draft.description.trim(),
      submaterials,
    };

    try {
      if (view === 'edit') {
        await api.updateMeeting(selectedMeeting.meeting_number, payload);
      } else {
        await api.createMeeting(payload);
      }
      setView('list');
      await loadMeetings();
    } catch (error) {
      setErrorMessage(error.message || 'Gagal menyimpan modul.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteMeetingNumber) return;
    setErrorMessage('');
    setIsSaving(true);
    try {
      await api.deleteMeeting(deleteMeetingNumber);
      setDeleteMeetingNumber(null);
      setView('list');
      await loadMeetings();
    } catch (error) {
      setErrorMessage(error.message || 'Gagal menghapus modul.');
    } finally {
      setIsSaving(false);
    }
  }

  const pageTitle = view === 'list'
    ? 'Daftar Modul'
    : view === 'detail'
      ? 'Daftar Modul'
      : view === 'edit'
        ? 'Edit Modul'
        : 'Tambah Modul';
  const materialsPageSize = 6;
  const materialsPageCount = Math.max(
    1,
    Math.ceil(meetings.length / materialsPageSize)
  );
  const visibleMaterialsPage = Math.min(
    currentMaterialsPage,
    materialsPageCount
  );
  const visibleMeetings = meetings.slice(
    (visibleMaterialsPage - 1) * materialsPageSize,
    visibleMaterialsPage * materialsPageSize
  );

  return (
    <div className="instructor-layout">
      <InstructorSidebar activeItem="materials" onNavigate={onNavigate} />
      <div className="instructor-main">
        <InstructorTopbar
          user={user}
          onLogout={onLogout}
          onNavigate={onNavigate}
          pageTitle={pageTitle}
        />

        <main className="instructor-content material-admin-content">
          {errorMessage && <div className="material-admin-alert" role="alert">{errorMessage}</div>}

          {view === 'list' && (
            <>
              <div className="material-admin-heading">
                <div>
                  <h1>Daftar Modul</h1>
                  <p>Tinjau materi dan aktivitas belajar yang tersedia untuk pelajar.</p>
                </div>
                <button type="button" className="material-admin-primary" onClick={openAddForm}>
                  + Tambah modul
                </button>
              </div>

              <section className="material-admin-card material-admin-list-card">
                <div className="material-admin-card-heading">
                  <h2>Modul RPL</h2>
                  <p>Materi disusun dan dikelola sesuai tahapan pengembangan perangkat lunak.</p>
                </div>
                {isLoading ? (
                  <div className="material-admin-empty" role="status">Memuat modul...</div>
                ) : meetings.length ? (
                  <div className="material-admin-table-wrap">
                    <table className="material-admin-table">
                      <thead>
                        <tr>
                          <th>Modul dan materi</th>
                          <th>Topik</th>
                          <th>Aktivitas</th>
                          <th>Tindakan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleMeetings.map((meeting) => (
                          <tr key={meeting.id || meeting.meeting_number}>
                            <td>
                              <button
                                type="button"
                                className="material-admin-module-link"
                                onClick={() => openDetail(meeting)}
                              >
                                Modul {meeting.meeting_number} · {meeting.title}
                              </button>
                            </td>
                            <td>{Number(meeting.submaterials_count) || 0} topik</td>
                            <td>{meeting.exam_check_id ? '1 aktivitas' : 'Belum ada'}</td>
                            <td>
                              <button
                                type="button"
                                className="material-admin-link"
                                onClick={() => openDetail(meeting)}
                              >
                                Lihat modul
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="material-admin-empty">Belum ada modul materi.</div>
                )}
                {meetings.length > materialsPageSize && (
                  <nav className="material-admin-pagination" aria-label="Halaman daftar modul">
                    <button
                      type="button"
                      aria-label="Halaman sebelumnya"
                      onClick={() =>
                        setCurrentMaterialsPage((page) => Math.max(1, page - 1))
                      }
                      disabled={visibleMaterialsPage === 1}
                    >
                      ‹
                    </button>
                    {Array.from(
                      { length: materialsPageCount },
                      (_, index) => index + 1
                    ).map((page) => (
                      <button
                        type="button"
                        key={page}
                        aria-label={`Halaman ${page}`}
                        aria-current={page === visibleMaterialsPage ? 'page' : undefined}
                        onClick={() => setCurrentMaterialsPage(page)}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      type="button"
                      aria-label="Halaman berikutnya"
                      onClick={() =>
                        setCurrentMaterialsPage((page) =>
                          Math.min(materialsPageCount, page + 1)
                        )
                      }
                      disabled={visibleMaterialsPage === materialsPageCount}
                    >
                      ›
                    </button>
                  </nav>
                )}
              </section>
            </>
          )}

          {(view === 'add' || view === 'edit') && (
            <>
              <div className="material-admin-heading">
                <button
                  type="button"
                  className="material-admin-back"
                  onClick={() => setView(editingTopicIndex === null ? 'list' : 'detail')}
                >
                  {editingTopicIndex === null ? '‹ Daftar Modul' : '‹ Kembali ke modul'}
                </button>
                <div>
                <h1>{isAddingTopic
                  ? 'Tambah topik'
                  : editingTopicIndex !== null
                    ? 'Edit bagian modul'
                    : view === 'edit'
                      ? 'Edit modul'
                      : 'Tambah modul'}</h1>
                  <p>{view === 'edit'
                  ? isAddingTopic
                    ? 'Tambahkan topik pembelajaran baru pada modul ini.'
                    : editingTopicIndex !== null
                    ? 'Perbarui topik pembelajaran yang dipilih.'
                    : 'Perbarui informasi dan topik pembelajaran pada modul.'
                    : 'Buat modul baru dan susun topik pembelajaran.'}</p>
                </div>
              </div>

              <form className="material-admin-form-grid" onSubmit={handleSave}>
                <section className="material-admin-card">
                  {editingTopicIndex === null && (
                    <>
                      <h2>Informasi modul</h2>
                      <p>Ketikkan nama modul, nomor urut, dan deskripsi singkat.</p>

                      <div className="material-admin-field-grid">
                        <label>
                          <span>Nomor urut *</span>
                          <input
                            type="number"
                            min="1"
                            max="12"
                            value={draft.meeting_number}
                            disabled={view === 'edit'}
                            onChange={(event) => updateDraft('meeting_number', event.target.value)}
                            required
                          />
                        </label>
                        <label>
                          <span>Judul modul *</span>
                          <input
                            type="text"
                            value={draft.title}
                            onChange={(event) => updateDraft('title', event.target.value)}
                            required
                          />
                        </label>
                      </div>

                      <label className="material-admin-field">
                        <span>Deskripsi modul *</span>
                        <textarea
                          rows="3"
                          value={draft.description}
                          onChange={(event) => updateDraft('description', event.target.value)}
                          required
                        />
                      </label>
                    </>
                  )}

                  <h3>{editingTopicIndex === null ? 'Topik modul' : `Topik ${editingTopicIndex + 1}`}</h3>
                  {editingTopicIndex === null && <p>Susun topik sesuai urutan pembelajaran.</p>}
                  <div className="material-admin-topic-list">
                    {draft.submaterials.map((topic, index) => (
                      (editingTopicIndex === null || index === editingTopicIndex) && (
                      <div className="material-admin-topic" key={topic.id || index}>
                        <span>Topik {index + 1}</span>
                        <input
                          type="text"
                          value={topic.title}
                          placeholder="Judul topik"
                          onChange={(event) => updateTopic(index, 'title', event.target.value)}
                          required
                        />
                        {draft.submaterials.length > 1 && (
                          <button
                            type="button"
                            aria-label={`Hapus Topik ${index + 1}`}
                            onClick={() => removeTopic(index)}
                          >
                            ×
                          </button>
                        )}
                        <div className="material-admin-topic-content">
                          {(topic.blocks || []).map((block, blockIndex) => (
                            <div className="material-admin-content-block" key={`${block.type}-${blockIndex}`}>
                              {block.type === 'image' ? (
                                <>
                                  {block.url ? (
                                    <>
                                      <img
                                        src={block.url}
                                        alt={block.caption || `Gambar topik ${index + 1}`}
                                        className="material-admin-block-preview"
                                      />
                                      <label className="material-admin-image-upload">
                                        <span>Ganti gambar</span>
                                        <input
                                          type="file"
                                          accept="image/jpeg,image/png,image/webp"
                                          onChange={(event) =>
                                            handleImageFile(index, blockIndex, event.target.files?.[0])
                                          }
                                        />
                                      </label>
                                    </>
                                  ) : (
                                    <label className="material-admin-image-upload">
                                      <span>Pilih gambar</span>
                                      <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={(event) =>
                                          handleImageFile(index, blockIndex, event.target.files?.[0])
                                        }
                                      />
                                    </label>
                                  )}
                                  {block.url && (
                                    <label className="material-admin-caption">
                                      <span>Keterangan gambar</span>
                                      <input
                                        type="text"
                                        value={block.caption || ''}
                                        placeholder="Opsional"
                                        onChange={(event) =>
                                          updateBlock(index, blockIndex, 'caption', event.target.value)
                                        }
                                      />
                                    </label>
                                  )}
                                </>
                              ) : (
                                block.type === 'heading' ? (
                                  <input
                                    className="material-admin-heading-input"
                                    type="text"
                                    value={block.text || ''}
                                    placeholder="Judul bagian atau subjudul modul"
                                    onChange={(event) =>
                                      updateBlock(index, blockIndex, 'text', event.target.value)
                                    }
                                  />
                                ) : block.type === 'code' ? (
                                  <div className="material-admin-code-editor">
                                    <input
                                      type="text"
                                      value={block.language || ''}
                                      placeholder="Bahasa kode (contoh: html, css, javascript)"
                                      onChange={(event) =>
                                        updateBlock(index, blockIndex, 'language', event.target.value)
                                      }
                                    />
                                    <textarea
                                      rows="7"
                                      value={block.code || ''}
                                      placeholder={'Tulis atau tempel kode di sini...\n<div>Contoh</div>'}
                                      onChange={(event) =>
                                        updateBlock(index, blockIndex, 'code', event.target.value)
                                      }
                                    />
                                  </div>
                                ) : block.type === 'list' ? (
                                  <div className="material-admin-list-editor">
                                    {(block.items || ['']).map((item, itemIndex) => (
                                      <div className="material-admin-list-row" key={itemIndex}>
                                        <span>{itemIndex + 1}</span>
                                        <input
                                          type="text"
                                          value={item}
                                          placeholder="Isi poin daftar"
                                          onChange={(event) =>
                                            updateListItem(index, blockIndex, itemIndex, event.target.value)
                                          }
                                        />
                                      </div>
                                    ))}
                                    <button
                                      type="button"
                                      className="material-admin-mini-button"
                                      onClick={() => addListItem(index, blockIndex)}
                                    >
                                      + Tambah poin
                                    </button>
                                  </div>
                                ) : block.type === 'table' ? (
                                  <div className="material-admin-table-editor">
                                    <input
                                      type="text"
                                      value={block.caption || ''}
                                      placeholder="Judul tabel (opsional)"
                                      onChange={(event) =>
                                        updateBlock(index, blockIndex, 'caption', event.target.value)
                                      }
                                    />
                                    <div
                                      className="material-admin-table-grid"
                                      style={{
                                        '--material-admin-table-columns': Math.max(
                                          (block.headers || []).length,
                                          1
                                        ),
                                      }}
                                    >
                                      {(block.headers || []).map((header, columnIndex) => (
                                        <input
                                          type="text"
                                          key={`header-${columnIndex}`}
                                          value={header}
                                          placeholder={`Judul kolom ${columnIndex + 1}`}
                                          onChange={(event) =>
                                            updateTableCell(index, blockIndex, -1, columnIndex, event.target.value)
                                          }
                                        />
                                      ))}
                                      {(block.rows || []).map((row, rowIndex) => (
                                        (row || []).map((cell, columnIndex) => (
                                          <input
                                            type="text"
                                            key={`row-${rowIndex}-${columnIndex}`}
                                            value={cell}
                                            placeholder={`Baris ${rowIndex + 1}, kolom ${columnIndex + 1}`}
                                            onChange={(event) =>
                                              updateTableCell(
                                                index,
                                                blockIndex,
                                                rowIndex,
                                                columnIndex,
                                                event.target.value
                                              )
                                            }
                                          />
                                        ))
                                      ))}
                                    </div>
                                    <div className="material-admin-table-actions">
                                      <button
                                        type="button"
                                        className="material-admin-mini-button"
                                        onClick={() => addTableColumn(index, blockIndex)}
                                      >
                                        + Tambah kolom
                                      </button>
                                      <button
                                        type="button"
                                        className="material-admin-mini-button"
                                        onClick={() => addTableRow(index, blockIndex)}
                                      >
                                        + Tambah baris
                                      </button>
                                    </div>
                                  </div>
                                ) : block.type === 'callout' ? (
                                  <div className="material-admin-callout-editor">
                                    <input
                                      type="text"
                                      value={block.title || ''}
                                      placeholder="Judul catatan"
                                      onChange={(event) =>
                                        updateBlock(index, blockIndex, 'title', event.target.value)
                                      }
                                    />
                                    <textarea
                                      rows="3"
                                      value={block.text || ''}
                                      placeholder="Isi catatan penting..."
                                      onChange={(event) =>
                                        updateBlock(index, blockIndex, 'text', event.target.value)
                                      }
                                    />
                                  </div>
                                ) : (
                                  <textarea
                                    rows="7"
                                    value={block.text || ''}
                                    placeholder="Tuliskan teks. Tekan Enter untuk membuat baris atau paragraf baru."
                                    onChange={(event) =>
                                      updateBlock(index, blockIndex, 'text', event.target.value)
                                    }
                                  />
                                )
                              )}
                              <button
                                type="button"
                                className="material-admin-block-remove"
                                aria-label="Hapus blok"
                                onClick={() => removeBlock(index, blockIndex)}
                              >
                                ×
                              </button>
                            </div>
                          ))}
                          <div className="material-admin-block-actions">
                            <button type="button" onClick={() => addBlock(index, 'paragraph')}>
                              + Tambah blok teks
                            </button>
                            <button type="button" onClick={() => addBlock(index, 'heading')}>
                              + Tambah subjudul
                            </button>
                            <button type="button" onClick={() => addBlock(index, 'code')}>
                              + Tambah kode
                            </button>
                            <button type="button" onClick={() => addBlock(index, 'list')}>
                              + Tambah daftar poin
                            </button>
                            <button type="button" onClick={() => addBlock(index, 'table')}>
                              + Tambah tabel
                            </button>
                            <button type="button" onClick={() => addBlock(index, 'callout')}>
                              + Tambah catatan
                            </button>
                            <button type="button" onClick={() => addBlock(index, 'image')}>
                              + Tambah gambar
                            </button>
                          </div>
                        </div>
                      </div>
                      )
                    ))}
                  </div>
                  {editingTopicIndex === null && (
                    <button type="button" className="material-admin-add-topic" onClick={addTopic}>
                      + Tambah topik
                    </button>
                  )}
                </section>

                <aside className="material-admin-card material-admin-guide-card">
                  <h2>Panduan modul</h2>
                  <ol>
                    <li><span>1</span>Gunakan nomor modul dari 1 sampai 12.</li>
                    <li><span>2</span>Judul modul harus singkat dan jelas.</li>
                    <li><span>3</span>Tambahkan topik yang memiliki urutan pembelajaran.</li>
                  </ol>
                  {view === 'edit' && selectedMeeting && (
                    <div className="material-admin-preview">
                      <strong>Ringkasan modul</strong>
                      <span>Modul {selectedMeeting.meeting_number}</span>
                      <small>{draft.submaterials.filter((topic) => topic.title).length} topik · {' '}
                        {selectedMeeting.exam_check_id ? '1 aktivitas' : 'Belum ada aktivitas'}</small>
                    </div>
                  )}
                </aside>

                <div className="material-admin-form-actions">
                  <button
                    type="button"
                    className="material-admin-secondary"
                    onClick={() => setView(editingTopicIndex === null ? 'list' : 'detail')}
                  >
                    {editingTopicIndex === null ? 'Batal' : 'Kembali ke modul'}
                  </button>
                  <button type="submit" className="material-admin-primary" disabled={isSaving}>
                    {isSaving
                      ? 'Menyimpan...'
                      : isAddingTopic
                        ? 'Simpan topik'
                        : view === 'edit'
                          ? 'Simpan perubahan'
                          : 'Simpan modul'}
                  </button>
                </div>
              </form>
            </>
          )}

          {view === 'detail' && selectedMeeting && (
            <>
              <div className="material-admin-detail-heading">
                <button type="button" className="material-admin-back" onClick={() => setView('list')}>
                  ‹ Daftar Modul
                </button>
                <div>
                  <h1>{selectedMeeting.title}</h1>
                  <p>Modul {selectedMeeting.meeting_number} · Dasar Rekayasa Perangkat Lunak</p>
                </div>
                <button
                  type="button"
                  className="material-admin-primary material-admin-add-topic-action"
                  onClick={() => openEdit(selectedMeeting, null, true)}
                >
                  <span aria-hidden="true">+</span>
                  Tambah topik
                </button>
              </div>

              <div className="material-admin-detail-grid">
                <section className="material-admin-card material-admin-detail-card">
                  <h2>Tentang modul</h2>
                  <p>{selectedMeeting.description || 'Belum ada deskripsi modul.'}</p>

                  <h3>Topik pembelajaran</h3>
                  {selectedMeeting.submaterials?.length ? (
                    <div className="material-admin-detail-topics">
                      {selectedMeeting.submaterials.map((topic, index) => (
                        <div className="material-admin-detail-topic" key={topic.id}>
                          <div className="material-admin-detail-topic-copy">
                            <span>{String(topic.order_index).padStart(2, '0')}</span>
                            <strong>{topic.title}</strong>
                            <small>Topik {topic.order_index}</small>
                          </div>
                          <button
                            type="button"
                            className="material-admin-detail-topic-edit"
                            onClick={() => openEdit(selectedMeeting, index)}
                          >
                            Edit bagian
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="material-admin-empty">Belum ada topik pembelajaran.</div>
                  )}
                </section>

                <aside className="material-admin-card material-admin-summary-card">
                  <h2>Ringkasan modul</h2>
                  <dl>
                    <div><dt>Nomor urut</dt><dd>Modul {selectedMeeting.meeting_number}</dd></div>
                    <div><dt>Materi</dt><dd>{selectedMeeting.submaterials?.length || 0} topik</dd></div>
                    <div><dt>Aktivitas</dt><dd>{selectedMeeting.exam_check_id ? '1 aktivitas' : 'Belum ada'}</dd></div>
                  </dl>
                  {selectedMeeting.exam_check_id && (
                    <span className="material-admin-status">1 aktivitas tersedia</span>
                  )}
                  <button
                    type="button"
                    className="material-admin-delete-button"
                    onClick={() => setDeleteMeetingNumber(selectedMeeting.meeting_number)}
                  >
                    Hapus modul
                  </button>
                </aside>
              </div>
            </>
          )}
        </main>
      </div>

      {deleteMeetingNumber && (
        <div
          className="material-admin-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSaving) setDeleteMeetingNumber(null);
          }}
        >
          <section className="material-admin-delete-dialog" role="dialog" aria-modal="true">
            <h2>Hapus modul?</h2>
            <p>Modul {deleteMeetingNumber} beserta seluruh topik dan aktivitas terkait akan dihapus.</p>
            <div className="material-admin-dialog-actions">
              <button
                type="button"
                className="material-admin-secondary"
                onClick={() => setDeleteMeetingNumber(null)}
                disabled={isSaving}
              >
                Kembali
              </button>
              <button
                type="button"
                className="material-admin-danger"
                onClick={handleDelete}
                disabled={isSaving}
              >
                {isSaving ? 'Menghapus...' : 'Hapus modul'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
