import {
  BarChart3,
  BookMarked,
  Headphones,
  Info,
  LayoutList,
  LibraryBig,
  NotebookPen,
  Settings,
  ShieldCheck,
  Smartphone,
  Trophy,
} from 'lucide-preact';
import { href } from '../../app/router';
import p from '../pages.module.css';
import { Feedback } from '../feedback/Feedback';
import { Card } from '../../components/ui';

const ITEMS = [
  {
    path: '/progress',
    label: 'Tiến độ',
    sub: 'Phần trăm từng cấp, từ đã thuộc, lịch học',
    icon: BarChart3,
  },
  {
    path: '/achievements',
    label: 'Thành tích',
    sub: 'Nhiệm vụ hôm nay, chuỗi ngày, huy hiệu',
    icon: Trophy,
  },
  {
    path: '/library',
    label: 'Thư viện đọc',
    sub: 'Truyện ngắn theo cấp, đọc song ngữ, bấm từ để tra',
    icon: LibraryBig,
  },
  {
    path: '/listen',
    label: 'Nghe liên tục',
    sub: 'Phát nối tiếp hội thoại và từ đã học, có chế độ nhại theo',
    icon: Headphones,
  },
  {
    path: '/reference',
    label: 'Bảng tra nhanh',
    sub: 'Cách, chia động từ, giới từ, số đếm',
    icon: BookMarked,
  },
  {
    path: '/mistakes',
    label: 'Sổ lỗi sai',
    sub: 'Các câu đã sai kèm giải thích',
    icon: NotebookPen,
  },
  { path: '/demo', label: 'Các dạng bài tập', sub: 'Thử đủ 16 dạng bài tập', icon: LayoutList },
  {
    path: '/settings',
    label: 'Cài đặt',
    sub: 'Giao diện, mục tiêu ngày, sao lưu, chuyển máy',
    icon: Settings,
  },
  {
    path: '/install',
    label: 'Cài app',
    sub: 'Thêm vào màn hình chính, học offline',
    icon: Smartphone,
  },
  {
    path: '/privacy',
    label: 'Quyền riêng tư',
    sub: 'Dữ liệu lưu trên máy, những gì được đếm ẩn danh',
    icon: ShieldCheck,
  },
  {
    path: '/about',
    label: 'Giới thiệu & bản quyền',
    sub: 'Nguồn dữ liệu, giấy phép, quyền riêng tư',
    icon: Info,
  },
];

export default function MorePage() {
  return (
    <section class="stack">
      <div class={p.pageHead}>
        <h1>Thêm</h1>
      </div>
      <ul class={p.list}>
        {ITEMS.map(({ path, label, sub, icon: Icon }) => (
          <li key={path}>
            <a class={`${p.listItem} ${p.linkItem}`} href={href(path)}>
              <Icon size={22} aria-hidden="true" />
              <span class={p.listItemMain}>
                <span class={p.title}>{label}</span>
                <span class={p.sub}>{sub}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <Card>
        <Feedback where="trang Thêm" />
      </Card>
    </section>
  );
}
