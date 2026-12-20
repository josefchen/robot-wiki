import { readingTimes } from '@/lib/measured-reading-times';
import { getModule } from '@/data/modules';
import type { ModuleRegistryEntry } from '@/data/modules';
import type { AcquisitionCluster } from '@/lib/seo';

export interface LearningPath {
  id: Exclude<AcquisitionCluster, 'utility'>;
  title: string;
  hub: string;
  entries: readonly ModuleRegistryEntry[];
  example: { question: string; href: string };
  minutes: number | null;
}

const DEFINITIONS = [
  {
    id: 'robot-learning-vla',
    title: 'Robot learning and VLA',
    hub: '/manipulation/',
    example: {
      question: 'Why do two arms at the same joint angles reach different points?',
      href: '/manipulation/action-spaces/#joint-actions-are-simple-but-tied-to-one-robot',
    },
    keys: [
      'manipulation/robot-learning-roadmap',
      'data-hardware/datasets',
      'manipulation/bc-foundations',
      'manipulation/action-spaces',
      'manipulation/diffusion-policy',
      'manipulation/vla-models',
      'data-hardware/evaluation-crisis',
      'data-hardware/industrial-deployment',
    ],
  },
  {
    id: 'classical-robotics',
    title: 'Classical robotics foundations',
    hub: '/classical/',
    example: {
      question: 'Where does the hand land after two 90° turns in opposite directions?',
      href: '/classical/kinematics/#how-do-you-calculate-the-hand-position',
    },
    keys: [
      'classical/kinematics',
      'classical/calibration',
      'classical/perception',
      'classical/state-estimation',
      'classical/motion-planning',
      'classical/control',
      'classical/ros2-for-ml-engineers',
    ],
  },
  {
    id: 'world-models',
    title: 'World models for robotics',
    hub: '/world-models/',
    example: {
      question: 'Can a simulator rank policies correctly and still get every score wrong?',
      href: '/world-models/evaluation/#level-4-policy-ranking',
    },
    keys: [
      'world-models/taxonomy',
      'world-models/model-based-robot-learning',
      'world-models/latent-dynamics',
      'world-models/jepa',
      'world-models/generative-video',
      'world-models/generative-sim',
      'world-models/evaluation',
      'world-models/world-models-vs-simulators',
    ],
  },
] as const;

export function learningPaths(): readonly LearningPath[] {
  const times = readingTimes();
  return DEFINITIONS.map((definition) => {
    const entries = definition.keys.map((key) => {
      const [domain, slug] = key.split('/');
      const entry = getModule(domain, slug);
      if (!entry || entry.status !== 'published') {
        throw new Error(`learning path ${definition.id} references ${key}`);
      }
      return entry;
    });
    // Only give a total when every chapter has a measured reading time.
    const minutes = definition.keys.every(key => times[key]?.minutes)
      ? definition.keys.reduce((total, key) => total + times[key].minutes, 0)
      : null;
    return { ...definition, entries, minutes };
  });
}
