export const ORDER_STATUS_LABELS: Record<string, string> = {
  'CRIADA': 'Criada',
  'EM_ANALISE': 'Em Análise',
  'AGUARDANDO_CONFIRMACAO': 'Aguardando Confirmação',
  'EM_ANDAMENTO': 'Em Andamento',
  'EM_FINALIZACAO': 'Em Finalização',
  'FINALIZADA': 'Finalizada',
  'CANCELADA': 'Cancelada'
};

export function getOrderStatusLabel(code?: string | null): string {
  if (!code) return '-';
  const c = String(code).toUpperCase();
  if (ORDER_STATUS_LABELS[c]) return ORDER_STATUS_LABELS[c];
  // fallback: replace underscores and title-case
  return String(c).replace(/_/g, ' ').toLowerCase().replace(/(^|\s)\S/g, s => s.toUpperCase());
}

export default getOrderStatusLabel;
