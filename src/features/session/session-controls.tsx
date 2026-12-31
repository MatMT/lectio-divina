import {
  Check,
  ChevronLeft,
  ChevronRight,
  Music2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { useAudio } from "@/features/audio/audio-provider";

type SessionControlsProps = {
  running: boolean;
  timeUp: boolean;
  isFirst: boolean;
  isLast: boolean;
  onToggle: () => void;
  onBack: () => void;
  onNext: () => void;
};

export function SessionControls(props: SessionControlsProps) {
  const { running, timeUp, isFirst, isLast, onToggle, onBack, onNext } = props;
  const { muted, toggleMute, openSheet } = useAudio();

  return (
    <div className="mx-auto flex w-full max-w-sm items-center justify-between">
      <IconButton
        icon={muted ? VolumeX : Volume2}
        label={muted ? "Activar sonido" : "Silenciar"}
        aria-pressed={muted}
        onClick={toggleMute}
      />
      <IconButton icon={ChevronLeft} label="Paso anterior" disabled={isFirst} onClick={onBack} />
      <IconButton
        icon={running ? Pause : Play}
        label={running ? "Pausar" : "Reanudar"}
        size="lg"
        disabled={timeUp}
        onClick={onToggle}
      />
      <IconButton
        icon={isLast ? Check : ChevronRight}
        label={isLast ? "Terminar oración" : "Paso siguiente"}
        onClick={onNext}
        className={isLast ? "text-accent!" : ""}
      />
      <IconButton icon={Music2} label="Opciones de sonido" onClick={openSheet} />
    </div>
  );
}
