/**
 * Types for the four lifted rules engines.
 *
 * The engines themselves are copied verbatim out of the game HTML and carry
 * `// @ts-nocheck`, because the moment this project starts "improving" them
 * the server stops playing the same game as the browser. These declarations
 * are deliberately loose for the same reason: they say what the room core
 * may call, not what the engine does inside.
 *
 * Game state is `any` on purpose. It belongs to the engine, the room core
 * only ever passes it straight back, and writing a speculative shape for it
 * here would be a description of what someone assumed rather than of what
 * the code does.
 */

declare module '@/lib/games/engines/euchre' {
  const engine: {
    create(players: Array<{ name: string; bot?: boolean }>, options?: any): any;
    act(game: any, seat: number, action: any): void;
    advance(game: any): void;
    ai(game: any, seat: number): any;
    view(game: any, seat: number): any;
  };
  export default engine;
}

declare module '@/lib/games/engines/rummy' {
  const engine: {
    create(players: Array<{ name: string; bot?: boolean }>, options?: any): any;
    act(game: any, seat: number, action: any): void;
    advance(game: any): void;
    ai(game: any, seat: number): any;
    view(game: any, seat: number): any;
  };
  export default engine;
}

declare module '@/lib/games/engines/dice' {
  const engine: {
    create(players: Array<{ name: string; bot?: boolean }>, options?: any): any;
    act(game: any, seat: number, action: any): void;
    /* Five dice on a table are public, so neither of these takes a seat. */
    ai(game: any): any;
    view(game: any): any;
  };
  export default engine;
}

declare module '@/lib/games/engines/board' {
  const engine: {
    create(kind?: 'chess' | 'checkers'): any;
    act(game: any, seat: number, action: any): void;
    ai(position: any, level?: string): any;
    /* Takes the move history, not the game — repetition draws need it. */
    status(history: any[]): { done: boolean; text?: string; winner?: number; claim?: string };
    key(move: any): string;
    legal(position: any): any[];
  };
  export default engine;
}
