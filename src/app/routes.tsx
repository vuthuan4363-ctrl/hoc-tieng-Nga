import type { Route } from './router';
import { lazyPage } from './lazy';

export interface PageProps {
  route: Route;
}

const Home = lazyPage<PageProps>(() => import('../features/home/HomePage'));
const Learn = lazyPage<PageProps>(() => import('../features/lessons/LearnPage'));
const UnitPage = lazyPage<PageProps>(() => import('../features/lessons/UnitPage'));
const Review = lazyPage<PageProps>(() => import('../features/srs/ReviewPage'));
const Mistakes = lazyPage<PageProps>(() => import('../features/srs/MistakesPage'));
const Dictionary = lazyPage<PageProps>(() => import('../features/dictionary/DictionaryPage'));
const Reference = lazyPage<PageProps>(() => import('../features/reference/ReferencePage'));
const Settings = lazyPage<PageProps>(() => import('../features/settings/SettingsPage'));
const Import = lazyPage<PageProps>(() => import('../features/settings/ImportPage'));
const Progress = lazyPage<PageProps>(() => import('../features/progress/ProgressPage'));
const Achievements = lazyPage<PageProps>(() => import('../features/achievements/AchievementsPage'));
const Demo = lazyPage<PageProps>(() => import('../features/demo/DemoPage'));
const About = lazyPage<PageProps>(() => import('../features/about/AboutPage'));
const Privacy = lazyPage<PageProps>(() => import('../features/about/PrivacyPage'));
const AdminStats = lazyPage<PageProps>(() => import('../features/admin/StatsAdminPage'));
const More = lazyPage<PageProps>(() => import('../features/about/MorePage'));
const AdminReview = lazyPage<PageProps>(() => import('../features/admin/ReviewAdminPage'));
const AdminAudio = lazyPage<PageProps>(() => import('../features/admin/AudioAdminPage'));
const AdminInvites = lazyPage<PageProps>(() => import('../features/admin/InviteAdminPage'));
const AdminArt = lazyPage<PageProps>(() => import('../features/admin/ArtAdminPage'));
const Games = lazyPage<PageProps>(() => import('../features/games/GamesPage'));
const Onboarding = lazyPage<PageProps>(() => import('../features/plan/OnboardingPage'));
const Placement = lazyPage<PageProps>(() => import('../features/plan/PlacementPage'));
const Goal = lazyPage<PageProps>(() => import('../features/plan/GoalPage'));
const Checkpoint = lazyPage<PageProps>(() => import('../features/plan/CheckpointPage'));
const Listen = lazyPage<PageProps>(() => import('../features/listen/ListenPage'));
const Library = lazyPage<PageProps>(() => import('../features/library/LibraryPage'));
const Report = lazyPage<PageProps>(() => import('../features/report/ReportPage'));
const Exam = lazyPage<PageProps>(() => import('../features/exam/ExamPage'));
const Install = lazyPage<PageProps>(() => import('../features/install/InstallPage'));
const NotFound = lazyPage<PageProps>(() => import('./NotFound'));

/** Bảng route: đoạn đầu của đường dẫn → trang. */
const TABLE: Record<string, (p: PageProps) => preact.JSX.Element> = {
  '': (p) => <Home {...p} />,
  path: (p) => <Learn {...p} />,
  learn: (p) => <Learn {...p} />,
  games: (p) => <Games {...p} />,
  start: (p) => <Onboarding {...p} />,
  placement: (p) => <Placement {...p} />,
  goal: (p) => <Goal {...p} />,
  checkpoint: (p) => <Checkpoint {...p} />,
  exam: (p) => <Exam {...p} />,
  report: (p) => <Report {...p} />,
  listen: (p) => <Listen {...p} />,
  library: (p) => <Library {...p} />,
  unit: (p) => <UnitPage {...p} />,
  review: (p) => <Review {...p} />,
  mistakes: (p) => <Mistakes {...p} />,
  dictionary: (p) => <Dictionary {...p} />,
  reference: (p) => <Reference {...p} />,
  settings: (p) => <Settings {...p} />,
  import: (p) => <Import {...p} />,
  progress: (p) => <Progress {...p} />,
  achievements: (p) => <Achievements {...p} />,
  demo: (p) => <Demo {...p} />,
  about: (p) => <About {...p} />,
  install: (p) => <Install {...p} />,
  more: (p) => <More {...p} />,
  privacy: (p) => <Privacy {...p} />,
  admin: (p) =>
    p.route.segments[1] === 'review' ? (
      <AdminReview {...p} />
    ) : p.route.segments[1] === 'audio' ? (
      <AdminAudio {...p} />
    ) : p.route.segments[1] === 'art' ? (
      <AdminArt {...p} />
    ) : p.route.segments[1] === 'stats' ? (
      <AdminStats {...p} />
    ) : p.route.segments[1] === 'invites' ? (
      <AdminInvites {...p} />
    ) : (
      <NotFound {...p} />
    ),
};

export function renderRoute(route: Route) {
  const r = TABLE[route.segments[0] ?? ''];
  return r ? r({ route }) : <NotFound route={route} />;
}

/** Tiêu đề tab trình duyệt theo route (trang con có thể đặt chi tiết hơn). */
export const ROUTE_TITLES: Record<string, string> = {
  '': 'Hôm nay',
  path: 'Lộ trình',
  learn: 'Lộ trình',
  games: 'Trò chơi',
  start: 'Bắt đầu học',
  placement: 'Test xếp lớp',
  goal: 'Mục tiêu',
  checkpoint: 'Kiểm tra cuối tuần',
  exam: 'Thi thử',
  report: 'Báo cáo tuần',
  listen: 'Nghe liên tục',
  library: 'Thư viện đọc',
  unit: 'Bài học',
  review: 'Ôn hôm nay',
  mistakes: 'Sổ lỗi sai',
  dictionary: 'Từ điển',
  reference: 'Bảng tra nhanh',
  settings: 'Cài đặt',
  import: 'Nhập tiến độ',
  progress: 'Tiến độ',
  achievements: 'Thành tích',
  demo: 'Các dạng bài tập',
  about: 'Giới thiệu & bản quyền',
  install: 'Cài app',
  more: 'Thêm',
  privacy: 'Quyền riêng tư',
  admin: 'Duyệt nội dung',
};
