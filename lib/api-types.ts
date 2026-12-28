export type Member = {
  name: string;
  kind: "fn" | "const";
  code: string;
  comment: string;
  /** Path and line in the library's repository. */
  source: string;
  /** Discord's endpoint, such as `GET /users/@me`. */
  route?: string;
  /** The file it comes from, to group the functions of a large type. */
  file: string;
  /** Discord's own name for the field, if the function only sets that field. */
  sets?: string;
};

export type Item = {
  name: string;
  /** The last part of its address. */
  slug: string;
  kind: "struct" | "enum" | "trait" | "type" | "module";
  crate: string;
  /** What a program writes to use it, such as `discord_rt::types::ChannelKind`. */
  path: string;
  topic: string;
  code: string;
  comment: string;
  source: string;
  members: Member[];
};

export type Topic = { id: string; title: string; about: string };
export type Api = { version: string; topics: Topic[]; items: Item[] };
