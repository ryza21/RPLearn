import MaterialContent from './MaterialContent.jsx';
import Module1 from './modules/Module1.jsx';
import Module2 from './modules/Module2.jsx';
import Module3 from './modules/Module3.jsx';
import Module4 from './modules/Module4.jsx';
import Module5 from './modules/Module5.jsx';
import Module6 from './modules/Module6.jsx';
import Module7 from './modules/Module7.jsx';
import Module8 from './modules/Module8.jsx';
import Module9 from './modules/Module9.jsx';
import Module10 from './modules/Module10.jsx';
import Module11 from './modules/Module11.jsx';
import Module12 from './modules/Module12.jsx';

const moduleRenderers = {
  1: Module1,
  2: Module2,
  3: Module3,
  4: Module4,
  5: Module5,
  6: Module6,
  7: Module7,
  8: Module8,
  9: Module9,
  10: Module10,
  11: Module11,
  12: Module12,
};

export default function ModuleContent({
  meetingNumber,
  submaterialOrderIndex,
  submaterialTitle,
  content,
}) {
  const ModuleRenderer = moduleRenderers[Number(meetingNumber)] || MaterialContent;
  return (
    <ModuleRenderer
      content={content}
      submaterialOrderIndex={submaterialOrderIndex}
      submaterialTitle={submaterialTitle}
    />
  );
}
