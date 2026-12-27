/** Published prediction times shown on the real-time execution page. */
export type LatencyReference = {
  id: string;
  label: string;
  /** Reference duration in ms; its provenance and interpretation are in detail. */
  ms: number;
  /** Where the number comes from and what it includes. */
  detail: string;
  /** Citation registry id backing the number. */
  citationId: string;
  /** When true, the reference is a training-delay setting, not measured latency. */
  absorbed?: boolean;
};

/**
 * The sourced latency figures shown alongside the timeline. Every value
 * here is published; see the citation ids.
 */
export const LATENCY_REFERENCES: LatencyReference[] = [
  {
    id: 'pi0-h100',
    label: 'π0, H100 server',
    ms: 1000 / 162.5,
    detail: 'VLA-Perf roofline: 1000/162.5 ms; BF16/FP16, 3 cameras, 10 steps, chunk 50, no network',
    citationId: 'vla-perf-2026',
  },
  {
    id: 'pi0-thor',
    label: 'π0, Jetson Thor',
    ms: 52.57,
    detail: 'VLA-Perf roofline: 19.0 inference Hz; BF16/FP16, 3 cameras, 10 steps, chunk 50, no network',
    citationId: 'vla-perf-2026',
  },
  {
    id: 'pi06-h100',
    label: 'π0.6, H100 server',
    ms: 63,
    detail: '5 denoising steps, 3 cameras, per chunk',
    citationId: 'pi06-model-card-2025',
  },
  {
    id: 'rtc-static',
    label: 'RTC mean total, non-mobile robot',
    ms: 108.76,
    detail: '±2.34 ms SD; 50 calls, RTX 4090/bfloat16, 5 steps, wired LAN',
    citationId: 'real-time-chunking-2025',
  },
  {
    id: 'rtc-mobile',
    label: 'RTC mean total, mobile robot',
    ms: 138.98,
    detail: '±6.71 ms SD; model 96.89, network 21.20, resize 11.22, other 9.67 ms',
    citationId: 'real-time-chunking-2025',
  },
  {
    id: 'pi07-tolerance',
    label: 'π0.7 training-delay setting',
    ms: 240,
    detail: 'paper: maximum 12 simulated ticks at 50 Hz, not a measured guarantee',
    citationId: 'pi07-2026',
    absorbed: true,
  },
];
