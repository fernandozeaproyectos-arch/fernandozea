/** Official figures shared by public pages and their animated counters. */
export const TRAJECTORY = { years: 20, liveBroadcasts: 500, ownedMedia: 4 } as const;

export function countAtProgress(target: number, progress: number): number {
  const bounded = Math.max(0, Math.min(1, progress));
  return Math.round(target * (1 - Math.pow(1 - bounded, 3)));
}
