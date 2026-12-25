// Convert common practice collections into the website's exam format.
function math(text) {
  return String(text ?? '').replace(/\$\$([\s\S]*?)\$\$/g, (_, x) => '\\[' + x + '\\]')
    .replace(/\$([^$\n]+?)\$/g, (_, x) => '\\(' + x + '\\)');
}
export function normalizeExam(input, { title, exam, subject, mode }) {
  const data = structuredClone(input);
  const meta = data.meta || {};
  const groups = Array.isArray(data.sections) && Array.isArray(data.questions) ? data.sections : null;
  if (groups && mode === 'full') throw Error('Đây là bộ luyện có nhóm chủ đề. Hãy chọn Bộ luyện.');
  if (groups) {
    const names = new Map(groups.map(s => [String(s.id), s.title]));
    data.questions = data.questions.map(q => ({...q, sectionName: names.get(String(q.sectionId)) || ''}));
    delete data.sections;
  }
  data.id ||= `${exam.toLowerCase()}-${String(title).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}`;
  data.title = title.trim(); data.exam = exam; data.mode = mode;
  data.subject ||= meta.subject || subject;
  if (mode !== 'full') {
    data.subject = subject;
    // Untimed practice uses an explicit untimed flag; duration remains a valid fallback.
    data.untimed = mode === 'practice' && !Number(data.duration || meta.duration);
    data.duration = Number(data.duration || meta.duration) || 60;
    if (Array.isArray(data.questions)) data.questions = data.questions.map(q => ({...q,
      prompt: math(q.prompt || q.statement || q.title),
      type: q.type === 'essay' ? 'essay' : q.type,
      answer: typeof q.answer === 'string' ? math(q.answer) : q.answer,
      explanation: math(q.explanation || (q.type === 'essay' ? [q.answer, q.hint].filter(Boolean).join('\n\n') : q.hint) || '')
    }));
  }
  return data;
}
