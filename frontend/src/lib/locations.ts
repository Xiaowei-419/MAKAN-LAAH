import type { AreaOption, SelectedLocation } from '../types/location'

/**
 * Curated starting points for nearby search.
 *
 * Google Places searches by coordinate, so a typed area name has to become a
 * point. These are approximate town/city-centre coordinates for Malaysia — the
 * user can always fall back to the browser's current location for precision.
 * This is geographic reference data, not restaurant data.
 */
export const MALAYSIAN_AREAS: AreaOption[] = [
  { id: 'klcc', label: 'KLCC', state: 'Kuala Lumpur', lat: 3.1578, lng: 101.7116 },
  { id: 'bukit-bintang', label: 'Bukit Bintang', state: 'Kuala Lumpur', lat: 3.1466, lng: 101.7106 },
  { id: 'bangsar', label: 'Bangsar', state: 'Kuala Lumpur', lat: 3.129, lng: 101.6715 },
  { id: 'mid-valley', label: 'Mid Valley', state: 'Kuala Lumpur', lat: 3.1185, lng: 101.677 },
  { id: 'mont-kiara', label: 'Mont Kiara', state: 'Kuala Lumpur', lat: 3.1725, lng: 101.651 },
  { id: 'cheras', label: 'Cheras', state: 'Kuala Lumpur', lat: 3.0833, lng: 101.75 },
  { id: 'setapak', label: 'Setapak', state: 'Kuala Lumpur', lat: 3.2, lng: 101.7167 },
  { id: 'wangsa-maju', label: 'Wangsa Maju', state: 'Kuala Lumpur', lat: 3.205, lng: 101.735 },
  { id: 'ampang', label: 'Ampang', state: 'Selangor', lat: 3.15, lng: 101.7667 },
  { id: 'petaling-jaya', label: 'Petaling Jaya', state: 'Selangor', lat: 3.1073, lng: 101.6067 },
  { id: 'subang-jaya', label: 'Subang Jaya', state: 'Selangor', lat: 3.0567, lng: 101.5851 },
  { id: 'shah-alam', label: 'Shah Alam', state: 'Selangor', lat: 3.0733, lng: 101.5185 },
  { id: 'klang', label: 'Klang', state: 'Selangor', lat: 3.0449, lng: 101.4456 },
  { id: 'puchong', label: 'Puchong', state: 'Selangor', lat: 3.0327, lng: 101.6178 },
  { id: 'cyberjaya', label: 'Cyberjaya', state: 'Selangor', lat: 2.9213, lng: 101.6559 },
  { id: 'putrajaya', label: 'Putrajaya', state: 'Putrajaya', lat: 2.9264, lng: 101.6964 },
  { id: 'kajang', label: 'Kajang', state: 'Selangor', lat: 2.9927, lng: 101.7909 },
  { id: 'gombak', label: 'Gombak', state: 'Selangor', lat: 3.25, lng: 101.7333 },
  { id: 'rawang', label: 'Rawang', state: 'Selangor', lat: 3.3213, lng: 101.5768 },
  { id: 'seri-kembangan', label: 'Seri Kembangan', state: 'Selangor', lat: 3.0333, lng: 101.7 },
  { id: 'nilai', label: 'Nilai', state: 'Negeri Sembilan', lat: 2.802, lng: 101.797 },
  { id: 'seremban', label: 'Seremban', state: 'Negeri Sembilan', lat: 2.7297, lng: 101.9381 },
  { id: 'melaka', label: 'Melaka City', state: 'Melaka', lat: 2.1896, lng: 102.2501 },
  { id: 'ayer-keroh', label: 'Ayer Keroh', state: 'Melaka', lat: 2.2667, lng: 102.2833 },
  { id: 'muar', label: 'Muar', state: 'Johor', lat: 2.0442, lng: 102.5689 },
  { id: 'batu-pahat', label: 'Batu Pahat', state: 'Johor', lat: 1.8548, lng: 102.9325 },
  { id: 'johor-bahru', label: 'Johor Bahru', state: 'Johor', lat: 1.4927, lng: 103.7414 },
  { id: 'iskandar-puteri', label: 'Iskandar Puteri', state: 'Johor', lat: 1.423, lng: 103.629 },
  { id: 'kulai', label: 'Kulai', state: 'Johor', lat: 1.6561, lng: 103.6031 },
  { id: 'ipoh', label: 'Ipoh', state: 'Perak', lat: 4.5975, lng: 101.0901 },
  { id: 'taiping', label: 'Taiping', state: 'Perak', lat: 4.85, lng: 100.7333 },
  { id: 'teluk-intan', label: 'Teluk Intan', state: 'Perak', lat: 4.0222, lng: 101.0208 },
  { id: 'georgetown', label: 'George Town', state: 'Penang', lat: 5.4141, lng: 100.3288 },
  { id: 'bayan-lepas', label: 'Bayan Lepas', state: 'Penang', lat: 5.2945, lng: 100.2651 },
  { id: 'butterworth', label: 'Butterworth', state: 'Penang', lat: 5.3991, lng: 100.3638 },
  { id: 'bukit-mertajam', label: 'Bukit Mertajam', state: 'Penang', lat: 5.363, lng: 100.4667 },
  { id: 'alor-setar', label: 'Alor Setar', state: 'Kedah', lat: 6.1248, lng: 100.3678 },
  { id: 'langkawi', label: 'Langkawi', state: 'Kedah', lat: 6.352, lng: 99.8 },
  { id: 'kangar', label: 'Kangar', state: 'Perlis', lat: 6.4414, lng: 100.1986 },
  { id: 'kota-bharu', label: 'Kota Bharu', state: 'Kelantan', lat: 6.1254, lng: 102.2381 },
  { id: 'kuala-terengganu', label: 'Kuala Terengganu', state: 'Terengganu', lat: 5.3302, lng: 103.1408 },
  { id: 'kuantan', label: 'Kuantan', state: 'Pahang', lat: 3.8077, lng: 103.326 },
  { id: 'cameron-highlands', label: 'Cameron Highlands', state: 'Pahang', lat: 4.4721, lng: 101.3767 },
  { id: 'temerloh', label: 'Temerloh', state: 'Pahang', lat: 3.45, lng: 102.4167 },
  { id: 'kota-kinabalu', label: 'Kota Kinabalu', state: 'Sabah', lat: 5.9804, lng: 116.0735 },
  { id: 'sandakan', label: 'Sandakan', state: 'Sabah', lat: 5.8394, lng: 118.1172 },
  { id: 'tawau', label: 'Tawau', state: 'Sabah', lat: 4.2448, lng: 117.8912 },
  { id: 'kuching', label: 'Kuching', state: 'Sarawak', lat: 1.5533, lng: 110.3592 },
  { id: 'miri', label: 'Miri', state: 'Sarawak', lat: 4.3995, lng: 113.9914 },
  { id: 'sibu', label: 'Sibu', state: 'Sarawak', lat: 2.2878, lng: 111.8305 },
  { id: 'bintulu', label: 'Bintulu', state: 'Sarawak', lat: 3.1667, lng: 113.0333 },
  { id: 'labuan', label: 'Labuan', state: 'Labuan', lat: 5.2831, lng: 115.2308 },
]

export function formatAreaLabel(area: AreaOption): string {
  return `${area.label}, ${area.state}`
}

export function findAreaByLabel(label: string): AreaOption | undefined {
  const needle = label.trim().toLowerCase()
  return MALAYSIAN_AREAS.find(
    (area) =>
      formatAreaLabel(area).toLowerCase() === needle ||
      area.label.toLowerCase() === needle,
  )
}

export function areaToLocation(area: AreaOption): SelectedLocation {
  return {
    lat: area.lat,
    lng: area.lng,
    label: formatAreaLabel(area),
    source: 'area',
  }
}
