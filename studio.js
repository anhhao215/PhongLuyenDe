// Entry to the local exam editor.
const editorLink = document.createElement('a');
editorLink.className = 'studio-link';
editorLink.href = './admin.html';
editorLink.textContent = 'Quản lý đề ↗';
if(!window.T2Cloud?.configured())document.querySelector('.top-actions')?.prepend(editorLink);
else window.T2Cloud.isAdmin().then(admin=>{if(admin)document.querySelector('.top-actions')?.prepend(editorLink)}).catch(()=>{});
const accountLink=document.createElement('a');
accountLink.className='studio-link';
accountLink.href='./account.html';
accountLink.textContent='Tài khoản';
document.querySelector('.top-actions')?.prepend(accountLink);
if(window.T2Cloud?.configured()){
  const originalFinish=finish;
  finish=function(){
    const before=history.length;
    originalFinish();
    if(history.length&&quiz?.done){
      const attempt=history[history.length-1];
      window.T2Cloud.saveAttempt(attempt).catch(()=>toast('Chưa đồng bộ được lịch sử.'));
    }
  };
  window.T2Cloud.attempts().then(items=>{
    if(items){history=items;if(view==='history')render()}
  }).catch(()=>{});
}
