/**
 * Trang ẩn #/admin/stats: hướng dẫn chủ dự án xem số liệu đếm ẩn danh trên bảng điều khiển Umami và cách đọc.
 * Trang này không tải số liệu (không gọi máy chủ nào); chỉ có link mở bảng điều khiển ở tab mới.
 */
import { Card } from '../../components/ui';
import { blockReason, currentEnv } from '../../lib/analytics';
import { loadSiteConfig } from '../../lib/siteConfig';
import { useAsync } from '../../lib/useAsync';
import p from '../pages.module.css';

const EVENTS: [string, string, string][] = [
  ['Mở web', 'che_do', 'Mở trong trình duyệt hay đã cài như app.'],
  ['Nhập mã mời', '—', 'Số máy mới nhập mã (không có mã nào được gửi).'],
  ['Xong test xếp lớp', 'cap, so_cau', 'Phân bố cấp được xếp; số câu đã làm.'],
  ['Chọn mục tiêu', 'tu, den, lo_trinh, so_thang', 'Người học đặt mục tiêu gì, trong bao lâu.'],
  ['Bắt đầu phần Unit', 'unit, phan', 'Ví dụ unit = a1-03, phan = vocab.'],
  ['Xong phần Unit', 'unit, phan', 'Bấm «Xong, sang phần tiếp».'],
  ['Bỏ dở phần Unit', 'unit, phan', 'Mở phần đó rồi rời đi (hoặc đóng web) khi chưa xong.'],
  ['Câu làm sai', 'cau', 'Mã câu bài tập, ví dụ a1-03.ex12 (tìm trong content/).'],
  ['Chơi trò chơi', 'tro_choi, do_kho', 'Trò chơi nào được chơi nhiều.'],
  ['Bật chấm phát âm', '—', 'Bật thử nghiệm chấm phát âm trong Cài đặt.'],
  ['Đổi bàn phím Nga', 'che_do', 'Chế độ bàn phím Nga được chọn.'],
  ['Nghe liên tục', 'che_do', 'Bắt đầu phát ở trang Nghe liên tục.'],
  ['Lỗi audio', 'loai, thiet_bi, trinh_duyet', 'File audio không phát được.'],
  ['Lỗi trang', 'loai, thiet_bi, trinh_duyet', 'Lỗi JavaScript (chỉ tên loại lỗi).'],
];

export default function StatsAdminPage() {
  const st = useAsync(loadSiteConfig, []);
  const cfg = st.status === 'ok' ? st.data : null;
  const on = cfg ? blockReason(cfg, currentEnv()) !== 'off' : false;
  return (
    <div class="stack">
      <h1 class={p.title}>Số liệu đếm ẩn danh</h1>
      <Card>
        <h2>Trạng thái</h2>
        {cfg && on ? (
          <p>
            Đang bật: gửi tới <strong>{cfg.analytics.host}</strong>, mã site{' '}
            <code>{cfg.analytics.websiteId}</code>. Chỉ người học đã bấm «Đồng ý» mới được đếm, nên
            số liệu là <strong>một phần</strong> người dùng, không phải tất cả.
          </p>
        ) : (
          <p>
            Chưa bật: điền <code>websiteId</code> và <code>host</code> trong{' '}
            <code>public/config/site.json</code> (xem docs/ADMIN.md, mục «Bộ đếm»).
          </p>
        )}
      </Card>
      <Card>
        <h2>Xem số liệu ở đâu</h2>
        <ol>
          <li>Đăng nhập Umami Cloud (trang bạn đã dùng khi tạo tài khoản, xem docs/ADMIN.md).</li>
          <li>Chọn website «Học tiếng Nga».</li>
          <li>
            Trang tổng quan: lượt xem, số phiên, trang được xem nhiều (đường dẫn như{' '}
            <code>/unit/a1-03/vocab</code>), nguồn giới thiệu, quốc gia, thiết bị, hệ điều hành,
            trình duyệt, cỡ màn hình, ngôn ngữ.
          </li>
          <li>
            Mục <strong>Events</strong>: số lần của từng sự kiện bên dưới. Bấm vào tên sự kiện rồi
            chọn một thuộc tính (ví dụ <code>unit</code>) để xem phân bố.
          </li>
        </ol>
      </Card>
      <Card>
        <h2>Cách đọc</h2>
        <ul>
          <li>
            <strong>Unit bỏ dở nhiều:</strong> trong «Bỏ dở phần Unit», xem thuộc tính{' '}
            <code>unit</code> rồi <code>phan</code>. So với «Bắt đầu phần Unit» cùng phần: tỉ lệ bỏ
            dở cao (ví dụ trên 40%) nghĩa là phần đó dài, khó hoặc lỗi.
          </li>
          <li>
            <strong>Câu sai nhiều:</strong> «Câu làm sai», thuộc tính <code>cau</code>. Câu đứng đầu
            danh sách có thể khó, đề chưa rõ hoặc thiếu đáp án chấp nhận được. Tìm mã câu trong thư
            mục <code>content/</code> để xem lại.
          </li>
          <li>
            <strong>Phân bố cấp xếp lớp:</strong> «Xong test xếp lớp», thuộc tính <code>cap</code>.
            Cho biết người học mới đang ở cấp nào để ưu tiên soạn nội dung.
          </li>
          <li>
            <strong>Mục tiêu:</strong> «Chọn mục tiêu», thuộc tính <code>lo_trinh</code> (ví dụ «a0
            → a2») và <code>so_thang</code>.
          </li>
          <li>
            <strong>Lỗi:</strong> «Lỗi audio» và «Lỗi trang» theo <code>trinh_duyet</code>,{' '}
            <code>thiet_bi</code>: một trình duyệt lỗi nhiều bất thường thì cần kiểm tra trên máy
            đó.
          </li>
          <li>
            Số liệu không gắn với người nào: không xem được tiến độ của riêng ai, và một người dùng
            hai máy được tính là hai.
          </li>
        </ul>
      </Card>
      <Card>
        <h2>Danh sách sự kiện</h2>
        <div class="table-wrap" tabIndex={0} aria-label="Danh sách sự kiện">
          <table class="data-table">
            <thead>
              <tr>
                <th scope="col">Sự kiện</th>
                <th scope="col">Thuộc tính</th>
                <th scope="col">Ý nghĩa</th>
              </tr>
            </thead>
            <tbody>
              {EVENTS.map(([n, d, m]) => (
                <tr key={n}>
                  <th scope="row">{n}</th>
                  <td>{d}</td>
                  <td>{m}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
