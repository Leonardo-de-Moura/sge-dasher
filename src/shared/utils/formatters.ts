export function getInitials(name?: string | null): string {
  if (!name) return 'IF';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'IF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatIsoToDatePtBr(iso?: string | null): string {
  if (!iso) return '---';
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(iso)) return iso;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${date.getFullYear()}`;
}

export function formatIsoToTimePtBr(iso?: string | null): string | undefined {
  if (!iso) return undefined;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return undefined;
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function formatDayMonthPtBr(isoOrDate?: string | null): string {
  if (!isoOrDate) return '20 OUT';
  const date = new Date(isoOrDate);
  if (!Number.isNaN(date.getTime())) {
    const day = String(date.getDate()).padStart(2, '0');
    const month = date
      .toLocaleString('pt-BR', { month: 'short' })
      .toUpperCase()
      .replace('.', '');
    return `${day} ${month}`;
  }
  const parts = isoOrDate.split('-');
  if (parts.length === 3) {
    const months = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
    const day = parts[2].padStart(2, '0');
    const monthIdx = parseInt(parts[1], 10) - 1;
    return `${day} ${months[monthIdx] || 'OUT'}`;
  }
  return '20 OUT';
}

export function formatDateTimePtBr(iso?: string | null): string {
  if (!iso) return '---';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function toInputDateValue(ptBrOrIso?: string | null): string {
  if (!ptBrOrIso) return '';
  if (/^\d{4}-\d{2}-\d{2}/.test(ptBrOrIso)) return ptBrOrIso.slice(0, 10);
  const match = ptBrOrIso.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (match) return `${match[3]}-${match[2]}-${match[1]}`;
  return '';
}
