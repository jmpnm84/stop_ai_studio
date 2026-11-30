export type AppMode = 'normal' | 'incoming';

export interface ReferenceItem {
  ref: string;
  peca: string;
}

export interface StopLabelData {
  ref: string;
  pecas: string;
  quantidade: string;
  data: string;
  responsavel: string;
  motivo: string;
  observacoes: string;
}

export const RESPONSAVEIS: string[] = [
  'SQF - Cláudio Seabra',
  'SQF - Ricardo Almeida',
  'SQF - Helga Correia',
  'SQF - Pedro Falcão',
  'SQF - Tarciana Félix',
  'SQF - Leandro Andrade',
  'SQF - Nuno Leal',
  'SQF - Patrício Pires',
  'SQF - Eduardo Silva',
  'SQF - David Valente',
  'SQF - Paulo Ferreira / Helder Silva',
];

export const RESPONSAVEIS_INCOMING: string[] = [
  'SQF - Ricardo Almeida / Ricardo Júnior',
  'SQF - Ricardo Almeida / João Maio',
];

export const DEFAULT_INCOMING_MOTIVO = 'Incoming Preventivo';

export function formatTodayPt(): string {
  const hoje = new Date();
  const dia = String(hoje.getDate()).padStart(2, '0');
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const ano = hoje.getFullYear();
  return `${dia}/${mes}/${ano}`;
}
