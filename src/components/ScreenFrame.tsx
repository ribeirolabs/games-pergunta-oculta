import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Escala a interface a partir da resolução base (TV 1920×1080, painel 1440×900)
 * expandindo o quadro virtual para preencher 100% da largura e altura da janela,
 * sem barras laterais e sem cortar conteúdo verticalmente.
 */
export function ScreenFrame({
  width = 1920,
  height = 1080,
  children,
}: {
  width?: number;
  height?: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState({ scale: 1, w: width, h: height });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      if (!cw || !ch) return;
      const scale = Math.min(cw / width, ch / height);
      setFrame({ scale, w: cw / scale, h: ch / scale });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, height]);

  return (
    <div ref={ref} className="relative h-full w-full overflow-hidden bg-stage">
      <div
        style={{
          width: frame.w,
          height: frame.h,
          transform: `scale(${frame.scale})`,
          transformOrigin: 'top left',
        }}
      >
        {children}
      </div>
    </div>
  );
}
