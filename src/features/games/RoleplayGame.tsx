/* eslint-disable react-hooks/exhaustive-deps -- mỗi lượt chơi chọn kịch bản đúng một lần khi mở (component được gắn lại bằng key khi chơi lại); effect chỉ chạy khi đổi lượt. */
/**
 * Trò «Hội thoại nhập vai» (CLAUDE.md mục 7): hội thoại rẽ nhánh trong một tình huống đời sống.
 * Nhân vật kia nói, người học chọn câu trả lời; mỗi lựa chọn có lời giải thích. Lựa chọn sai không có nhánh
 * riêng thì chọn lại ở lượt đó. Điểm tính theo lần chọn đầu tiên ở mỗi lượt (lib/games.ts, roleplayScore).
 */
import { Eye, Languages } from 'lucide-preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { RoleplayChoice } from '../../../content/schema';
import { AudioButton } from '../../components/AudioButton';
import { RuText } from '../../components/RuText';
import { Button, cls } from '../../components/ui';
import {
  ROLEPLAY,
  pickWords,
  roleplayScore,
  roleplayTurn,
  shuffle,
  type GameWord,
  type RoleplayPick,
} from '../../lib/games';
import { ChromeContext } from '../exercises/chrome';
import { Feedback } from '../exercises/Feedback';
import s from '../exercises/Exercise.module.css';
import g from './Games.module.css';
import type { GameProps } from './games';

/** Số lượt cần trả lời nếu luôn chọn câu hay nhất — để vẽ thanh tiến độ. */
function bestPathLength(w: GameWord): number {
  const sc = w.roleplay!;
  let id: string | undefined = sc.start;
  let n = 0;
  const seen = new Set<string>();
  while (id && !seen.has(id)) {
    seen.add(id);
    const t = roleplayTurn(sc, id);
    if (!t.choices.length) break;
    n++;
    id = t.choices.find((c) => c.verdict === 'best')?.next;
  }
  return Math.max(n, 1);
}

function Translation({ text, show }: { text: string; show: boolean }) {
  const [open, setOpen] = useState(show);
  if (open) return <p class={g.rpVi}>{text}</p>;
  return (
    <button type="button" class={g.rpReveal} onClick={() => setOpen(true)}>
      <Languages size={16} aria-hidden="true" /> Xem nghĩa
    </button>
  );
}

export function RoleplayGame({
  pool,
  difficulty,
  rand,
  weak,
  footer,
  onProgress,
  onFinish,
}: GameProps) {
  const w = useMemo(() => pickWords(pool, 1, rand, weak)[0]!, []);
  const sc = w.roleplay!;
  const cfg = ROLEPLAY[difficulty];
  const total = useMemo(() => bestPathLength(w), []);
  const start = useRef(Date.now());
  /** Lượt đã qua: câu nhân vật kia và câu người học đã chọn (best / ok). */
  const [log, setLog] = useState<{ turn: string; reply: RoleplayChoice }[]>([]);
  const [turnId, setTurnId] = useState(sc.start);
  const [picked, setPicked] = useState<RoleplayChoice | null>(null);
  /** Lựa chọn sai đã thử ở lượt này (bị khoá khi chọn lại). */
  const [tried, setTried] = useState<string[]>([]);
  const [textShown, setTextShown] = useState(!cfg.hideText);
  const picks = useRef<RoleplayPick[]>([]);
  const turn = roleplayTurn(sc, turnId);
  const options = useMemo(() => shuffle(turn.choices, rand), [turnId]);
  const ended = !turn.choices.length;
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    onProgress(Math.min(log.length, total), total, ended ? 'Kết thúc' : `Lượt ${log.length + 1}`);
    setTextShown(!cfg.hideText);
    lineRef.current?.focus();
  }, [turnId]);

  const choose = (c: RoleplayChoice) => {
    if (picked) return;
    setPicked(c);
    picks.current.push({ turn: turnId, choice: c });
  };

  const finish = () => {
    const sco = roleplayScore(sc, picks.current);
    onFinish({
      correct: sco.correct,
      total: sco.total,
      seconds: Math.round((Date.now() - start.current) / 1000),
      missed: sco.missed.map((m): GameWord => ({
        id: `${sc.id}#${m.turn}`,
        ru: m.best.ru,
        vi: m.best.vi,
        unitId: w.unitId,
        level: w.level,
        voice: sc.voice,
      })),
      hit: sco.missed.length ? [] : [sc.id],
    });
  };

  const next = () => {
    const c = picked;
    if (!c) return;
    setPicked(null);
    if (c.next) {
      setLog((l) => [...l, { turn: turnId, reply: c }]);
      setTried([]);
      setTurnId(c.next);
    } else setTried((t) => [...t, c.ru]);
  };

  const best = turn.choices.find((c) => c.verdict === 'best');
  const verdict = picked
    ? picked.verdict === 'best'
      ? 'correct'
      : picked.verdict === 'ok'
        ? 'almost'
        : 'wrong'
    : null;

  return (
    <ChromeContext.Provider
      value={{
        footer,
        onContinue: next,
        continueLabel: picked && !picked.next ? 'Chọn lại' : 'Tiếp tục',
      }}
    >
      <div class={s.ex}>
        <div class={g.rpHead}>
          <h2 class={g.rpTitle}>
            <span lang="ru">{sc.titleRu}</span> · {sc.titleVi}
          </h2>
          <p class="muted">{sc.setting}</p>
          <p class="muted">
            Người nói cùng bạn: <strong lang="ru">{sc.partner.name}</strong>, {sc.partner.role}.
          </p>
        </div>
        <ol class={g.rpLog} aria-label="Hội thoại">
          {log.map((x) => {
            const t = roleplayTurn(sc, x.turn);
            return (
              <li key={x.turn} class={g.rpPair}>
                <div class={cls(g.rpBubble, g.rpThem)}>
                  <p lang="ru">
                    <RuText text={t.ru} lang="ru" />{' '}
                    <AudioButton text={t.ru} bucket={w.level} voice={sc.partner.voice} small />
                  </p>
                  <Translation text={t.vi} show={cfg.showTranslation} />
                </div>
                <div class={cls(g.rpBubble, g.rpMe)}>
                  <p lang="ru">
                    <RuText text={x.reply.ru} lang="ru" />{' '}
                    <AudioButton text={x.reply.ru} bucket={w.level} voice={sc.voice} small />
                  </p>
                </div>
              </li>
            );
          })}
          <li class={g.rpPair}>
            <div class={cls(g.rpBubble, g.rpThem, g.rpNow)} ref={lineRef} tabIndex={-1}>
              <p class={g.rpWho}>{sc.partner.name}</p>
              {textShown ? (
                <p lang="ru" class={g.rpLine}>
                  <RuText text={turn.ru} lang="ru" />{' '}
                  <AudioButton text={turn.ru} bucket={w.level} voice={sc.partner.voice} small />
                </p>
              ) : (
                <p class={g.rpLine}>
                  <AudioButton
                    text={turn.ru}
                    bucket={w.level}
                    voice={sc.partner.voice}
                    withText
                    label="Nghe câu nói"
                  />{' '}
                  <Button variant="soft" onClick={() => setTextShown(true)}>
                    <Eye size={18} aria-hidden="true" /> Hiện chữ
                  </Button>
                </p>
              )}
              {(textShown || ended) && (
                <Translation key={turnId} text={turn.vi} show={cfg.showTranslation || ended} />
              )}
            </div>
          </li>
        </ol>
        {ended ? (
          <div class={g.rpEnd}>
            <p>Hội thoại kết thúc.</p>
            <Button variant="primary" big block onClick={finish}>
              Xem kết quả
            </Button>
          </div>
        ) : (
          <>
            <p class={s.instruction}>Bạn trả lời thế nào?</p>
            <div class={g.rpOpts} role="group" aria-label="Chọn câu trả lời">
              {options.map((o) => {
                const off = tried.includes(o.ru);
                return (
                  <button
                    key={o.ru}
                    type="button"
                    class={cls(
                      g.rpOpt,
                      picked === o && (o.verdict === 'wrong' ? s.optWrong : s.optCorrect),
                      off && g.rpOff,
                    )}
                    disabled={!!picked || off}
                    onClick={() => choose(o)}
                  >
                    <span lang="ru" class={g.rpOptRu}>
                      <RuText text={o.ru} lang="ru" plain />
                    </span>
                    {cfg.showTranslation && <span class={g.rpOptVi}>{o.vi}</span>}
                  </button>
                );
              })}
            </div>
            {picked && verdict && (
              <Feedback
                verdict={verdict}
                messages={[picked.explain]}
                expected={picked.verdict === 'best' ? undefined : best?.ru}
                bucket={w.level}
              />
            )}
          </>
        )}
      </div>
    </ChromeContext.Provider>
  );
}
