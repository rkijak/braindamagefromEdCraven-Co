import { GoogleGenAI, Type } from "@google/genai";
import { MODEL_FLASH, MODEL_THINKING } from "../constants";
import { NeuroState, SimulationAction } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

let lastCallTime = 0;
const MIN_CALL_INTERVAL = 3500; // Force 3.5s delay between automated calls to respect rate limits

// Analyze the current brain state quickly (Flash)
export const analyzeBrainState = async (
  state: NeuroState,
  action: SimulationAction,
  history: string
): Promise<string> => {
  const now = Date.now();
  if (now - lastCallTime < MIN_CALL_INTERVAL) {
    // Return a skipped message without hitting the API
    return "Neural signals firing rapidly. Analysis pending stabilization...";
  }
  
  lastCallTime = now;

  const prompt = `
    You are a neuroscientist analyzing a simulation of a gambling addict's brain.
    Current Action: ${action}
    Current Biological State:
    - Dopamine: ${state.dopamine.toFixed(1)} (Reward/Motivation)
    - Serotonin: ${state.serotonin.toFixed(1)} (Mood/Stabilizer - Low levels indicate depression/irritability)
    - Cortisol: ${state.cortisol.toFixed(1)} (Stress)
    - Glutamate: ${state.glutamate.toFixed(1)} (Excitatory - High levels indicate ANXIETY, restlessness, and craving)
    - Tolerance: ${(state.tolerance * 100).toFixed(1)}%
    
    Recent Context: ${history}

    Provide a concise (2 sentences max) clinical observation. Focus on the interplay between Dopamine (craving) and Glutamate (anxiety) or Serotonin (mood crash), especially if in Withdrawal or Loss states.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FLASH,
      contents: prompt,
    });
    return response.text || "Analysis unavailable.";
  } catch (error: any) {
    // Specific handling for Rate Limits
    if (error.status === 429 || (error.message && error.message.includes('429'))) {
      console.warn("Gemini Rate Limit Hit (429). Throttling.");
      return "Cortex overloaded (Quota Exceeded). Analysis temporarily paused.";
    }
    
    // Handle Server/Network Errors (500, RPC, XHR)
    if (error.status === 500 || error.code === 500 || (error.message && (error.message.includes('xhr error') || error.message.includes('Rpc failed')))) {
      console.warn("Gemini Service Unavailable (Transient):", error.message);
      return "Neural analysis momentarily unavailable (Signal Interference).";
    }

    console.error("Gemini Flash Error:", error);
    return "Neural link interrupted. Retrying connection...";
  }
};

// Explain the interaction between DA, Cortisol, and Glutamate specifically
export const explainNeuroInteraction = async (state: NeuroState): Promise<string> => {
  const prompt = `
    Analyze the specific interaction between these three neurotransmitters in a gambling addiction context:
    1. Dopamine: ${state.dopamine.toFixed(0)} (Reward System)
    2. Cortisol: ${state.cortisol.toFixed(0)} (Stress System)
    3. Glutamate: ${state.glutamate.toFixed(0)} (Salience/Memory/Anxiety)

    Explain the current "loop" in 1-2 short sentences. 
    Examples: 
    - "High Cortisol is suppressing Dopamine, leading to anhedonia."
    - "Dopamine surge is reinforcing Glutamate pathways, strengthening the addiction memory."
    - "High Glutamate and Cortisol are creating a stress-induced craving loop."
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FLASH,
      contents: prompt,
    });
    return response.text || "Interaction data unavailable.";
  } catch (error) {
    return "Analyzing pathway interactions...";
  }
};

// Deep thinking analysis for complex user queries (Pro + Thinking)
export const getDeepThinkingAnalysis = async (
  query: string,
  state: NeuroState
): Promise<string> => {
  const context = `
    Current Simulation State:
    - Dopamine: ${state.dopamine}
    - Serotonin: ${state.serotonin}
    - Cortisol: ${state.cortisol}
    - Glutamate: ${state.glutamate}
    - Tolerance: ${state.tolerance}
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_THINKING,
      contents: `
        Context: ${context}
        User Question: ${query}
        
        Explain the underlying neurobiology deeply. Connect the simulation numbers to real physiological processes like synaptic plasticity, receptor downregulation (tolerance), allostatic load, or glutamate-driven craving (anxiety).
      `,
      config: {
        thinkingConfig: { thinkingBudget: 32768 },
      },
    });
    return response.text || "Deep analysis failed.";
  } catch (error: any) {
    if (error.status === 429 || (error.message && error.message.includes('429'))) {
        return "Deep thought processing limit reached. Please wait a moment.";
    }
    if (error.status === 500 || error.code === 500 || (error.message && (error.message.includes('xhr error') || error.message.includes('Rpc failed')))) {
        return "Deep analytical cortex currently unresponsive. Please try again later.";
    }
    console.error("Gemini Thinking Error:", error);
    return "The deep analytical cortex is currently overloaded. Please try again.";
  }
};

// Find support resources using Maps Grounding
export const findSupportResources = async (
  locationContext: string
): Promise<{ text: string; locations: any[] }> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_FLASH,
      contents: `Find gambling addiction support groups, therapists, or treatment centers near ${locationContext}.`,
      config: {
        tools: [{ googleMaps: {} }],
      },
    });

    const text = response.text || "No specific locations found.";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    const locations = chunks
      .map((chunk: any) => chunk.maps)
      .filter((mapData: any) => mapData && mapData.uri && mapData.title);

    return { text, locations };
  } catch (error: any) {
    console.error("Gemini Maps Error:", error);
    if (error.status === 429) {
        return { text: "Search quota exceeded. Please try again later.", locations: [] };
    }
    if (error.status === 500 || error.code === 500 || (error.message && error.message.includes('xhr error'))) {
        return { text: "Map services temporarily unavailable.", locations: [] };
    }
    return { text: "Unable to retrieve map data at this time.", locations: [] };
  }
};