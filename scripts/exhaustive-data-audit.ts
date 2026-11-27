import { COMPANIES_REGISTRY, COMPANIES_MAP } from '../src/data/companies';
import { METRICS_MAP } from '../src/data/metricDefinitions';
import { METRIC_OBSERVATIONS } from '../src/data/observations';
import { SOURCE_DOCUMENTS, SOURCES_MAP } from '../src/data/sources';
import { GUIDANCE_OBSERVATIONS } from '../src/data/guidance';
import { REGIONAL_OBSERVATIONS } from '../src/data/regionalObservations';
import { EFFICIENCY_BENCHMARK_RECORDS } from '../src/data/efficiencyBenchmarkData';
import { MARKET_DENOMINATORS } from '../src/data/marketShareData';
import { DOCUMENTED_SCOPE_EXCEPTIONS } from '../src/data/scopeExceptions';

interface AuditIssue {
  category: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  companyId?: string;
  period?: string;
  detail: string;
}

const issues: AuditIssue[] = [];

console.log('═════════════════════════════════════════════════════════════════════════════');
console.log('🔍 EXHAUSTIVE DATA AUDIT: AUTO METRICS INTELLIGENCE');
console.log('═════════════════════════════════════════════════════════════════════════════\n');

// 1. Audit Observation Inventory & Completeness
console.log('--- 1. Auditing Observations Registry (Total: ' + METRIC_OBSERVATIONS.length + ') ---');

const companyPeriods = new Map<string, Set<string>>();
const obsByKey = new Map<string, (typeof METRIC_OBSERVATIONS)[0]>();

METRIC_OBSERVATIONS.forEach(obs => {
  if (!companyPeriods.has(obs.companyId)) {
    companyPeriods.set(obs.companyId, new Set());
  }
  companyPeriods.get(obs.companyId)!.add(obs.period);

  const key = `${obs.companyId}|${obs.period}|${obs.metricId}`;
  obsByKey.set(key, obs);

  // Check company exists
  if (!COMPANIES_MAP[obs.companyId]) {
    issues.push({
      category: 'OBSERVATIONS',
      severity: 'CRITICAL',
      companyId: obs.companyId,
      period: obs.period,
      detail: `Company ${obs.companyId} not found in COMPANIES_MAP`
    });
  }

  // Check metric exists
  if (!METRICS_MAP[obs.metricId]) {
    issues.push({
      category: 'OBSERVATIONS',
      severity: 'CRITICAL',
      companyId: obs.companyId,
      period: obs.period,
      detail: `Metric ${obs.metricId} not found in METRICS_MAP`
    });
  }

  // Check source exists
  if (obs.sourceDocId && !SOURCES_MAP[obs.sourceDocId]) {
    issues.push({
      category: 'OBSERVATIONS',
      severity: 'CRITICAL',
      companyId: obs.companyId,
      period: obs.period,
      detail: `SourceDocId ${obs.sourceDocId} not found in SOURCES_MAP`
    });
  }

  // Value bounds sanity checks
  if (obs.value !== null) {
    if (obs.metricId === 'deliveries_global' || obs.metricId === 'bev_deliveries') {
      if (obs.value < 0) {
        issues.push({
          category: 'SANITY',
          severity: 'CRITICAL',
          companyId: obs.companyId,
          period: obs.period,
          detail: `Negative delivery volume: ${obs.value}`
        });
      }
    }

    if (obs.metricId === 'bev_share') {
      if (obs.value < 0 || obs.value > 100) {
        issues.push({
          category: 'SANITY',
          severity: 'CRITICAL',
          companyId: obs.companyId,
          period: obs.period,
          detail: `Invalid BEV share: ${obs.value}%`
        });
      }
    }

    if (obs.metricId === 'operating_margin') {
      if (obs.value < -100 || obs.value > 50) {
        issues.push({
          category: 'SANITY',
          severity: 'WARNING',
          companyId: obs.companyId,
          period: obs.period,
          detail: `Outlier operating margin: ${obs.value}%`
        });
      }
    }
  }
});

console.log(`Audited ${METRIC_OBSERVATIONS.length} observations across ${companyPeriods.size} companies.`);

// 2. Margin Triplet Mathematical Audit
console.log('\n--- 2. Auditing Operating Margin Triplets (Rev, EBIT, Margin) ---');
let marginChecked = 0;
let marginMatches = 0;

COMPANIES_REGISTRY.forEach(company => {
  const periods = companyPeriods.get(company.id) || new Set();
  periods.forEach(period => {
    const revObs = obsByKey.get(`${company.id}|${period}|revenue`);
    const ebitObs = obsByKey.get(`${company.id}|${period}|operating_income`);
    const marginObs = obsByKey.get(`${company.id}|${period}|operating_margin`);

    if (revObs && ebitObs && marginObs && revObs.value !== null && ebitObs.value !== null && marginObs.value !== null) {
      marginChecked++;
      const impliedMargin = (ebitObs.value / revObs.value) * 100;
      const recordedMargin = marginObs.value;
      const diff = Math.abs(impliedMargin - recordedMargin);

      // Check if this is a known scope exception
      const scopeEx = DOCUMENTED_SCOPE_EXCEPTIONS.find(e => 
        e.companyId === company.id && e.period === period
      );

      if (diff > 0.15) {
        if (scopeEx) {
          // Documented scope exception
          console.log(`  [Scope Exception] ${company.id} ${period}: implied ${impliedMargin.toFixed(2)}% vs reported ${recordedMargin}% (exception: ${scopeEx.id})`);
        } else {
          console.log(`  [FLAGGED] ${company.id} ${period}: implied ${impliedMargin.toFixed(2)}% vs recorded ${recordedMargin}% (diff: ${diff.toFixed(2)}%)`);
          issues.push({
            category: 'MARGIN_TRIPLET',
            severity: 'WARNING',
            companyId: company.id,
            period: period,
            detail: `Implied margin (${impliedMargin.toFixed(2)}%) differs from recorded margin (${recordedMargin}%) by ${diff.toFixed(2)}% without scope exception`
          });
        }
      } else {
        marginMatches++;
      }
    }
  });
});
console.log(`Audited ${marginChecked} margin triplets: ${marginMatches} exact matches, ${marginChecked - marginMatches} scope-excepted/flagged.`);

// 3. BEV Share Mathematical Audit
console.log('\n--- 3. Auditing BEV Share Triplets (Total Vol, BEV Vol, BEV Share) ---');
let bevChecked = 0;
let bevMatches = 0;

COMPANIES_REGISTRY.forEach(company => {
  const periods = companyPeriods.get(company.id) || new Set();
  periods.forEach(period => {
    const totalVol = obsByKey.get(`${company.id}|${period}|deliveries_global`);
    const bevVol = obsByKey.get(`${company.id}|${period}|bev_deliveries`);
    const bevShare = obsByKey.get(`${company.id}|${period}|bev_share`);

    if (totalVol && bevVol && bevShare && totalVol.value !== null && bevVol.value !== null) {
      bevChecked++;
      if (bevShare.value === null) {
        console.log(`  [Undisclosed Share] ${company.id} ${period}: Total=${totalVol.value}k, BEV=${bevVol.value}k, Share=null (explicitly undisclosed)`);
        bevMatches++;
        return;
      }
      const impliedShare = (bevVol.value / totalVol.value) * 100;
      const recordedShare = bevShare.value;
      const diff = Math.abs(impliedShare - recordedShare);

      if (diff > 0.2) {
        console.log(`  [BEV DIFF] ${company.id} ${period}: implied ${impliedShare.toFixed(2)}% vs recorded ${recordedShare}% (diff: ${diff.toFixed(2)}%)`);
        issues.push({
          category: 'BEV_SHARE',
          severity: 'WARNING',
          companyId: company.id,
          period: period,
          detail: `Implied BEV share (${impliedShare.toFixed(2)}%) differs from recorded share (${recordedShare}%) by ${diff.toFixed(2)}%`
        });
      } else {
        bevMatches++;
      }
    }
  });
});
console.log(`Audited ${bevChecked} BEV triplets: ${bevMatches} exact matches, ${bevChecked - bevMatches} flagged.`);

// 4. Efficiency Benchmark Audit (48 records)
console.log('\n--- 4. Auditing Efficiency Benchmark Data (Total: ' + EFFICIENCY_BENCHMARK_RECORDS.length + ') ---');
let effChecked = 0;

EFFICIENCY_BENCHMARK_RECORDS.forEach(rec => {
  effChecked++;
  const {
    companyId,
    period,
    headcount,
    revenueGroup,
    operatingProfitGroup,
    revenueAutomotive,
    operatingProfitAutomotive,
    comparableVolumeUsed,
    rdExpenditure,
    capex,
    revenuePerEmployee,
    profitPerEmployee,
    revenuePerVehicle,
    profitPerVehicle,
    rdIntensity,
    capexIntensity,
    revenuePerCapex,
    isEstimate,
    estimateBasisNotesKo,
    estimateBasisNotesEn,
    reportedInputDetails
  } = rec;

  // Headcount check
  if (!headcount || headcount <= 0) {
    issues.push({
      category: 'EFFICIENCY',
      severity: 'CRITICAL',
      companyId,
      period,
      detail: `Invalid headcount: ${headcount}`
    });
  }

  // Check 1: revPerEmployee: revenueGroup in millions, headcount in persons
  if (revenueGroup && headcount) {
    const expected = Math.round((revenueGroup * 1_000_000) / headcount);
    if (Math.abs(expected - revenuePerEmployee) > 2) {
      issues.push({
        category: 'EFFICIENCY_MATH',
        severity: 'CRITICAL',
        companyId,
        period,
        detail: `RevPerEmp mismatch: expected ${expected}, got ${revenuePerEmployee}`
      });
    }
  }

  // Check 2: profitPerEmployee
  if (operatingProfitGroup !== null && headcount) {
    const expected = Math.round((operatingProfitGroup * 1_000_000) / headcount);
    if (Math.abs(expected - profitPerEmployee) > 2) {
      issues.push({
        category: 'EFFICIENCY_MATH',
        severity: 'CRITICAL',
        companyId,
        period,
        detail: `ProfitPerEmp mismatch: expected ${expected}, got ${profitPerEmployee}`
      });
    }
  }

  // Check 3: revPerVehicle
  const automotiveRev = revenueAutomotive ?? revenueGroup;
  if (automotiveRev && comparableVolumeUsed) {
    const expected = Math.round((automotiveRev * 1_000_000) / (comparableVolumeUsed * 1000));
    if (Math.abs(expected - revenuePerVehicle) > 2) {
      issues.push({
        category: 'EFFICIENCY_MATH',
        severity: 'CRITICAL',
        companyId,
        period,
        detail: `RevPerVeh mismatch: expected ${expected}, got ${revenuePerVehicle}`
      });
    }
  }

  // Check 4: profitPerVehicle
  const automotiveProfit = operatingProfitAutomotive ?? operatingProfitGroup;
  if (automotiveProfit !== null && comparableVolumeUsed) {
    const expected = Math.round((automotiveProfit * 1_000_000) / (comparableVolumeUsed * 1000));
    if (Math.abs(expected - profitPerVehicle) > 2) {
      issues.push({
        category: 'EFFICIENCY_MATH',
        severity: 'CRITICAL',
        companyId,
        period,
        detail: `ProfitPerVeh mismatch: expected ${expected}, got ${profitPerVehicle}`
      });
    }
  }

  // Check 5: rdIntensity
  if (rdExpenditure && revenueGroup && rdIntensity !== null) {
    const expected = Number(((rdExpenditure / revenueGroup) * 100).toFixed(2));
    if (Math.abs(expected - rdIntensity) > 0.05) {
      issues.push({
        category: 'EFFICIENCY_MATH',
        severity: 'CRITICAL',
        companyId,
        period,
        detail: `R&D intensity mismatch: expected ${expected}%, got ${rdIntensity}%`
      });
    }
  }

  // Check 6: capexIntensity
  if (capex && revenueGroup && capexIntensity !== null) {
    const expected = Number(((capex / revenueGroup) * 100).toFixed(2));
    if (Math.abs(expected - capexIntensity) > 0.05) {
      issues.push({
        category: 'EFFICIENCY_MATH',
        severity: 'CRITICAL',
        companyId,
        period,
        detail: `CapEx intensity mismatch: expected ${expected}%, got ${capexIntensity}%`
      });
    }
  }

  // Check 7: revenuePerCapex
  if (capex && revenueGroup && revenuePerCapex !== null) {
    const expected = Number((revenueGroup / capex).toFixed(2));
    if (Math.abs(expected - revenuePerCapex) > 0.05) {
      issues.push({
        category: 'EFFICIENCY_MATH',
        severity: 'CRITICAL',
        companyId,
        period,
        detail: `Revenue per CapEx mismatch: expected ${expected}x, got ${revenuePerCapex}x`
      });
    }
  }

  // Check 8: 2026-LTM-est must have disclosure and reconciliation
  if (period === '2026-LTM-est') {
    if (!isEstimate) {
      issues.push({
        category: 'ESTIMATION_DISCLOSURE',
        severity: 'CRITICAL',
        companyId,
        period,
        detail: `isEstimate flag must be true for 2026-LTM-est`
      });
    }
    if (!estimateBasisNotesEn || !estimateBasisNotesKo) {
      issues.push({
        category: 'ESTIMATION_DISCLOSURE',
        severity: 'WARNING',
        companyId,
        period,
        detail: `Missing bilingual methodology disclosure in estimateBasisNotes`
      });
    }
    if (!reportedInputDetails) {
      issues.push({
        category: 'ESTIMATION_DISCLOSURE',
        severity: 'CRITICAL',
        companyId,
        period,
        detail: `Missing reportedInputDetails for 2026-LTM-est`
      });
    }
  }
});
console.log(`Audited ${effChecked} efficiency benchmark records.`);

// 5. Regional Observations Audit (401 records)
console.log('\n--- 5. Auditing Regional Delivery Observations (Total: ' + REGIONAL_OBSERVATIONS.length + ') ---');
let regChecked = 0;

REGIONAL_OBSERVATIONS.forEach(reg => {
  regChecked++;
  if (!COMPANIES_MAP[reg.companyId]) {
    issues.push({
      category: 'REGIONAL',
      severity: 'CRITICAL',
      companyId: reg.companyId,
      period: reg.period,
      detail: `Unknown company ${reg.companyId}`
    });
  }
  if (reg.value < 0) {
    issues.push({
      category: 'REGIONAL',
      severity: 'CRITICAL',
      companyId: reg.companyId,
      period: reg.period,
      detail: `Negative regional value: ${reg.value} for ${reg.metricId}`
    });
  }
});
console.log(`Audited ${regChecked} regional observations.`);

// 6. Guidance Observations Audit (20 records)
console.log('\n--- 6. Auditing Forward Guidance (Total: ' + GUIDANCE_OBSERVATIONS.length + ') ---');
GUIDANCE_OBSERVATIONS.forEach(g => {
  if (g.min !== undefined && g.max !== undefined && g.min > g.max) {
    issues.push({
      category: 'GUIDANCE',
      severity: 'CRITICAL',
      companyId: g.companyId,
      detail: `Guidance min (${g.min}) > max (${g.max})`
    });
  }
  if (g.midpoint !== undefined) {
    if (g.min !== undefined && g.midpoint < g.min) {
      issues.push({
        category: 'GUIDANCE',
        severity: 'CRITICAL',
        companyId: g.companyId,
        detail: `Guidance midpoint (${g.midpoint}) < min (${g.min})`
      });
    }
    if (g.max !== undefined && g.midpoint > g.max) {
      issues.push({
        category: 'GUIDANCE',
        severity: 'CRITICAL',
        companyId: g.companyId,
        detail: `Guidance midpoint (${g.midpoint}) > max (${g.max})`
      });
    }
  }
});
console.log(`Audited ${GUIDANCE_OBSERVATIONS.length} guidance items.`);

// 7. Source Claims vs Registered Documents Audit
console.log('\n--- 7. Auditing Source Documents and Verified Claims ---');
const allClaims = SOURCE_DOCUMENTS.flatMap(d => (d.sourceClaims || []).map(c => ({ ...c, docId: d.id })));
console.log(`Registered Documents: ${SOURCE_DOCUMENTS.length}`);
console.log(`Verified Claims: ${allClaims.length}`);

allClaims.forEach(claim => {
  if (!SOURCES_MAP[claim.docId]) {
    issues.push({
      category: 'CLAIMS',
      severity: 'CRITICAL',
      detail: `Claim references non-existent documentId: ${claim.docId}`
    });
  }
  if (!claim.metricId || !METRICS_MAP[claim.metricId]) {
    issues.push({
      category: 'CLAIMS',
      severity: 'CRITICAL',
      detail: `Claim has invalid metricId: ${claim.metricId}`
    });
  }
});

// 8. Market Denominators Audit
console.log('\n--- 8. Auditing Market Denominators Datasets ---');
let msChecked = 0;
MARKET_DENOMINATORS.forEach(md => {
  msChecked++;
  if (md.totalMarketVolume <= 0) {
    issues.push({
      category: 'MARKET_DENOMINATOR',
      severity: 'CRITICAL',
      period: md.period,
      detail: `Invalid market denominator total volume: ${md.totalMarketVolume} in ${md.marketId}`
    });
  }
  if (!md.sourceUrl || !md.sourceUrl.startsWith('http')) {
    issues.push({
      category: 'MARKET_DENOMINATOR',
      severity: 'WARNING',
      period: md.period,
      detail: `Missing or non-http sourceUrl for ${md.marketId} (${md.period})`
    });
  }
});
console.log(`Audited ${msChecked} market denominator records.`);

// SUMMARY REPORT
console.log('\n═════════════════════════════════════════════════════════════════════════════');
console.log('📊 AUDIT RESULTS SUMMARY');
console.log('═════════════════════════════════════════════════════════════════════════════');

const criticals = issues.filter(i => i.severity === 'CRITICAL');
const warnings = issues.filter(i => i.severity === 'WARNING');
const infos = issues.filter(i => i.severity === 'INFO');

console.log(`Critical Issues: ${criticals.length}`);
console.log(`Warnings:        ${warnings.length}`);
console.log(`Info Items:      ${infos.length}`);

if (criticals.length > 0) {
  console.log('\n❌ CRITICAL ISSUES FOUND:');
  criticals.forEach((c, idx) => {
    console.log(`  ${idx + 1}. [${c.category}] [${c.companyId || 'N/A'}] [${c.period || 'N/A'}]: ${c.detail}`);
  });
}

if (warnings.length > 0) {
  console.log('\n⚠️ WARNINGS:');
  warnings.forEach((w, idx) => {
    console.log(`  ${idx + 1}. [${w.category}] [${w.companyId || 'N/A'}] [${w.period || 'N/A'}]: ${w.detail}`);
  });
}

if (criticals.length === 0 && warnings.length === 0) {
  console.log('\n✨ ALL AUDIT CHECKS PASSED WITH ZERO CRITICAL ERRORS OR UNEXPECTED WARNINGS!');
}

console.log('═════════════════════════════════════════════════════════════════════════════\n');
