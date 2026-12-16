import type { Collaborator } from './types';

// Blues are left out: they're the color of the local selection
const PALETTE = [
  'var(--color-prism-pink)',
  'var(--color-prism-green)',
  'var(--color-prism-orange)',
  'var(--color-prism-cyan)',
];

const hash = (value: string) =>
  [...value].reduce((h, c) => ((h << 5) - h + c.charCodeAt(0)) | 0, 0);

export const getCollaboratorColor = (collaborator: Collaborator) =>
  collaborator.color ||
  PALETTE[Math.abs(hash(String(collaborator.id))) % PALETTE.length];

export const getCollaboratorInitial = (collaborator: Collaborator) =>
  (collaborator.name || '?').trim().charAt(0).toUpperCase();

/** Collaborators selecting the given element */
export const getSelectingCollaborators = (
  collaborators: Collaborator[],
  id: string,
) => collaborators.filter(c => c.selectedId === id);
