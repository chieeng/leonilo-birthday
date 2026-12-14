// Guests from Cebu choose their town or city. Everyone else chooses a wider area.
export const PLACES = {
  Cebu: ['Alcantara', 'Alcoy', 'Alegria', 'Aloguinsan', 'Argao', 'Asturias', 'Badian', 'Balamban', 'Bantayan', 'Barili', 'Bogo', 'Boljoon', 'Borbon', 'Carcar', 'Carmen', 'Catmon', 'Cebu City', 'Compostela', 'Consolacion', 'Cordova', 'Daanbantayan', 'Dalaguete', 'Danao', 'Dumanjug', 'Ginatilan', 'Lapu-Lapu', 'Liloan', 'Madridejos', 'Malabuyoc', 'Mandaue', 'Medellin', 'Minglanilla', 'Moalboal', 'Naga', 'Oslob', 'Pilar', 'Pinamungajan', 'Poro', 'Ronda', 'Samboan', 'San Fernando', 'San Francisco', 'San Remigio', 'Santa Fe', 'Santander', 'Sibonga', 'Sogod', 'Tabogon', 'Tabuelan', 'Talisay', 'Toledo', 'Tuburan', 'Tudela'],
  Visayas: ['Aklan', 'Antique', 'Biliran', 'Bohol', 'Capiz', 'Guimaras', 'Iloilo', 'Leyte', 'Negros', 'Samar', 'Siquijor'],
  Mindanao: ['Agusan', 'Bukidnon', 'Cagayan de Oro', 'Camiguin', 'Cotabato', 'Davao', 'General Santos', 'Iligan', 'Misamis', 'Surigao', 'Zamboanga'],
  Luzon: ['Baguio', 'Bataan', 'Batangas', 'Bicol', 'Bulacan', 'Cagayan Valley', 'Cavite', 'Ilocos', 'La Union', 'Laguna', 'Manila', 'Mindoro', 'Nueva Ecija', 'Palawan', 'Pampanga', 'Pangasinan', 'Quezon Province', 'Rizal', 'Tarlac', 'Zambales'],
  Abroad: ['Australia', 'Canada', 'Hong Kong', 'Italy', 'Japan', 'Kuwait', 'New Zealand', 'Qatar', 'Saudi Arabia', 'Singapore', 'South Korea', 'Taiwan', 'UAE', 'United Kingdom', 'United States']
};

const known = new Set(Object.values(PLACES).flat());
const MOST = 12;

/** "Davao, Manila and Bogo". Anything that isn't on the list above is left out. */
export function describePlaces(places) {
  const shown = [...new Set(places)].filter(place => known.has(place));
  if (!shown.length) return '';
  const parts = shown.slice(0, MOST);
  const more = shown.length - parts.length;
  if (more) parts.push(`${more} more ${more === 1 ? 'place' : 'places'}`);
  return new Intl.ListFormat('en-GB', { type: 'conjunction' }).format(parts);
}
