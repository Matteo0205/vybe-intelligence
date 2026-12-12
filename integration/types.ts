/** ISO 8601 calendar date serialized as YYYY-MM-DD. */
export type ISODate = string;

export interface Provenance {
  source: "synthetic";
  dataset_id: string;
  generator_version: string;
  description: string;
}

export interface Artist {
  artist_id: string;
  name: string;
  genre: string;
  country: string;
}

export interface Observation {
  artist_id: string;
  date: ISODate;
  streams: number;
  listeners: number;
  saves: number;
}

export interface Page<T> {
  provenance: Provenance;
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export type ArtistPage = Page<Artist>;
export type ArtistHistory = Page<Observation>;

export interface ArtistProfile {
  provenance: Provenance;
  artist: Artist;
}

export interface ArtistExport {
  provenance: Provenance;
  artists: Artist[];
}

export interface DatasetSummary {
  provenance: Provenance;
  artist_count: number;
  observation_count: number;
  days_per_artist: number;
  profile_count: number;
  start_date: ISODate;
  end_date: ISODate;
}

export interface ErrorResponse {
  detail: string;
}

export interface HealthResponse {
  status: "ok";
  service: string;
  version: string;
}

export interface SystemInfoResponse {
  name: string;
  version: string;
  environment: string;
  modules: string[];
  data_mode: "not_configured" | "synthetic";
}
