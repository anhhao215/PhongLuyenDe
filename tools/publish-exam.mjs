import { readFile, writeFile, mkdir, unlink } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { normalizeExam } from './normalize-exam.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const subjects = {
  TSA: ['Tư duy toán học', 'Tư duy đọc hiểu', 'Tư duy khoa học'],
  HSA: ['Định lượng', 'Định tính', 'Khoa học / Tiếng Anh'],
  THPTQG: ['Toán']
};
const slug = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90);
function run(command, args) {
  const r = spawnSync(command, args, { cwd: root, encoding: 'utf8', windowsHide: true });
  if (r.error || r.status !== 0) throw Error((r.stderr || r.stdout || r.error?.message || 'Lệnh thất bại').trim());
  return r.stdout.trim();
}
async function main() {
  const job = JSON.parse(await readFile(process.argv[2], 'utf8'));
  const { file, title, exam, subject, mode } = job;
  if (!subjects[exam] || !['section','practice','full'].includes(mode) || !String(title||'').trim()) throw Error('Thông tin phân loại chưa hợp lệ.');
  if (mode !== 'full' && !subjects[exam].includes(subject)) throw Error('Phần thi không hợp lệ.');
  if (run('git',['status','--porcelain','--','data/exams.json'])) throw Error('Danh mục data/exams.json đang có thay đổi chưa commit. Hãy lưu thay đổi này trước khi tải đề.');
  if (run('git',['branch','--show-current']) !== 'main') throw Error('Hãy chuyển về nhánh main trước khi tải lên.');
  run('git',['remote','get-url','origin']);
  const input = JSON.parse((await readFile(file,'utf8')).replace(/^\uFEFF/,''));
  const examData = Array.isArray(input) && input.length === 1 ? input[0] : input;
  if (!examData || Array.isArray(examData) || typeof examData !== 'object') throw Error('Chọn JSON chứa một đề thi.');
  if (mode === 'full' && exam !== 'THPTQG' && !Array.isArray(examData.sections)) throw Error('Đề full TSA/HSA cần có sections.');
  const name = slug(title);
  if (!name) throw Error('Tên đề cần có chữ hoặc số.');
  const folder = mode === 'full' ? 'full' : slug(subject);
  const rel = `data/${exam.toLowerCase()}/${folder}/${name}.json`;
  const target = resolve(root,rel), manifestPath = resolve(root,'data/exams.json');
  const original = await readFile(manifestPath,'utf8');
  const manifest = JSON.parse(original);
  if ((manifest.examFiles||[]).some(p=>p.replace(/^\.\//,'')===rel)) throw Error('Tên đề đã tồn tại. Hãy chọn tên khác.');
  const data = normalizeExam(examData, {title, exam, subject, mode});
  await mkdir(dirname(target),{recursive:true});
  let created = false, changed = false;
  try {
    await writeFile(target,JSON.stringify(data,null,2)+'\n',{flag:'wx'}); created=true;
    manifest.examFiles = [...(manifest.examFiles||[]), './'+rel];
    await writeFile(manifestPath,JSON.stringify(manifest,null,2)+'\n'); changed=true;
    run(process.execPath,['tools/validate-exams.mjs']);
  } catch (error) {
    if (changed) await writeFile(manifestPath,original);
    if (created) await unlink(target);
    throw error;
  }
  // Keep the prepared files if Git fails so the user can recover them.
  try {
    run('git',['add','--','data/exams.json',rel]);
    run('git',['commit','-m',`Them de: ${title.trim()}`,'--','data/exams.json',rel]);
  } catch (error) { throw Error(`Đã lưu đề tại ${rel}. Commit chưa hoàn tất. ${error.message}`); }
  try { run('git',['push','origin','main']); }
  catch (error) { throw Error(`Đã commit tại máy. Push thất bại, hãy chạy git push sau. ${error.message}`); }
  console.log(`Đã tải lên thành công: ${rel}`);
}
main().catch(error=>{console.error(error.message);process.exitCode=1});
