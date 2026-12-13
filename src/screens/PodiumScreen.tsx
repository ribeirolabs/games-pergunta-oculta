import type { Player } from '../types';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { ArrowLeftIcon, CrownIcon, RefreshIcon } from '../components/icons';

export interface PodiumScreenProps {
  players: Player[];
  onPlayAgain: () => void;
  onBackToLobby: () => void;
}

const PLACE = {
  1: { block: 'bg-brand-yellow', height: 280, avatar: 192, ring: 8, name: 64, pts: 40, num: 140, width: 380 },
  2: { block: 'bg-muted', height: 200, avatar: 152, ring: 6, name: 52, pts: 34, num: 112, width: 360 },
  3: { block: 'bg-brand-orange', height: 140, avatar: 152, ring: 6, name: 52, pts: 34, num: 100, width: 360 },
} as const;

function PodiumColumn({ player, place }: { player: Player; place: 1 | 2 | 3 }) {
  const s = PLACE[place];
  return (
    <div className="flex flex-col items-center" style={{ width: s.width }}>
      {place === 1 && <CrownIcon size={104} />}
      <Avatar animal={player.animal} size={s.avatar} ring={place === 1 ? 'gold' : 'color'} ringWidth={s.ring} shadow={place === 1 ? 8 : 6} className={place === 1 ? 'mt-1' : ''} />
      <div className="mt-3.5 font-display leading-[1.05]" style={{ fontSize: s.name }}>
        {player.name}
      </div>
      <div className="mb-[18px] font-black text-brand-pink" style={{ fontSize: s.pts }}>
        {player.score} pts
      </div>
      <div
        className={`box-border flex w-full justify-center rounded-t-[32px] border-[6px] border-b-0 border-ink pt-5 font-display leading-none text-well ${s.block}`}
        style={{ height: s.height, fontSize: s.num, boxShadow: '10px 0 0 var(--color-ink)' }}
      >
        {place}
      </div>
    </div>
  );
}

/** Pódio / fim de jogo (1920×1080). Empates: ordene antes de passar (ex.: por nome). */
export function PodiumScreen({ players, onPlayAgain, onBackToLobby }: PodiumScreenProps) {
  const ranked = [...players].sort((a, b) => b.score - a.score);
  const [first, second, third, ...rest] = ranked;

  return (
    <div className="box-border flex h-full w-full flex-col gap-7 overflow-hidden bg-dots p-14 font-body text-white">
      <div className="flex flex-col items-center gap-3.5">
        <h1 className="m-0 font-display text-[96px] font-normal leading-none text-outline-7">Fim de jogo!</h1>
        {first && <div className="font-display text-[48px] leading-none text-brand-yellow text-outline-4">{first.name} é o campeão</div>}
      </div>

      <div className="flex min-h-0 flex-1 items-end justify-center gap-7">
        {second && <PodiumColumn player={second} place={2} />}
        {first && <PodiumColumn player={first} place={1} />}
        {third && <PodiumColumn player={third} place={3} />}
      </div>

      {/* Chão: demais colocados + ações */}
      <div className="-mx-14 -mb-14 -mt-7 flex h-[120px] shrink-0 items-center justify-between gap-6 border-t-[6px] border-ink bg-panel px-14">
        <div className="flex items-center gap-3">
          {rest.map((p, i) => (
            <div key={p.id} className="flex items-center gap-3 rounded-full border-[5px] border-ink bg-well py-2 pl-2 pr-6">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-panel font-display text-[32px]">{i + 4}º</span>
              <Avatar animal={p.animal} size={52} ringWidth={0} className="bg-transparent" />
              <span className="text-[32px] font-black">{p.name}</span>
              <span className="text-[30px] font-black text-brand-pink">{p.score} pts</span>
            </div>
          ))}
        </div>
        <div className="flex gap-6">
          <Button variant="ghost" size="xl" className="h-24 px-9 text-[40px]" onClick={onBackToLobby}>
            <ArrowLeftIcon size={36} />
            Voltar ao lobby
          </Button>
          <Button variant="success" size="xl" className="h-24 px-12 text-[46px]" onClick={onPlayAgain}>
            <RefreshIcon size={40} />
            Jogar novamente
          </Button>
        </div>
      </div>
    </div>
  );
}
