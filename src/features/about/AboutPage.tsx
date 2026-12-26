import { href } from '../../app/router';
import { Card, Note } from '../../components/ui';
import { useState } from 'preact/hooks';
import { loadAudioCredits, loadCatalog } from '../../lib/data';
import { useAsync } from '../../lib/useAsync';
import p from '../pages.module.css';

/** Ghi công từng bản thu người thật (CC BY / CC BY-SA yêu cầu ghi tác giả, giấy phép, nguồn). */
function HumanAudioCredits() {
  const [open, setOpen] = useState(false);
  const st = useAsync(() => (open ? loadAudioCredits() : Promise.resolve(null)), [open]);
  return (
    <Card>
      <h2>Bản thu người thật</h2>
      <p>
        Một số từ vựng dùng bản thu phát âm của cộng đồng Wiktionary và Lingua Libre trên Wikimedia
        Commons thay cho giọng máy. Mỗi file giữ giấy phép gốc; đã cắt khoảng lặng, chuẩn hoá âm
        lượng và chuyển sang MP3 32 kbps.
      </p>
      <details onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
        <summary>Danh sách tác giả và giấy phép từng file</summary>
        {st.status === 'ok' && st.data && (
          <div class="table-wrap" tabIndex={0} role="region" aria-label="Ghi công bản thu">
            <table class="data-table">
              <caption>{st.data.length} bản thu</caption>
              <thead>
                <tr>
                  <th scope="col">Từ</th>
                  <th scope="col">Tác giả</th>
                  <th scope="col">Giấy phép</th>
                  <th scope="col">File gốc</th>
                </tr>
              </thead>
              <tbody>
                {st.data.map((c) => (
                  <tr key={c.file}>
                    <td lang="ru">{c.text}</td>
                    <td>{c.author}</td>
                    <td>{c.license}</td>
                    <td>{c.file.replace(/^File:/, '')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {st.status === 'error' && <p>Không tải được danh sách.</p>}
      </details>
    </Card>
  );
}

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
          <li>
            Không tài khoản, không cookie theo dõi, không thu thập dữ liệu cá nhân. Vào web cần mã
            mời (rào nhẹ, chỉ để giới hạn người dùng thử).
          </li>
          <li>
            Đếm ẩn danh chỉ khi bạn đồng ý (đổi trong Cài đặt), gửi tới đúng một máy chủ đếm; không
            gửi nội dung bạn gõ, ghi âm hay tiến độ của riêng bạn.{' '}
            <a href={href('/privacy')}>Xem đầy đủ những gì được đếm</a>.
          </li>
          <li>
            Tiến độ chỉ lưu trong trình duyệt của bạn (IndexedDB). Bạn có thể xuất, nhập hoặc xoá
            bất cứ lúc nào trong Cài đặt.
          </li>
          <li>
            Ngoài bộ đếm (khi bạn đồng ý), ứng dụng không gọi tên miền bên ngoài nào: font, âm
            thanh, dữ liệu đều đóng gói sẵn.
          </li>
          <li>
            Có thể <a href={href('/install')}>cài app lên màn hình chính</a> ngay từ trình duyệt,
            không qua kho ứng dụng; sau lần mở đầu, app chạy được khi không có mạng.
          </li>
          <li>
            Bản ghi âm giọng nói chỉ nằm trong bộ nhớ của tab đang mở, không được lưu hay gửi đi.
          </li>
          <li>
            «Chạm chữ Nga để nghe» trong bài tập chỉ phát file audio đóng gói sẵn trong app (cùng
            giọng đọc với các bài nghe), không dùng giọng đọc của trình duyệt.
          </li>
        </ul>
      </Card>
      <Card>
        <h2 id="hotkeys">Phím tắt khi làm bài tập (máy tính)</h2>
        <ul>
          <li>
            <kbd>1</kbd>–<kbd>9</kbd>: chọn đáp án thứ 1–9 (trắc nghiệm, chọn từ, đúng / sai).
          </li>
          <li>
            <kbd>Enter</kbd>: kiểm tra, rồi sang câu tiếp theo.
          </li>
          <li>
            <kbd>Space</kbd>: nghe lại câu; khi đang gõ trong ô trả lời thì dùng <kbd>Ctrl</kbd> +{' '}
            <kbd>Space</kbd>.
          </li>
        </ul>
        <p>
          Khi một nút đang được chọn bằng bàn phím (có khung viền nổi bật), <kbd>Enter</kbd> và{' '}
          <kbd>Space</kbd> bấm nút đó như bình thường, nên trình đọc màn hình và người dùng bàn phím
          không bị ảnh hưởng.
        </p>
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
                <td>OpenRussian, Wiktionary (qua kaikki.org)</td>
                <td>Đối chiếu trọng âm và bảng 6 cách lúc đóng gói (không đóng gói vào app)</td>
                <td>CC BY-SA 4.0 (Wiktionary: CC BY-SA 4.0 và GFDL)</td>
              </tr>
              <tr>
                <td>Bản thu phát âm trên Wikimedia Commons / Lingua Libre</td>
                <td>Audio người thật cho từ vựng (danh sách từng file bên dưới)</td>
                <td>CC0 / CC BY / CC BY-SA, ghi theo từng file</td>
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
      <HumanAudioCredits />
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
