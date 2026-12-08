/** What the map reports to the dev tools (src/dev/mapDebug.ts). */
export interface MapDebugState {
  readonly scroll: number;
  readonly maxScroll: number;
  readonly wide: boolean;
  readonly selected: string | null;
  readonly next: string | null;
  readonly open: readonly string[];
  readonly restored: readonly string[];
  readonly busy: boolean;
}
