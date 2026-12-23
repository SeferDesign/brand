import { cn } from './cn.js';

// The thin bar of every app. SeferUI (Apple) has the same `ProgressBar`.

const tones = { primary: 'bg-primary', success: 'bg-success', warning: 'bg-warning', danger: 'bg-danger', info: 'bg-info', 'in-progress': 'bg-in-progress' };
const sizes = { sm: 'h-1', md: 'h-1.5', lg: 'h-2', xl: 'h-5' };

const share = (number) => Math.min(Math.max(number || 0, 0), 1);

/**
 * How much of something is done or used, as a thin bar. `value` is a share from 0 to 1, `tone` a role (`color`, a CSS color, is for a color that is data, as a client's), `size` sm (4 px), md (6), lg (8) or
 * xl (20). `label` names it for a screen reader and `valueText` says the value in words. `marker` (also 0 to 1) draws a line across the bar
 * where the value should be by now, with `markerLabel` over it.
 */
export function ProgressBar({ value = 0, tone = 'primary', size = 'md', color, label, valueText, marker, markerLabel, className, ...props }) {
  const at = marker === undefined || marker === null ? null : share(marker);
  return (
    <div data-slot="progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share(value) * 100)} aria-valuetext={valueText}
      className={cn('relative', at !== null && (markerLabel ? 'pt-5' : 'py-1'), className)} {...props}>
      <div className={cn('overflow-hidden rounded-full bg-muted', sizes[size])}>
        <div className={cn('h-full rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none', tones[tone])} style={{ width: `${share(value) * 100}%`, backgroundColor: color }} />
      </div>
      {at === null ? null : (
        <div data-slot="progress-marker" className="absolute inset-y-0 w-0" style={{ left: `${at * 100}%` }}>
          {markerLabel ? <span className={cn('absolute top-0 whitespace-nowrap text-xs font-medium leading-none text-foreground', at < 0.08 ? 'left-0' : at > 0.92 ? 'right-0' : '-translate-x-1/2')}>{markerLabel}</span> : null}
          <div className={cn('absolute w-0.5 -translate-x-1/2 rounded bg-foreground ring-2 ring-card', markerLabel ? '-bottom-1 top-3.5' : 'inset-y-0')} />
        </div>
      )}
    </div>
  );
}
