export const watchOptions = {
  finish: [
    { id: "titanium", label: "Natural titanium", color: "#a4a8a9" },
    { id: "graphite", label: "Dark graphite", color: "#535858" },
    { id: "bronze", label: "Warm bronze", color: "#a58361" },
  ],
  dial: [
    { id: "forest", label: "Deep forest", color: "#3c4637" },
    { id: "obsidian", label: "Obsidian", color: "#282a28" },
    { id: "ivory", label: "Ivory", color: "#ded6c4" },
  ],
  strap: [
    { id: "rubber", label: "Ribbed rubber", color: "#242522" },
    { id: "leather", label: "Brown leather", color: "#624332" },
    { id: "bracelet", label: "Titanium bracelet", color: "#a4a8a9" },
  ],
} as const;

export type OptionGroup = keyof typeof watchOptions;
export type Configuration = { [Group in OptionGroup]: (typeof watchOptions)[Group][number]["id"] };
export const optionGroups = ["finish", "dial", "strap"] as const;
export const defaultConfiguration: Configuration = { finish: "titanium", dial: "forest", strap: "rubber" };

export function getOption<Group extends OptionGroup>(group: Group, id: string) {
  const options: ReadonlyArray<(typeof watchOptions)[Group][number]> = watchOptions[group];
  return options.find((option) => option.id === id) ?? options[0];
}

export function readConfiguration(search: string): Configuration {
  const parameters = new URLSearchParams(search);
  return {
    finish: getOption("finish", parameters.get("finish") ?? "").id,
    dial: getOption("dial", parameters.get("dial") ?? "").id,
    strap: getOption("strap", parameters.get("strap") ?? "").id,
  };
}

export const anatomyParts = [
  { name: "Sapphire crystal", detail: "A clear protective layer above the hands." },
  { name: "Handset", detail: "Faceted hour and minute hands, with a bronze seconds needle." },
  { name: "Dial", detail: "Concentric grooves and twelve applied hour markers." },
  { name: "Titanium housing", detail: "A beveled bezel and sculpted lugs frame the calibre." },
  { name: "V01 calibre", detail: "The automatic movement sits behind the dial and is visible through the caseback." },
] as const;
