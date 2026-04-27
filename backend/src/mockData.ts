export interface RagSource {
  id: string;
  title: string;
  content: string;
  relevanceScore: number;
  sourceType: 'github' | 'confluence' | 'jira';
  metadata?: Record<string, any>;
}

export interface RagQueryResult {
  id: number;
  query: string;
  answer: string;
  sources: RagSource[];
  generationTime: number;
  mcpSources: {
    github: number;
    confluence: number;
    jira: number;
  };
}

export const mockRagData: RagQueryResult[] = [
  {
    id: 1,
    query: 'microservices architecture for financial services',
    answer: 'Based on our previous implementations, we recommend a microservices architecture with domain-driven design principles for financial services. Key components include: API Gateway for service orchestration, Event-driven communication using Kafka for real-time processing, Circuit breaker pattern for fault tolerance, Centralized logging with ELK stack for compliance monitoring, and Secure service-to-service authentication using OAuth 2.0 and JWT tokens.',
    sources: [
      {
        id: 'adr-001',
        title: 'ADR-001: Microservices Architecture for Financial Services',
        content: 'This ADR discusses the implementation of microservices architecture with a focus on service decomposition, communication patterns, and data management strategies for financial services.',
        relevanceScore: 0.95,
        sourceType: 'confluence',
        metadata: { author: 'Enterprise Architecture Team', date: '2024-05-15' }
      },
      {
        id: 'adr-015',
        title: 'ADR-015: Security Considerations for Financial Services',
        content: 'This document outlines the security patterns and practices implemented in our financial services microservices, including authentication, authorization, and data encryption.',
        relevanceScore: 0.87,
        sourceType: 'confluence',
        metadata: { author: 'Security Team', date: '2024-04-22' }
      },
      {
        id: 'repo-fin-001',
        title: 'financial-services-api: Service Implementation',
        content: 'Reference implementation of the financial services API gateway with circuit breaker and rate limiting.',
        relevanceScore: 0.82,
        sourceType: 'github',
        metadata: { repository: 'financial-services-api', branch: 'main' }
      },
      {
        id: 'ticket-FIN-123',
        title: 'FIN-123: Implement Event-driven Architecture',
        content: 'Task to implement event-driven communication using Kafka for real-time financial data processing.',
        relevanceScore: 0.76,
        sourceType: 'jira',
        metadata: { priority: 'High', assignee: 'Jane Smith' }
      }
    ],
    generationTime: 1.2,
    mcpSources: {
      github: 2,
      confluence: 3,
      jira: 1
    }
  },
  {
    id: 2,
    query: 'healthcare data lake architecture',
    answer: 'For healthcare data lake architecture, we recommend using a layered approach with: Bronze layer for raw data ingestion from various sources (HL7, FHIR, proprietary systems), Silver layer for cleansed and standardized data with appropriate data quality checks, Gold layer for analytics-ready data with proper data lineage tracking, Data governance with role-based access controls to ensure HIPAA compliance, and Encryption at rest and in transit using AES-256 and TLS 1.3.',
    sources: [
      {
        id: 'adr-022',
        title: 'ADR-022: Healthcare Data Lake Architecture',
        content: 'This ADR describes the layered approach to building a healthcare data lake with appropriate governance and security measures.',
        relevanceScore: 0.94,
        sourceType: 'confluence',
        metadata: { author: 'Data Architecture Team', date: '2024-03-10' }
      },
      {
        id: 'repo-health-002',
        title: 'healthcare-data-lake: Data Processing Pipeline',
        content: 'Implementation of the data processing pipeline with Bronze, Silver, and Gold layers.',
        relevanceScore: 0.89,
        sourceType: 'github',
        metadata: { repository: 'healthcare-data-lake', branch: 'develop' }
      },
      {
        id: 'ticket-HL7-456',
        title: 'HL7-456: Implement FHIR Data Ingestion',
        content: 'Task to implement FHIR data ingestion into the Bronze layer of the healthcare data lake.',
        relevanceScore: 0.81,
        sourceType: 'jira',
        metadata: { priority: 'Medium', assignee: 'Dr. John Doe' }
      },
      {
        id: 'doc-hipaa-compliance',
        title: 'HIPAA Compliance Requirements',
        content: 'Document outlining the HIPAA compliance requirements for the healthcare data lake, including encryption, access controls, and audit logging.',
        relevanceScore: 0.75,
        sourceType: 'confluence',
        metadata: { author: 'Compliance Team', date: '2024-06-01' }
      }
    ],
    generationTime: 1.5,
    mcpSources: {
      github: 2,
      confluence: 2,
      jira: 2
    }
  },
  {
    id: 3,
    query: 'real-time analytics for e-commerce',
    answer: 'For real-time analytics in e-commerce, we suggest a Lambda architecture with: Kafka for streaming ingestion of clickstream, transaction, and inventory data, Apache Spark Streaming for real-time processing of the data streams, Redis for caching frequently accessed product and recommendation data, Elasticsearch for fast search and analytics queries, and Pre-aggregated metrics stored in PostgreSQL for dashboard and reporting.',
    sources: [
      {
        id: 'adr-045',
        title: 'ADR-045: Lambda Architecture for E-commerce Analytics',
        content: 'This ADR describes the implementation of a Lambda architecture for real-time analytics in an e-commerce platform.',
        relevanceScore: 0.92,
        sourceType: 'confluence',
        metadata: { author: 'Analytics Team', date: '2024-02-28' }
      },
      {
        id: 'repo-ecomm-003',
        title: 'ecommerce-analytics: Real-time Processing',
        content: 'Implementation of the real-time processing pipeline using Kafka and Spark Streaming.',
        relevanceScore: 0.86,
        sourceType: 'github',
        metadata: { repository: 'ecommerce-analytics', branch: 'feature/real-time' }
      },
      {
        id: 'ticket-ANALYTICS-789',
        title: 'ANALYTICS-789: Implement Product Recommendation Engine',
        content: 'Task to implement a product recommendation engine using the real-time analytics pipeline.',
        relevanceScore: 0.79,
        sourceType: 'jira',
        metadata: { priority: 'High', assignee: 'Alex Johnson' }
      }
    ],
    generationTime: 1.3,
    mcpSources: {
      github: 2,
      confluence: 1,
      jira: 2
    }
  }
];
