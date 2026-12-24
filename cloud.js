(() => {
  const config=window.T2_CONFIG||{};
  let client;
  const configured=()=>Boolean(config.url&&config.anonKey);
  function db(){
    if(!configured())throw Error('Chưa cấu hình Supabase.');
    if(!window.supabase)throw Error('Không tải được dịch vụ tài khoản.');
    const endpoint=config.useProxy ? location.origin+'/backend' : config.url;
    return client??=(window.supabase.createClient(endpoint,config.anonKey));
  }
  async function session(){if(!configured())return null;const {data,error}=await db().auth.getSession();if(error)throw error;return data.session}
  async function isAdmin(){const s=await session();if(!s)return false;const {data,error}=await db().from('t2_admins').select('user_id').eq('user_id',s.user.id).maybeSingle();if(error)throw error;return Boolean(data)}
  async function requireAdmin(){if(!await isAdmin())throw Error('Bạn cần đăng nhập bằng tài khoản quản trị.')}
  async function published(){if(!configured())return [];const {data,error}=await db().from('t2_exams').select('content').eq('published',true);if(error)throw error;return data.map(x=>x.content)}
  async function adminExams(){await requireAdmin();const {data,error}=await db().from('t2_exams').select('content,published');if(error)throw error;return data}
  async function saveExam(content,published){await requireAdmin();const {error}=await db().from('t2_exams').upsert({id:content.id,content,published});if(error)throw error}
  async function saveAttempt(attempt){const s=await session();if(!s)return;const {error}=await db().from('t2_attempts').insert({user_id:s.user.id,content:attempt});if(error)throw error}
  async function attempts(){const s=await session();if(!s)return null;const {data,error}=await db().from('t2_attempts').select('content').eq('user_id',s.user.id).order('created_at',{ascending:true}).limit(100);if(error)throw error;return data.map(x=>x.content)}
  window.T2Cloud={configured,db,session,isAdmin,requireAdmin,published,adminExams,saveExam,saveAttempt,attempts};
})();
