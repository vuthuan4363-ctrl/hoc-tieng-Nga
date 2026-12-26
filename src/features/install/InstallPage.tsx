/** Trang «Cài app lên màn hình chính» (UX2-6); mở từ Cài đặt, Giới thiệu và lời mời sau Unit đầu tiên. */
import { Card, Note, PageHead } from '../../components/ui';
import { InstallGuide } from './InstallGuide';

export default function InstallPage() {
  return (
    <section class="stack">
      <PageHead
        title="Cài app lên màn hình chính"
        lead="Mở nhanh bằng một chạm, chạy toàn màn hình như app, học được cả khi không có mạng."
      />
      <Card>
        <InstallGuide />
      </Card>
      <Note title="Có cần tải từ kho ứng dụng không?">
        <p>
          Không. App được cài thẳng từ trình duyệt, không qua App Store hay Google Play, không cần
          tài khoản. Tiến độ vẫn lưu trên máy như khi mở bằng trình duyệt. Lưu ý: trên iPhone, app
          đã cài và Safari giữ tiến độ riêng; hãy dùng «Sao lưu» trong Cài đặt để chuyển tiến độ nếu
          cần.
        </p>
      </Note>
    </section>
  );
}
