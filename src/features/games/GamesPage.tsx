/**
 * Trang Trò chơi (CLAUDE.md mục 7): sáu trò, chỉ dùng từ và tình huống của các bài đã học, có chọn độ khó.
 * Mở trò: #/games?g=match|listen|stress|cases|motion|roleplay&d=easy|medium|hard. Kỷ lục và từ hay sai lưu trong meta.
 */
import { SpeedControls } from '../../components/SpeedControl';
import { Lock, RotateCcw, Trophy } from 'lucide-preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { ArtName, CatalogUnit, Unit } from '../../../content/schema';
import type { PageProps } from '../../app/routes';
import { href, navigate } from '../../app/router';
import { Illustration } from '../../components/Illustration';
import { Immersive } from '../../components/Immersive';
import {
  Button,
  Card,
  CardTitle,
  ErrorState,
  LinkButton,
  Loading,
  PageHead,
  Segmented,
  cls,
} from '../../components/ui';
import { loadCatalog, loadUnit } from '../../lib/data';
import {
  GAME_IDS,
  MIN_WORDS,
  bestKey,
  clock,
  eligible,
  gameScore,
  isBetter,
  learnedMotion,
  learnedRoleplay,
  learnedWords,
  rng,
  unitLearned,
  updateWeak,
  weakKey,
  type Difficulty,
  type GameBest,
  type GameId,
  type GameWord,
} from '../../lib/games';
import { addWordCards, recordGame } from '../../lib/progress';
import { getStore } from '../../lib/store';
import { useAsync } from '../../lib/useAsync';
import { Burst } from '../exercises/Burst';
import { CasesGame, ListenGame, MatchGame, MotionGame, StressGame, type GameResult } from './games';
import { RoleplayGame } from './RoleplayGame';
import r from '../exercises/Exercise.module.css';
import g from './Games.module.css';
import { track } from '../../lib/analytics';

const INFO: Record<GameId, { title: string; lead: string; art: ArtName; unit?: string }> = {
  match: {
    title: 'Ghép cặp',
    lead: 'Ghép từ tiếng Nga với nghĩa tiếng Việt càng nhanh càng tốt. Đồng hồ chỉ đếm lên để bạn tự phá kỷ lục.',
    art: 'game-match',
  },
  listen: {
    title: 'Nghe và gõ',
    lead: 'Nghe một từ rồi gõ lại bằng chữ Kirin. Có bàn phím ảo và gõ chuyển tự.',
    art: 'game-listen',
  },
  stress: {
    title: 'Săn trọng âm',
    lead: 'Bấm vào nguyên âm được nhấn của từ — luyện thói quen nghe và đọc đúng trọng âm.',
    art: 'game-stress',
  },
  cases: {
    title: 'Chuỗi cách',
    lead: 'Chia một danh từ đã học qua đủ 6 cách, từng cách một. Mức khó luyện số nhiều.',
    art: 'game-cases',
    unit: 'danh từ',
  },
  motion: {
    title: 'Động từ chuyển động',
    lead: 'Nhìn hình đường đi — một hướng, đi rồi về, nhiều lần hay qua lại — rồi chọn động từ cho đúng: идти́ hay ходи́ть, е́хать hay е́здить…',
    art: 'game-motion',
    unit: 'tình huống',
  },
  roleplay: {
    title: 'Hội thoại nhập vai',
    lead: 'Vào vai trong một tình huống thật — gọi món, mua vé tàu, khám bệnh, sống chung ký túc xá — và chọn câu trả lời. Mỗi lựa chọn đều có giải thích; mức khó chỉ nghe, không có bản dịch.',
    art: 'game-roleplay',
    unit: 'kịch bản',
  },
};

const GAME = {
  match: MatchGame,
  listen: ListenGame,
  stress: StressGame,
  cases: CasesGame,
  motion: MotionGame,
  roleplay: RoleplayGame,
};

const DIFF: { value: Difficulty; label: string }[] = [
  { value: 'easy', label: 'Dễ' },
  { value: 'medium', label: 'Vừa' },
  { value: 'hard', label: 'Khó' },
];
const isGame = (x: string | undefined): x is GameId => GAME_IDS.includes(x as GameId);
const isDiff = (x: string | undefined): x is Difficulty => DIFF.some((d) => d.value === x);

async function loadWords(): Promise<{
  words: GameWord[];
  best: Record<string, GameBest>;
  /** Unit đầu tiên chưa học phần «Từ mới» — để hướng dẫn mở khoá. */
  nextUnit: CatalogUnit | undefined;
}> {
  const store = getStore();
  const [catalog, progress] = await Promise.all([loadCatalog(), store.listUnits()]);
  const byId = new Map(progress.map((p) => [p.unitId, p]));
  const refs = catalog.levels.flatMap((l) => l.units).filter((u) => unitLearned(byId.get(u.id)));
  const units = (await Promise.allSettled(refs.map((u) => loadUnit(u.level, u.id)))).flatMap(
    (x): Unit[] => (x.status === 'fulfilled' ? [x.value] : []),
  );
  const best: Record<string, GameBest> = {};
  for (const game of GAME_IDS)
    for (const d of DIFF) {
      const b = await store.getMeta<GameBest>(bestKey(game, d.value));
      if (b) best[bestKey(game, d.value)] = b;
    }
  const nextUnit = catalog.levels.flatMap((l) => l.units).find((u) => !unitLearned(byId.get(u.id)));
  return {
    words: [
      ...learnedWords(units, progress),
      ...learnedMotion(units, progress),
      ...learnedRoleplay(units, progress),
    ],
    best,
    nextUnit,
  };
}

export default function GamesPage({ route }: PageProps) {
  const st = useAsync(loadWords, []);
  const qd = route.query.get('d') ?? undefined;
  const qg = route.query.get('g') ?? undefined;
  const [diff, setDiff] = useState<Difficulty>(() => (isDiff(qd) ? qd : 'easy'));
  const game = isGame(qg) ? qg : null;
  const d = isDiff(qd) ? qd : diff;
  useEffect(() => {
    if (game) track('Chơi trò chơi', { tro_choi: game, do_kho: d });
  }, [game, d]);

  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;
  const { words, best, nextUnit } = st.data;
  const vocab = words.filter((w) => !w.motion && !w.roleplay);
  const playPool = game ? eligible(words, game, d) : [];
  const noWords = vocab.length < MIN_WORDS.match;

  return (
    <section>
      <PageHead
        title="Trò chơi"
        lead="Luyện lại đúng những từ bạn đã học, mỗi lượt vài phút. Từ bạn hay sai sẽ quay lại ở lượt sau."
      />
      <SpeedControls />
      <div class="stack">
        <p class="muted">
          {noWords
            ? 'Trò chơi dùng từ của các bài bạn đã học — học xong phần «Từ mới» của một Unit là mở.'
            : `Đang dùng ${vocab.length} từ từ các bài bạn đã học.`}
        </p>
        {!noWords && (
          <Segmented label="Độ khó" options={DIFF} value={diff} onChange={setDiff} columns={3} />
        )}
        <ul class={g.games} aria-label="Các trò chơi">
          {GAME_IDS.map((id) => {
            const { title, lead, art } = INFO[id];
            const pool = eligible(words, id, diff);
            const enough = pool.length >= MIN_WORDS[id];
            const b = best[bestKey(id, diff)];
            const level = DIFF.find((x) => x.value === diff)!.label.toLowerCase();
            return (
              <li key={id}>
                <Card class={cls(g.gameCard, !enough && g.locked)}>
                  <div class={g.gameArt}>
                    <Illustration name={art} />
                    {!enough && (
                      <span class={g.lockBadge}>
                        <Lock size={16} aria-hidden="true" /> Đang khoá
                      </span>
                    )}
                  </div>
                  <div class={g.game}>
                    <CardTitle>{title}</CardTitle>
                    <p>{lead}</p>
                    {enough ? (
                      <div class={g.gameFoot}>
                        <span class={g.best}>
                          {b
                            ? `Kỷ lục: ${b.percent}%${b.seconds !== undefined ? ` · ${clock(b.seconds)}` : ''}`
                            : 'Chưa chơi ở mức này'}
                        </span>
                        <LinkButton
                          variant="primary"
                          href={href('/games', { g: id, d: diff })}
                          aria-label={`Chơi ${title}`}
                        >
                          Chơi
                        </LinkButton>
                      </div>
                    ) : id === 'motion' && !words.some((w) => w.motion) ? (
                      <div class={g.unlock}>
                        <p>
                          <strong>Cách mở:</strong> học xong phần «Từ mới» của Unit A2-13 «Куда́ ты
                          идёшь?» — Unit đầu tiên về động từ chuyển động.
                        </p>
                      </div>
                    ) : id === 'roleplay' && !words.some((w) => w.roleplay) ? (
                      <div class={g.unlock}>
                        <p>
                          <strong>Cách mở:</strong> học xong phần «Từ mới» của Unit A2-07 «Сосе́ди по
                          общежи́тию» — kịch bản đầu tiên. Các kịch bản khác mở ở A2-17, A2-18,
                          A2-21.
                        </p>
                      </div>
                    ) : noWords ? (
                      <div class={g.unlock}>
                        <p>
                          <strong>Cách mở:</strong> học xong phần «Từ mới» của
                          {nextUnit ? ` Unit «${nextUnit.titleVi}»` : ' một Unit'}.
                        </p>
                        {nextUnit && (
                          <LinkButton
                            variant="soft"
                            href={href(`/unit/${nextUnit.id}/vocab`)}
                            aria-label={`Học từ mới để mở ${title}`}
                          >
                            Học từ mới
                          </LinkButton>
                        )}
                      </div>
                    ) : (
                      <div class={g.unlock}>
                        <p>
                          <strong>Cách mở:</strong> mức {level} cần ít nhất {MIN_WORDS[id]}{' '}
                          {INFO[id].unit ?? 'từ'} phù hợp, bạn đang có {pool.length}. Chọn mức dễ
                          hơn hoặc học thêm một Unit.
                        </p>
                      </div>
                    )}
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      </div>
      {/* Mở trò chơi thẳng bằng đường dẫn khi chưa đủ từ đã học: chỉ hiện danh sách (thẻ đang khoá ghi cách mở). */}
      {game && playPool.length >= MIN_WORDS[game] && (
        <GamePlay
          key={`${game}-${d}`}
          game={game}
          difficulty={d}
          pool={playPool}
          best={best[bestKey(game, d)]}
          onExit={() => {
            st.reload();
            navigate('/games', { d });
          }}
        />
      )}
    </section>
  );
}

function GamePlay({
  game,
  difficulty,
  pool,
  best,
  onExit,
}: {
  game: GameId;
  difficulty: Difficulty;
  pool: GameWord[];
  best: GameBest | undefined;
  onExit: () => void;
}) {
  const [run, setRun] = useState(0);
  const [weak, setWeak] = useState<string[] | null>(null);
  const [prog, setProg] = useState<{ done: number; total: number; counter?: string }>({
    done: 0,
    total: 1,
  });
  const [result, setResult] = useState<(GameResult & { record: boolean; xp: number }) | null>(null);
  const [added, setAdded] = useState(false);
  const rand = useRef(rng(Date.now()));
  const resultRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    void getStore()
      .getMeta<string[]>(weakKey(game))
      .then((w) => setWeak(w ?? []));
  }, [game, run]);
  useEffect(() => {
    if (result) resultRef.current?.focus();
  }, [result]);

  const finish = async (res: GameResult) => {
    const store = getStore();
    const { percent, xp } = gameScore(res.correct, res.total);
    const entry: GameBest = {
      percent,
      seconds: game === 'match' ? res.seconds : undefined,
      at: Date.now(),
    };
    const record = isBetter(best, entry);
    if (record) await store.setMeta(bestKey(game, difficulty), entry);
    await store.setMeta(
      weakKey(game),
      updateWeak(
        weak ?? [],
        res.missed.map((w) => w.id),
        res.hit,
      ),
    );
    await recordGame(xp, res.seconds);
    setResult({ ...res, record, xp });
  };

  const again = () => {
    setResult(null);
    setAdded(false);
    setRun((x) => x + 1);
  };

  const Game = GAME[game];
  const percent = result ? gameScore(result.correct, result.total).percent : 0;
  const missedUnits = result ? [...new Set(result.missed.map((w) => w.unitId))] : [];

  return (
    <Immersive
      title={`${INFO[game].title} (${DIFF.find((x) => x.value === difficulty)!.label.toLowerCase()})`}
      onExit={onExit}
      progress={result ? 1 : prog.done / prog.total}
      counter={result ? undefined : (prog.counter ?? `Câu ${prog.done + 1}/${prog.total}`)}
      footer={
        result ? (
          <>
            <Button variant="primary" big block onClick={onExit}>
              Xong
            </Button>
            <Button variant="secondary" block onClick={again}>
              <RotateCcw size={18} aria-hidden="true" />
              Chơi lại
            </Button>
          </>
        ) : undefined
      }
    >
      {(footer) =>
        result ? (
          <div class={r.result}>
            <span
              class={cls(r.resultIcon, percent >= 80 ? r.resultOk : r.resultTry)}
              aria-hidden="true"
            >
              <Trophy size={44} />
              {percent >= 80 && <Burst />}
            </span>
            <h2 ref={resultRef} tabIndex={-1}>
              {result.record ? 'Kỷ lục mới!' : percent >= 80 ? 'Rất tốt!' : 'Xong một lượt'}
            </h2>
            <p class={r.resultScore}>{percent}%</p>
            <p>
              Đúng {result.correct}/{result.total}
              {game === 'match' && ` · thời gian ${clock(result.seconds)}`} · +{result.xp} XP
            </p>
            {result.missed.length > 0 && (
              <>
                <p class="muted">
                  {game === 'roleplay'
                    ? 'Những lượt bạn chọn chưa đúng lần đầu — câu hay nhất để luyện lại:'
                    : game === 'motion'
                      ? 'Những câu cần luyện lại (sẽ xuất hiện trước ở lượt sau):'
                      : 'Những từ cần ôn thêm (sẽ xuất hiện trước ở lượt sau):'}
                </p>
                <ul class={g.missed}>
                  {result.missed.map((w) => (
                    <li key={w.id}>
                      <span lang="ru">
                        <strong>{w.ru}</strong>
                      </span>
                      <span>{w.vi}</span>
                    </li>
                  ))}
                </ul>
                {game !== 'roleplay' && (
                  <Button
                    variant="soft"
                    disabled={added}
                    onClick={async () => {
                      for (const u of missedUnits)
                        await addWordCards(
                          result.missed.filter((w) => w.unitId === u).map((w) => w.entryId ?? w.id),
                          u,
                        );
                      setAdded(true);
                    }}
                  >
                    {added
                      ? 'Đã thêm vào ôn tập'
                      : game === 'motion'
                        ? 'Thêm các động từ này vào ôn tập'
                        : 'Thêm các từ này vào ôn tập'}
                  </Button>
                )}
              </>
            )}
          </div>
        ) : weak === null ? (
          <Loading />
        ) : (
          <Game
            key={run}
            pool={pool}
            difficulty={difficulty}
            rand={rand.current}
            weak={weak}
            footer={footer}
            onProgress={(done, total, counter) => setProg({ done, total, counter })}
            onFinish={(x) => void finish(x)}
          />
        )
      }
    </Immersive>
  );
}
