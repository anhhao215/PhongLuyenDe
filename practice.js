// Practice collections can include essay questions and run without a timer.
const originalLibraryReferences = library;
library = function() {
  const html = originalLibraryReferences();
  return html + ((filter === 'all' || filter === 'THPTQG') && !search ? referenceCards() : '');
};
const originalStartPractice = start;
const originalTimeFmtPractice = timeFmt;
timeFmt = function(seconds) { return quiz?.exam.untimed ? 'Tự do' : originalTimeFmtPractice(seconds); };
start = function(id) {
  originalStartPractice(id);
  if (quiz?.exam.untimed) {
    clearInterval(quiz.clock);
    const timer = $('#timer');
    if (timer) timer.textContent = 'Tự do';
  }
};
const originalAnswerPractice = answerHTML;
answerHTML = function(q, a) {
  if (q.type === 'essay') return `<label class="field">Bài giải của bạn<textarea class="input-answer" id="text-answer" rows="7" placeholder="Nhập bài giải (không bắt buộc)">${esc(a || '')}</textarea></label><p class="question-hint">Đối chiếu lời giải sau khi hoàn thành.</p>`;
  return originalAnswerPractice(q, a);
};
const originalFinishPractice = finish;
finish = function() {
  if (!quiz || quiz.done || !quiz.exam.questions.some(q => q.type === 'essay')) return originalFinishPractice();
  clearInterval(quiz.clock);
  const graded = quiz.exam.questions.filter(q => q.type !== 'essay');
  quiz.correct = graded.filter(q => equalAnswer(q, quiz.answers[q.id])).length;
  quiz.done = true;
  quiz.selfReview = true;
  if (graded.length) {
    history.push({title:quiz.exam.title, exam:quiz.exam.exam, score:Math.round(100*quiz.correct/graded.length), correct:quiz.correct, total:graded.length, date:new Date().toISOString()});
    history = history.slice(-100);
    try { localStorage.setItem('on-attempts', JSON.stringify(history)); } catch {}
  }
  render();
};
const originalResultPractice = resultPage;
resultPage = function() {
  if (!quiz?.selfReview) return originalResultPractice();
  return `<div class="result-hero"><h1>${esc(quiz.exam.title)}</h1><p>Đối chiếu bài giải và lời giải mẫu.</p><button class="button" data-home>Về tổng quan</button></div><div class="result-grid">${quiz.exam.questions.map((q,i)=>`<article class="result-item"><h3>${i+1}. ${esc(q.prompt)}</h3><p>Bài làm: ${esc(quiz.answers[q.id] || 'Chưa trả lời')}</p><p class="explanation">${esc(q.explanation || q.answer || '')}</p></article>`).join('')}</div>`;
};
