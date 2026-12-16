import React, { useMemo } from 'react';
import { compile, roleColor, layoutLabel, FONTS } from './engine';

/**
 * Renders a physics scene spec as inline SVG.
 * Colours are CSS variables, so Night / Paper theme switching is live.
 *
 * props
 *   spec         scene spec (see src/data/Boards/Physics/diagrams/AUTHORING_GUIDE.md)
 *   step         show elements up to this step (default: everything). Elements
 *                introduced exactly at `step` are highlighted as "new".
 *   showCaption  render spec.steps[step].caption under the figure
 */
export default function PhysicsDiagram({ spec, step, showCaption = true, className = '', alt }) {
  const scene = useMemo(() => {
    try {
      return compile(spec);
    } catch (e) {
      return { error: e.message };
    }
  }, [spec]);

  if (!spec) return null;
  if (scene.error) {
    return import.meta.env.DEV ? (
      <div className="pv2-well !py-2 !px-3 text-xs text-[var(--faint)]">
        Diagram {spec.id} failed: {scene.error}
      </div>
    ) : null;
  }

  if (import.meta.env.DEV && scene.warnings.length) {
    // eslint-disable-next-line no-console
    console.warn(`[PhysicsDiagram] ${spec.id}:\n- ${scene.warnings.join('\n- ')}`);
  }

  const upto = step == null ? Infinity : step;
  const highlight = step != null && step > 0;
  const c = (r) => roleColor(r, 'var');
  const caption = showCaption && step != null ? scene.steps?.[step]?.caption : null;

  return (
    <figure className={`lumina-physics-svg pd-figure mx-auto ${className}`.trim()}>
      <svg
        viewBox={`0 0 ${scene.width} ${scene.height}`}
        role="img"
        aria-label={alt || spec.alt || spec.title || spec.id}
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="100%" height="100%" fill={c('bg')} />
        {scene.items.map((it, i) => {
          if (it.step > upto) return null;
          const isNew = highlight && it.step === step;
          const common = {
            stroke: it.stroke ? c(it.stroke) : undefined,
            strokeWidth: it.width,
            strokeDasharray: it.dash,
            opacity: it.opacity,
            className: isNew ? 'pd-new' : undefined,
          };
          const fill = it.fill ? c(it.fill) : 'none';
          switch (it.t) {
            case 'line':
              return <line key={i} x1={it.x1} y1={it.y1} x2={it.x2} y2={it.y2} strokeLinecap="round" {...common} />;
            case 'path':
              return (
                <path key={i} d={it.d} fill={fill} fillOpacity={it.fillOpacity} strokeLinecap="round" strokeLinejoin="round" {...common} />
              );
            case 'circle':
              return <circle key={i} cx={it.cx} cy={it.cy} r={it.r} fill={fill} fillOpacity={it.fillOpacity} {...common} />;
            case 'rect':
              return <rect key={i} x={it.x} y={it.y} width={it.w} height={it.h} rx={it.rx} fill={fill} fillOpacity={it.fillOpacity} {...common} />;
            case 'poly':
              return (
                <polygon
                  key={i}
                  points={it.points.map((p) => p.join(',')).join(' ')}
                  fill={c(it.fill)}
                  className={isNew ? 'pd-new' : undefined}
                />
              );
            default:
              return null;
          }
        })}
        {scene.labels.map((lb, i) => {
          if (lb.step > upto) return null;
          const font = FONTS[lb.font] || FONTS.math;
          const { tspans, bars } = layoutLabel(lb);
          const color = c(lb.role);
          const isNew = highlight && lb.step === step;
          return (
            <g key={`l${i}`} className={isNew ? 'pd-new' : undefined}>
              <text
                x={lb.x}
                y={lb.y}
                fontFamily={font.family}
                fontWeight={font.weight}
                fill={color}
                stroke={c('bg')}
                strokeWidth={3}
                paintOrder="stroke"
              >
                {tspans.map((t, j) => (
                  <tspan key={j} x={t.x} dy={t.dy || undefined} fontSize={t.size} fontStyle={t.italic ? 'italic' : 'normal'}>
                    {t.text}
                  </tspan>
                ))}
              </text>
              {bars.map((b, j) =>
                b.hat ? (
                  <path key={`b${j}`} d={`M${b.x0},${b.y + 3}L${(b.x0 + b.x1) / 2},${b.y - 1}L${b.x1},${b.y + 3}`} stroke={color} strokeWidth={1.1} fill="none" />
                ) : (
                  <path
                    key={`b${j}`}
                    d={`M${b.x0},${b.y}L${b.x1},${b.y}M${b.x1 - 3.5},${b.y - 2.5}L${b.x1},${b.y}L${b.x1 - 3.5},${b.y + 2.5}`}
                    stroke={color}
                    strokeWidth={1.1}
                    fill="none"
                  />
                ),
              )}
            </g>
          );
        })}
      </svg>
      {caption && <figcaption className="pd-caption">{caption}</figcaption>}
    </figure>
  );
}
