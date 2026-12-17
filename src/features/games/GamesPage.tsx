/**
 * Trang Trò chơi (CLAUDE.md mục 7): ba trò đầu tiên, chỉ dùng từ của các bài đã học, có chọn độ khó.
 * Mở trò: #/games?g=match|listen|stress&d=easy|medium|hard. Kỷ lục và từ hay sai lưu trong meta.
 */
import { Ear, Puzzle, RotateCcw, Target, Trophy } from 'lucide-preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Unit } from '../../../content/schema';
import type { PageProps } from '../../app/routes';
import { href, navigate } from '../../app/router';
import { Immersive } from '../../components/Immersive';
import {
  Button,
  Card,
  CardTitle,
  ErrorState,
  LinkButton,
  Loading,
  Note,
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
import { ListenGame, MatchGame, StressGame, type GameResult } from './games';
import r from '../exercises/Exercise.module.css';
import g from './Games.module.css';

const INFO: Record<GameId, { title: string; lead: string; Icon: typeof Puzzle }> = {
  match: {
    title: 'Ghép cặp',
    lead: 'Ghép từ tiếng Nga với nghĩa tiếng Việt càng nhanh càng tốt. Đồng hồ chỉ đếm lên để bạn tự phá kỷ lục.',
    Icon: Puzzle,
  },
  listen: {
    title: 'Nghe và gõ',
    lead: 'Nghe một từ rồi gõ lại bằng chữ Kirin. Có bàn phím ảo và gõ chuyển tự.',
    Icon: Ear,
  },
  stress: {
    title: 'Săn trọng âm',
    lead: 'Bấm vào nguyên âm được nhấn của từ — luyện thói quen nghe và đọc đúng trọng âm.',
    Icon: Target,
  },
};

const DIFF: { value: Difficulty; label: string }[] = [
  { value: 'easy', label: 'Dễ' },
  { value: 'medium', label: 'Vừa' },
  { value: 'hard', label: 'Khó' },
];
const isGame = (x: string | undefined): x is GameId => GAME_IDS.includes(x as GameId);
const isDiff = (x: string | undefined): x is Difficulty => DIFF.some((d) => d.value === x);

async function loadWords(): Promise<{ words: GameWord[]; best: Record<string, GameBest> }> {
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
  return { words: learnedWords(units, progress), best };
}

export default function GamesPage({ route }: PageProps) {
  const st = useAsync(loadWords, []);
  const qd = route.query.get('d') ?? undefined;
  const qg = route.query.get('g') ?? undefined;
  const [diff, setDiff] = useState<Difficulty>(() => (isDiff(qd) ? qd : 'easy'));
  const game = isGame(qg) ? qg : null;
  const d = isDiff(qd) ? qd : diff;

  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;
  const { words, best } = st.data;

  return (
    <section>
      <PageHead
        title="Trò chơi"
        lead="Luyện lại đúng những từ bạn đã học, mỗi lượt vài phút. Từ bạn hay sai sẽ quay lại ở lượt sau."
      />
      {words.length < MIN_WORDS.match ? (
        <Note title="Chưa có từ để chơi">
          Học xong phần «Từ mới» của Unit đầu tiên là trò chơi mở ra.{' '}
          <a href={href('/path')}>Đi tới Lộ trình</a>
        </Note>
      ) : (
        <div class="stack">
          <p class="muted">Đang dùng {words.length} từ từ các bài bạn đã học.</p>
          <Segmented label="Độ khó" options={DIFF} value={diff} onChange={setDiff} columns={3} />
          <div class={g.games}>
            {GAME_IDS.map((id) => {
              const { title, lead, Icon } = INFO[id];
              const pool = eligible(words, id, diff);
              const enough = pool.length >= MIN_WORDS[id];
              const b = best[bestKey(id, diff)];
              return (
                <Card key={id}>
                  <div class={g.game}>
                    <span class={g.gameIcon} aria-hidden="true">
                      <Icon size={28} />
                    </span>
                    <CardTitle>{title}</CardTitle>
                    <p>{lead}</p>
                    <div class={g.gameFoot}>
                      <span class={g.best}>
                        {b
                          ? `Kỷ lục: ${b.percent}%${b.seconds !== undefined ? ` · ${clock(b.seconds)}` : ''}`
                          : 'Chưa chơi ở mức này'}
                      </span>
                      {enough ? (
                        <LinkButton
                          variant="primary"
                          href={href('/games', { g: id, d: diff })}
                          aria-label={`Chơi ${title}`}
                        >
                          Chơi
                        </LinkButton>
                      ) : (
                        <span class={g.best}>Cần thêm từ ở mức này — thử mức dễ hơn.</span>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}
      {game && (
        <GamePlay
          key={`${game}-${d}`}
          game={game}
          difficulty={d}
          pool={eligible(words, game, d)}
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

  const Game = game === 'match' ? MatchGame : game === 'listen' ? ListenGame : StressGame;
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
                <p class="muted">Những từ cần ôn thêm (sẽ xuất hiện trước ở lượt sau):</p>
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
                <Button
                  variant="soft"
                  disabled={added}
                  onClick={async () => {
                    for (const u of missedUnits)
                      await addWordCards(
                        result.missed.filter((w) => w.unitId === u).map((w) => w.id),
                        u,
                      );
                    setAdded(true);
                  }}
                >
                  {added ? 'Đã thêm vào ôn tập' : 'Thêm các từ này vào ôn tập'}
                </Button>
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
