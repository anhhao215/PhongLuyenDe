// Structured editing controls for the Studio question list.
const renderBase=render;
let activeSection=0,sectionOwner=null;
render=function(){
  if(draft?.sections?.length){
    if(sectionOwner!==draft){sectionOwner=draft;activeSection=0}
    activeSection=Math.min(activeSection,draft.sections.length-1);
    const section=draft.sections[activeSection];
    for(const key of ['questions','passages'])Object.defineProperty(draft,key,{configurable:true,enumerable:false,get:()=>section[key]??(section[key]=[])});
  }
  renderBase();
  if(!draft)return;
  if(draft.sections?.length){
    const selector=document.createElement('div');selector.className='question-box';
    const section=draft.sections[activeSection];
    selector.innerHTML=`<label class="field">Phần đang biên tập<select data-section-select>${draft.sections.map((s,i)=>`<option value="${i}" ${i===activeSection?'selected':''}>${esc(s.subject||'Phần '+(i+1))}</option>`).join('')}</select></label><div class="fields"><label class="field">Tên phần<input data-section-field="subject" value="${esc(section.subject)}"></label><label class="field">Thời lượng<input type="number" min="1" data-section-field="duration" value="${esc(section.duration)}"></label></div>`;
    el('editor').querySelector('.section-heading')?.before(selector);
    const add=el('editor').querySelector('[data-add]');if(add)add.removeAttribute('data-add');
    const addSectionQuestion=document.createElement('button');addSectionQuestion.className='secondary';addSectionQuestion.textContent='+ Thêm câu';addSectionQuestion.dataset.addSectionQuestion='';
    el('editor').querySelector('.section-heading')?.append(addSectionQuestion);
  }
  const passagePanel=document.createElement('div');
  passagePanel.className='question-box';
  passagePanel.innerHTML=`<div class="section-heading"><h2>Ngữ liệu</h2><button class="secondary" data-add-passage>+ Thêm ngữ liệu</button></div>${(draft.passages||[]).map((p,i)=>`<div class="fields"><label class="field">ID<input data-passage="${i}" data-key="id" value="${esc(p.id)}"></label><label class="field">Tiêu đề<input data-passage="${i}" data-key="title" value="${esc(p.title)}"></label><label class="field wide">Nội dung<textarea data-passage="${i}" data-key="content">${esc(p.content||p.text)}</textarea></label><button class="secondary" data-remove-passage="${i}">Xóa ngữ liệu</button></div>`).join('')}`;
  el('editor').querySelector('.section-heading')?.before(passagePanel);
  document.querySelectorAll('[data-question]').forEach(area=>{
    const i=Number(area.dataset.question),q=draft.questions[i],box=area.closest('details');
    const options=(q.options||[]).map((v,j)=>`<label class="field">Phương án ${String.fromCharCode(65+j)}<input data-edit-option="${j}" value="${esc(v)}"></label>`).join('');
    const statements=(q.statements||[]).map((s,j)=>`<div class="field wide"><input data-edit-statement="${j}" value="${esc(s.text)}"><select data-edit-truth="${j}"><option value="true" ${s.answer===true?'selected':''}>Đúng</option><option value="false" ${s.answer===false?'selected':''}>Sai</option></select></div>`).join('');
    const choices=['single','multiple','truefalse','short','fill','order','multipart'];
    const answer=q.type==='single'?String.fromCharCode(65+Number(q.answer||0)):Array.isArray(q.answer)?q.answer.join(','):q.answer??'';
    const controls=document.createElement('div');
    controls.className='fields question-controls';
    controls.innerHTML=`<label class="field">Dạng câu<select data-edit-type>${choices.map(t=>`<option value="${t}" ${t===q.type?'selected':''}>${esc(typesLabel(t))}</option>`).join('')}</select></label>
    <label class="field">ID<input data-edit-id value="${esc(q.id)}"></label>
    <label class="field wide">Nội dung câu hỏi<textarea data-edit-prompt rows="4">${esc(q.prompt)}</textarea></label>
    <label class="field wide">Ngữ liệu<select data-edit-passage><option value="">Không dùng</option>${(draft.passages||[]).map(p=>`<option value="${esc(p.id)}" ${q.passageId===p.id?'selected':''}>${esc(p.title||p.id)}</option>`).join('')}</select></label>
    ${q.type==='single'||q.type==='multiple'?options+'<button class="secondary" data-add-option>+ Thêm phương án</button>':''}
    ${q.type==='truefalse'?statements+'<button class="secondary" data-add-statement>+ Thêm nhận định</button>':''}
    ${q.type==='order'?(q.items||[]).map((v,j)=>`<label class="field wide">Mục ${j+1}<input data-edit-item="${j}" value="${esc(v)}"></label>`).join('')+'<button class="secondary" data-add-item>+ Thêm mục</button>':''}
    ${q.type==='multipart'?(q.parts||[]).map((v,j)=>`<label class="field">Tên ý ${j+1}<input data-edit-part="${j}" data-key="label" value="${esc(v.label)}"></label><label class="field">Đáp án<input data-edit-part="${j}" data-key="answer" value="${esc(v.answer)}"></label>`).join('')+'<button class="secondary" data-add-part>+ Thêm ý</button>':''}
    ${q.type==='order'?`<label class="field wide">Thứ tự đáp án (chỉ số từ 0)<input data-edit-answer value="${esc(answer)}"></label>`:''}
    ${['single','multiple','short','fill'].includes(q.type)?`<label class="field wide">Đáp án ${q.type==='single'?'(A, B, C, D)':q.type==='multiple'?'(chỉ số từ 0, cách nhau bằng dấu phẩy)':''}<input data-edit-answer value="${esc(answer)}"></label>`:''}
    <label class="field wide">Lời giải<textarea data-edit-explanation rows="4">${esc(q.explanation)}</textarea></label>`;
    controls.dataset.editIndex=String(i);
    const preview=document.createElement('div');
    preview.className='question-preview';
    const caption=document.createElement('small');caption.textContent='Xem trước';
    const content=document.createElement('div');content.className='preview-content';content.textContent=q.prompt||'Nội dung câu hỏi sẽ hiện tại đây.';
    preview.append(caption,content);
    box.insertBefore(controls,area.parentElement);
    box.insertBefore(preview,area.parentElement);
    window.MathJax?.typesetPromise?.([preview]).catch(()=>{});
    area.parentElement.remove();
    const raw=document.createElement('details');
    raw.innerHTML=`<summary>JSON nâng cao</summary><textarea data-question="${i}" rows="8">${esc(JSON.stringify(q,null,2))}</textarea>`;
    box.insertBefore(raw,box.lastElementChild);
  });
};
function typesLabel(t){return ({single:'Một lựa chọn',multiple:'Nhiều lựa chọn',truefalse:'Đúng / Sai',short:'Trả lời ngắn',fill:'Điền từ',order:'Sắp xếp',multipart:'Nhiều ý'})[t]||t}
el('editor').addEventListener('input',ev=>{
  const t=ev.target,group=t.closest('[data-edit-index]');if(!group)return;
  const q=draft.questions[Number(group.dataset.editIndex)];
  if(t.hasAttribute('data-edit-type')){
    const type=t.value;const next={id:q.id,type,prompt:q.prompt,explanation:q.explanation};
    if(type==='single'||type==='multiple'){next.options=['','','',''];next.answer=type==='single'?0:[0]}
    else if(type==='truefalse')next.statements=[{text:'',answer:true}];
    else if(type==='order'){next.items=['',''];next.answer=[0,1]}
    else if(type==='multipart')next.parts=[{label:'Ý 1',answer:''}];
    else next.answer='';
    draft.questions[Number(group.dataset.editIndex)]=next;mark();render();return;
  }
  if(t.hasAttribute('data-edit-id'))q.id=t.value;
  if(t.hasAttribute('data-edit-prompt'))q.prompt=t.value;
  if(t.hasAttribute('data-edit-passage'))q.passageId=t.value||undefined;
  if(t.hasAttribute('data-edit-explanation'))q.explanation=t.value;
  if(t.dataset.editOption!==undefined)q.options[Number(t.dataset.editOption)]=t.value;
  if(t.dataset.editItem!==undefined)q.items[Number(t.dataset.editItem)]=t.value;
  if(t.dataset.editPart!==undefined)q.parts[Number(t.dataset.editPart)][t.dataset.key]=t.value;
  if(t.dataset.editStatement!==undefined)q.statements[Number(t.dataset.editStatement)].text=t.value;
  if(t.dataset.editTruth!==undefined)q.statements[Number(t.dataset.editTruth)].answer=t.value==='true';
  if(t.hasAttribute('data-edit-answer')){
    if(q.type==='single')q.answer=Math.max(0,'ABCD'.indexOf(t.value.trim().toUpperCase()));
    else if(q.type==='multiple'||q.type==='order')q.answer=t.value.split(',').filter(x=>x.trim()!=='').map(x=>Number(x.trim())).filter(Number.isInteger);
    else q.answer=t.value;
  }
  mark();
  if(t.hasAttribute('data-edit-prompt')){const preview=group.parentElement.querySelector('.preview-content');if(preview){window.MathJax?.typesetClear?.([preview]);preview.textContent=t.value;window.MathJax?.typesetPromise?.([preview]).catch(()=>{})}}
  const raw=group.parentElement.querySelector('textarea[data-question]');if(raw)raw.value=JSON.stringify(q,null,2);
});
el('editor').addEventListener('input',ev=>{
  const sectionTarget=ev.target;
  if(sectionTarget.hasAttribute('data-section-select')){activeSection=Number(sectionTarget.value);render();return}
  if(sectionTarget.dataset.sectionField){draft.sections[activeSection][sectionTarget.dataset.sectionField]=sectionTarget.dataset.sectionField==='duration'?Number(sectionTarget.value):sectionTarget.value;mark();return}
  const t=ev.target;if(t.dataset.passage===undefined)return;
  const p=draft.passages[Number(t.dataset.passage)];if(!p)return;
  if(t.dataset.key==='id'){const old=p.id;p.id=t.value;for(const q of draft.questions||[])if(q.passageId===old)q.passageId=p.id}
  else p[t.dataset.key]=t.value;
  mark();
});
el('editor').addEventListener('click',ev=>{
  const b=ev.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-add-section-question')){draft.questions.push({id:'q-'+Date.now(),type:'single',prompt:'',options:['','','',''],answer:0,explanation:''});mark();render()}
  if(b.hasAttribute('data-add-passage')){(draft.passages??=[]).push({id:'p-'+Date.now(),title:'Ngữ liệu mới',content:''});mark();render()}
  if(b.dataset.removePassage!==undefined&&confirm('Xóa ngữ liệu và liên kết của các câu hỏi?')){const i=Number(b.dataset.removePassage),id=draft.passages[i].id;draft.passages.splice(i,1);for(const q of draft.questions||[])if(q.passageId===id)delete q.passageId;mark();render()}
  if(b.hasAttribute('data-add-statement')){const group=b.closest('[data-edit-index]'),q=draft.questions[Number(group.dataset.editIndex)];(q.statements??=[]).push({text:'',answer:true});mark();render()}
  if(b.hasAttribute('data-add-option')||b.hasAttribute('data-add-item')||b.hasAttribute('data-add-part')){
    const group=b.closest('[data-edit-index]'),q=draft.questions[Number(group.dataset.editIndex)];
    if(b.hasAttribute('data-add-option'))q.options.push('');
    if(b.hasAttribute('data-add-item')){q.items.push('');q.answer.push(q.items.length-1)}
    if(b.hasAttribute('data-add-part'))q.parts.push({label:'Ý '+(q.parts.length+1),answer:''});
    mark();render();
  }
});

