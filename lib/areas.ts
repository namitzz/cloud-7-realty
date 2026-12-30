/**
 * Approximate centre of each area, for the property map. The sheet only has
 * area names, so add a line here when a listing appears in a new area; until
 * then that listing is simply left off the map.
 * Keys are lowercase letters only: "RAJ BAGH" → "rajbagh".
 */
const AREAS: Record<string, [number, number]> = {
  bemina: [34.0764, 74.7682],
  dargah: [34.1288, 74.8414], // Hazratbal
  gund: [34.2581, 75.0888], // on the Sonamarg road
  habak: [34.1431, 74.8399],
  hazratbal: [34.1272, 74.8357],
  hmthighway: [34.1085, 74.7472],
  kakapora: [33.948, 74.9276],
  karanagar: [34.084, 74.7968],
  khadermoh: [33.9824, 74.8995],
  lalchowk: [34.0712, 74.8117],
  nishaat: [34.1286, 74.8801],
  nishat: [34.1286, 74.8801],
  rajbagh: [34.0689, 74.8279],
  sanatnagar: [34.0343, 74.8004],
  sonamarg: [34.3037, 75.2982],
  sonmarg: [34.3037, 75.2982],
  wazirbagh: [34.0655, 74.808],
};

/** Most specific known part first: "KHADERMOH, KAKAPORA" → Khadermoh */
export function locateArea(location: string): [number, number] | undefined {
  for (const part of location.split(",")) {
    const position = AREAS[part.toLowerCase().replace(/[^a-z]/g, "")];
    if (position) return position;
  }
}
