export interface Migration {
  version: string;
  name: string;
  statements: readonly string[];
}

