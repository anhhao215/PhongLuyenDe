import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { reading } from './original-passage-data.mjs';
import { scienceVariants } from './science-variants.mjs';
import { english, grammar } from './original-english.mjs';
import { readingVariants } from './reading-variants.mjs';

// Original, parameterized practice material. No external question text is used.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = resolve(root, 'data/exams.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const files = [];
const tex = s => `\\(${s}\\)`;
const fmt = n => String(Math.round(n * 10000) / 10000).replace('.', ',');
function single(id, prompt, correct, distractors, explanation, passageId) {
  const choices = [String(correct), ...distractors.map(String)];
  for (let i=1;i<choices.length;i++) {
    if (choices.slice(0,i).includes(choices[i]) && Number.isFinite(Number(choices[i]))) {
      let candidate=Number(choices[i])+1;
      while(choices.includes(String(candidate))) candidate++;
      choices[i]=String(candidate);
    }
  }
  if (new Set(choices).size !== 4) throw Error(`Trùng phương án: ${id} ${choices}`);
  const shift = (id.split('').reduce((n, c) => n + c.charCodeAt(0), 0)) % 4;
  const options = choices.slice(4 - shift).concat(choices.slice(0, 4 - shift));
  return { id, type: 'single', prompt, options, answer: shift, explanation, ...(passageId ? { passageId } : {}) };
}
function numeric(id, prompt, value, explanation) {
  return { id, type: 'short', prompt, answer: String(Math.round(value * 10000) / 10000), tolerance: 0.001, explanation };
}

function quantitative(id, i, seed) {
  const k = i + seed * 7, a = 2 + k % 7, b = 3 + (k * 3) % 8, n = 5 + k % 9;
  const q = `${id}-q${i + 1}`;
  switch (i % 12) {
    case 0: {
      const v = a * b * (b + 1) / 2;
      return numeric(q, `Một dãy có số hạng đầu ${a}, công sai ${a}. Tính tổng ${b} số hạng đầu.`, v, `Theo công thức tổng cấp số cộng, ${tex(`S=${a}\\cdot${b}\\cdot${b + 1}/2=${v}`)}.`);
    }
    case 1: {
      const v = a * b;
      return single(q, `Một hình chữ nhật có chu vi ${2 * (a + b)} và chiều rộng ${a}. Diện tích bằng bao nhiêu?`, v, [v + a, v + b + a, v * 2], `Chiều dài là ${b}; diện tích bằng ${a} × ${b} = ${v}.`);
    }
    case 2: {
      const v = (a + b) / n;
      return numeric(q, `Một nhóm có ${n} sản phẩm, tổng chi phí ${a + b} triệu đồng. Chi phí trung bình mỗi sản phẩm là bao nhiêu triệu đồng? Làm tròn đến 4 chữ số thập phân.`, v, `Chia tổng chi phí cho số sản phẩm: ${a + b}/${n} ≈ ${fmt(v)}.`);
    }
    case 3: {
      const v = a * a + b * b;
      return single(q, `Cho hai vectơ vuông góc có độ dài ${a} và ${b}. Bình phương độ dài tổng hai vectơ bằng`, v, [v + 1, (a + b) ** 2, Math.abs(a * a - b * b)], `Định lý Pythagore cho bình phương độ dài bằng ${a}² + ${b}² = ${v}.`);
    }
    case 4: {
      const total = a + b, v = a * (a - 1) / 2;
      return numeric(q, `Một hộp có ${a} viên bi đỏ và ${b} viên bi xanh. Có bao nhiêu cách chọn 2 viên đỏ khác nhau?`, v, `Chọn 2 trong ${a} viên đỏ: ${tex(`\\binom{${a}}{2}=${v}`)}. Tổng số bi trong hộp là ${total}.`);
    }
    case 5: {
      const v = a * (1 - b / 100) * (1 + b / 100);
      return numeric(q, `Một giá trị ban đầu là ${a} đơn vị. Giảm ${b}% rồi tăng ${b}% trên giá trị mới. Giá trị cuối là bao nhiêu?`, v, `Nhân lần lượt với ${fmt(1 - b / 100)} và ${fmt(1 + b / 100)}, được ${fmt(v)}.`);
    }
    case 6: {
      const v = (a + b) * n;
      return numeric(q, `Một bể có hai vòi chảy đều với lưu lượng ${a} và ${b} lít/phút. Cả hai cùng chảy trong ${n} phút. Lượng nước thu được là bao nhiêu lít?`, v, `Tổng lưu lượng là ${a + b} lít/phút, nhân ${n} được ${v} lít.`);
    }
    case 7: {
      const v = b ** 2;
      return single(q, `Hàm số ${tex(`f(x)=x^2-${2 * b}x+${a}`)} đạt giá trị nhỏ nhất tại điểm nào?`, `x = ${b}`, [`x = ${-b}`, `x = ${2 * b}`, 'x = 0'], `Hoàn thành bình phương: ${tex(`f(x)=(x-${b})^2+${a - v}`)}, nhỏ nhất khi x = ${b}.`);
    }
    case 8: {
      const v = a * b / ((a + b) * (a + b - 1));
      return numeric(q, `Một hộp có ${a} bi đỏ và ${b} bi xanh. Rút liên tiếp hai viên không hoàn lại. Tính xác suất rút đỏ rồi xanh, làm tròn đến 4 chữ số thập phân.`, v, `Xác suất là ${tex(`\\frac{${a}}{${a + b}}\\cdot\\frac{${b}}{${a + b - 1}}`)} ≈ ${fmt(v)}.`);
    }
    case 9: {
      const v = a * n + b;
      return numeric(q, `Một dịch vụ tính phí cố định ${b} nghìn đồng và ${a} nghìn đồng cho mỗi lượt sử dụng. Dùng ${n} lượt hết bao nhiêu nghìn đồng?`, v, `Chi phí là ${b} + ${a} × ${n} = ${v}.`);
    }
    case 10: {
      const v = a + b;
      return single(q, `Cho ${tex(`\\log_2 x=${a}`)} và ${tex(`\\log_2 y=${b}`)}. Giá trị ${tex('\\log_2(xy)')} bằng`, v, [Math.abs(a - b), v + 1, a * b], `Dùng tính chất logarit của tích, kết quả là ${a} + ${b} = ${v}.`);
    }
    default: {
      const v = a * n ** 2;
      return numeric(q, `Một khối hộp có đáy vuông cạnh ${n} cm và chiều cao ${a} cm. Tính thể tích (cm³).`, v, `Thể tích bằng ${n}² × ${a} = ${v} cm³.`);
    }
  }
}

const topics = [
  ['thư viện', 'lượt mượn sách'], ['vườn trường', 'số cây sống'], ['trạm xe buýt', 'lượt khách'],
  ['phòng đọc', 'lượt sử dụng'], ['nhà kính', 'khối lượng rau (kg)'], ['xưởng thủ công', 'sản phẩm đạt chuẩn'],
  ['trạm thời tiết', 'lượng mưa (mm)'], ['trung tâm tái chế', 'khối lượng giấy (kg)'],
  ['câu lạc bộ', 'lượt tham gia'], ['khu bảo tồn', 'số cá thể quan sát'], ['bể nuôi', 'khối lượng sinh khối (kg)'],
  ['đội tình nguyện', 'số phần quà'], ['trạm nước', 'thể tích nước (m³)'], ['vườn ươm', 'số cây giống'],
  ['nhóm khảo sát', 'số phiếu hợp lệ'], ['kho hàng', 'số kiện xuất kho'], ['lớp học', 'số bài nộp'],
  ['trạm điện', 'sản lượng (kWh)'], ['đường đi bộ', 'lượt người qua'], ['trại nghiên cứu', 'số mẫu thu được'],
  ['cửa hàng', 'số đơn hàng'], ['bưu cục', 'số bưu kiện'], ['bến tàu', 'lượt chuyến'],
  ['sân thể thao', 'lượt đăng ký'], ['xưởng in', 'số trang in (nghìn)'], ['nông trại', 'số giỏ thu hoạch'],
  ['bảo tàng', 'lượt tham quan'], ['phòng thí nghiệm', 'số phép đo'], ['đài quan sát', 'số ảnh thu được'],
  ['trung tâm học tập', 'lượt truy cập'], ['vườn sinh thái', 'số loài ghi nhận'], ['xưởng gốm', 'số sản phẩm'],
  ['đội khảo sát', 'số điểm đo'], ['nhà văn hóa', 'lượt đăng ký'], ['bến xe', 'lượt xe'],
  ['tổ kỹ thuật', 'số thiết bị kiểm tra'], ['trạm khí tượng', 'số lần đo'], ['vườn thực nghiệm', 'số luống'],
  ['nhà máy', 'số lô sản xuất'], ['đội vận chuyển', 'số chuyến'], ['trung tâm thể thao', 'lượt tập'],
  ['hồ chứa', 'thể tích nước (m³)'], ['xưởng mộc', 'số bộ bàn'], ['tổ học tập', 'số bài giải'],
  ['phòng tranh', 'lượt khách'], ['kho sách', 'số cuốn kiểm kê'], ['vườn rau', 'số luống thu hoạch'],
  ['trạm nghiên cứu', 'số mẫu phân tích'], ['nhóm sinh học', 'số mẫu quan sát'], ['khu dân cư', 'số hộ khảo sát']
];
function passageGroup(id, group, seed) {
  const [place, measure] = topics[(group + seed * 9) % topics.length];
  const a = 40 + ((seed * 11 + group * 7) % 35), b = a + 10 + group % 8, c = b - 4 + seed;
  const pid = `${id}-p${group + 1}`;
  const content = `Nhóm phụ trách ${place} ghi lại ${measure} trong ba đợt liên tiếp. Đợt một ghi nhận ${a}, đợt hai ${b}, đợt ba ${c}. Giữa đợt một và hai, nhóm thay đổi cách bố trí lịch hoạt động. Đợt ba có thời tiết khác hai đợt trước. Báo cáo chỉ mô tả số liệu và chưa có nhóm đối chứng để tách riêng ảnh hưởng của từng thay đổi.`;
  const qs = [
    single(`${pid}-1`, 'Nhận định nào phản ánh đúng số liệu trong ngữ liệu?', `Đợt hai cao hơn đợt một ${b - a}.`, [`Đợt một cao hơn đợt hai ${b - a}.`, `Đợt ba thấp hơn đợt một ${b - a}.`, 'Cả ba đợt có số liệu bằng nhau.'], `Lấy ${b} − ${a} = ${b - a}.`, pid),
    single(`${pid}-2`, 'Vì sao chưa thể khẳng định thay đổi lịch là nguyên nhân duy nhất của biến động?', 'Chưa có nhóm đối chứng và còn yếu tố khác có thể tác động.', ['Số liệu đợt hai đã được ghi lại.', 'Báo cáo đã xác định đầy đủ mọi nguyên nhân.', 'Ba đợt có cùng thời tiết.'], 'Ngữ liệu nêu thay đổi thời tiết và thiếu đối chứng, nên chưa thể kết luận nguyên nhân duy nhất.', pid),
    numeric(`${pid}-3`, `Trung bình cộng của ba số liệu là bao nhiêu? Làm tròn đến 2 chữ số thập phân.`, Math.round((a + b + c) / 3 * 100) / 100, `Tổng ${a + b + c} chia 3 được ${fmt((a + b + c) / 3)}.`,),
    single(`${pid}-4`, 'Thông tin nào cần bổ sung nhất để kiểm tra tác động riêng của lịch hoạt động?', 'Số liệu của nhóm tương tự giữ nguyên lịch trong cùng điều kiện.', ['Tên người viết báo cáo.', 'Màu sắc của bảng ghi chép.', 'Số trang của báo cáo.'], 'Nhóm đối chứng tương đồng giúp phân biệt ảnh hưởng của lịch với các yếu tố khác.', pid),
    single(`${pid}-5`, 'Kết luận nào thận trọng nhất?', 'Số liệu thay đổi giữa các đợt, nhưng nguyên nhân chưa được xác định riêng.', ['Lịch mới chắc chắn gây ra toàn bộ thay đổi.', 'Thời tiết chắc chắn không ảnh hưởng.', 'Không có thay đổi nào giữa các đợt.'], 'Báo cáo có số liệu mô tả nhưng chưa đủ cơ sở suy luận nhân quả.', pid)
  ];
  qs[2].passageId = pid;
  return { passage: { id: pid, title: `Số liệu tại ${place}`, content }, questions: qs };
}

// Multi-step quantitative problems with independently computed answers.
function advanced(id, i, seed) {
  const k = i + 13 * seed, a = 2 + k % 6, b = 3 + (k * 5) % 8, c = 2 + (k * 3) % 7;
  const q = `${id}-q${i + 1}`;
  if (i >= 12 && i % 3 === 0) return expertMath(q, Math.floor(i / 3), seed);
  if (i >= 12) return higherMath(q, i - 12, a, b, c);
  switch (i % 12) {
    case 0: {
      const v = a * b + c * b * (b - 1) / 2;
      return numeric(q, `Một dãy có số hạng đầu ${a}, công sai ${c}. Tính tổng ${b} số hạng đầu.`, v, `Tổng bằng ${b} × (2 × ${a} + ${b - 1} × ${c})/2 = ${v}.`);
    }
    case 1: {
      const v = a * a * b - c;
      return single(q, `Một hình chữ nhật có chiều rộng ${a} và chiều dài gấp ${b} lần chiều rộng. Cắt bỏ một phần có diện tích ${c}. Diện tích còn lại bằng`, v, [v + c, v + a, v + b], `Diện tích ban đầu là ${a} × ${a * b}; trừ ${c} được ${v}.`);
    }
    case 2: {
      const v = (a + b) * c / (a * b);
      return numeric(q, `Hai máy làm riêng một lô hàng lần lượt trong ${a * b} giờ và ${a * c} giờ. Nếu cùng làm với năng suất riêng không đổi, thời gian hoàn thành là bao nhiêu giờ? Làm tròn 4 chữ số thập phân.`, 1 / (1 / (a * b) + 1 / (a * c)), `Cộng năng suất ${tex(`\\frac{1}{${a * b}}+\\frac{1}{${a * c}}`)} rồi lấy nghịch đảo.`);
    }
    case 3: {
      const v = a * b / ((a + b + c) * (a + b + c - 1));
      return numeric(q, `Hộp có ${a} bi đỏ, ${b} bi xanh và ${c} bi vàng. Rút hai bi không hoàn lại. Xác suất đỏ trước, xanh sau là bao nhiêu? Làm tròn 4 chữ số thập phân.`, v, `Nhân xác suất hai lần: ${tex(`\\frac{${a}}{${a+b+c}}\\cdot\\frac{${b}}{${a+b+c-1}}`)}.`);
    }
    case 4: {
      const v = (a + b) / 2;
      return single(q, `Cho cấp số cộng có số hạng thứ 2 bằng ${a}, số hạng thứ 4 bằng ${b}. Số hạng thứ 3 bằng`, v, [v + 1, v + 2, v - 1], `Số hạng giữa bằng trung bình cộng của hai số hạng kề: (${a} + ${b})/2 = ${v}.`);
    }
    case 5: {
      const v = a * (1 - b / 100) * (1 + c / 100);
      return numeric(q, `Một sản phẩm giá ${a} triệu đồng, giảm ${b}% rồi tăng ${c}% trên giá đã giảm. Giá cuối (triệu đồng) bằng bao nhiêu?`, v, `Giá cuối là ${a} × ${fmt(1-b/100)} × ${fmt(1+c/100)} = ${fmt(v)}.`);
    }
    case 6: {
      const v = a * b;
      return single(q, `Hàm số ${tex(`f(x)=x^2-${2*a}x+${a*a+b}`)} trên đoạn ${tex(`[${a-b};${a+b}]`)} có giá trị nhỏ nhất bằng`, b, [v + b, b + 1, b - 1], `Viết ${tex(`f(x)=(x-${a})^2+${b}`)}. Đỉnh nằm trong đoạn nên giá trị nhỏ nhất là ${b}.`);
    }
    case 7: {
      const v = (b ** 3) / 3;
      return numeric(q, `Tính tích phân ${tex(`\\int_0^{${b}} ${a}x^2\\,dx`)}. Làm tròn 4 chữ số thập phân.`, a * v, `Nguyên hàm là ${tex(`${a}x^3/3`)}. Thay cận được ${fmt(a*v)}.`);
    }
    case 8: {
      const v = a * a + b * b + c * c;
      return single(q, `Trong không gian Oxyz, cho ${tex(`A(${a};${b};${c})`)}. Bình phương khoảng cách từ O đến A bằng`, v, [v + 1, (a+b+c)**2, v - 1], `Bình phương khoảng cách là tổng bình phương các tọa độ: ${v}.`);
    }
    case 9: {
      const v = (a + b) * c;
      return numeric(q, `Một cấp số cộng có số hạng đầu ${a}, công sai 2. Số hạng thứ ${b} là bao nhiêu?`, a + 2 * (b - 1), `Dùng ${tex('u_n=u_1+(n-1)d')}, được ${a + 2 * (b - 1)}.`);
    }
    case 10: {
      const v = a + b;
      return single(q, `Cho ${tex(`\\log_2 x=${a}`)} và ${tex(`\\log_2 y=${b}`)}. Giá trị ${tex('\\log_2(xy)')} bằng`, v, [v + 1, v + 2, a*b], `Tính chất logarit của tích cho ${a} + ${b} = ${v}.`);
    }
    default: {
      const v = a * b * c;
      return numeric(q, `Một hộp chữ nhật có các kích thước ${a}, ${b}, ${c} cm. Tính thể tích theo cm³.`, v, `Thể tích bằng tích ba kích thước: ${a} × ${b} × ${c} = ${v}.`);
    }
  }
}

function expertMath(q, i, seed) {
  const a=2+(i+seed)%5, b=3+(2*i+seed)%6, c=2+(i+3*seed)%5;
  switch(i%8) {
    case 0: {
      const v=a*b*b/4;
      return numeric(q,`Một khu vườn hình chữ nhật có chu vi ${2*b} m. Hàng rào chạy đủ bốn cạnh. Diện tích lớn nhất có thể đạt là bao nhiêu m²?`,b*b/4,`Gọi cạnh x và b − x. Diện tích x(b − x) = b²/4 − (x − b/2)², lớn nhất bằng ${b*b/4}.`);
    }
    case 1: {
      const total=a+b+c, v=a*(a-1)/(total*(total-1));
      return numeric(q,`Một hộp có ${a} bi đỏ, ${b} bi xanh, ${c} bi vàng. Rút hai bi không hoàn lại. Xác suất cả hai đỏ là bao nhiêu? Làm tròn 4 chữ số thập phân.`,v,`Nhân xác suất lần một và lần hai: ${tex(`\\frac{${a}}{${total}}\\cdot\\frac{${a-1}}{${total-1}}`)} ≈ ${fmt(v)}.`);
    }
    case 2: {
      const v=a*(b**3)/3+c*b;
      return numeric(q,`Cho ${tex(`f'(x)=${a}x^2+${c}`)} và ${tex('f(0)=0')}. Tính ${tex(`f(${b})`)}. Làm tròn 4 chữ số thập phân.`,v,`Lấy nguyên hàm được ${tex(`f(x)=\\frac{${a}x^3}{3}+${c}x`)}. Thay x = ${b} được ${fmt(v)}.`);
    }
    case 3: {
      const v=a+b+c;
      return single(q,`Một cấp số cộng có ${tex(`u_1=${a}`)} và ${tex(`u_3=${a+2*b}`)}. Giá trị ${tex(`u_${c+1}`)} bằng`,a+c*b,[a+(c+1)*b,a+(c-1)*b,a+2*c*b],`Công sai bằng ${b}; số hạng thứ ${c+1} bằng ${a+c*b}.`);
    }
    case 4: {
      const v=a*b+c;
      return single(q,`Trong Oxyz, cho ${tex(`A(${a};0;0)`)} và ${tex(`B(0;${b};0)`)}. Mặt phẳng qua A, B và điểm ${tex(`C(0;0;${c})`)} có phương trình nào?`,
        `${tex(`${b*c}x+${a*c}y+${a*b}z=${a*b*c}`)}`,
        [tex(`${b*c}x+${a*c}y+${a*b}z=${a*b*c-1}`),tex(`${b*c}x+${a*c}y+${a*b}z=${a*b*c+1}`),tex(`x=${a}`)],`Dùng dạng đoạn chắn x/a + y/b + z/c = 1 rồi nhân với abc.`);
    }
    case 5: {
      const v=1-(b/(a+b))**2;
      return numeric(q,`Mỗi lần thử độc lập có xác suất thành công ${a}/${a+b}. Thử hai lần. Xác suất có ít nhất một lần thành công là bao nhiêu? Làm tròn 4 chữ số thập phân.`,v,`Lấy 1 trừ xác suất cả hai thất bại, được ${fmt(v)}.`);
    }
    case 6: {
      const v=a*b*c/2;
      return numeric(q,`Một lăng trụ đứng có đáy là tam giác vuông với hai cạnh góc vuông ${a} và ${b} cm, chiều cao ${c} cm. Thể tích bằng bao nhiêu cm³?`,v,`Diện tích đáy bằng ${a*b/2} cm², nhân chiều cao được ${v} cm³.`);
    }
    default: {
      const v=a*(1+b/100)**c;
      return numeric(q,`Một khoản tiền ${a} triệu đồng tăng ${b}% mỗi năm theo lãi kép. Sau ${c} năm có bao nhiêu triệu đồng? Làm tròn 4 chữ số thập phân.`,v,`Nhân ${a} với ${tex(`(1+${b}/100)^{${c}}`)} được ${fmt(v)}.`);
    }
  }
}

function higherMath(q, i, a, b, c) {
  switch (i % 10) {
    case 0: {
      // Vertex of a concave quadratic revenue model on its feasible interval.
      const x=b, v=a*b*b;
      return numeric(q,`Doanh thu (triệu đồng) là ${tex(`R(x)=-${a}x^2+${2*a*b}x`)} với ${tex(`0\\le x\\le ${2*b}`)}. Doanh thu lớn nhất là bao nhiêu?`,v,`Hoàn thành bình phương: ${tex(`R(x)=-${a}(x-${b})^2+${v}`)}. Giá trị lớn nhất đạt tại x = ${x}.`);
    }
    case 1: {
      const v=(a+b)*(a+b)-a*a-b*b;
      return single(q,`Cho hai số dương u, v có tổng ${a+b} và tích ${a*b}. Giá trị ${tex('u^2+v^2')} bằng`,a*a+b*b,[(a+b)**2,v,a*b],`Dùng ${tex('u^2+v^2=(u+v)^2-2uv')}, được ${a*a+b*b}.`);
    }
    case 2: {
      const n=a+b, v=a*(a-1)/2;
      return numeric(q,`Trong nhóm ${n} người có ${a} người biết tiếng Pháp. Chọn ngẫu nhiên 2 người không hoàn lại. Có bao nhiêu cặp mà cả hai biết tiếng Pháp?`,v,`Chọn 2 trong ${a} người: ${tex(`\\binom{${a}}{2}=${v}`)}.`);
    }
    case 3: {
      const v=a*a*b/3;
      return numeric(q,`Một vật chuyển động có vận tốc ${tex(`v(t)=${a}t^2`)} m/s với t tính bằng giây. Tính quãng đường từ t = 0 đến t = ${b} giây, làm tròn 4 chữ số thập phân.`,a*b**3/3,`Vận tốc không âm. Tích phân vận tốc từ 0 đến ${b} là ${fmt(a*b**3/3)} m.`);
    }
    case 4: {
      const v=a*b/(a*b+c*(a+b));
      return numeric(q,`Hai nhóm có lần lượt ${a} và ${b} sản phẩm tốt. Một nhóm thứ ba có ${c} sản phẩm lỗi. Chọn ngẫu nhiên 2 sản phẩm không hoàn lại từ tất cả. Xác suất cả hai tốt là bao nhiêu? Làm tròn 4 chữ số thập phân.`,(a+b)*(a+b-1)/((a+b+c)*(a+b+c-1)),`Có ${a+b} sản phẩm tốt trong ${a+b+c}. Xác suất là ${tex(`\\frac{${a+b}}{${a+b+c}}\\cdot\\frac{${a+b-1}}{${a+b+c-1}}`)}.`);
    }
    case 5: {
      const v=a*b+c;
      return single(q,`Trong Oxyz, mặt phẳng ${tex(`x+y+z=${a+b+c}`)} đi qua điểm nào sau đây?`,`(${a};${b};${c})`,[`(${a+1};${b};${c})`,`(${a};${b+1};${c})`,`(${a};${b};${c+1})`],`Tổng tọa độ điểm đúng là ${a+b+c}.`);
    }
    case 6: {
      const v=a*b;
      return numeric(q,`Một cấp số nhân có số hạng đầu ${a}, công bội 2. Tính tổng ${b} số hạng đầu.`,a*(2**b-1),`Tổng bằng ${a}(2^${b} − 1) = ${a*(2**b-1)}.`);
    }
    case 7: {
      const v=a+b+c;
      return single(q,`Cho ${tex(`\\log_2 x=${a}`)} và ${tex(`\\log_2 y=${b}`)}. Giá trị ${tex(`\\log_2(2^{${c}}xy)`)} bằng`,v,[v-1,v+1,a*b+c],`Logarit của tích bằng tổng các logarit, nên kết quả là ${v}.`);
    }
    case 8: {
      const v=a*b+c;
      return numeric(q,`Một hàm số có đạo hàm ${tex(`f'(x)=${a}x+${c}`)} và ${tex('f(0)=0')}. Tính ${tex(`f(${b})`)}.`,a*b*b/2+c*b,`Lấy nguyên hàm: ${tex(`f(x)=${a}x^2/2+${c}x`)}. Thay x = ${b} được ${a*b*b/2+c*b}.`);
    }
    default: {
      const v=a*b*c;
      return numeric(q,`Một hộp chữ nhật có ba kích thước ${a}, ${b}, ${c} cm. Cắt hộp thành các khối lập phương cạnh 1 cm. Có bao nhiêu khối?`,v,`Số khối bằng thể tích ${a} × ${b} × ${c} = ${v}.`);
    }
  }
}

function reasoning(id, i, seed) {
  const k = i + seed * 11, a = 2 + k % 7, b = 3 + (k * 3) % 9, c = 2 + (k * 5) % 7;
  const q = `${id}-q${i + 1}`;
  switch (i % 10) {
    case 0: {
      const v = a * (b - 1) * b / 2;
      return numeric(q, `Cho dãy u_n = ${tex(`${a}n^2-${a}n`)}. Tính tổng từ n = 1 đến n = ${b}.`, a*b*(b+1)*(b-1)/3, `Dùng tổng n² trừ tổng n, nhân ${a}, được ${a*b*(b+1)*(b-1)/3}.`);
    }
    case 1: {
      const v = a * b - c*c;
      return single(q, `Một bảng số liệu có định thức ${tex(`\\begin{vmatrix}${a}&${c}\\\\${c}&${b}\\end{vmatrix}`)}. Giá trị định thức bằng`, v, [v+1, a*b+c*c, v-1], `Định thức bằng ${a} × ${b} − ${c}² = ${v}.`);
    }
    case 2: {
      const v = a*b/(a+b);
      return numeric(q, `Hai vòi riêng rẽ làm đầy bể trong ${a} giờ và ${b} giờ. Mở đồng thời hai vòi trong 1 giờ. Tính lượng nước theo phần bể, làm tròn 4 chữ số thập phân.`, 1/a+1/b, `Mỗi giờ được 1/${a} + 1/${b} bể, bằng khoảng ${fmt(1/a+1/b)} bể.`);
    }
    case 3: {
      const v = a*b+c;
      return numeric(q, `Một mô hình dự báo y = ${tex(`${a}x+${c}`)}. Nếu x tăng từ 0 lên ${b}, y cuối bằng bao nhiêu?`, v, `Thay x = ${b} vào mô hình được ${v}.`);
    }
    case 4: {
      const v = a*a+b*b;
      return single(q, `Một đại lượng có hai thành phần vuông góc độ lớn ${a} và ${b}. Bình phương độ lớn hợp thành bằng`, v, [v+1, (a+b)**2, v-1], `Theo định lý Pythagore, kết quả là ${a}² + ${b}² = ${v}.`);
    }
    case 5: {
      const v = a*(1+b/100)**2;
      return numeric(q, `Một quần thể ban đầu có ${a} nghìn cá thể, tăng ${b}% mỗi năm theo mô hình lũy thừa. Sau 2 năm có bao nhiêu nghìn cá thể? Làm tròn 4 chữ số thập phân.`, v, `Nhân hai lần với ${fmt(1+b/100)}, được ${fmt(v)}.`);
    }
    case 6: {
      const v = a*b*(b-1)/2;
      return numeric(q, `Một hệ thống có ${b} tầng, tầng thứ j có ${tex(`${a}(j-1)`)} đơn vị. Tổng số đơn vị của tất cả các tầng bằng bao nhiêu?`, v, `Cộng cấp số cộng từ 0 đến ${a*(b-1)}, có ${b} số hạng, được ${v}.`);
    }
    case 7: {
      const v = a*b/(a+b+c);
      return numeric(q, `Một lô gồm ${a} mẫu loại I, ${b} loại II, ${c} loại III. Chọn ngẫu nhiên một mẫu. Nếu được ${b} điểm cho mỗi mẫu loại I và 0 điểm cho loại khác, kỳ vọng điểm bằng bao nhiêu? Làm tròn 4 chữ số thập phân.`, v, `Kỳ vọng bằng ${a}/${a+b+c} × ${b} = ${fmt(v)}.`);
    }
    case 8: {
      const v = b*b+c;
      return single(q, `Một đại lượng tuân theo ${tex(`f(t)=(t-${a})^2+${c}`)}. Tại t = ${a+b}, giá trị là`, v, [v+1, b+c, v-1], `Thay t vào, bình phương phần trong ngoặc là ${b*b}, cộng ${c} được ${v}.`);
    }
    default: {
      const v = a*b*c;
      return numeric(q, `Một thùng hình hộp có kích thước ${a}, ${b}, ${c} dm. Mỗi phút tháo ${a} lít nước từ thùng đầy. Thời gian tháo hết nước là bao nhiêu phút?`, b*c, `Thể tích ${v} dm³ bằng ${v} lít. Chia cho ${a} được ${b*c} phút.`);
    }
  }
}

function verbal(id, i, seed) {
  const idx = (Math.floor(i / 5) + seed * 2) % reading.length;
  const [title, content, entries] = reading[idx];
  const variant=i%5;
  const entry = variant<2 ? entries[variant] : readingVariants[idx][variant-2];
  const pid = `${id}-p${Math.floor(i/5)+1}`;
  const [prompt, correct, distractors, explanation] = entry;
  return { passage: {id:pid,title,content}, question:single(`${id}-q${i+1}`,prompt,correct,distractors,explanation,pid) };
}

const scienceCases = [
  ['Nhiệt và thời gian', 'Một nhóm đun hai cốc nước cùng khối lượng. Cốc A tăng từ 20°C lên 40°C trong 4 phút, cốc B tăng từ 20°C lên 50°C trong 6 phút. Giả sử nhiệt độ tăng đều trong khoảng đo.', 'Tốc độ tăng nhiệt độ trung bình của A và B bằng nhau.', 'Cả hai tăng 5°C mỗi phút.'],
  ['Hạt nảy mầm', 'Ba khay có mỗi khay 40 hạt cùng giống. Sau 5 ngày, khay ở 20°C nảy 28 hạt, ở 25°C nảy 34 hạt, ở 30°C nảy 30 hạt. Lượng nước và ánh sáng được giữ như nhau.', 'Trong ba mức đã thử, 25°C có tỷ lệ nảy mầm cao nhất.', '34/40 = 85%, cao hơn 70% và 75%.'],
  ['Dòng điện', 'Một điện trở được đo ở ba mức điện áp. Khi U lần lượt là 2 V, 4 V, 6 V, dòng điện là 0,1 A, 0,2 A, 0,3 A. Nhiệt độ được giữ ổn định.', 'Tỉ số U/I bằng 20 Ω ở cả ba phép đo.', '2/0,1 = 4/0,2 = 6/0,3 = 20.'],
  ['Độ tan', 'Ở ba nhiệt độ 20°C, 40°C, 60°C, lượng chất X tối đa hòa tan trong 100 g nước lần lượt là 20 g, 30 g, 45 g. Dung dịch được giữ ở nhiệt độ tương ứng đến cân bằng.', 'Ở 60°C, 200 g nước hòa tan tối đa 90 g X.', 'Nhân lượng hòa tan ở 100 g nước với 2.'],
  ['Vận tốc xe', 'Một xe đi 60 km trong giờ đầu và 40 km trong giờ tiếp theo. Xe không dừng giữa hai giờ. Nhóm học sinh ghi lại quãng đường bằng đồng hồ đo hành trình.', 'Vận tốc trung bình trong hai giờ là 50 km/h.', 'Tổng quãng đường 100 km chia 2 giờ.'],
  ['Quang hợp', 'Một nhóm đặt ba cây thủy sinh cùng giống ở ba mức ánh sáng. Trong 10 phút, số bọt khí quan sát lần lượt là 8, 15 và 16. Nhiệt độ và lượng CO₂ hòa tan được giữ ổn định.', 'Tăng ánh sáng từ mức hai lên ba chỉ làm số bọt tăng 1 trong khoảng đo.', 'Lấy 16 − 15 = 1; số bọt chỉ là chỉ báo gián tiếp.'],
  ['Hấp thụ nước', 'Hai loại đất được đổ vào ống có cùng kích thước. Rót 100 mL nước vào mỗi ống. Sau 5 phút, ống A chảy ra 62 mL, ống B chảy ra 45 mL. Bỏ qua bay hơi và lượng nước bám thành.', 'Ống B giữ lại nhiều hơn 17 mL nước.', 'A giữ 38 mL, B giữ 55 mL, chênh 17 mL.'],
  ['Tần số dao động', 'Một con lắc thực hiện 20 dao động trong 40 giây. Ở phép đo tiếp theo, nó thực hiện 30 dao động trong 60 giây. Giả sử dao động đều trong mỗi phép đo.', 'Tần số trung bình của hai phép đo đều là 0,5 Hz.', 'Chia số dao động cho thời gian: 20/40 và 30/60.'],
  ['Nồng độ dung dịch', 'Một cốc chứa 100 g dung dịch muối 10%. Người làm thí nghiệm thêm 100 g nước tinh khiết và khuấy đều, không làm thất thoát chất.', 'Nồng độ phần trăm sau khi thêm nước là 5%.', 'Khối lượng muối 10 g không đổi, tổng khối lượng thành 200 g.'],
  ['Mật độ vật liệu', 'Mẫu A có khối lượng 120 g và thể tích 40 cm³. Mẫu B có khối lượng 150 g và thể tích 75 cm³. Cả hai được đo trong cùng điều kiện.', 'Khối lượng riêng của A lớn hơn B 1 g/cm³.', 'A có 120/40 = 3, B có 150/75 = 2 g/cm³.'],
  ['Năng lượng điện', 'Một đèn có công suất 12 W hoạt động liên tục 5 giờ. Một đèn khác có công suất 20 W hoạt động 3 giờ. Giả sử công suất không đổi và bỏ qua hao phí ngoài đèn.', 'Hai đèn tiêu thụ cùng 60 Wh.', 'Năng lượng bằng công suất nhân thời gian.'],
  ['Mưa theo ngày', 'Trạm ghi lượng mưa trong ba ngày liên tiếp là 12 mm, 18 mm và 6 mm. Diện tích hứng mưa không đổi. Số liệu là tổng lượng mưa của từng ngày.', 'Lượng mưa trung bình mỗi ngày là 12 mm.', 'Tổng 36 mm chia 3 ngày.'],
  ['Lực và diện tích', 'Hai vật đặt trên mặt phẳng ngang. Vật A tác dụng lực ép 100 N trên diện tích 20 cm², vật B tác dụng lực ép 120 N trên diện tích 40 cm². Áp suất bằng lực chia diện tích tiếp xúc.', 'Áp suất của A gấp 5/3 áp suất của B.', 'A có 5 N/cm², B có 3 N/cm².']
];
function science(id, i, seed) {
  const group = Math.floor(i / 4), variant = i % 4;
  const caseIndex = (group + seed * 3) % scienceCases.length;
  const [title, content, correct, explanation] = scienceCases[caseIndex];
  const pid = `${id}-p${group+1}`;
  const entry = variant === 0 ? ['Kết luận nào phù hợp với dữ kiện và giả thiết?', correct, ['Dữ liệu đủ để khẳng định kết quả đúng trong mọi điều kiện.', 'Không thể so sánh các phép đo đã nêu.', 'Kết quả chứng minh mọi yếu tố khác đều không ảnh hưởng trong thực tế.'], explanation] : scienceVariants[caseIndex][variant-1];
  const [prompt,answer,wrong,solution] = entry;
  return {passage:{id:pid,title,content}, question:single(`${id}-q${i+1}`,prompt,answer,wrong,solution,pid)};
}

const section = (id, subject, duration, questions, passages = []) => ({id, subject, duration, questions, passages});
function englishSection(id, seed) {
  const questions=[], passages=[];
  for(let i=0;i<50;i++){
    const qid=`${id}-q${i+1}`;
    if(i%3===2){
      const [prompt,correct,...rest]=grammar[(Math.floor(i/3)+seed*2)%grammar.length];
      questions.push(single(qid,prompt,correct,rest.slice(0,3),rest[3]));
    }else{
      const [title,content,entries]=english[(Math.floor(i/3)+seed)%english.length];
      const pid=`${id}-p${Math.floor(i/3)+1}`;
      if(!passages.some(p=>p.id===pid)) passages.push({id:pid,title,content});
      const [prompt,correct,...wrong]=entries[i%3];
      questions.push(single(qid,prompt,correct,wrong,'The answer follows from the passage.',pid));
    }
  }
  return section('khoa','Tiếng Anh',60,questions,passages);
}
function makeExam(kind, seed) {
  const id = `${kind.toLowerCase()}-t2uh-mo-phong-0${seed}`;
  let sections;
  if (kind === 'TSA') {
    const math = Array.from({length:40}, (_, i) => advanced(`${id}-toan`, i, seed));
    const read = Array.from({length:20}, (_, i) => verbal(`${id}-doc`, i, seed));
    const sci = Array.from({length:40}, (_, i) => science(`${id}-khoa`, i, seed));
    sections = [
      section('toan','Tư duy toán học',60,math),
      section('doc','Tư duy đọc hiểu',30,read.map(x=>x.question),[...new Map(read.map(x=>[x.passage.id,x.passage])).values()]),
      section('khoa','Tư duy khoa học',60,sci.map(x=>x.question),[...new Map(sci.map(x=>[x.passage.id,x.passage])).values()])
    ];
  } else {
    const math = Array.from({length:50}, (_, i) => reasoning(`${id}-luong`, i, seed));
    const read = Array.from({length:50}, (_, i) => verbal(`${id}-tinh`, i, seed));
    const sci = Array.from({length:50}, (_, i) => science(`${id}-khoa`, i, seed));
    sections = [
      section('luong','Định lượng',75,math),
      section('tinh','Định tính',60,read.map(x=>x.question),[...new Map(read.map(x=>[x.passage.id,x.passage])).values()]),
      seed % 2 === 0 ? englishSection(`${id}-anh`,seed) :
        section('khoa','Khoa học',60,sci.map(x=>x.question),[...new Map(sci.map(x=>[x.passage.id,x.passage])).values()])
    ];
  }
  return {id,title:`${kind} · Mô phỏng T2UH số 0${seed}`,exam:kind,mode:'full',
    duration:sections.reduce((n,s)=>n+s.duration,0),level:'Mô phỏng',
    description:'Đề tự biên soạn, gồm ba phần. Có đáp án và giải thích; chưa được thẩm định độ khó chính thức.',
    sections};
}
for (const kind of ['TSA','HSA']) for (let seed=1; seed<=5; seed++) {
  const exam = makeExam(kind,seed);
  const rel = `data/${kind.toLowerCase()}/full/${exam.id}.json`;
  await mkdir(dirname(resolve(root,rel)),{recursive:true});
  await writeFile(resolve(root,rel),JSON.stringify(exam,null,2)+'\n');
  files.push('./'+rel);
}
manifest.examFiles = [...new Set([...(manifest.examFiles||[]),...files])];
await writeFile(manifestPath,JSON.stringify(manifest,null,2)+'\n');
