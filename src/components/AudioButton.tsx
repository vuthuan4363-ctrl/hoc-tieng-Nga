import { Snail, Square, Volume2 } from 'lucide-preact';
import { useEffect, useState } from 'preact/hooks';
import {
  SLOW_RATE,
  onAudioState,
  play,
  requestId,
  stopAudio,
  type PlayRequest,
} from '../lib/audio';
import { t } from '../lib/i18n';
import { Button } from './ui';

interface Props extends PlayRequest {
  label?: string;
  /** Hiện chữ cạnh biểu tượng. */
  withText?: boolean;
  small?: boolean;
  /** Nút tròn lớn, nền nhạt màu chính (Từ của ngày, thẻ tra từ). */
  round?: boolean;
  /** Nghe chậm (SLOW_RATE, giữ cao độ), biểu tượng con ốc sên. */
  slow?: boolean;
  /** Nút «nghe lại» của câu: phím Space ở màn hình bài tập bấm nút này. */
  replayHotkey?: boolean;
}

export function AudioButton({ label, withText, small, round, slow, replayHotkey, ...rest }: Props) {
  const req: PlayRequest = slow ? { ...rest, rate: SLOW_RATE } : rest;
  const id = requestId(req);
  const [playing, setPlaying] = useState(false);
  useEffect(() => onAudioState((s) => setPlaying(s.playing === id)), [id]);
  const name = label ?? `${t(slow ? 'common.listenSlow' : 'common.listen')}: ${req.text}`;
  return (
    <Button
      variant={round ? 'soft' : 'ghost'}
      class={round ? 'audio-round' : undefined}
      small={small}
      iconOnly={!withText}
      aria-label={playing ? `${t('common.playing')}: ${req.text}` : name}
      aria-pressed={playing}
      data-hotkey={replayHotkey ? 'replay' : undefined}
      onClick={() => (playing ? stopAudio() : void play(req))}
    >
      {playing ? (
        <Square size={18} aria-hidden="true" />
      ) : slow ? (
        <Snail size={20} aria-hidden="true" />
      ) : (
        <Volume2 size={round ? 22 : 20} aria-hidden="true" />
      )}
      {withText && (
        <span>
          {playing ? t('common.playing') : t(slow ? 'common.listenSlow' : 'common.listen')}
        </span>
      )}
    </Button>
  );
}
