// The hyphen package ships no types for its language entry points.
declare module "hyphen/en-gb" {
  export interface HyphenateOptions {
    debug?: boolean;
    exceptions?: string[];
    hyphenChar?: string;
    minWordLength?: number;
  }
  export function hyphenateSync(text: string, options?: HyphenateOptions): string;
  export function hyphenate(text: string, options?: HyphenateOptions): Promise<string>;
}
