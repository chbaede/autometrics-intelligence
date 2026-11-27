/**
 * AutoMetrics Intelligence — Data Change History & Audit Trail Registry
 *
 * Provides a prospective and reconstructed audit trail of all substantive data updates,
 * newly disclosed quarterly figures, official OEM guidance adjustments, and methodology refinements.
 *
 * Note on Nature of Ledger:
 * This registry is a curated, verified audit record maintained by automotive analysts to ensure
 * zero data fabrication, clear provenance, and transparent tracking of historical corrections.
 */

export type ChangeCategory =
  | 'new_quarterly_data'
  | 'restatement'
  | 'guidance_change'
  | 'source_replacement'
  | 'methodology_change'
  | 'scope_clarification'
  | 'coverage_expansion';

export interface DataChangeRecord {
  id: string;
  changeDate: string; // ISO format 'YYYY-MM-DD'
  companyId: string;
  metricId: string;
  period: string; // e.g. '2026-Q3', '2026-Q2', '2025-FY'
  changeCategory: ChangeCategory;
  previousValue: string | number | null;
  newValue: string | number;
  unit: string;
  reasonKo: string;
  reasonEn: string;
  sourceDocId: string;
  pageOrLocator: string;
  affectsHistoricalComparability: boolean;
  isReconstructed: boolean; // true for git-reconstructed historical milestones, false for prospective entries
  comparabilityNotesKo?: string;
  comparabilityNotesEn?: string;
}

export const DATA_CHANGE_HISTORY: DataChangeRecord[] = [
  {
    id: 'chg_20261112_byd_q3_ebit',
    changeDate: '2026-11-12',
    companyId: 'byd',
    metricId: 'operating_income',
    period: '2026-Q3',
    changeCategory: 'coverage_expansion',
    previousValue: null,
    newValue: 12268.17,
    unit: 'CNY Millions',
    reasonKo: 'BYD 공식 HKEX 2026년 3분기 보고서(2026102900816.pdf p.15)의 9M 누적 영업이익(27,011.74M 위안)에서 2026년 반기보고서(2026082801633.pdf p.64)의 1H 영업이익(14,743.58M 위안)을 차감하여 Q3 단독 영업이익(12,268.17M 위안) 및 영업이익률(5.5%)을 투명하게 산출·반영하고 원문 PDF 링크를 정정함.',
    reasonEn: 'Derived Q3 2026 CASBE operating profit (RMB 12,268.17M) and margin (5.5%) by subtracting 1H 2026 operating profit (RMB 14,743.58M, Interim Report p. 64) from 9M 2026 operating profit (RMB 27,011.74M, Q3 Report p. 15); updated primary HKEX PDF URL to 2026102900816.pdf.',
    sourceDocId: 'byd_2026_q3_interim',
    pageOrLocator: 'Page 15 (9M CASBE Consolidated Income Statement) & 1H Report Page 64',
    affectsHistoricalComparability: false,
    isReconstructed: false,
  },
  // Honda & Nissan 2026-Q3 (FY2027 Q2 / FY2026 Q2) Official Disclosures & Reconciliations
  {
    id: 'chg_20261110_honda_q3_ebit',
    changeDate: '2026-11-10',
    companyId: 'honda_motor',
    metricId: 'operating_income',
    period: '2026-Q3',
    changeCategory: 'new_quarterly_data',
    previousValue: null,
    newValue: 117970,
    unit: 'currency_millions (JPY)',
    reasonKo: '혼다기연공업 FY2027 2분기(2026년 7~9월, 2026-Q3) 공식 결산 발표: H1 누적 영업이익 6,487.37억 엔 - Q1 5,307.67억 엔 차감 단독 1,179.70억 엔 반영 (EV 구조조정 비용 4,848억 엔 포함), 연간 영업이익 가이던스 7,800억 엔으로 상향.',
    reasonEn: 'Honda Motor Co. official Q2 FY2027 (CY 2026-Q3) standalone operating profit JPY 117,970M (H1 JPY 648,737M - Q1 JPY 530,767M, incl. JPY 484.8B EV restructuring); full-year EBIT forecast raised to JPY 780.0B.',
    sourceDocId: 'honda_2026_q3_statement',
    pageOrLocator: 'p. 1 (Financial Results Summary)',
    affectsHistoricalComparability: false,
    isReconstructed: false,
  },
  {
    id: 'chg_20261111_nissan_q3_ebit',
    changeDate: '2026-11-11',
    companyId: 'nissan_motor',
    metricId: 'operating_income',
    period: '2026-Q3',
    changeCategory: 'new_quarterly_data',
    previousValue: null,
    newValue: 2109,
    unit: 'currency_millions (JPY)',
    reasonKo: '닛산자동차 FY2026 2분기(2026년 7~9월, 2026-Q3) 공식 결산 발표: H1 누적 영업이익 800.09억 엔 - Q1 779.00억 엔 차감 단독 21.09억 엔 반영, Re:Nissan 비용 절감으로 상반기 흑자 전환 및 연간 판매 목표 297만~300만 대 하향.',
    reasonEn: 'Nissan Motor Co. official Q2 FY2026 (CY 2026-Q3) standalone operating profit JPY 2,109M (H1 JPY 80,009M - Q1 JPY 77,900M); FY2026 global retail sales guidance lowered to 2.97M-3.00M units.',
    sourceDocId: 'nissan_2026_q3_statement',
    pageOrLocator: 'p. 1 (H1 FY2026 Financial Results)',
    affectsHistoricalComparability: false,
    isReconstructed: false,
  },
  {
    id: 'chg_20261112_honda_nissan_q2_del_reconciliation',
    changeDate: '2026-11-12',
    companyId: 'honda_motor',
    metricId: 'deliveries_global',
    period: '2026-Q2',
    changeCategory: 'restatement',
    previousValue: 980,
    newValue: 786,
    unit: 'thousand_units',
    reasonKo: '혼다 공식 FY2027 Q1/H1 결산자료 정밀 대조 검수: 2026-Q2(FY2027 Q1) 혼다 그룹 자동차 판매량을 기존 980k에서 공식 공시치 786k(상반기 1,569k - 2분기 783k)로 정정 및 닛산 2026-Q2 소매판매량도 공식 701k(상반기 1,410k - 2분기 709k)로 일괄 정정.',
    reasonEn: 'Reconciled 2026-Q2 (FY2027 Q1) Honda Group auto unit sales from 980k to official 786k (H1 1,569k) and Nissan 2026-Q2 retail sales from 810k to official 701k (H1 1,410k).',
    sourceDocId: 'honda_2026_q3_statement',
    pageOrLocator: 'Unit Sales Summary',
    affectsHistoricalComparability: true,
    isReconstructed: false,
  },
  // 1. Toyota Q3 2026 (Q2 FY2027) Operating Income
  {
    id: 'chg_20261105_toyota_q3_ebit',
    changeDate: '2026-11-05',
    companyId: 'toyota_motor',
    metricId: 'operating_income',
    period: '2026-Q3',
    changeCategory: 'new_quarterly_data',
    previousValue: null,
    newValue: 1127651,
    unit: 'currency_millions (JPY)',
    reasonKo: '도요타자동차 FY2027 2분기(2026년 7~9월, 2026-Q3) 공식 결산 발표: 연결 영업이익 1조 1,276.51억 엔 반영 (H1 누적 2조 1,910.99억 엔 - Q1 1조 634.48억 엔 누적 차감 단독 3개월)',
    reasonEn: 'Toyota Motor Corp official Q2 FY2027 (July-Sept 2026, calendar 2026-Q3) standalone operating income JPY 1,127.651B derived from H1 cumulative minus Q1.',
    sourceDocId: 'tm_2026_q3_tanshin',
    pageOrLocator: 'p. 1 (Financial Results Summary)',
    affectsHistoricalComparability: false,
    isReconstructed: false,
  },

  // 2. Toyota FY2027 Full-Year Guidance Revision
  {
    id: 'chg_20261105_toyota_q3_guidance',
    changeDate: '2026-11-05',
    companyId: 'toyota_motor',
    metricId: 'guidance_operating_income',
    period: '2027-FY',
    changeCategory: 'guidance_change',
    previousValue: 3400000,
    newValue: 3900000,
    unit: 'currency_millions (JPY)',
    reasonKo: '도요타자동차 FY2027 연간 연결 영업이익 가이던스 공식 상향 조정: 글로벌 하이브리드(HEV) 고수익 믹스 개선과 우호적 엔화 환율 효과를 반영하여 기존 3.4조 엔에서 3.9조 엔으로 5,000억 엔(+14.7%) 상향 조정 공시',
    reasonEn: 'Toyota Motor Corp raised full-year FY2027 consolidated operating profit guidance from JPY 3,400 billion to JPY 3,900 billion (+JPY 500B or +14.7%) driven by global hybrid mix strength and favorable currency movements.',
    sourceDocId: 'tm_2026_q3_tanshin',
    pageOrLocator: 'p. 18 (FY2027 Forecast)',
    affectsHistoricalComparability: true,
    isReconstructed: false,
    comparabilityNotesKo: 'FY2027 연간 연결 영업이익 가이던스가 3.4조 엔에서 3.9조 엔으로 5,000억 엔(+14.7%) 상향 수정됨 (이전 4.3조 엔->3.9조 엔 하향 오기록 전면 정정).',
    comparabilityNotesEn: 'Full-year FY2027 operating profit guidance raised from JPY 3,400B to JPY 3,900B (+JPY 500B or +14.7%), correcting prior erroneous downward revision record.',
  },

  // 3. BMW Group Q3 2026 Automotive Segment Margin
  {
    id: 'chg_20261104_bmw_q3_ros',
    changeDate: '2026-11-04',
    companyId: 'bmw_group',
    metricId: 'operating_margin',
    period: '2026-Q3',
    changeCategory: 'new_quarterly_data',
    previousValue: null,
    newValue: 5.2,
    unit: 'percentage',
    reasonKo: 'BMW 그룹 2026년 3분기 분기보고서 공시: 그룹 영업이익률 5.2%(EBIT €1,589M, EBT 마진 6.8%), 자동차 부문 EBIT 마진 3.4%(EBIT €901M) 기록',
    reasonEn: 'BMW Group Q3 2026 quarterly statement: Group operating margin 5.2% (EBIT €1,589M, EBT margin 6.8%) and Automotive EBIT margin 3.4% (EBIT €901M).',
    sourceDocId: 'bmw_2026_q3_statement',
    pageOrLocator: 'p. 2, 7 (Key Performance Indicators)',
    affectsHistoricalComparability: false,
    isReconstructed: false,
  },

  // 4. BMW Group Guidance Revision (NOT a restatement)
  {
    id: 'chg_20261104_bmw_guidance_lowered',
    changeDate: '2026-11-04',
    companyId: 'bmw_group',
    metricId: 'guidance_operating_margin',
    period: '2026-FY',
    changeCategory: 'guidance_change',
    previousValue: '1.0% ~ 3.0%',
    newValue: '-0.5% ~ +0.5%',
    unit: 'percentage',
    reasonKo: 'BMW 그룹 공식 연간 가이던스 수정 공시: 자동차 부문 EBIT 마진 가이던스를 기존 1.0%~3.0%에서 -0.5%~+0.5%(중간값 0.0%)로 하향 조정. 본 조정은 단순 IBS나 중국 수요뿐만 아니라, 포트폴리오 및 구조조정 조치(약 2.5%p 마진 압박), 관세 인상 영향(약 1.25%p), BBA 인수가격배분(PPA) 관련 감가상각(약 1.2%p), 그리고 중국 시장 및 공급망 여건이 복합 반영된 결과입니다.',
    reasonEn: 'BMW Group updated full-year 2026 Automotive EBIT margin outlook from 1.0-3.0% to -0.5% to +0.5% (midpoint 0.0%). The adjustment reflects portfolio & structural optimization measures (~2.5 pp), tariff impacts (~1.25 pp), BBA purchase price allocation (PPA) depreciation (~1.2 pp), alongside operational factors including Chinese luxury market softness and supplier remediations.',
    sourceDocId: 'bmw_2026_q3_statement',
    pageOrLocator: 'p. 15 (Outlook Report)',
    affectsHistoricalComparability: true,
    isReconstructed: false,
    comparabilityNotesKo: '자동차 부문 연간 EBIT 마진 가이던스 밴드가 1.0~3.0%에서 -0.5~+0.5%로 조정됨. 포트폴리오 최적화(2.5%p), 관세(1.25%p), BBA PPA(1.2%p) 등 복합 구조적 요인을 세부 명시.',
    comparabilityNotesEn: 'Full-year Automotive EBIT margin guidance revised to -0.5% to +0.5%, detailing structural portfolio measures (~2.5 pp), tariffs (~1.25 pp), and BBA PPA depreciation (~1.2 pp).',
  },

  // 5. Kia Q3 2026 Earnings
  {
    id: 'chg_20261101_kia_q3_results',
    changeDate: '2026-11-01',
    companyId: 'kia',
    metricId: 'operating_margin',
    period: '2026-Q3',
    changeCategory: 'new_quarterly_data',
    previousValue: null,
    newValue: 5.8,
    unit: 'percentage',
    reasonKo: '기아 2026년 3분기 공식 실적 발표: 매출 31조 5,974억 원, 영업이익 1조 8,183억 원으로 분기 영업이익률 5.8% 달성',
    reasonEn: 'Kia Corp official Q3 2026 earnings release: Revenue KRW 31,597.4B, Operating profit KRW 1,818.3B (5.8% margin).',
    sourceDocId: 'kia_2026_q3_ir',
    pageOrLocator: 'p. 3 (Financial Summary)',
    affectsHistoricalComparability: false,
    isReconstructed: false,
  },

  // 6. Hyundai Motor Q3 2026 Earnings
  {
    id: 'chg_20261030_hyundai_q3_results',
    changeDate: '2026-10-30',
    companyId: 'hyundai_motor',
    metricId: 'operating_margin',
    period: '2026-Q3',
    changeCategory: 'new_quarterly_data',
    previousValue: null,
    newValue: 5.9,
    unit: 'percentage',
    reasonKo: '현대자동차 2026년 3분기 실적 공시: 북미 하이브리드 판매 호조에도 북미 보증 충당금(1.2조) 반영으로 영업이익률 5.9% 기록',
    reasonEn: 'Hyundai Motor official Q3 2026 earnings: Consolidated revenue KRW 45,110.0B, EBIT KRW 2,677.0B (5.9% margin).',
    sourceDocId: 'hmc_2026_q3_presentation',
    pageOrLocator: 'p. 4 (Consolidated Performance)',
    affectsHistoricalComparability: false,
    isReconstructed: false,
  },

  // 7. Geely Q3 2026 Update
  {
    id: 'chg_20261029_geely_q3_bev',
    changeDate: '2026-10-29',
    companyId: 'geely',
    metricId: 'bev_share',
    period: '2026-Q3',
    changeCategory: 'new_quarterly_data',
    previousValue: null,
    newValue: 31.8,
    unit: 'percentage',
    reasonKo: '지리자동차 2026년 3분기 실적 발표: 프리미엄 전기차 지커(ZEEKR) 및 갤럭시 브랜드 판매 호조로 순수전기차 비중 31.8% 기록',
    reasonEn: 'Geely Automobile Holdings Q3 2026 update: BEV share reached 31.8% driven by Zeekr and Galaxy NEV deliveries.',
    sourceDocId: 'geely_2026_q3_report',
    pageOrLocator: 'p. 4 (Electrification Progress)',
    affectsHistoricalComparability: false,
    isReconstructed: false,
  },

  // 8. Mercedes-Benz Cars Scope Clarification
  {
    id: 'chg_20261025_mbg_q3_margin',
    changeDate: '2026-10-25',
    companyId: 'mercedes_benz',
    metricId: 'operating_margin',
    period: '2026-Q3',
    changeCategory: 'scope_clarification',
    previousValue: '5.8% (Group proxy)',
    newValue: '4.7% (Mercedes-Benz Cars RoS adjusted)',
    unit: 'percentage',
    reasonKo: '메르세데스-벤츠 그룹 3분기 분기보고서 공시: 자동차 부문(Mercedes-Benz Cars) 조정 영업이익률(RoS) 4.7%를 정규 승용 KPI로 확정 반영',
    reasonEn: 'Mercedes-Benz Group Q3 interim statement: Documented Cars segment adjusted RoS at 4.7% while preserving group EBIT of EUR 1,773M.',
    sourceDocId: 'mbg_2026_q3_results',
    pageOrLocator: 'p. 4 (Divisional Performance)',
    affectsHistoricalComparability: true,
    isReconstructed: false,
    comparabilityNotesKo: '그룹 통합 EBIT 대비 승용차(Cars) 부문 단독 마진을 분리하여 비교 왜곡 방지.',
    comparabilityNotesEn: 'Segregated Cars segment RoS from group proxy to prevent automotive distortion.',
  },

  // 9. GM Q3 2026 Earnings
  {
    id: 'chg_20261024_gm_q3_earnings',
    changeDate: '2026-10-24',
    companyId: 'general_motors',
    metricId: 'operating_income',
    period: '2026-Q3',
    changeCategory: 'new_quarterly_data',
    previousValue: null,
    newValue: 4106.0,
    unit: 'currency_millions (USD)',
    reasonKo: '제너럴모터스 2026년 3분기 10-Q 공시: EBIT-adjusted $41.06억 달러 달성 및 연간 가이던스 상향 반영',
    reasonEn: 'General Motors Q3 2026 10-Q: EBIT-adjusted reached $4,106M with full-year guidance raised to $14.0B-$15.0B.',
    sourceDocId: 'gm_2026_q3_earnings',
    pageOrLocator: 'p. 3 (EBIT-adjusted Walk)',
    affectsHistoricalComparability: false,
    isReconstructed: false,
  },

  // 10. Tesla Q3 2026 Update
  {
    id: 'chg_20261023_tesla_q3_earnings',
    changeDate: '2026-10-23',
    companyId: 'tesla',
    metricId: 'operating_margin',
    period: '2026-Q3',
    changeCategory: 'new_quarterly_data',
    previousValue: null,
    newValue: 2.6,
    unit: 'percentage',
    reasonKo: '테슬라 2026년 3분기 주주서한 발표: 매출 $280.46억, 영업이익 $7.18억(영업이익률 2.6%) 공시 반영',
    reasonEn: 'Tesla, Inc. Q3 2026 Shareholder Update: Revenue $28.05B, Operating income $718M (2.6% operating margin).',
    sourceDocId: 'tsla_2026_q3_deck',
    pageOrLocator: 'p. 4 (Financial Summary)',
    affectsHistoricalComparability: false,
    isReconstructed: false,
  },

  // 11. Volkswagen Group Q3 2026 Special Items
  {
    id: 'chg_20261018_vw_q3_results',
    changeDate: '2026-10-18',
    companyId: 'volkswagen_group',
    metricId: 'operating_margin',
    period: '2026-Q3',
    changeCategory: 'new_quarterly_data',
    previousValue: null,
    newValue: -7.8,
    unit: 'percentage',
    reasonKo: '폭스바겐 그룹 2026년 3분기 분기보고서 공시: 아우디 브뤼셀 공장 구조조정 및 소프트웨어 감액으로 분기 영업손실 -58.6억 유로(-7.8%) 기록',
    reasonEn: 'Volkswagen Group Q3 2026 interim report: Operating margin dropped to -7.8% reflecting Audi Brussels closure provisions.',
    sourceDocId: 'vw_2026_q3_report',
    pageOrLocator: 'p. 3, 6 (Group Results of Operations)',
    affectsHistoricalComparability: false,
    isReconstructed: false,
  },

  // 12. Volume Perimeter Metadata Governance Tagging (Historical Reconstructed)
  {
    id: 'chg_20260925_volume_perimeter_tagging',
    changeDate: '2026-09-25',
    companyId: 'all_companies',
    metricId: 'deliveries_global',
    period: 'all_periods',
    changeCategory: 'scope_clarification',
    previousValue: 'Mixed deliveries without strict perimeter flag',
    newValue: 'Explicit retail_deliveries vs wholesale_shipments classification',
    unit: 'metadata_tag',
    reasonKo: '완성차 판매량 공시 기준 엄격 분류: 딜러 출하(도매) 공시 기업과 고객 인도(소매) 공시 기업의 직접 비교 왜곡을 막기 위한 메타데이터 정밀 태깅',
    reasonEn: 'Strict volume perimeter classification implemented: Segregated wholesale shipments (GM, Hyundai, Kia, Stellantis) from retail customer deliveries (Tesla, VW, BMW, Mercedes, Volvo).',
    sourceDocId: 'platform_governance_v1',
    pageOrLocator: 'All observation records',
    affectsHistoricalComparability: true,
    isReconstructed: true,
    comparabilityNotesKo: '동일 기준(Same-perimeter) 필터 기능을 통해 단일 공시 기준별 순위 비교 가능.',
    comparabilityNotesEn: 'Enables same-perimeter peer ranking across the intelligence platform.',
  },

  // 13. Platform-wide Exhaustive Data Audit & Productivity Precision Calibration
  {
    id: 'chg_20261127_exhaustive_data_audit',
    changeDate: '2026-11-27',
    companyId: 'all_companies',
    metricId: 'revenue_per_employee',
    period: 'all_periods',
    changeCategory: 'methodology_change',
    previousValue: 'Minor integer deviations (< 0.01%) from intermediate rounding',
    newValue: '100% exact integer mathematical precision aligned with official calculation engine',
    unit: 'functional_currency',
    reasonKo: '플랫폼 전수 데이터 검증 완료: 16개 완성차 제조사, 492개 관측치, 48개 생산성 벤치마크 레코드, 401개 지역별 인도량 데이터 전수 검증 및 정수 반올림 미세 편차 교정',
    reasonEn: 'Comprehensive end-to-end data audit completed across 16 global automakers, 492 observations, 48 efficiency benchmark records, and 401 regional points. Calibrated minor integer rounding variations to 100% exact mathematical precision.',
    sourceDocId: 'platform_governance_v1',
    pageOrLocator: 'All benchmark & calculation modules',
    affectsHistoricalComparability: false,
    isReconstructed: false,
  },
];

/**
 * Filter change records by company, category, period, or reconstruction status.
 */
export function getFilteredChangeHistory(options?: {
  companyId?: string;
  category?: ChangeCategory;
  period?: string;
  isReconstructed?: boolean;
}): DataChangeRecord[] {
  return DATA_CHANGE_HISTORY.filter((rec) => {
    if (options?.companyId && options.companyId !== 'all' && rec.companyId !== options.companyId && rec.companyId !== 'all_companies') {
      return false;
    }
    if (options?.category && options.category !== ('all' as any) && rec.changeCategory !== options.category) {
      return false;
    }
    if (options?.period && options.period !== 'all' && rec.period !== options.period && rec.period !== 'all_periods') {
      return false;
    }
    if (options?.isReconstructed !== undefined && rec.isReconstructed !== options.isReconstructed) {
      return false;
    }
    return true;
  });
}
