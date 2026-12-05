export interface DatabaseProbe {
  isReachable(): Promise<boolean>;
}

export const DATABASE_PROBE = Symbol('DATABASE_PROBE');
