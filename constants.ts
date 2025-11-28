
import { BrainRegion, NeuroState, RandomEvent } from './types';

export const INITIAL_NEURO_STATE: NeuroState = {
  dopamine: 50,
  serotonin: 50,
  cortisol: 20,
  glutamate: 40,
  gaba: 50,
  tolerance: 0,
};

// Simplified coordinate system for a side-view brain SVG (viewBox 0 0 800 600)
export const BRAIN_REGIONS: BrainRegion[] = [
  {
    id: 'pfc',
    name: 'Prefrontal Cortex',
    description: 'Decision making, impulse control. Weakens during addiction cycle.',
    x: 200,
    y: 200,
    r: 60,
    function: 'Executive Control',
    activeNeurotransmitters: ['glutamate', 'dopamine'],
  },
  {
    id: 'striatum',
    name: 'Ventral Striatum / Nucleus Accumbens',
    description: 'The reward center. Flooded with dopamine during anticipation and wins.',
    x: 400,
    y: 350,
    r: 50,
    function: 'Reward Processing',
    activeNeurotransmitters: ['dopamine', 'gaba'],
  },
  {
    id: 'vta',
    name: 'Ventral Tegmental Area (VTA)',
    description: 'Origin of dopamine pathways. Activates the reward system.',
    x: 450,
    y: 420,
    r: 40,
    function: 'Dopamine Production',
    activeNeurotransmitters: ['dopamine'],
  },
  {
    id: 'amygdala',
    name: 'Amygdala',
    description: 'Emotional processing. Activates stress (cortisol) during losses or withdrawal.',
    x: 430,
    y: 380,
    r: 35,
    function: 'Emotion & Stress',
    activeNeurotransmitters: ['cortisol', 'glutamate'],
  },
  {
    id: 'hippocampus',
    name: 'Hippocampus',
    description: 'Memory formation. Remembers the "win" context vividy.',
    x: 480,
    y: 330,
    r: 40,
    function: 'Memory',
    activeNeurotransmitters: ['glutamate'],
  },
];

export const MODEL_FLASH = 'gemini-2.5-flash';
export const MODEL_THINKING = 'gemini-3-pro-preview';

export const RANDOM_EVENTS: RandomEvent[] = [
  {
    id: 'stress_trigger',
    title: 'Unexpected Bill Arrives',
    description: 'Financial stress triggers the Amygdala. Cortisol spikes, reducing impulse control.',
    type: 'NEGATIVE',
    duration: 5000,
    effect: (state) => ({
      ...state,
      cortisol: Math.min(state.cortisol + 35, 100),
      serotonin: Math.max(state.serotonin - 15, 10),
      glutamate: state.glutamate + 10, // Agitation
    }),
  },
  {
    id: 'social_pressure',
    title: 'Friend Sends Casino Invite',
    description: 'Social cue triggers the Striatum. Sudden craving spike.',
    type: 'NEGATIVE',
    duration: 5000,
    effect: (state) => ({
      ...state,
      dopamine: Math.min(state.dopamine + 25, 100), // Anticipatory dopamine
      glutamate: state.glutamate + 20, // Craving/Salience
    }),
  },
  {
    id: 'moment_clarity',
    title: 'Moment of Clarity',
    description: 'Prefrontal Cortex briefly regains control. Urges subside.',
    type: 'POSITIVE',
    duration: 6000,
    effect: (state) => ({
      ...state,
      dopamine: Math.max(state.dopamine - 20, 30),
      glutamate: Math.max(state.glutamate - 15, 30),
      gaba: Math.min(state.gaba + 10, 80), // Calming
    }),
  },
  {
    id: 'insomnia',
    title: 'Sleepless Night',
    description: 'Lack of sleep depletes serotonin and increases baseline stress.',
    type: 'NEGATIVE',
    duration: 5000,
    effect: (state) => ({
      ...state,
      cortisol: state.cortisol + 20,
      serotonin: Math.max(state.serotonin - 20, 5),
    }),
  },
  {
    id: 'mindfulness',
    title: 'Deep Breathing Exercise',
    description: 'Activated parasympathetic nervous system. Lowers stress.',
    type: 'POSITIVE',
    duration: 5000,
    effect: (state) => ({
      ...state,
      cortisol: Math.max(state.cortisol - 25, 10),
      gaba: state.gaba + 15,
    }),
  },
];
