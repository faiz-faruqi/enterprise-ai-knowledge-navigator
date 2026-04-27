# ADR-022: Healthcare Data Lake Architecture

**Date:** 2023-06-10
**Status:** Accepted
**Context:** Need a scalable, HIPAA-compliant data platform for patient analytics

## Context

The organisation needed a centralised data platform to consolidate patient records, clinical trial data, and operational metrics from 12 disparate source systems (Epic EHR, HL7 feeds, FHIR APIs, and proprietary lab systems).

Key requirements:
- **HIPAA Compliance**: PHI encryption, audit logging, role-based access
- **Scale**: 50 TB initial load, 5 TB/month incremental growth
- **Latency**: Analytics queries under 10 seconds for 95th percentile
- **Data Quality**: Standardised on FHIR R4 for interoperability

## Decision

Adopt a three-layer (Bronze/Silver/Gold) data lake architecture on AWS:

- **Bronze layer (Raw)**: AWS S3 + Kinesis Firehose for raw ingestion; no transformation, immutable
- **Silver layer (Cleansed)**: AWS Glue ETL converts to FHIR R4, applies data quality checks
- **Gold layer (Analytics-ready)**: Pre-aggregated datasets in Redshift for dashboards; de-identified for ML

Security:
- KMS encryption (AES-256) for all S3 buckets
- TLS 1.3 in transit
- AWS Lake Formation for column-level access control
- CloudTrail for complete audit log (HIPAA requirement)

## Consequences

**Positive:**
- ✅ HIPAA audit passed first time (Q4 2023)
- ✅ Query latency p95 = 6.2s (target was 10s)
- ✅ Onboarded 3 new source systems in 2 weeks (vs 8 weeks on old platform)

**Negative:**
- ⚠️ Glue ETL cost 40% higher than estimated; optimised with job bookmarks
- ⚠️ FHIR R4 schema changes require Silver layer re-processing

## Lessons Learned

1. **Schema-on-read in Bronze**: Do not transform in Bronze; raw data saved us twice during schema changes
2. **Lake Formation over bucket policies**: Column-level security is essential for de-identification workflows
3. **FHIR validation early**: Validate HL7→FHIR conversion at ingest; downstream bugs were expensive
4. **Data cataloguing**: AWS Glue Data Catalog + business glossary tags saved months of discovery work

## Related ADRs

- ADR-023: FHIR Data Validation Strategy
- ADR-024: De-identification Pipeline
- ADR-025: Redshift Spectrum vs. Athena Trade-offs
