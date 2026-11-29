/* Course metadata + topic taxonomy */
window.EXAM = {
  title: 'ARIN5305 Artificial Intelligence in Software Engineering',
  date: '2026-12-10T19:00:00+08:00',
  dateLabel: '2026年12月10日周四 19:00-21:00',
  dateLabelEn: 'Thu 10 Dec 2026, 19:00–21:00',
  dateShort: '12 月 10 日 19:00',
  dateShortEn: '10 Dec, 19:00',
  duration: 120,
  venue: 'Rm 1527, Lift 22',
  section: 'L1',
  instructor: 'CHEUNG, Shing-Chi',
  format: 'open hard-copy notes'
};

/* Estimated exam weight (marks) is shown in the UI to prioritise study time. */
window.TOPICS = [
  { id: 'concepts',      label: '基本概念',        weight: 10, group: '测试基础' },
  { id: 'graph',         label: '图覆盖',          weight: 10, group: '测试基础' },
  { id: 'dataflow',      label: '数据流覆盖',      weight: 8,  group: '测试基础' },
  { id: 'instrumentation', label: '覆盖率插桩',    weight: 3,  group: '测试基础' },
  { id: 'junit',         label: '单元测试 / JUnit', weight: 4,  group: '测试基础' },
  { id: 'randoop',       label: '随机测试 Randoop', weight: 8,  group: '自动化测试生成' },
  { id: 'symbolic',      label: '符号执行',        weight: 6,  group: '自动化测试生成' },
  { id: 'concolic',      label: 'Concolic 测试',   weight: 6,  group: '自动化测试生成' },
  { id: 'evosuite',      label: '搜索式 EvoSuite', weight: 6,  group: '自动化测试生成' },
  { id: 'fl',            label: '故障定位',        weight: 8,  group: '定位 · 修复' },
  { id: 'mutation',      label: '变异测试',        weight: 8,  group: '定位 · 修复' },
  { id: 'apr',           label: '自动程序修复',    weight: 8,  group: '定位 · 修复' },
  { id: 'llm',           label: 'LLM for SE',      weight: 7,  group: 'LLM 与 Agent' },
  { id: 'harness',       label: 'Harness 工程',    weight: 8,  group: 'LLM 与 Agent' }
];
