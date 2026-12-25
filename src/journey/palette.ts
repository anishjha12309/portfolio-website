/** Each era prints dark `ink` on its own colored light, `paper`. Mirrored in src/app/globals.css. */
export const eras = {
  gaslight: { paper: "#f0b35a", ink: "#130b04" },
  day: { paper: "#dbe5e6", ink: "#10233f" },
  night: { paper: "#2b4a74", ink: "#060e1e" },
  twilight: { paper: "#4d7fc0", ink: "#0a1838" },
  golden: { paper: "#eadf8f", ink: "#23260c" },
  under: { paper: "#cfd3ae", ink: "#0a0b07" },
  celadon: { paper: "#a9cfb9", ink: "#0c2b25" },
  red: { paper: "#d8402a", ink: "#170404" },
} as const;

export type Era = keyof typeof eras;
