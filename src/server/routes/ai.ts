import { Router } from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import { db } from '../db.ts';
import { authMiddleware } from './auth.ts';
import type { AIAnalysisResult, WorkerProfile } from '../../types/index.ts';

export const aiRouter = Router();

// Server-side GoogleGenAI initialization
let aiClient: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  aiClient = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Fallback rule-based electrical problem analyzer
function fallbackAnalysis(description: string, categoryHint?: string): AIAnalysisResult {
  const desc = (description + ' ' + (categoryHint || '')).toLowerCase();

  let serviceCategory = 'Other';
  let priority: 'low' | 'medium' | 'high' | 'emergency' = 'medium';
  let requiredSkill = 'General';
  let possibleIssue = 'Electrical component inspection required.';
  let suggestedMaterials: string[] = ['Insulation Tape', 'Tester & Multimeter', 'Standard Screws'];
  let estimatedComplexity: 'Low' | 'Medium' | 'High' | 'Expert' = 'Medium';
  let safetyWarning = 'Ensure main breaker switch is turned off before touching any exposed wires.';
  let estimatedPriceRange = { min: 300, max: 800 };
  let diagnosticPoints = [
    'Check input voltage at terminal',
    'Inspect for burnt smell or physical charring',
    'Verify tight terminal connections',
  ];

  if (desc.includes('spark') || desc.includes('fire') || desc.includes('smoke') || desc.includes('shock') || desc.includes('blast')) {
    serviceCategory = 'Emergency';
    priority = 'emergency';
    requiredSkill = 'Emergency';
    possibleIssue = 'Critical arcing or short circuit detected. Immediate power cut required.';
    suggestedMaterials = ['Heavy Duty MCB', 'FR Grade Wires', 'RCCB / ELCB', 'Heat Shrink Sleeves'];
    estimatedComplexity = 'Expert';
    safetyWarning = 'DANGER: Turn off MAIN SWITCH immediately. Do NOT touch wet surfaces or sparking lines.';
    estimatedPriceRange = { min: 800, max: 2500 };
    diagnosticPoints = ['Isolate main breaker', 'Trace burnt conduit', 'Test line insulation resistance'];
  } else if (desc.includes('fan') || desc.includes('speed') || desc.includes('regulator') || desc.includes('humming')) {
    serviceCategory = 'Fan Repair';
    priority = 'medium';
    requiredSkill = 'Fan Repair';
    possibleIssue = 'Capacitor degradation, winding open-circuit, or damaged electronic regulator.';
    suggestedMaterials = ['2.5 mfd / 3.15 mfd Capacitor', 'Electronic Step Regulator', 'Bearing Set 6201/6202'];
    estimatedComplexity = 'Low';
    estimatedPriceRange = { min: 250, max: 600 };
    diagnosticPoints = ['Check capacitor microfarad reading', 'Check shaft rotation smoothness', 'Test regulator output'];
  } else if (desc.includes('mcb') || desc.includes('trip') || desc.includes('fuse') || desc.includes('blackout') || desc.includes('power cut')) {
    serviceCategory = 'MCB / DB';
    priority = 'high';
    requiredSkill = 'MCB / DB';
    possibleIssue = 'Earth leakage fault, circuit overload, or faulty tripping mechanism in MCB.';
    suggestedMaterials = ['Single Pole C-Curve MCB (16A/32A)', 'RCCB 30mA 40A', 'Busbar Connector'];
    estimatedComplexity = 'High';
    safetyWarning = 'Do not repeatedly reset tripping MCB without isolating the faulty sub-circuit.';
    estimatedPriceRange = { min: 500, max: 1500 };
    diagnosticPoints = ['Disconnect sub-circuits individually', 'Measure earth fault current', 'Check neutral-earth voltage'];
  } else if (desc.includes('wire') || desc.includes('wiring') || desc.includes('neutral') || desc.includes('conduit')) {
    serviceCategory = 'Wiring';
    priority = 'high';
    requiredSkill = 'Wiring';
    possibleIssue = 'Concealed wire insulation failure, rodent damage, or loose neutral terminal.';
    suggestedMaterials = ['1.5 / 2.5 / 4.0 sq.mm Copper Cable', 'PVC Conduit Pipe', 'Wire Pulling Spring'];
    estimatedComplexity = 'High';
    estimatedPriceRange = { min: 800, max: 3000 };
    diagnosticPoints = ['Continuity test across phase and neutral', 'Megger insulation resistance test'];
  } else if (desc.includes('motor') || desc.includes('starter') || desc.includes('winding') || desc.includes('phase')) {
    serviceCategory = 'Motor';
    priority = 'high';
    requiredSkill = 'Motors';
    possibleIssue = 'Single phasing, burnt run/start capacitor, or locked rotor bearing.';
    suggestedMaterials = ['Motor Starter Relay', 'Run Capacitor (36/72 mfd)', 'Overload Protection Unit'];
    estimatedComplexity = 'High';
    estimatedPriceRange = { min: 700, max: 2200 };
    diagnosticPoints = ['Measure winding resistance balance', 'Check running current with clamp meter'];
  } else if (desc.includes('pump') || desc.includes('water') || desc.includes('submersible')) {
    serviceCategory = 'Pump';
    priority = 'high';
    requiredSkill = 'Motors';
    possibleIssue = 'Control panel contractor failure, dry run sensor fault, or low voltage supply.';
    suggestedMaterials = ['Submersible Control Box', 'Start Capacitor', 'Cable Joint Kit'];
    estimatedComplexity = 'High';
    estimatedPriceRange = { min: 600, max: 1800 };
    diagnosticPoints = ['Check capacitor bank', 'Inspect starter coil voltage', 'Measure water pump insulation'];
  } else if (desc.includes('inverter') || desc.includes('battery') || desc.includes('backup') || desc.includes('ups')) {
    serviceCategory = 'Inverter';
    priority = 'medium';
    requiredSkill = 'Inverter';
    possibleIssue = 'Battery terminal sulphation, blown inverter internal fuse, or relay contact wear.';
    suggestedMaterials = ['Battery Terminal Clamps', 'Distilled Water', 'Heavy Duty Changeover Switch'];
    estimatedComplexity = 'Medium';
    estimatedPriceRange = { min: 450, max: 1200 };
    diagnosticPoints = ['Test battery specific gravity & voltage', 'Check inverter charging current & cut-off'];
  } else if (desc.includes('light') || desc.includes('bulb') || desc.includes('led') || desc.includes('tube') || desc.includes('flicker')) {
    serviceCategory = 'Light Repair';
    priority = 'low';
    requiredSkill = 'Lighting';
    possibleIssue = 'Constant current LED driver failure, loose holder contacts, or neutral return fluctuation.';
    suggestedMaterials = ['LED Driver 12W/18W/24W', 'B22/E27 Heavy Duty Holder', 'Terminal Connectors'];
    estimatedComplexity = 'Low';
    estimatedPriceRange = { min: 200, max: 500 };
    diagnosticPoints = ['Check DC output from LED driver', 'Inspect holder tension spring and wiring'];
  } else if (desc.includes('switch') || desc.includes('socket') || desc.includes('plug') || desc.includes('board')) {
    serviceCategory = 'Switch Repair';
    priority = 'low';
    requiredSkill = 'Switchgear';
    possibleIssue = 'Arc pitting on modular switch contact points or loose back terminal connection.';
    suggestedMaterials = ['Modular Switch 6A/16A', 'Modular Socket 3-Pin', 'Back Gang Box'];
    estimatedComplexity = 'Low';
    estimatedPriceRange = { min: 180, max: 450 };
    diagnosticPoints = ['Check for signs of thermal melting', 'Verify secure copper terminal clamping'];
  }

  return {
    serviceCategory,
    priority,
    requiredSkill,
    possibleIssue,
    suggestedMaterials,
    estimatedComplexity,
    safetyWarning,
    estimatedPriceRange,
    diagnosticPoints,
    timestamp: new Date().toISOString(),
  };
}

// POST /api/ai/analyze-problem
aiRouter.post('/analyze-problem', authMiddleware, async (req, res) => {
  try {
    const { description, categoryHint } = req.body;

    if (!description || typeof description !== 'string') {
      return res.status(400).json({ error: 'Description is required' });
    }

    if (!process.env.GEMINI_API_KEY || !aiClient) {
      const fallback = fallbackAnalysis(description, categoryHint);
      return res.json(fallback);
    }

    const prompt = `You are the master electrical engineering diagnosis system of VoltWork AI.
Analyze the following customer-reported electrical issue and output a structured diagnostic suggestion.

Problem Description: "${description}"
${categoryHint ? `User-Selected Category: "${categoryHint}"` : ''}

Respond with valid JSON matching this schema:
{
  "serviceCategory": "Fan Repair" | "Light Repair" | "Switch Repair" | "Socket Repair" | "Wiring" | "MCB / DB" | "Motor" | "Pump" | "Inverter" | "Appliance Electrical Issue" | "New Electrical Installation" | "Emergency" | "Other",
  "priority": "low" | "medium" | "high" | "emergency",
  "requiredSkill": "string",
  "possibleIssue": "string (clear concise technical explanation)",
  "suggestedMaterials": ["string", "string"],
  "estimatedComplexity": "Low" | "Medium" | "High" | "Expert",
  "safetyWarning": "string (specific electrical safety caution)",
  "estimatedPriceRange": { "min": number, "max": number },
  "diagnosticPoints": ["string", "string"]
}`;

    const response = await aiClient.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const text = response.text;
    if (!text) {
      return res.json(fallbackAnalysis(description, categoryHint));
    }

    const parsed = JSON.parse(text);
    return res.json({
      ...parsed,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('AI Analysis Error (falling back to rule-based engine):', error);
    const fallback = fallbackAnalysis(req.body?.description || '', req.body?.categoryHint);
    return res.json(fallback);
  }
});

// Haversine distance calculator in KM
function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

// POST /api/ai/recommend-workers (Smart worker ranking & assignment suggestion)
aiRouter.post('/recommend-workers', authMiddleware, (req, res) => {
  try {
    const { jobId, category, requiredSkill, latitude, longitude } = req.body;

    let targetJob = null;
    if (jobId) {
      targetJob = db.getJobs().find((j) => j.id === jobId);
    }

    const targetCategory = category || targetJob?.category || 'General';
    const targetSkill = requiredSkill || targetJob?.aiAnalysis?.requiredSkill || targetCategory;
    const targetLat = latitude || targetJob?.latitude || 13.0827; // Default Chennai / urban center if null
    const targetLng = longitude || targetJob?.longitude || 80.2707;

    const workers = db.getWorkers().filter((w) => w.status === 'active');
    const jobs = db.getJobs();

    if (workers.length === 0) {
      return res.json({
        recommendations: [],
        message: 'No active workers found in database. Add workers in Worker Management.',
      });
    }

    // Score workers based on skill match, availability, distance, workload, experience
    const scoredWorkers = workers.map((worker) => {
      let score = 50; // base score

      // 1. Skill Match (+30)
      const hasDirectSkill = worker.skills.some(
        (s) =>
          s.toLowerCase().includes(targetSkill.toLowerCase()) ||
          s.toLowerCase().includes(targetCategory.toLowerCase()) ||
          targetSkill.toLowerCase().includes(s.toLowerCase())
      );
      if (hasDirectSkill) {
        score += 30;
      } else if (worker.skills.includes('General') || worker.skills.length > 2) {
        score += 15;
      }

      // 2. Availability (+20 for available, 0 for on_job, -30 for busy/inactive)
      if (worker.availability === 'available') {
        score += 20;
      } else if (worker.availability === 'on_job') {
        score += 5;
      } else {
        score -= 20;
      }

      // 3. Distance calculation
      let distanceKm = 3.5;
      if (worker.currentLat && worker.currentLng && targetLat && targetLng) {
        distanceKm = getDistanceFromLatLonInKm(worker.currentLat, worker.currentLng, targetLat, targetLng);
        if (distanceKm <= 3) score += 20;
        else if (distanceKm <= 7) score += 12;
        else if (distanceKm <= 15) score += 5;
        else score -= 10;
      }

      // 4. Experience & Rating (+10)
      score += Math.min(10, (worker.experienceYears || 1) * 2);
      score += Math.round(((worker.rating || 5) - 4) * 10);

      // 5. Workload (-5 per active assigned job)
      const activeWorkerJobs = jobs.filter(
        (j) => j.assignedWorkerId === worker.id && ['ASSIGNED', 'ACCEPTED', 'ON_THE_WAY', 'REACHED', 'WORK_STARTED'].includes(j.status)
      );
      score -= activeWorkerJobs.length * 8;

      let reason = '';
      if (hasDirectSkill && worker.availability === 'available') {
        reason = `Specialized in ${targetCategory} & immediately available (~${distanceKm} km away).`;
      } else if (hasDirectSkill) {
        reason = `Matches skill requirement (${targetSkill}), currently on field.`;
      } else if (worker.availability === 'available') {
        reason = `Available nearby with ${worker.experienceYears}+ years experience.`;
      } else {
        reason = `Experienced electrician (~${distanceKm} km).`;
      }

      return {
        worker,
        score: Math.max(10, Math.min(100, score)),
        distanceKm,
        estimatedETA: Math.max(15, Math.round(distanceKm * 4 + 10)), // in minutes
        reason,
        activeJobsCount: activeWorkerJobs.length,
      };
    });

    // Sort descending by score
    scoredWorkers.sort((a, b) => b.score - a.score);

    return res.json({
      jobId,
      targetCategory,
      targetSkill,
      recommendations: scoredWorkers,
    });
  } catch (error) {
    console.error('Worker recommendation error:', error);
    return res.status(500).json({ error: 'Failed to compute worker recommendations' });
  }
});
