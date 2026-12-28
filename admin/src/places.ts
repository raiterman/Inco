/** Address search for the panel: Photon by Komoot, free, no key, OpenStreetMap data. Only the typed text is sent. */
const URL_ = process.env.PLACES_URL || 'https://photon.komoot.io/api/';
export interface Place { title: string; address: string; point: string }
type Props = Record<'name' | 'housenumber' | 'street' | 'district' | 'city' | 'state' | 'country' | 'countrycode' | 'type', string | undefined>;
const known = new Map<string, Place[]>();

export async function findPlaces(text: string): Promise<Place[]> {
  const q = text.trim().replace(/\s+/g, ' ').slice(0, 120);
  if (q.length < 3) return [];
  const key = q.toLocaleLowerCase('az');
  const old = known.get(key);
  if (old) return old;
  const res = await fetch(`${URL_}?${new URLSearchParams({ q, limit: '10', lat: '40.4', lon: '49.87' })}`, { headers: { 'User-Agent': 'SysAdmin-panel' }, signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error(`Places ${res.status}`);
  const { features = [] } = (await res.json()) as { features?: { properties: Props; geometry: { coordinates: [number, number] } }[] };
  const places: Place[] = [];
  for (const { properties: p, geometry } of features) {
    const [lon, lat] = geometry.coordinates;
    const city = /^Bak[iu]$/.test(p.city ?? '') ? 'Bakı' : p.city ?? (p.type === 'city' ? undefined : p.state);
    const road = p.street ? [p.street, p.housenumber].filter(Boolean).join(' ') : undefined;
    const parts = [road ?? p.name, p.district, city, p.countrycode === 'AZ' ? undefined : p.country].filter((v, i, all) => v && all.indexOf(v) === i);
    const place = { title: p.name ?? road ?? parts[0] ?? '', address: parts.join(', '), point: `${lat.toFixed(6)},${lon.toFixed(6)}` };
    if (place.title && !places.some((x) => x.title === place.title && x.address === place.address)) places.push(place);
  }
  const best = places.slice(0, 6);
  if (known.size > 500) known.clear();
  known.set(key, best);
  return best;
}
