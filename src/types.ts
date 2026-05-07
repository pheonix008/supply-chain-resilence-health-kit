export interface Criterion {
  name: string;
  weight: number;
  score: number; // 1-5
}

export interface Domain {
  id: string;
  name: string;
  criteria: Criterion[];
}

export interface AuditState {
  currentDomainIndex: number;
  responses: Record<string, string>;
  domainScores: Record<string, number[]>; // Scores for each criterion in the domain
  isFinished: boolean;
}

export const DOMAINS: Domain[] = [
  {
    id: 'visibility',
    name: 'Visibility',
    criteria: [
      { name: 'You have end-to-end digital visibility of our inventory and shipments not just with our direct suppliers, but across all supply tiers (Tier 1, Tier 2, and Tier 3).', weight: 0.4, score: 0 },
      { name: 'You utilize automated, real-time data integration (like EDI, APIs, or cloud platforms) to share information instantly with our key logistics partners.', weight: 0.3, score: 0 },
      { name: 'You maintain a single, centralized digital platform that is accessible to all of our supply chain partners for real-time status updates.', weight: 0.15, score: 0 },
      { name: 'You actively use predictive analytics based on real-time data to anticipate and address potential supply chain bottlenecks before they cause actual disruptions.', weight: 0.15, score: 0 },
    ],
  },
  {
    id: 'sourcing',
    name: 'Sourcing Network',
    criteria: [
      { name: 'You have pre-qualified, alternative suppliers ready for all of our mission-critical raw materials to mitigate the risk of a single point of failure.', weight: 0.4, score: 0 },
      { name: 'Your sourcing geography is highly diversified to ensure you are not overly reliant on a single country or geopolitical zone.', weight: 0.3, score: 0 },
      { name: 'You explicitly prioritize "friend-shoring" (sourcing from allied or politically stable countries) to mitigate the risks of trade sanctions and border closures.', weight: 0.15, score: 0 },
      { name: 'You regularly conduct formal "stress tests" to accurately model the production impact if your primary supplier in a high-risk region were to become unavailable for an extended period.', weight: 0.15, score: 0 },
    ],
  },
  {
    id: 'buffer',
    name: 'Buffer Capacity',
    criteria: [
      { name: 'You effectively utilize "Just-in-Case" inventory safety stocks to mitigate supply lead-time volatility.', weight: 0.4, score: 0 },
      { name: 'Your physical warehouse infrastructure can well handle a sudden 20% surge in stock without external assistance.', weight: 0.3, score: 0 },
      { name: 'Your "Time-to-Survive" (TTS) is supported by raw material or component buffers.', weight: 0.3, score: 0 },
    ],
  },
  {
    id: 'agility',
    name: 'Operational Agility',
    criteria: [
      { name: 'Your workforce is well trained across multiple roles and able to work across functions.', weight: 0.25, score: 0 },
      { name: 'You can scale your workforce up/down quickly (temporary workers, outsourcing, redeployment).', weight: 0.2, score: 0 },
      { name: 'Your operations are automated to a high extend (warehousing, production, planning systems).', weight: 0.3, score: 0 },
      { name: 'You invest heavily in workforce training (including digital/automation skills).', weight: 0.25, score: 0 },
    ],
  },
  {
    id: 'regulatory',
    name: 'Regulatory Agility',
    criteria: [
      { name: 'Your supply chain can quickly re-route flows to avoid sudden 15-50% import tariffs.', weight: 0.4, score: 0 },
      { name: 'Your organization is well ready to comply with new EU sustainability reporting (CSRD/CSDDD).', weight: 0.3, score: 0 },
      { name: 'Your team uses "Neo-protectionist" shifts as a catalyst for innovation effectively.', weight: 0.3, score: 0 },
    ],
  },
  {
    id: 'recovery',
    name: 'Recovery Speed',
    criteria: [
      { name: 'Your company has a short and well-managed Time-to-Recover (TTR) for critical regional distribution flows.', weight: 0.4, score: 0 },
      { name: '"What-if" scenarios and stress tests are deeply integrated into your monthly planning (S&OP/IBP).', weight: 0.3, score: 0 },
      { name: 'You can rapidly restore data visibility and communication across all tiers after a digital or cyber disruption.', weight: 0.3, score: 0 },
    ],
  },
];
