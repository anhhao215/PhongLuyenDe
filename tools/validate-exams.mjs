import { readFile } from 'node:fs/promises';

const file = new URL('../data/exams.json', import.meta.url);
const manifest = JSON.parse(await readFile(file, 'utf8'));
const exams = [...(manifest.exams || [])];
for (const path of manifest.examFiles || []) {
  const examFile = new URL(path, new URL('../', import.meta.url));
  const parsed = JSON.parse(await readFile(examFile, 'utf8'));
  exams.push(...(Array.isArray(parsed) ? parsed : [parsed]));
}

const issues = [];
const allowedExams = new Set(['TSA', 'HSA', 'THPTQG']);
const allowedModes = new Set(['full', 'section', 'practice']);
const allowedTypes = new Set(['single', 'multiple', 'order', 'truefalse', 'short', 'fill', 'multipart', 'essay']);
const ids = new Set();

function validateTexDelimiters(value, at) {
  if (typeof value === 'string') {
    const pairs = [[/\\\(/g, /\\\)/g, 'inline'], [/\\\[/g, /\\\]/g, 'display']];
    for (const [open, close, name] of pairs) {
      const opens = value.match(open)?.length || 0;
      const closes = value.match(close)?.length || 0;
      if (opens !== closes) issues.push(`${at}: dấu LaTeX ${name} chưa cân bằng (${opens} mở, ${closes} đóng).`);
    }
  } else if (Array.isArray(value)) {
    value.forEach((item, i) => validateTexDelimiters(item, `${at}[${i}]`));
  } else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) validateTexDelimiters(item, `${at}.${key}`);
  }
}

function validateQuestions(owner, questions, passages, globalQuestionIds) {
  if (!Array.isArray(questions) || questions.length === 0) {
    issues.push(`${owner}: cần có ít nhất một câu hỏi.`);
    return;
  }
  const passageIds = new Set();
  for (const [i, passage] of (passages || []).entries()) {
    if (!passage.id || passageIds.has(passage.id)) issues.push(`${owner}: ID ngữ liệu ${i + 1} bị thiếu hoặc trùng.`);
    else passageIds.add(passage.id);
    if (!(passage.content || passage.text)) issues.push(`${owner}: ngữ liệu ${passage.id || i + 1} chưa có nội dung.`);
    validateTexDelimiters(passage, `${owner}, ngữ liệu ${i + 1}`);
  }
  for (const [i, q] of questions.entries()) {
    const at = `${owner}, câu ${i + 1}`;
    if (!q.id || globalQuestionIds.has(q.id)) issues.push(`${at}: ID câu hỏi bị thiếu hoặc trùng trong đề.`);
    else globalQuestionIds.add(q.id);
    validateTexDelimiters(q, at);
    if (!allowedTypes.has(q.type)) { issues.push(`${at}: loại câu hỏi không hợp lệ.`); continue; }
    if (!q.prompt) issues.push(`${at}: thiếu prompt.`);
    if (q.passageId && !passageIds.has(q.passageId)) issues.push(`${at}: passageId không trỏ tới ngữ liệu đề khai báo.`);
    if (q.type === 'single' || q.type === 'multiple') {
      if (!Array.isArray(q.options) || q.options.length < 2) issues.push(`${at}: cần ít nhất hai options.`);
      const answers = q.type === 'single' ? [q.answer] : q.answer;
      if (!Array.isArray(answers) || answers.length === 0 || answers.some(a => !Number.isInteger(a) || a < 0 || a >= (q.options || []).length)) issues.push(`${at}: answer phải là chỉ số phương án hợp lệ (bắt đầu từ 0).`);
    }
    if (q.type === 'truefalse' && (!Array.isArray(q.statements) || !q.statements.length || q.statements.some(s => !s.text || typeof s.answer !== 'boolean'))) issues.push(`${at}: statements cần có text và answer true/false.`);
    if (q.type === 'multipart' && (!Array.isArray(q.parts) || !q.parts.length || q.parts.some(p => p.answer === undefined || p.answer === ''))) issues.push(`${at}: multipart cần có parts và đáp án cho từng ý.`);
    if (q.type === 'order' && (!Array.isArray(q.items) || !Array.isArray(q.answer) || q.answer.length !== q.items.length || new Set(q.answer).size !== q.items.length || q.answer.some(x => !Number.isInteger(x) || x < 0 || x >= q.items.length))) issues.push(`${at}: answer cần chứa thứ tự hợp lệ của toàn bộ items.`);
    if (['short', 'fill', 'essay'].includes(q.type) && (q.answer === undefined || q.answer === '')) issues.push(`${at}: thiếu đáp án.`);
    if (!q.explanation) issues.push(`${at}: nên bổ sung lời giải để người học đối chiếu.`);
  }
}

for (const [i, exam] of exams.entries()) {
  const at = `Đề ${i + 1} (${exam.id || 'chưa có ID'})`;
  if (!exam.id || ids.has(exam.id)) issues.push(`${at}: ID đề bị thiếu hoặc trùng.`); else ids.add(exam.id);
  if (!allowedExams.has(exam.exam)) issues.push(`${at}: exam phải là TSA, HSA hoặc THPTQG.`);
  if (!exam.title) issues.push(`${at}: cần có title.`);
  const mode = exam.mode || (Array.isArray(exam.sections) ? 'full' : 'practice');
  if (!allowedModes.has(mode)) issues.push(`${at}: mode phải là full, section hoặc practice.`);
  const questionIds = new Set();
  if (Array.isArray(exam.sections)) {
    if (mode !== 'full') issues.push(`${at}: đề có sections phải dùng mode "full".`);
    if ((exam.exam === 'TSA' || exam.exam === 'HSA') && exam.sections.length !== 3) issues.push(`${at}: đề full TSA/HSA cần đủ 3 phần.`);
    const sectionIds = new Set();
    for (const [j, section] of exam.sections.entries()) {
      const sectionAt = `${at}, phần ${j + 1}`;
      if (!section.id || sectionIds.has(section.id)) issues.push(`${sectionAt}: ID phần thi bị thiếu hoặc trùng.`);
      else sectionIds.add(section.id);
      if (!section.subject) issues.push(`${sectionAt}: thiếu subject.`);
      if (!Number.isFinite(Number(section.duration)) || Number(section.duration) <= 0) issues.push(`${sectionAt}: duration phải là số phút dương.`);
      validateQuestions(sectionAt, section.questions, section.passages, questionIds);
    }
    if (!Number.isFinite(Number(exam.duration)) || Number(exam.duration) <= 0) issues.push(`${at}: đề full cần duration tổng dương.`);
  } else {
    if (!exam.subject) issues.push(`${at}: cần có subject.`);
    if (!Number.isFinite(Number(exam.duration)) || Number(exam.duration) <= 0) issues.push(`${at}: duration phải là số phút dương.`);
    validateQuestions(at, exam.questions, exam.passages, questionIds);
  }
}

if (issues.length) {
  console.error(`Có ${issues.length} vấn đề trong ngân hàng đề:\n- ${issues.join('\n- ')}`);
  process.exitCode = 1;
} else {
  const questionCount = exams.reduce((n, exam) => n + (exam.sections ? exam.sections.reduce((m, section) => m + section.questions.length, 0) : exam.questions.length), 0);
  console.log(`Ngân hàng hợp lệ: ${exams.length} tệp đề, ${questionCount} câu hỏi.`);
}
