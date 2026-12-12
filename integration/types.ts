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

export type AnalysisWindow = 7 | 14 | 30 | 60 | 90;
export type QualityStatus = "sufficient" | "limited" | "unavailable";
export type ScoreDirection =
  | "higher_is_stronger"
  | "higher_is_riskier"
  | "higher_is_more_unusual";
export type FeatureName =
  | "momentum"
  | "acceleration"
  | "consistency"
  | "virality"
  | "engagement_quality"
  | "cross_platform_spread"
  | "audience_loyalty_proxy"
  | "growth_sustainability"
  | "saturation_risk"
  | "market_fit"
  | "trend_persistence"
  | "anomaly_score";

export interface FeatureDefinition {
  name: FeatureName;
  raw_unit: string;
  description: string;
  methodology: string;
  normalization: string;
  score_direction: ScoreDirection;
  required_inputs: string[];
}

export interface Feature extends FeatureDefinition {
  raw_value: number | null;
  score: number | null;
  window_days: AnalysisWindow;
  valid_observations: number;
  data_quality: QualityStatus;
  unavailable_reason: string | null;
  warnings: string[];
  evidence: Record<string, number>;
  evidence_dates: ISODate[];
}

export interface MetricQuality {
  valid: number;
  missing: number;
  invalid: number;
  constant: boolean;
}

export interface DataQuality {
  status: QualityStatus;
  expected_days: number;
  observed_days: number;
  missing_days: number;
  anomaly_baselines: number;
  metrics: Record<string, MetricQuality>;
}

export interface AnomalyEvent {
  artist_id: string;
  date: ISODate;
  metric: "streams";
  observed_value: number;
  expected_baseline: number;
  deviation: number;
  robust_z: number;
  severity: number;
  direction: "positive" | "negative";
  detection_method: string;
  provenance: Provenance;
}

export interface Signal {
  id: string;
  severity: "info" | "warning" | "high";
  supporting_features: FeatureName[];
  values: Record<string, number>;
  explanation: string;
}

export interface AnalysisContext {
  artist_id: string;
  artist_name: string;
  as_of: ISODate;
  window_days: AnalysisWindow;
  analysis_start_date: ISODate;
  analysis_end_date: ISODate;
  feature_version: string;
  data_source: "synthetic";
  dataset_id: string;
  data_quality: DataQuality;
  warnings: string[];
}

export interface ArtistFeatures extends AnalysisContext {
  features: Feature[];
}

export interface TrendDNA extends ArtistFeatures {
  signals: Signal[];
}

export interface ArtistSignals extends AnalysisContext {
  signals: Signal[];
}

export interface ArtistAnomalies extends AnalysisContext {
  anomalies: AnomalyEvent[];
}

export interface FeatureDefinitions {
  feature_version: string;
  definitions: FeatureDefinition[];
}

export type FeatureSummary = Page<TrendDNA>;
