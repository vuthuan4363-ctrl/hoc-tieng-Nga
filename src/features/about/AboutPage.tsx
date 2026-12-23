import { Card, Note } from '../../components/ui';
import { loadCatalog } from '../../lib/data';
import { useAsync } from '../../lib/useAsync';
import p from '../pages.module.css';

export default function AboutPage() {
  const cat = useAsync(() => loadCatalog(), []);
  const auto = cat.status === 'ok' ? cat.data.autoVerified : undefined;
  return (
    <section class="stack">
      <div class={p.pageHead}>
        <h1>Giới thiệu & bản quyền</h1>
        <p class={p.lead}>Phiên bản {__APP_VERSION__}</p>
      </div>
      <Card>
        <h2>Quyền riêng tư</h2>
        <ul>
          <li>Không tài khoản, không cookie theo dõi, không thống kê truy cập.</li>
          <li>
            Tiến độ chỉ lưu trong trình duyệt của bạn (IndexedDB). Bạn có thể xuất, nhập hoặc xoá
            bất cứ lúc nào trong Cài đặt.
          </li>
          <li>
            Ứng dụng không gọi bất kỳ tên miền bên ngoài nào: font, âm thanh, dữ liệu đều đóng gói
            sẵn.
          </li>
          <li>
            Bản ghi âm giọng nói chỉ nằm trong bộ nhớ của tab đang mở, không được lưu hay gửi đi.
          </li>
        </ul>
      </Card>
      <Card>
        <h2>Nội dung</h2>
        <p>
          Bài học, hội thoại, câu ví dụ và bài tập được soạn mới cho dự án này (có sự hỗ trợ của
          AI). Không sao chép giáo trình có bản quyền.
        </p>
        <Note tone="gold" title="Kiểm chứng nội dung">
          <p>
            Mọi từ có dấu trọng âm được đối chiếu tự động với hai từ điển mở (OpenRussian và
            Wiktionary); bảng 6 cách được so với bảng biến cách của từ điển; audio giọng máy được
            phần mềm nhận dạng giọng nói (Whisper, chạy offline) nghe lại; câu luyện ngữ điệu được
            đo cao độ so với mẫu ИК.
            {auto && auto.total > 0 && (
              <>
                {' '}
                Hiện có {auto.ok} / {auto.total} đơn vị nội dung (
                {Math.round((auto.ok / auto.total) * 100)}%) đạt đủ các bước kiểm này; phần còn lại
                đang chờ người duyệt.
              </>
            )}
          </p>
          <p>
            Máy không đánh giá được độ tự nhiên của bản dịch và lời giải thích. Nếu thấy chỗ chưa
            chuẩn, hãy báo cho nhóm phát triển.
          </p>
        </Note>
      </Card>
      <Card>
        <h2>Nguồn dữ liệu, phông chữ, giọng đọc và thư viện</h2>
        <div class="table-wrap" tabIndex={0} role="region" aria-label="Bảng ghi công">
          <table class="data-table">
            <caption>Ghi công (chi tiết trong CREDITS.md của mã nguồn)</caption>
            <thead>
              <tr>
                <th scope="col">Thành phần</th>
                <th scope="col">Dùng cho</th>
                <th scope="col">Giấy phép</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Montserrat, Manrope, Noto Sans (đóng gói trong app)</td>
                <td>Phông chữ tiêu đề, nội dung, chữ Kirin và tiếng Việt</td>
                <td>SIL Open Font License 1.1</td>
              </tr>
              <tr>
                <td>
                  Silero TTS (Silero Team, github.com/snakers4/silero-models) — giọng nữ kseniya,
                  xenia
                </td>
                <td>Toàn bộ audio tiếng Nga, sinh sẵn khi đóng gói app</td>
                <td>CC BY-NC(-SA) 4.0 — chỉ dùng phi thương mại</td>
              </tr>
              <tr>
                <td>OpenCorpora qua pymorphy3</td>
                <td>Bảng dạng từ → từ gốc, kiểm tra bảng chia</td>
                <td>Từ điển OpenCorpora: CC BY-SA; pymorphy3: MIT</td>
              </tr>
              <tr>
                <td>ts-fsrs</td>
                <td>Lịch ôn tập ngắt quãng</td>
                <td>MIT</td>
              </tr>
              <tr>
                <td>Preact, idb, qrcode-generator, lucide-preact</td>
                <td>Giao diện, lưu trữ, mã QR, biểu tượng</td>
                <td>MIT / ISC / MIT / ISC</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
      <Card>
        <h2>Giấy phép</h2>
        <p>Mã nguồn: MIT. Nội dung tự soạn: CC BY-SA 4.0 (đề xuất, chờ chủ dự án xác nhận).</p>
        <p>
          Audio tiếng Nga được tổng hợp bằng Silero TTS (Silero Team,
          github.com/snakers4/silero-models), giấy phép phi thương mại CC BY-NC-SA 4.0. Audio chỉ
          được dùng cho mục đích phi thương mại.
        </p>
      </Card>
    </section>
  );
}
