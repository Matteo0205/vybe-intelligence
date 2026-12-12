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
  lifecycle_outcomes: Record<string, number>;
  dataset_status: "validated_public_snapshot" | "not_configured";
  dataset_load_ms: number | null;
  feature_version: string;
  scoring_version: string;
}

export type LifecycleState =
  | "dormant" | "emerging" | "rising" | "accelerating" | "viral" | "peak"
  | "stable" | "declining" | "recovery" | "insufficient_data" | "uncertain";
export type ActivityMetric = "streams" | "listeners";
export type AnalysisMode = "point_in_time" | "retrospective";
export type TrendDirection = "positive" | "negative" | "flat" | "insufficient";

export interface Coverage {
  status: QualityStatus;
  expected: number;
  observed: number;
  missing: number;
  invalid: number;
  duplicate_dates: number;
}

export interface LifecycleContext {
  artist_id: string;
  artist_name: string;
  dataset_id: string;
  data_source: "synthetic";
  provenance: Provenance;
  as_of: ISODate;
  window_days: AnalysisWindow;
  analysis_start_date: ISODate;
  analysis_end_date: ISODate;
  lifecycle_version: string;
  feature_version: string;
  primary_metric: ActivityMetric;
  metric_unit: "streams_per_day" | "listeners_per_day";
}

export interface ActivityPoint {
  observed_value: number | null;
  trailing_mean_7: number | null;
  trailing_median_7: number | null;
  ewma_7: number | null;
}

export interface TrendEvidence {
  short_slope: number | null;
  medium_slope: number | null;
  long_slope: number | null;
  acceleration: number | null;
  divergence: number | null;
  growth_pct: number | null;
  residual_dispersion: number | null;
  raw_residual_dispersion: number | null;
  positive_persistence: number | null;
  negative_persistence: number | null;
  consistency: number | null;
}

export interface LifecyclePoint {
  date: ISODate;
  current_state: LifecycleState;
  candidate_state: LifecycleState;
  previous_state: LifecycleState | null;
  state_entry_date: ISODate | null;
  state_confirmation_date: ISODate | null;
  days_in_current_state: number;
  left_censored: boolean;
  trend_direction: TrendDirection;
  trend_strength: number | null;
  trend_velocity: number | null;
  trend_acceleration: number | null;
  activity: ActivityPoint;
  evidence: TrendEvidence;
  data_quality: Coverage;
  rationale: string;
  warnings: string[];
}

export interface Transition {
  id: string;
  previous_state: LifecycleState;
  new_state: LifecycleState;
  onset_date: ISODate;
  confirmation_date: ISODate;
  triggering_metrics: ActivityMetric;
  evidence: TrendEvidence;
  rationale: string;
  data_quality: Coverage;
}

export interface ChangePoint {
  id: string;
  artist_id: string;
  estimated_change_date: ISODate;
  detection_date: ISODate;
  method: string;
  metric: ActivityMetric;
  previous_baseline: number;
  subsequent_baseline: number;
  magnitude_pct: number;
  direction: "increase" | "decrease";
  evidence: Record<string, number>;
  analysis_mode: AnalysisMode;
  data_quality: QualityStatus;
}

export interface Regime {
  start_date: ISODate;
  end_date: ISODate;
  duration_days: number;
  observation_count: number;
  mean_activity: number;
  median_activity: number;
  trend_slope: number | null;
  relative_growth_pct: number | null;
  dispersion: number;
  classification:
    | "stable" | "positive_growth" | "negative_growth" | "high_volatility"
    | "elevated_activity" | "reduced_activity";
  evidence: Record<string, number>;
  change_point_ids: string[];
}

export interface Peak {
  peak_date: ISODate;
  confirmation_date: ISODate | null;
  observed_value: number;
  baseline: number;
  prominence: number;
  peak_to_baseline_ratio: number | null;
  subsequent_decline_fraction: number | null;
  status: "candidate" | "confirmed";
}

export interface ViralEvent {
  onset_date: ISODate;
  detection_date: ISODate;
  end_date: ISODate | null;
  peak_date: ISODate;
  peak_activity: number;
  baseline: number;
  peak_to_baseline_ratio: number | null;
  initial_robust_z: number;
  duration_days: number;
  excess_activity: number;
  observed_days_above_baseline: number;
  status: "ongoing" | "closed";
  kind: "isolated_spike" | "temporary_elevation" | "sustained_elevation" | "structural_growth";
  post_peak_observations: number;
  observed_peak_decline_fraction: number | null;
  retention_ratio: number | null;
  observed_decay_slope: number | null;
  observed_half_life_days: number | null;
  fitted_decay_r_squared: number | null;
}

export interface Drawdown {
  basis: "trailing_median_7";
  peak_date: ISODate | null;
  peak_activity: number | null;
  current_fraction: number | null;
  maximum_fraction: number | null;
  maximum_date: ISODate | null;
  days_below_peak: number;
  distance_from_peak: number | null;
  decline_persistence: number | null;
}

export interface Recovery {
  status: "candidate" | "confirmed";
  onset_date: ISODate;
  confirmation_date: ISODate | null;
  previous_peak: number;
  previous_trough: number;
  current_activity: number;
  recovered_activity: number;
  recovered_fraction: number;
  duration_days: number;
  persistence: number;
}

export interface LifecycleProfile extends LifecycleContext, LifecyclePoint {
  analysis_mode: "point_in_time";
  transition_count: number;
  last_transition_date: ISODate | null;
  recent_transitions: Transition[];
  recent_change_points: ChangePoint[];
  running_max_date: ISODate | null;
  running_max_activity: number | null;
  peak_candidate: Peak | null;
  confirmed_peaks: Peak[];
  viral_event_summary: ViralEvent[];
  repeated_viral_events: boolean;
  drawdown: Drawdown;
  recovery: Recovery | null;
}

export interface LifecycleHistory extends LifecycleContext {
  analysis_mode: "point_in_time";
  start_date: ISODate;
  end_date: ISODate;
  interval_days: number;
  points: LifecyclePoint[];
}

export interface ArtistTransitions extends LifecycleContext { transitions: Transition[] }
export interface ArtistChangePoints extends LifecycleContext {
  analysis_mode: AnalysisMode;
  change_points: ChangePoint[];
}
export interface ArtistRegimes extends LifecycleContext {
  analysis_mode: AnalysisMode;
  regimes: Regime[];
}
export interface ArtistViralEvents extends LifecycleContext { events: ViralEvent[] }

export interface LifecycleDefinitions {
  lifecycle_version: string;
  feature_version: string;
  thresholds: Record<string, number>;
  descriptions: Partial<Record<LifecycleState, string>>;
  methods: Record<string, string>;
}

export interface DiscoveryEntry {
  artist: Artist;
  state: LifecycleState;
  confirmation_date: ISODate | null;
  trend_velocity: number | null;
}

export interface FeedEntry {
  artist: Artist;
  transition: Transition;
}

export interface LifecycleSummary {
  provenance: Provenance;
  as_of: ISODate;
  window_days: AnalysisWindow;
  metric: ActivityMetric;
  lifecycle_version: string;
  total_matching: number;
  classified_count: number;
  unavailable_count: number;
  counts: Partial<Record<LifecycleState, number>>;
  percentages: Partial<Record<LifecycleState, number>>;
  recently_rising: DiscoveryEntry[];
  recently_accelerating: DiscoveryEntry[];
  detected_viral: DiscoveryEntry[];
  confirmed_recoveries: DiscoveryEntry[];
  deteriorating: DiscoveryEntry[];
  recent_feed: FeedEntry[];
}

export interface TransitionFeed {
  provenance: Provenance;
  as_of: ISODate;
  window_days: AnalysisWindow;
  metric: ActivityMetric;
  lifecycle_version: string;
  total: number;
  limit: number;
  offset: number;
  items: FeedEntry[];
}
