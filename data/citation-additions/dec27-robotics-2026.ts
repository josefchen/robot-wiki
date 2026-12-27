/**
 * Primary sources for the December 2026 review of the robotics year. Same
 * schema and author-field policy as data/citations.ts: every entry was opened
 * and checked against the page it names, and the comment above it holds the
 * words that support it.
 */
import type { Citation } from '../schemas/citation.ts';

export const ADDITIONS: Citation[] = [
  // "grew our commercial service from five major U.S. cities to 15"; "Today the Waymo Driver travels
  // more than 7 million miles every week, and last week, provided more than 925,000 rides."; "over 420
  // million fully autonomous miles, with more than half of those miles driven this year"; "grew our
  // fleet to over 7,000 vehicles"; "84% fewer crashes that caused an injury", through September 2026.
  {
    id: 'waymo-year-in-review-2026',
    title: 'From 5 cities to 15: How Waymo scaled in 2026',
    authors: ['The Waymo Team'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'Waymo blog, December 2026',
    url: 'https://waymo.com/blog/2026/12/2026-year-in-review/',
    type: 'blog',
  },
  // "The company now provides about 400,000 paid rides per week across its operating cities, and
  // Mawakana says that figure will exceed 1 million by year's end." Tekedra Mawakana is Waymo's co-CEO.
  {
    id: 'electrek-waymo-million-2026',
    title: 'Waymo begins fully autonomous ops with 6th-gen Driver, targets 1M weekly rides',
    authors: ['Electrek'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'Electrek, February 2026',
    url: 'https://electrek.co/2026/02/12/waymo-begins-fully-autonomous-ops-with-6th-gen-driver-targets-1m-weekly-rides/',
    type: 'press',
  },
  // Key metrics: "Daily Active Robots" 917 in Q3 2026, 792 in Q2 2026 and 312 in Q3 2025, "the average
  // number of robots performing deliveries during the period"; the two 2026 periods "are inclusive of
  // the outdoor and indoor robot fleet". "raised full year revenue guidance for 2026 to $12 million".
  {
    id: 'serve-q3-2026-results',
    title: 'Serve Robotics Announces Third Quarter 2026 Results',
    authors: ['Serve Robotics'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'Company release, November 2026',
    url: 'https://www.globenewswire.com/news-release/2026/11/05/3397043/0/en/serve-robotics-announces-third-quarter-2026-results.html',
    type: 'press',
  },
  // "startups in the space raised $50.4 billion by the end of September, around 90% more than in 2025.
  // More than a third of value, or $18.2 billion, went to those in the defence and security space".
  {
    id: 'pitchbook-robotics-q3-2026',
    title: 'Drone tech deals help push defence robotics VC to a record $18.2B',
    authors: ['Leah Hodgson'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'PitchBook, December 2026',
    url: 'https://pitchbook.com/news/articles/drone-tech-deals-help-push-defence-robotics-vc-to-a-record-18-2b',
    type: 'press',
  },
  // "North American companies ordered 10,989 robots valued at $723.5 million in the third quarter of
  // 2026"; "Orders increased 24.8% in units". Dated 28 October 2026.
  {
    id: 'a3-robot-orders-q3-2026',
    title: 'North American Robot Orders Increase 24.8% in Third Quarter of 2026',
    authors: ['Association for Advancing Automation'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'A3, October 2026',
    url: 'https://www.automate.org/robotics/news/north-american-robot-orders-increase-24-8-in-third-quarter-of-2026',
    type: 'press',
  },
  // "8,806 robots valued at $574 million were ordered in Q3, an 11.6% increase in units". Dated 9
  // December 2025.
  {
    id: 'a3-robot-orders-q3-2025',
    title: 'Robot Orders Accelerate in Q3 as Automation Becomes a Strategic Imperative',
    authors: ['Association for Advancing Automation'],
    year: 2025,
    accessedOn: '2026-12-27',
    venue: 'A3, December 2025',
    url: 'https://www.automate.org/robotics/news/robot-orders-accelerate-in-q3-as-automation-becomes-a-strategic-imperative',
    type: 'press',
  },
  // Dated 20 November 2025: Digit "has moved over 100,000 totes at GXO's Flowery Branch facility".
  {
    id: 'agility-100k-totes-2025',
    title: 'Digit Moves Over 100,000 Totes in Commercial Deployment',
    authors: ['Agility Robotics'],
    year: 2025,
    accessedOn: '2026-12-27',
    venue: 'Agility Robotics, November 2025',
    url: 'https://www.agilityrobotics.com/content/digit-moves-over-100k-totes',
    type: 'press',
  },
  // On the FAA's final Part 108 rule: the White House review "ended on Tuesday, December 22"; "The rule
  // has not been published, and nothing about how you can fly has changed."
  {
    id: 'dronexl-part-108-review-2026',
    title: 'Part 108 Drone Rule Clears White House With Changes Not Yet Public',
    authors: ['Haye Kesteloo'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'DroneXL, December 2026',
    url: 'https://dronexl.co/2026/12/24/part-108-clears-white-house-review-with-changes/',
    type: 'press',
  },
  // "carried out 203,019 logistics and evacuation missions using unmanned ground vehicles" in the first
  // 11 months; 7,511 in January; "In November alone, the robots completed 31,769"; "increased 4.2-fold".
  // The counts are recorded in the DELTA system and verified by Brave1.
  {
    id: 'ukraine-mod-ugv-2026',
    title: 'Over 200,000 UGV missions since the start of 2026: Defence Forces increase UGV use fourfold',
    authors: ['Ministry of Defence of Ukraine'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'Ministry news, December 2026',
    url: 'https://mod.gov.ua/en/news/ukraine-ugv-missions-200000-2026',
    type: 'press',
  },
  // "The company is fully allocated to exit the year with 200 driverless trucks in operation through
  // Transport as a Service (TaaS) agreements."
  {
    id: 'aurora-2030-vision-2026',
    title: 'Aurora Outlines 2030 Vision to Scale to 30,000 Driverless Trucks at Analyst and Investor Day',
    authors: ['Aurora'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'Aurora Innovation press release, September 2026',
    url: 'https://ir.aurora.tech/_assets/_b43b1c20802e72db7dcf51238ac7febe/aurora/news/2026-09-23_Aurora_Outlines_2030_Vision_to_Scale_to_30_000_152.pdf',
    type: 'press',
  },
  // "In Q1 of this year, we plan to unveil the Gen 3 version of Optimus"; "start of production planned
  // before the end of 2026".
  {
    id: 'tesla-q4-2025-update',
    title: 'Q4 2025 Update',
    authors: ['Tesla, Inc.'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'Tesla shareholder update, January 2026',
    url: 'https://assets-ir.tesla.com/tesla-contents/IR/TSLA-Q4-2025-Update.pdf',
    type: 'docs',
  },
  // "XPENG robots are scheduled to enter mass production by the end of this year"; "Official market
  // launch and delivery in China and overseas markets are planned for 2027."
  {
    id: 'xpeng-iron-production-line-2026',
    title: 'XPENG IRON Humanoid Robot Now Walks Off the Production Line',
    authors: ['XPENG'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'XPENG news, September 2026',
    url: 'https://www.xpeng.com/news/01a080371029a057bc8e8a02a2c6012b',
    type: 'press',
  },
  // In Chinese. A legged robot without wheels is controlled when it has any one listed trait, such as a
  // top speed of 20 km/h or a climb of 30 cm. One-legged and two-legged robots that cannot be joined into
  // a listed machine are outside the robot list, 2B905. Items 2D905 and 2E905 list software and
  // technology "专门设计用于所有类型的腿式机器人" (specially designed for legged robots of all types).
  // Exporters must apply for a license. In force from late December 2026.
  {
    id: 'mofcom-legged-robots-2026',
    title: '商务部 海关总署公告2026年第63号 公布对部分腿式机器人相关物项实施出口管制的决定 (Announcement 63 of 2026: export controls on some legged robots)',
    authors: ['Ministry of Commerce of China', 'General Administration of Customs of China'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'Ministry of Commerce of China, November 2026',
    url: 'https://aqygzj.mofcom.gov.cn/qdml/art/2026/art_d605aa0539784f7493f885ea03b3b7d8.html',
    type: 'docs',
  },
];
