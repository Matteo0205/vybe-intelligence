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

export type BreakoutAvailability = "available" | "unadjusted" | "unavailable";
export type BreakoutCategory =
  | "low_potential"
  | "moderate_potential"
  | "promising"
  | "high_potential"
  | "exceptional_signals";

export interface BreakoutContext {
  dataset_id: string;
  data_source: "synthetic";
  provenance: Provenance;
  as_of: ISODate;
  window_days: AnalysisWindow;
  feature_version: string;
  scoring_version: string;
  methodology_type: "descriptive_heuristic";
}

export interface Contribution {
  feature: FeatureName;
  original_value: number | null;
  scoring_input: number | null;
  configured_weight: number;
  effective_weight: number | null;
  weighted_contribution: number | null;
  maximum_contribution: number | null;
  weighted_shortfall: number | null;
  availability: "available" | "unavailable";
  score_direction: ScoreDirection;
  evidence: Record<string, number>;
  explanation: string;
}

export interface Fragility {
  base_score: number | null;
  penalty: number | null;
  maximum_penalty: number;
  final_score: number | null;
  available: boolean;
  evidence: Partial<Record<FeatureName, number | null>>;
  explanation: string;
}

export interface Risk {
  id: string;
  availability: "present" | "not_detected" | "unavailable";
  severity: "moderate" | "high" | null;
  evidence: Record<string, number>;
  supporting_features: FeatureName[];
  explanation: string;
}

export interface DataConfidence {
  available_features: FeatureName[];
  missing_features: FeatureName[];
  weighted_feature_coverage: number;
  required_weighted_coverage: number;
  missing_essential_features: FeatureName[];
  valid_observations: Partial<Record<FeatureName, number>>;
  expected_days: number;
  observed_days: number;
  anomaly_baselines: number;
  quality: QualityStatus;
  penalty_available: boolean;
}

export interface BreakoutProfile extends BreakoutContext {
  artist_id: string;
  artist_name: string;
  availability: BreakoutAvailability;
  category: BreakoutCategory | null;
  base_score: number | null;
  final_score: number | null;
  contributions: Contribution[];
  strongest_contributors: FeatureName[];
  largest_weaknesses: FeatureName[];
  fragility: Fragility;
  risk_factors: Risk[];
  data_confidence: DataConfidence;
  warnings: string[];
}

export interface RankingEntry {
  rank: number;
  artist: Artist;
  score: number;
  base_score: number | null;
  final_score: number | null;
  category: BreakoutCategory | null;
  weighted_feature_coverage: number;
  quality: QualityStatus;
}

export interface Ranking extends BreakoutContext {
  ranking: "breakout" | "momentum";
  items: RankingEntry[];
  eligible_count: number;
  excluded_count: number;
  matching_count: number;
  exclusion_counts: Record<string, number>;
  minimum_feature_coverage: number;
  limit: number;
  offset: number;
}

export interface HistoryPoint {
  date: ISODate;
  base_score: number | null;
  final_score: number | null;
  penalty: number | null;
  category: BreakoutCategory | null;
  weighted_feature_coverage: number;
  availability: BreakoutAvailability;
  warnings: string[];
}

export interface BreakoutHistory extends BreakoutContext {
  artist_id: string;
  start_date: ISODate;
  end_date: ISODate;
  interval_days: number;
  points: HistoryPoint[];
}

export interface SensitivityPoint {
  feature: FeatureName;
  direction: "increase" | "decrease";
  original_feature_value: number;
  modified_feature_value: number;
  actual_perturbation: number;
  original_score: number | null;
  hypothetical_score: number | null;
  score_delta: number | null;
  original_penalty: number | null;
  hypothetical_penalty: number | null;
  penalty_delta: number | null;
  hypothetical_availability: BreakoutAvailability;
}

export interface Sensitivity extends BreakoutContext {
  artist_id: string;
  perturbation: number;
  availability: BreakoutAvailability;
  scenarios: SensitivityPoint[];
  interpretation: string;
}

export interface ComparedArtist {
  artist: Artist;
  breakout: BreakoutProfile;
  features: Feature[];
}

export interface ComparisonDifference {
  left_artist_id: string;
  right_artist_id: string;
  final_score_delta: number | null;
}

export interface ArtistComparison extends BreakoutContext {
  artists: ComparedArtist[];
  differences: ComparisonDifference[];
}

export interface CategoryBand {
  category: BreakoutCategory;
  lower_bound: number;
  upper_bound: number;
  upper_inclusive: boolean;
}

export interface ScoringDefinitions {
  scoring_version: string;
  feature_version: string;
  methodology_type: "descriptive_heuristic";
  weights: Partial<Record<FeatureName, number>>;
  essential_features: FeatureName[];
  minimum_weighted_coverage: number;
  maximum_fragility_penalty: number;
  low_volume_prior_streams: number;
  categories: CategoryBand[];
  formulas: Record<string, string>;
  interpretation: string;
}

export interface LatencySummary {
  count: number;
  mean_ms: number | null;
  max_ms: number | null;
}

export interface CacheSummary {
  hits: number;
  misses: number;
  hit_rate: number | null;
  entries: number;
  capacity: number;
}

export interface TelemetrySummary {
  uptime_seconds: number;
  request_count: number;
  error_count: number;
  error_rate: number | null;
  http_latency: LatencySummary;
  requests_by_route: Record<string, number>;
  operations: Record<string, LatencySummary>;
  caches: Record<string, CacheSummary>;
  dataset_status: "validated_public_snapshot" | "not_configured";
  dataset_load_ms: number | null;
  feature_version: string;
  scoring_version: string;
}
