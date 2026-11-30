import type { LaundryStatus } from '../types/laundry';
import { STATUS_LABELS } from '../utils/format';

interface StatusBadgeProps {
  status: LaundryStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const styles: Record<LaundryStatus, { bg: string; text: string; dot: string }> = {
    diproses: {
      bg: 'bg-[#FFD60A]/20',
      text: 'text-[#8F6B00] dark:text-[#FFD60A]',
      dot: 'bg-[#FFD60A]',
    },
    selesai: {
      bg: 'bg-[#007AFF]/15 dark:bg-[#0A84FF]/25',
      text: 'text-[#0066D6] dark:text-[#5AC8FA]',
      dot: 'bg-[#007AFF] dark:bg-[#0A84FF]',
    },
    diambil: {
      bg: 'bg-[#30D158]/20',
      text: 'text-[#157F35] dark:text-[#30D158]',
      dot: 'bg-[#30D158]',
    },
  };

  const s = styles[status];

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${s.bg} ${s.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {STATUS_LABELS[status]}
    </span>
  );
}
