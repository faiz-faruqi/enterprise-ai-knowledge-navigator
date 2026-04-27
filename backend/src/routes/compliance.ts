import { Router, Request, Response } from 'express';

interface ComplianceRule {
  requirement: string;
  status: 'pass' | 'fail' | 'warning';
  details: string;
  domains: string[];
  keywords: string[];
}

const ALL_CHECKS: ComplianceRule[] = [
  {
    requirement: 'HIPAA',
    status: 'pass',
    details: 'PHI encryption at rest (AES-256) and in transit (TLS 1.3) are required for healthcare data.',
    domains: ['healthcare'],
    keywords: ['healthcare', 'health', 'hipaa', 'phi', 'patient', 'medical', 'hl7', 'fhir'],
  },
  {
    requirement: 'HITECH',
    status: 'warning',
    details: 'Breach notification procedures and business associate agreements must be documented.',
    domains: ['healthcare'],
    keywords: ['healthcare', 'health', 'hitech', 'patient', 'medical'],
  },
  {
    requirement: 'PCI-DSS',
    status: 'pass',
    details: 'Payment card data must be tokenised; primary account numbers must never be stored in plaintext.',
    domains: ['financial', 'payments'],
    keywords: ['payment', 'pci', 'card', 'financial', 'stripe', 'checkout', 'billing', 'credit'],
  },
  {
    requirement: 'SOC 2 Type II',
    status: 'warning',
    details: 'Continuous monitoring, incident response plans, and access reviews are required for SOC 2 compliance.',
    domains: ['general'],
    keywords: ['soc', 'audit', 'compliance', 'security', 'access', 'monitoring'],
  },
  {
    requirement: 'GDPR',
    status: 'pass',
    details: 'Data subject rights (access, erasure, portability) must be implemented; lawful basis for processing documented.',
    domains: ['general', 'eu'],
    keywords: ['gdpr', 'privacy', 'eu', 'personal data', 'user data', 'consent', 'erasure'],
  },
  {
    requirement: 'ISO 27001',
    status: 'warning',
    details: 'An Information Security Management System (ISMS) with risk assessments must be established and maintained.',
    domains: ['general'],
    keywords: ['security', 'iso', 'isms', 'risk', 'information security'],
  },
  {
    requirement: 'Data Residency',
    status: 'pass',
    details: 'Data must remain within approved regions; multi-region replication requires explicit approval.',
    domains: ['general'],
    keywords: ['region', 'residency', 'data sovereignty', 'multi-region', 'cloud', 'aws', 'azure', 'gcp'],
  },
  {
    requirement: 'Zero Trust Network',
    status: 'fail',
    details: 'All service-to-service communication must be authenticated; implicit trust within the network perimeter is not permitted.',
    domains: ['general'],
    keywords: ['zero trust', 'network', 'mtls', 'service mesh', 'authentication', 'authorization'],
  },
];

function detectDomains(description: string): string[] {
  const lower = description.toLowerCase();
  const domains = new Set<string>();

  if (/health|medical|patient|hipaa|hl7|fhir|clinical/.test(lower)) domains.add('Healthcare');
  if (/payment|financial|banking|pci|stripe|credit|billing/.test(lower)) domains.add('Financial');
  if (/gdpr|eu |europe|personal data/.test(lower)) domains.add('EU Regulated');
  if (/microservice|kubernetes|docker|serverless|lambda/.test(lower)) domains.add('Cloud Native');

  return Array.from(domains);
}

function scoreCheck(check: ComplianceRule, lower: string): number {
  return check.keywords.filter(k => lower.includes(k)).length;
}

export function createComplianceRouter(): Router {
  const router = Router();

  router.get('/', (req: Request, res: Response) => {
    const query = (req.query.q as string || '').trim();
    const lower = query.toLowerCase();

    let checks: Array<{ requirement: string; status: string; details: string }>;

    if (!query) {
      checks = ALL_CHECKS.map(({ requirement, status, details }) => ({ requirement, status, details }));
    } else {
      // Score each rule by keyword relevance; always include general rules, boost domain-specific ones
      const scored = ALL_CHECKS.map(rule => ({
        rule,
        score: scoreCheck(rule, lower),
        isGeneral: rule.domains.includes('general'),
      }));

      const relevant = scored
        .filter(({ score, isGeneral }) => score > 0 || isGeneral)
        .sort((a, b) => b.score - a.score)
        .map(({ rule }) => ({
          requirement: rule.requirement,
          status: rule.status,
          details: rule.details,
        }));

      checks = relevant.length > 0 ? relevant : ALL_CHECKS.map(({ requirement, status, details }) => ({ requirement, status, details }));
    }

    const detectedDomains = query ? detectDomains(query) : [];
    const compliant = checks.every(c => c.status === 'pass' || c.status === 'warning');

    res.json({ query, compliant, checks, detectedDomains });
  });

  return router;
}
