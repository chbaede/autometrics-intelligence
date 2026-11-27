import { COMPANIES_REGISTRY, COMPANIES_MAP } from '../data/companies';
import { METRIC_DEFINITIONS, METRICS_MAP } from '../data/metricDefinitions';
import { METRIC_OBSERVATIONS } from '../data/observations';
import { GUIDANCE_OBSERVATIONS } from '../data/guidance';
import { REGIONAL_OBSERVATIONS } from '../data/regionalObservations';
import { SOURCE_DOCUMENTS, SOURCES_MAP } from '../data/sources';
import { getScheduledDisclosure } from '../data/scheduledDisclosures';
import {
  Company,
  MetricDefinition,
  MetricObservation,
  GuidanceObservation,
  RegionalObservation,
  SourceDocument,
  RegionId,
  DataQualityReport,
} from '../types/metrics';

// Pre-computed index maps for O(1) query performance
const obsByCompanyMap = new Map<string, MetricObservation[]>();
const obsByMetricMap = new Map<string, MetricObservation[]>();
const obsByPeriodMap = new Map<string, MetricObservation[]>();
const obsByExactTripleMap = new Map<string, MetricObservation[]>();
const obsByCompanyPeriodMap = new Map<string, MetricObservation[]>();
let cachedDistinctPeriods: string[] | null = null;

METRIC_OBSERVATIONS.forEach((obs) => {
  // Index by company
  if (!obsByCompanyMap.has(obs.companyId)) obsByCompanyMap.set(obs.companyId, []);
  obsByCompanyMap.get(obs.companyId)!.push(obs);

  // Index by metric
  if (!obsByMetricMap.has(obs.metricId)) obsByMetricMap.set(obs.metricId, []);
  obsByMetricMap.get(obs.metricId)!.push(obs);

  // Index by period
  if (!obsByPeriodMap.has(obs.period)) obsByPeriodMap.set(obs.period, []);
  obsByPeriodMap.get(obs.period)!.push(obs);

  // Index by exact (companyId, metricId, period)
  const exactKey = `${obs.companyId}|${obs.metricId}|${obs.period}`;
  if (!obsByExactTripleMap.has(exactKey)) obsByExactTripleMap.set(exactKey, []);
  obsByExactTripleMap.get(exactKey)!.push(obs);

  // Index by (companyId, period)
  const compPeriodKey = `${obs.companyId}|${obs.period}`;
  if (!obsByCompanyPeriodMap.has(compPeriodKey)) obsByCompanyPeriodMap.set(compPeriodKey, []);
  obsByCompanyPeriodMap.get(compPeriodKey)!.push(obs);
});

// Sources index by company and period
const sourceByCompanyPeriodMap = new Map<string, SourceDocument>();
SOURCE_DOCUMENTS.forEach((doc) => {
  if (doc.period) {
    sourceByCompanyPeriodMap.set(`${doc.companyId}|${doc.period}`, doc);
  }
});

export function getAllCompanies(): Company[] {
  return COMPANIES_REGISTRY;
}

export function getCompanyById(companyId: string): Company | undefined {
  return COMPANIES_MAP[companyId];
}

export function getAllMetrics(): MetricDefinition[] {
  return METRIC_DEFINITIONS;
}

export function getMetricById(metricId: string): MetricDefinition | undefined {
  return METRICS_MAP[metricId];
}

export function getSourceDocById(sourceDocId: string): SourceDocument | undefined {
  return SOURCES_MAP[sourceDocId];
}

export function getObservationsByCompany(companyId: string): MetricObservation[] {
  return obsByCompanyMap.get(companyId) || [];
}

export function getObservationsByMetric(metricId: string): MetricObservation[] {
  return obsByMetricMap.get(metricId) || [];
}

export function getObservations(
  companyIds?: string[],
  metricIds?: string[],
  period?: string
): MetricObservation[] {
  // Fast path 1: Single company, single metric, single period (O(1))
  if (companyIds?.length === 1 && metricIds?.length === 1 && period) {
    const key = `${companyIds[0]}|${metricIds[0]}|${period}`;
    return obsByExactTripleMap.get(key) || [];
  }

  // Fast path 2: Single company, all metrics, single period (O(1))
  if (companyIds?.length === 1 && (!metricIds || metricIds.length === 0) && period) {
    const key = `${companyIds[0]}|${period}`;
    return obsByCompanyPeriodMap.get(key) || [];
  }

  // Fast path 3: All companies, all metrics, single period (O(1))
  if ((!companyIds || companyIds.length === 0) && (!metricIds || metricIds.length === 0) && period) {
    return obsByPeriodMap.get(period) || [];
  }

  // Fast path 4: Single company, all periods, all metrics (O(1))
  if (companyIds?.length === 1 && (!metricIds || metricIds.length === 0) && !period) {
    return obsByCompanyMap.get(companyIds[0]) || [];
  }

  // Fast path 5: All companies, single metric, all periods (O(1))
  if ((!companyIds || companyIds.length === 0) && metricIds?.length === 1 && !period) {
    return obsByMetricMap.get(metricIds[0]) || [];
  }

  // Narrow candidate pool using the most selective index
  let candidatePool: MetricObservation[];
  if (period && obsByPeriodMap.has(period)) {
    candidatePool = obsByPeriodMap.get(period)!;
  } else if (companyIds?.length === 1 && obsByCompanyMap.has(companyIds[0])) {
    candidatePool = obsByCompanyMap.get(companyIds[0])!;
  } else if (metricIds?.length === 1 && obsByMetricMap.has(metricIds[0])) {
    candidatePool = obsByMetricMap.get(metricIds[0])!;
  } else {
    candidatePool = METRIC_OBSERVATIONS;
  }

  return candidatePool.filter((obs) => {
    if (companyIds && companyIds.length > 0 && !companyIds.includes(obs.companyId)) return false;
    if (metricIds && metricIds.length > 0 && !metricIds.includes(obs.metricId)) return false;
    if (period && obs.period !== period) return false;
    return true;
  });
}

export function getGuidanceByCompany(companyId: string): GuidanceObservation[] {
  return GUIDANCE_OBSERVATIONS.filter((g) => g.companyId === companyId);
}

export function getAllGuidance(): GuidanceObservation[] {
  return GUIDANCE_OBSERVATIONS;
}

export function getRegionalObservations(regionId?: RegionId, companyId?: string, period?: string): RegionalObservation[] {
  return REGIONAL_OBSERVATIONS.filter((reg) => {
    if (regionId && reg.regionId !== regionId) return false;
    if (companyId && reg.companyId !== companyId) return false;
    if (period && reg.period !== period) return false;
    return true;
  });
}

export function getDistinctPeriods(): string[] {
  if (!cachedDistinctPeriods) {
    const periods = new Set<string>();
    METRIC_OBSERVATIONS.forEach((obs) => {
      // Exclude isolated prior comparative quarters (e.g. 2025-Q3) that lack cross-OEM industry coverage
      if (obs.period !== '2025-Q3') {
        periods.add(obs.period);
      }
    });
    cachedDistinctPeriods = Array.from(periods).sort().reverse();
  }
  return cachedDistinctPeriods;
}

export function getDataQualityReport(): DataQualityReport {
  const periods = getDistinctPeriods();
  const verifiedCount = SOURCE_DOCUMENTS.filter((s) => s.isVerified).length;
  const nonComparable = METRIC_OBSERVATIONS.filter((obs) => !obs.isComparable).length;
  const missingSources = METRIC_OBSERVATIONS.filter((obs) => !obs.sourceDocId || !SOURCES_MAP[obs.sourceDocId]).length;

  return {
    totalObservations: METRIC_OBSERVATIONS.length,
    totalGuidanceObservations: GUIDANCE_OBSERVATIONS.length,
    totalSources: SOURCE_DOCUMENTS.length,
    verifiedSourcesRatio: Math.round((verifiedCount / (SOURCE_DOCUMENTS.length || 1)) * 100),
    missingSourcesCount: missingSources,
    nonComparableCount: nonComparable,
    lastUpdated: '2026-11-12',
    companiesCovered: COMPANIES_REGISTRY.length,
    periodsCovered: periods,
  };
}

export function getCoverageMatrix(): {
  companies: { id: string; name: string; irUrl: string }[];
  periods: string[];
  matrix: Record<
    string,
    Record<
      string,
      {
        status: 'available' | 'non_comparable' | 'missing' | 'scheduled';
        sourceUrl?: string;
        sourceTitle?: string;
        docType?: string;
        observationCount: number;
        scheduledDate?: string;
      }
    >
  >;
} {
  const companies = COMPANIES_REGISTRY.map((c) => ({
    id: c.id,
    name: c.shortName,
    irUrl: c.financialResultsUrl || c.irUrl,
  }));
  const periods = getDistinctPeriods();
  const matrix: Record<
    string,
    Record<
      string,
      {
        status: 'available' | 'non_comparable' | 'missing' | 'scheduled';
        sourceUrl?: string;
        sourceTitle?: string;
        docType?: string;
        observationCount: number;
        scheduledDate?: string;
      }
    >
  > = {};

  companies.forEach((comp) => {
    matrix[comp.id] = {};
    periods.forEach((p) => {
      const obsList = obsByCompanyPeriodMap.get(`${comp.id}|${p}`) || [];
      if (obsList.length === 0) {
        const scheduled = getScheduledDisclosure(comp.id, p);
        if (scheduled) {
          matrix[comp.id][p] = {
            status: 'scheduled',
            observationCount: 0,
            sourceTitle: scheduled.notesKo,
            sourceUrl: comp.irUrl,
            scheduledDate: scheduled.scheduledDate,
          };
        } else {
          matrix[comp.id][p] = {
            status: 'missing',
            observationCount: 0,
          };
        }
      } else {
        const hasNonComparable = obsList.some((o) => !o.isComparable);
        const status = hasNonComparable ? 'non_comparable' : 'available';

        // Direct O(1) lookup for primary source document
        let sourceDoc = sourceByCompanyPeriodMap.get(`${comp.id}|${p}`);
        if (!sourceDoc && obsList[0]?.sourceDocId) {
          sourceDoc = SOURCES_MAP[obsList[0].sourceDocId];
        }

        const sourceUrl = sourceDoc?.officialUrl || comp.irUrl;
        const sourceTitle = sourceDoc?.title || `${comp.name} ${p} Official IR Report`;
        const docType = sourceDoc?.docType;

        matrix[comp.id][p] = {
          status,
          sourceUrl,
          sourceTitle,
          docType,
          observationCount: obsList.length,
        };
      }
    });
  });

  return { companies, periods, matrix };
}

