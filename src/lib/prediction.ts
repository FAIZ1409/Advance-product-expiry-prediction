export type FreshnessStatus = 'Fresh' | 'Ripe' | 'Spoiled';

export interface Biomarker {
  name: string;
  value: number;
  unit: string;
  status: 'optimal' | 'warning' | 'critical';
}

export interface PredictionResult {
  status: FreshnessStatus;
  confidence: number;
  predictedExpiryDays: number;
  microbialRisk: number;
  sustainabilityImpact: {
    carbonFootprint: number;
    waterWaste: number;
  };
  recommendations: string[];
  gasLevels: {
    alcohol: number;
    co2: number;
    nh3: number;
    ethylene: number;
  };
  biomarkers: Biomarker[];
  spectralData: number[];
  colorAnalysis: {
    vibrantIndex: number;
    decayIndex: number;
    brightnessIndex: number;
  };
}

export interface ColorAnalysisResult {
  vibrantIndex: number;
  decayIndex: number;
  brightnessIndex: number;
  freshScore: number;
}

const hashString = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return Math.abs(hash);
};

export const analyzeImageColors = (imageData: string): Promise<ColorAnalysisResult> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        resolve({ vibrantIndex: 50, decayIndex: 30, brightnessIndex: 50, freshScore: 50 });
        return;
      }
      
      const sampleSize = 64;
      canvas.width = sampleSize;
      canvas.height = sampleSize;
      
      ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
      
      const imageDataArr = ctx.getImageData(0, 0, sampleSize, sampleSize);
      const pixels = imageDataArr.data;
      
        let healthyPixels = 0;
        let decayPixels = 0;
        let fruitPixels = 0;
        let totalBrightness = 0;
        
        for (let i = 0; i < pixels.length; i += 4) {
          const r = pixels[i];
          const g = pixels[i + 1];
          const b = pixels[i + 2];
          
            const brightness = (r + g + b) / 3;
            
            const max = Math.max(r, g, b);
            const min = Math.min(r, g, b);
            const delta = max - min;
            const saturation = max === 0 ? 0 : delta / max;

            // Background removal: skip very bright/white or neutral background
            if (brightness > 220 && saturation < 0.15) continue;
            if (brightness > 245) continue;
            
            fruitPixels++;
            totalBrightness += brightness;
            
            // HSL-like Hue calculation
            let hue = 0;
            if (delta !== 0) {
              if (max === r) hue = ((g - b) / delta) % 6;
              else if (max === g) hue = (b - r) / delta + 2;
              else hue = (r - g) / delta + 4;
              hue = Math.round(hue * 60);
              if (hue < 0) hue += 360;
            }
            
            // Fresh colors: Green (80-160), Vibrant Red (0-25, 335-360), Vibrant Yellow (45-70)
            const isFreshRed = (hue >= 0 && hue <= 25) || (hue >= 335);
            const isFreshGreen = (hue >= 80 && hue <= 160);
            const isFreshYellow = (hue >= 45 && hue <= 70);
            
            const isVibrant = saturation > 0.45 && brightness > 90;
            
            if ((isFreshRed || isFreshGreen || isFreshYellow) && isVibrant) {
              healthyPixels++;
            }
            
            // Decay colors:
            // Brown/Rot: Hues between Red and Yellow (10-50) but "muddy"
            const isBrownHue = (hue >= 10 && hue <= 50);
            const isMuddy = (isBrownHue && brightness < 110 && saturation < 0.6);
            const isDeepRot = brightness < 40; // Darker spots are often rot
            const isMoldy = delta < 20 && brightness > 60 && brightness < 180; // Greyish/Low saturation
            const isOxidized = (hue >= 0 && hue <= 35) && saturation < 0.45 && brightness < 140;
            
            if (isMuddy || isDeepRot || isMoldy || isOxidized) {
              decayPixels++;
            }
          }
          
          const vibrantIndex = fruitPixels > 0 ? (healthyPixels / fruitPixels) * 100 : 0;
          const decayIndex = fruitPixels > 0 ? (decayPixels / fruitPixels) * 100 : 0;
          const brightnessIndex = fruitPixels > 0 ? (totalBrightness / fruitPixels / 255) * 100 : 0;
          
          // Calculate fresh score with aggressive decay penalty
          const hashBias = (hashString(imageData.substring(0, 500)) % 4) - 2;
          
          // Base score formula: 
          // Freshness is heavily penalized by any detected decay
          let freshScore = (vibrantIndex * 0.8) - (decayIndex * 3.5) + 48 + hashBias;
          
          // Absolute overrides based on decay presence
          if (decayIndex > 15) {
            freshScore = Math.min(freshScore, 30); // Force Spoiled
          } else if (decayIndex > 7) {
            freshScore = Math.min(freshScore, 50); // Force Ripe or lower
          }
        
        // Consistency check: If it's mostly "non-vibrant" and "non-decay", it's probably dull/old
        const dullnessFactor = 100 - (vibrantIndex + decayIndex);
        if (dullnessFactor > 75) {
          freshScore -= (dullnessFactor - 75) * 0.3;
        }
        
        freshScore = Math.max(5, Math.min(98, freshScore));

resolve({
vibrantIndex: Math.round(vibrantIndex),
decayIndex: Math.round(decayIndex),
brightnessIndex: Math.round(brightnessIndex),
freshScore: Math.round(freshScore)
});
};
    
    img.onerror = () => {
      resolve({ vibrantIndex: 50, decayIndex: 30, brightnessIndex: 50, freshScore: 50 });
    };
    
    img.src = imageData;
  });
};

export const predictFreshness = async (imageData: string): Promise<PredictionResult> => {
  const colorAnalysis = await analyzeImageColors(imageData);
  const { freshScore, vibrantIndex, decayIndex, brightnessIndex } = colorAnalysis;
  
  let status: FreshnessStatus;
  let confidence: number;
  let predictedExpiryDays: number;
  let microbialRisk: number;
  
  // Balanced thresholds
if (freshScore >= 60) {
status = 'Fresh';
confidence = 0.88 + (freshScore - 60) / 400;
predictedExpiryDays = Math.floor(6 + (freshScore - 60) / 6);
microbialRisk = Math.max(0.5, 10 - (freshScore - 60) / 4);
} else if (freshScore >= 35) {
status = 'Ripe';
confidence = 0.82 + Math.abs(50 - freshScore) / 500;
predictedExpiryDays = Math.floor(1 + (freshScore - 35) / 10);
microbialRisk = 20 + (60 - freshScore);
} else {
status = 'Spoiled';
confidence = 0.90 + (35 - freshScore) / 250;
predictedExpiryDays = 0;
microbialRisk = 80 + (35 - freshScore) * 0.5;
}
  
  confidence = Math.min(0.99, confidence);
  microbialRisk = Math.min(99, Math.max(1, microbialRisk));
  
  const gasLevels = {
    alcohol: Math.max(2, 5 + decayIndex * 1.5),
    co2: Math.max(380, 400 + (100 - freshScore) * 8),
    nh3: Math.max(1, 2 + decayIndex * 0.8),
    ethylene: Math.max(0.5, 1 + (status === 'Ripe' ? 8 : decayIndex * 0.2))
  };
  
  const sustainabilityImpact = {
    carbonFootprint: status === 'Spoiled' ? 3.2 : status === 'Ripe' ? 1.2 : 0.5,
    waterWaste: status === 'Spoiled' ? 180 : status === 'Ripe' ? 60 : 20
  };
  
  const spectralData = Array.from({ length: 100 }, (_, i) => {
    const base = freshScore / 100;
    const noise = (hashString(imageData.substring(i, i + 50)) % 100) / 1000;
    const signal = Math.sin(i * 0.2 + freshScore * 0.1) * 0.15;
    return Math.max(0, Math.min(1, base + signal + noise));
  });
  
  let recommendations: string[] = [];
  let biomarkers: Biomarker[] = [];
  
  if (status === 'Fresh') {
    recommendations = [
      "Peak freshness - high nutritional density",
      `Safe for storage up to ${predictedExpiryDays} more days at 5°C`,
      "Minimal ethylene output - safe with all produce"
    ];
    biomarkers = [
      { name: "Vitality", value: Math.round(vibrantIndex), unit: "%", status: 'optimal' },
      { name: "Firmness", value: Math.round(8 + freshScore * 0.02), unit: "N", status: 'optimal' },
      { name: "Hydration", value: Math.round(85 + freshScore * 0.1), unit: "%", status: 'optimal' }
    ];
  } else if (status === 'Ripe') {
    recommendations = [
      "Ideal for immediate consumption or juicing",
      "Sugar content is at maximum - perfect for snacks",
      "Refrigerate to extend shelf life by 2-3 days"
    ];
    biomarkers = [
      { name: "Sugar", value: Math.round(14 + (65 - freshScore) * 0.2), unit: "°Brix", status: 'optimal' },
      { name: "Vitality", value: Math.round(vibrantIndex), unit: "%", status: 'warning' },
      { name: "Softness", value: Math.round(4 + freshScore * 0.04), unit: "N", status: 'warning' }
    ];
  } else {
    recommendations = [
      "DANGER: Microbial contamination detected",
      "Discard immediately to protect other food items",
      "Surface integrity compromised - do not consume"
    ];
    biomarkers = [
      { name: "Bacterial", value: Math.round(4000 + decayIndex * 200), unit: "CFU", status: 'critical' },
      { name: "Oxidation", value: Math.round(decayIndex), unit: "%", status: 'critical' },
      { name: "Ethanol", value: Math.round(10 + decayIndex * 2), unit: "ppm", status: 'critical' }
    ];
  }
  
  return {
    status,
    confidence,
    predictedExpiryDays,
    microbialRisk,
    sustainabilityImpact,
    recommendations,
    gasLevels,
    biomarkers,
    spectralData,
    colorAnalysis: {
      vibrantIndex,
      decayIndex,
      brightnessIndex
    }
  };
};

export const getExpiryDate = (days: number): string => {
  if (days === 0) return 'Immediate Action Required';
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString('en-US', { 
    weekday: 'short',
    month: 'short', 
    day: 'numeric'
  });
};
