export interface NeuroState {
  dopamine: number; // Reward, motivation
  serotonin: number; // Mood regulation
  cortisol: number; // Stress
  glutamate: number; // Excitatory, memory
  gaba: number; // Inhibitory
  tolerance: number; // Receptor downregulation
}

export interface BrainRegion {
  id: string;
  name: string;
  description: string;
  x: number;
  y: number;
  r: number; // radius for visualization
  function: string;
  activeNeurotransmitters: string[];
}

export enum SimulationAction {
  IDLE = 'IDLE',
  ANTICIPATION = 'ANTICIPATION', // Placing bet
  WIN = 'WIN', // Reward
  LOSS = 'LOSS', // Negative outcome
  WITHDRAWAL = 'WITHDRAWAL', // Abstaining
  RANDOM_EVENT = 'RANDOM_EVENT', // New action type
}

export interface RandomEvent {
  id: string;
  title: string;
  description: string;
  type: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  effect: (state: NeuroState) => NeuroState;
  duration: number; // Visual duration in ms
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  isThinking?: boolean;
  timestamp: number;
  type?: 'text' | 'support_locations';
  locations?: SupportLocation[];
}

export interface SupportLocation {
  title: string;
  uri: string;
}

export interface HistoryPoint extends NeuroState {
  time: number;
}