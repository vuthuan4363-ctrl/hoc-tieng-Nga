/**
 * Trang ẩn #/admin/art: xem mọi hình minh hoạ ở các khung thật của app (đầu Unit trên điện thoại và máy tính,
 * thẻ Hôm nay, thẻ trò chơi) để kiểm tra không cắt mất nhân vật. Test e2e dùng trang này.
 */
import { ART_NAMES } from '../../../content/schema/constants';
import { Illustration } from '../../components/Illustration';
import p from '../pages.module.css';
import a from './ArtAdminPage.module.css';

const FRAMES = [
  { id: 'unit-phone', label: 'Đầu Unit, điện thoại', w: 343, h: 156 },
  { id: 'unit-wide', label: 'Đầu Unit, máy tính', w: 220, h: 176 },
  { id: 'home-phone', label: 'Hôm nay, điện thoại', w: 343, h: 150 },
  { id: 'game', label: 'Thẻ trò chơi', w: 320, h: 180 },
] as const;

export default function ArtAdminPage() {
  return (
    <div class="stack">
      <h1 class={p.title}>Hình minh hoạ</h1>
      <p>
        Mỗi hình hiện ở các khung thật của app. Dải nét đứt là «vùng chính» của hình (nhân vật, vật
        thể), luôn phải nằm trọn trong khung.
      </p>
      <ul class={a.list}>
        {ART_NAMES.map((name) => (
          <li key={name} data-art={name}>
            <h2 class={a.name}>{name}</h2>
            <div class={a.frames}>
              {FRAMES.map((f) => (
                <figure key={f.id} class={a.frame} data-frame={f.id}>
                  <div style={{ width: `${f.w}px`, height: `${f.h}px` }}>
                    <Illustration name={name} class={a.art} showFocus />
                  </div>
                  <figcaption>{f.label}</figcaption>
                </figure>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
