/** Trang Quyền riêng tư: liệt kê đầy đủ dữ liệu lưu trên máy và dữ liệu được đếm ẩn danh (DECISIONS mục 59, 60, 63). */
import { href } from '../../app/router';
import { Card } from '../../components/ui';
import { useAsync } from '../../lib/useAsync';
import { blockReason, currentEnv, getConsent } from '../../lib/analytics';
import { loadSiteConfig } from '../../lib/siteConfig';
import { COUNTED, NEVER_SENT } from '../access/privacyLists';
import { CounterStatus } from './CounterStatus';
import p from '../pages.module.css';

export default function PrivacyPage() {
  const st = useAsync(loadSiteConfig, []);
  const cfg = st.status === 'ok' ? st.data : null;
  const host = cfg?.analytics.host ? new URL(cfg.analytics.host).host : null;
  const reason = cfg ? blockReason(cfg, currentEnv()) : null;
  return (
    <section class="stack">
      <div class={p.pageHead}>
        <h1>Quyền riêng tư</h1>
        <p class={p.lead}>
          Không tài khoản, không cookie theo dõi, không thu thập dữ liệu cá nhân.
        </p>
      </div>
      <Card>
        <h2>Lưu trên máy của bạn</h2>
        <ul>
          <li>
            Tiến độ học, cài đặt, lộ trình: trong trình duyệt (IndexedDB). Bạn xuất, nhập hoặc xoá
            được trong <a href={href('/settings')}>Cài đặt</a>.
          </li>
          <li>
            Mã mời đã nhập, để lần sau vào thẳng kể cả khi không có mạng. Với mã cũ dạng
            NGA-XXXX-XXXX: chỉ mã nhận dạng công khai (không ghi mã) và ngày hết hạn. Với mã nhận
            qua link mời: chính mã đó, gồm hạn dùng và ghi chú của người quản lý (thường là tên gọi,
            hiện ở dòng «Bản dành cho»). Ghi chú chỉ nằm trên máy này, không gửi đi đâu. File sao
            lưu và chuyển máy bằng QR không mang theo phần này.
          </li>
          <li>
            Mã thiết bị: một chuỗi ngẫu nhiên do trình duyệt tự tạo, chỉ dùng khi người quản lý bật
            máy chủ kích hoạt (xem dưới). Không suy ra được tên, máy hay vị trí của bạn.
          </li>
          <li>
            Bản ghi âm giọng nói và chấm phát âm: chỉ nằm trong bộ nhớ của tab đang mở, không lưu,
            không gửi đi.
          </li>
        </ul>
      </Card>
      <Card>
        <h2>Kích hoạt mã mời</h2>
        {cfg?.activation.url ? (
          <>
            <p>
              Mỗi mã mời chỉ dùng được trên một thiết bị. Để kiểm tra, app gọi đúng một máy chủ:{' '}
              <strong>{new URL(cfg.activation.url).host}</strong>, lúc bạn nhập mã lần đầu, và khi
              có mạng thì tối đa 6 giờ một lần.
            </p>
            <h3>Gửi đi</h3>
            <ul>
              <li>Mã mời (không kèm ghi chú «Bản dành cho»).</li>
              <li>Mã thiết bị ngẫu nhiên ở trên (không gửi với mã «không cần kích hoạt»).</li>
            </ul>
            <h3>Máy chủ lưu</h3>
            <ul>
              <li>
                Mã nhận dạng của mã mời, mã thiết bị, lúc kích hoạt, và đã thu hồi hay chưa. Chỉ
                vậy.
              </li>
              <li>
                Không lưu IP, tên, email, tiến độ hay bất cứ gì bạn gõ. Máy chủ nhìn thấy địa chỉ IP
                của bạn khi kết nối, như mọi trang web, nhưng không ghi lại; nhật ký yêu cầu đã tắt.
              </li>
            </ul>
            <p>
              Không kết nối được máy chủ thì bạn vẫn học bình thường; chỉ lần đầu nhập mã là cần
              mạng.
            </p>
          </>
        ) : (
          <p>
            Người quản lý chưa bật máy chủ kích hoạt: mã mời được kiểm tra ngay trên máy bạn, không
            gửi đi đâu.
          </p>
        )}
      </Card>
      <Card>
        <h2>Đếm ẩn danh</h2>
        <CounterStatus />
        <p>
          {host ? (
            <>
              Khi bạn đồng ý, app gửi số liệu tới đúng một máy chủ: <strong>{host}</strong> (Umami
              Cloud). Ngoài máy chủ này và máy chủ kích hoạt mã (nếu được bật), không có máy chủ nào
              khác được gọi.
            </>
          ) : (
            <>Người quản lý chưa bật bộ đếm: app không gửi gì đi.</>
          )}
        </p>
        <h3>Được đếm (chỉ khi bạn đồng ý)</h3>
        <ul>
          {COUNTED.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <h3>Không bao giờ gửi</h3>
        <ul>
          {NEVER_SENT.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <h3>Cách gửi</h3>
        <ul>
          <li>
            Số liệu được gộp lại và gửi tối đa vài lần mỗi lần mở web. Khi không có mạng thì bỏ,
            không lưu lại để gửi sau.
          </li>
          <li>
            Máy chủ đếm nhận địa chỉ IP và thông tin trình duyệt như mọi trang web; theo mã nguồn
            của Umami, IP chỉ dùng để suy ra quốc gia và tạo mã phiên băm có muối đổi hằng tháng,
            không lưu thành trường riêng.
          </li>
          <li>
            Bộ đếm luôn tắt (không hỏi, không gửi) khi múi giờ hoặc ngôn ngữ của trình duyệt thuộc
            Nga, khi trình duyệt bật «Do Not Track» hoặc «Global Privacy Control», và ở bản web đặt
            tại Nga.
          </li>
          {reason === 'russia' && <li>Trình duyệt này: đang tắt vì múi giờ/ngôn ngữ thuộc Nga.</li>}
          {reason === 'dnt' && <li>Trình duyệt này: đang tắt vì bạn bật Do Not Track/GPC.</li>}
          <li>Lựa chọn hiện tại: {consentLabel(getConsent())}. Đổi trong Cài đặt.</li>
        </ul>
      </Card>
      <Card>
        <h2>Góp ý</h2>
        <p>
          Nút «Góp ý» chỉ mở ứng dụng email hoặc trang tạo Issue trên GitHub với nội dung bạn viết,
          kèm mã Unit và phiên bản app. Không gửi gì khi bạn chưa bấm gửi trong ứng dụng đó.
        </p>
      </Card>
    </section>
  );
}

function consentLabel(c: 'yes' | 'no' | null) {
  return c === 'yes' ? 'đã đồng ý' : c === 'no' ? 'không đồng ý' : 'chưa chọn';
}
