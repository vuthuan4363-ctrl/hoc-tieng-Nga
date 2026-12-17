import { Card } from '../../components/ui';
import p from '../pages.module.css';

export default function AboutPage() {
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
          Bài học, hội thoại, câu ví dụ và bài tập được soạn mới cho dự án này (có sự hỗ trợ của AI)
          và đang ở trạng thái
          <strong> chờ giáo viên hoặc người bản ngữ duyệt</strong>. Không sao chép giáo trình có bản
          quyền.
        </p>
      </Card>
      <Card>
        <h2>Nguồn dữ liệu, phông chữ, giọng đọc và thư viện</h2>
        <div class="table-wrap">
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
                <td>Montserrat, Manrope, Noto Sans (tự host)</td>
                <td>Phông chữ tiêu đề, nội dung, chữ Kirin và tiếng Việt</td>
                <td>SIL Open Font License 1.1</td>
              </tr>
              <tr>
                <td>Piper TTS — giọng ru_RU denis, dmitri</td>
                <td>Audio sinh sẵn lúc build</td>
                <td>Piper: GPL-3.0 (chỉ là công cụ build); dữ liệu giọng: CC0</td>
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
      </Card>
    </section>
  );
}
