// Tema: importe './theme.css' uma vez na raiz do app.
export * from './types';
export * from './lib/game';
export { cn } from './lib/cn';

export { Avatar, AnimalFace, ANIMAL_COLOR, ANIMAL_LABEL } from './components/Avatar';
export { Button } from './components/Button';
export { TimerRing } from './components/Timer';
export { ScreenFrame } from './components/ScreenFrame';
export * from './components/icons';
export { GameLogo, RoundPill, ScoreChip, StageHeader, TurnPanel, WordBoard, PointsLabel, RevealedCount } from './components/stage';

export { LobbyScreen, ROUND_OPTIONS, TIME_OPTIONS } from './screens/LobbyScreen';
export { StageScreen } from './screens/StageScreen';
export { RoundEndOverlay } from './screens/RoundEndOverlay';
export { PodiumScreen } from './screens/PodiumScreen';
export { HostPanelScreen } from './screens/HostPanelScreen';
export { QuestionReviewScreen } from './screens/QuestionReviewScreen';
export type { NextQuestionDraft } from './screens/HostPanelScreen';
export * from './screens/RegenerateQuestionDialog';
