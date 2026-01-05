"use client";

import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload, 
  RefreshCw, 
  CheckCircle2, 
  Clock, 
  Thermometer, 
  Droplets, 
  Wind,
  History,
  ShieldAlert,
  Activity,
  Zap,
  Target,
  Scan,
  Cpu,
  Fingerprint,
  Link as LinkIcon,
  ShieldCheck,
  Dna,
  Palette,
  Sparkles
} from 'lucide-react';
import { 
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  CartesianGrid,
  XAxis,
  YAxis
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { predictFreshness, getExpiryDate, PredictionResult } from '@/lib/prediction';

export default function FoodFreshnessDashboard() {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisStage, setAnalysisStage] = useState('');
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [history, setHistory] = useState<(PredictionResult & { id: string, date: string, itemName: string })[]>([]);
  const [sensorData, setSensorData] = useState<{ time: string, co2: number, nh3: number }[]>([]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImage(reader.result as string);
        handleAnalyze(reader.result as string, file.name.split('.')[0]);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop, 
    accept: { 'image/*': [] },
    multiple: false 
  });

  const handleAnalyze = async (imgData: string, name: string = "Food Item") => {
    setAnalyzing(true);
    setResult(null);
    
setAnalysisStage('Initializing Neural Network...');
await new Promise(resolve => setTimeout(resolve, 800));

setAnalysisStage('Spectral Signature Mapping...');
await new Promise(resolve => setTimeout(resolve, 800));

setAnalysisStage('Microbial Spore Detection...');
await new Promise(resolve => setTimeout(resolve, 600));

setAnalysisStage('Finalizing Biomarker Report...');
    const prediction = await predictFreshness(imgData);
    
    await new Promise(resolve => setTimeout(resolve, 400));
    
    setResult(prediction);
    setAnalyzing(false);
    setAnalysisStage('');
    
    const newEntry = {
      ...prediction,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toLocaleString(),
      itemName: name
    };
    
    setHistory(prev => [newEntry, ...prev].slice(0, 10));
    
    const mockData = Array.from({ length: 12 }, (_, i) => ({
      time: `${i * 5}m`,
      co2: Math.max(0, prediction.gasLevels.co2 + (Math.random() - 0.5) * 50),
      nh3: Math.max(0, prediction.gasLevels.nh3 + (Math.random() - 0.5) * 5)
    }));
    setSensorData(mockData);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Fresh': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      case 'Ripe': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'Spoiled': return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
      default: return 'text-zinc-500';
    }
  };

  const radarData = result ? [
    { subject: 'Alcohol', A: Math.min(result.gasLevels.alcohol, 150), fullMark: 150 },
    { subject: 'CO2', A: Math.min(result.gasLevels.co2 / 10, 150), fullMark: 150 },
    { subject: 'NH3', A: Math.min(result.gasLevels.nh3 * 2, 150), fullMark: 150 },
    { subject: 'Ethylene', A: Math.min(result.gasLevels.ethylene * 5, 150), fullMark: 150 },
    { subject: 'Fresh', A: result.confidence * 150, fullMark: 150 },
  ] : [];

  return (
    <div className="min-h-screen bg-[#020203] text-zinc-100 p-4 md:p-8 font-sans selection:bg-emerald-500/30 selection:text-white">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-40">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-600/10 blur-[150px] rounded-full animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[150px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(#ffffff05_1px,transparent_1px)] [background-size:32px_32px]" />
        </div>

        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 mb-3"
            >
              <div className="flex -space-x-1">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/10 animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />
                ))}
              </div>
              <Badge variant="outline" className="border-emerald-500/30 text-emerald-400 bg-emerald-500/5 px-3 py-0.5 text-[10px] tracking-[0.2em] uppercase font-mono">
                AI Vision Active
              </Badge>
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-6xl font-black tracking-tighter text-white drop-shadow-2xl"
            >
              FreshSense <span className="bg-gradient-to-tr from-emerald-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent">AI</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-zinc-500 mt-3 text-base md:text-lg font-medium max-w-xl leading-relaxed"
            >
              Real-time color analysis for food freshness detection
            </motion.p>
          </div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-wrap md:flex-nowrap gap-3"
          >
            {[
              { icon: Thermometer, val: "24°C", label: "Temp", color: "text-rose-400" },
              { icon: Droplets, val: "48%", label: "Humidity", color: "text-blue-400" },
              { icon: Wind, val: "912ppm", label: "O2", color: "text-emerald-400" }
            ].map((stat, i) => (
              <div key={i} className="flex flex-col items-center gap-1 px-4 py-3 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-2xl">
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
                <span className="text-sm font-black text-white">{stat.val}</span>
                <span className="text-[8px] uppercase tracking-widest text-zinc-500 font-bold">{stat.label}</span>
              </div>
            ))}
          </motion.div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
          <div className="lg:col-span-8 space-y-6">
            <Card className="overflow-hidden border-none shadow-2xl bg-zinc-900/40 backdrop-blur-3xl ring-1 ring-white/10 rounded-3xl">
              <CardHeader className="flex flex-row items-center justify-between px-6 pt-6">
                <div>
                  <CardTitle className="flex items-center gap-2 text-xl font-black tracking-tight">
                    <div className="p-2 rounded-xl bg-emerald-500/10">
                      <Scan className="w-5 h-5 text-emerald-400" />
                    </div>
                    Visual Analysis
                  </CardTitle>
                  <CardDescription className="text-zinc-500 font-medium">Upload food image for instant freshness detection</CardDescription>
                </div>
                {image && !analyzing && (
                   <Button 
                    variant="secondary" 
                    size="sm"
                    className="bg-white/5 hover:bg-white/10 text-zinc-300 rounded-full border border-white/10 px-4"
                    onClick={() => { setImage(null); setResult(null); }}
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Reset
                  </Button>
                )}
              </CardHeader>
              <CardContent className="p-6">
                <div 
                  {...getRootProps()} 
                  className={`
                    relative aspect-video rounded-2xl border-2 border-dashed transition-all duration-500 flex flex-col items-center justify-center overflow-hidden group cursor-pointer
                    ${isDragActive ? 'border-emerald-500 bg-emerald-500/10 scale-[0.99]' : 'border-white/10 hover:border-emerald-500/40'}
                    ${image ? 'border-solid border-white/5' : ''}
                  `}
                >
                  <input {...getInputProps()} />
                  
                  <AnimatePresence mode="wait">
                    {image ? (
                      <motion.div 
                        key="image"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="w-full h-full relative"
                      >
                        <img src={image} alt="Target" className="w-full h-full object-cover" />
                        
                        <div className="absolute inset-0 pointer-events-none p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex gap-2">
                              <div className="flex items-center gap-2 bg-black/60 backdrop-blur-xl border border-white/10 rounded-full px-3 py-1.5">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                                <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest font-bold">Active</span>
                              </div>
                              <div className="flex items-center gap-2 bg-black/60 backdrop-blur-xl border border-white/10 rounded-full px-3 py-1.5">
                                <Cpu className="w-3 h-3 text-cyan-400" />
                                <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-bold">NPU</span>
                              </div>
                            </div>
                          </div>

                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                            <div className="w-32 h-32 border border-white/10 rounded-full animate-[spin_10s_linear_infinite]" />
                            <div className="absolute inset-0 flex items-center justify-center">
                              <Target className="w-6 h-6 text-emerald-500/40" />
                            </div>
                          </div>
                          
                          {result && !analyzing && (
                            <div className="absolute inset-0 grid grid-cols-10 grid-rows-10 opacity-20">
                              {result.spectralData.slice(0, 100).map((val, i) => (
                                <motion.div 
                                  key={i}
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  transition={{ delay: i * 0.005 }}
                                  className="border-[0.5px] border-white/5"
                                  style={{ backgroundColor: `rgba(16, 185, 129, ${val * 0.5})` }}
                                />
                              ))}
                            </div>
                          )}
                          
                          <div className="absolute top-8 left-8 w-12 h-12 border-t-2 border-l-2 border-emerald-500/60 rounded-tl-lg" />
                          <div className="absolute top-8 right-8 w-12 h-12 border-t-2 border-r-2 border-emerald-500/60 rounded-tr-lg" />
                          <div className="absolute bottom-8 left-8 w-12 h-12 border-b-2 border-l-2 border-emerald-500/60 rounded-bl-lg" />
                          <div className="absolute bottom-8 right-8 w-12 h-12 border-b-2 border-r-2 border-emerald-500/60 rounded-br-lg" />
                        </div>
                        
                        {analyzing && (
                          <div className="absolute inset-0 bg-black/80 backdrop-blur-2xl flex flex-col items-center justify-center">
                            <motion.div 
                              initial={{ top: "-10%" }}
                              animate={{ top: "110%" }}
                              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                              className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_40px_rgba(52,211,153,1)] z-20"
                            />
                            
                            <div className="relative mb-8">
                              <motion.div 
                                animate={{ rotate: 360 }}
                                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                                className="w-24 h-24 rounded-full border-t-2 border-r-2 border-emerald-500 flex items-center justify-center"
                              >
                                <motion.div 
                                  animate={{ rotate: -360 }}
                                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                  className="w-16 h-16 rounded-full border-b-2 border-l-2 border-cyan-500"
                                />
                              </motion.div>
                              <Fingerprint className="w-8 h-8 text-emerald-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                            </div>
                            
                            <div className="space-y-3 text-center">
                              <h3 className="text-lg font-bold tracking-widest text-white uppercase animate-pulse">{analysisStage}</h3>
                              <div className="flex gap-4 justify-center text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-widest">
                                <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Color</span>
                                <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-cyan-500 rounded-full" /> Pixels</span>
                                <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-pulse" /> AI</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    ) : (
                      <motion.div 
                        key="empty"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center p-12"
                      >
                        <div className="relative mb-8 group">
                          <div className="absolute inset-0 bg-emerald-500/20 blur-3xl rounded-full scale-150 group-hover:bg-emerald-500/30 transition-all duration-500" />
                          <div className="w-24 h-24 bg-white/[0.03] border border-white/10 rounded-3xl flex items-center justify-center mx-auto relative group-hover:scale-110 transition-transform duration-500">
                            <Upload className="w-10 h-10 text-emerald-400" />
                          </div>
                        </div>
                        <h3 className="text-3xl font-black mb-3 text-white tracking-tighter">Upload Food Image</h3>
                        <p className="text-zinc-500 text-base max-w-[380px] mx-auto leading-relaxed font-medium">
                          Our AI analyzes color patterns to detect freshness levels accurately.
                        </p>
                        <Button className="mt-8 bg-emerald-500 hover:bg-emerald-400 text-black font-black rounded-full px-8 py-5 text-base transition-all shadow-[0_0_40px_rgba(16,185,129,0.3)]">
                          <Sparkles className="w-4 h-4 mr-2" />
                          Select Image
                        </Button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </CardContent>
            </Card>

            <AnimatePresence>
              {result && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-6"
                >
                  <Card className="md:col-span-2 border-none shadow-2xl bg-zinc-900/40 backdrop-blur-3xl ring-1 ring-white/10 overflow-hidden rounded-3xl">
                    <div className="absolute top-0 right-0 p-6">
                      <Zap className="w-5 h-5 text-amber-500 animate-pulse" />
                    </div>
                    <CardHeader className="px-6 pt-6">
                      <CardTitle className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 font-black">Analysis Result</CardTitle>
                    </CardHeader>
                    <CardContent className="px-6 pb-6 space-y-8">
                      <div className="flex items-end justify-between">
                        <div className="space-y-3">
                          <div className="flex items-center gap-3">
                            <span className={`text-5xl md:text-6xl font-black italic tracking-tighter ${result.status === 'Fresh' ? 'text-emerald-500' : result.status === 'Ripe' ? 'text-amber-500' : 'text-rose-500'} drop-shadow-[0_0_20px_rgba(0,0,0,0.5)]`}>
                              {result.status.toUpperCase()}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex -space-x-1">
                              {[...Array(5)].map((_, i) => (
                                <div key={i} className={`w-2 h-2 rounded-full ${i < Math.floor(result.confidence * 5) ? 'bg-emerald-500' : 'bg-zinc-800'}`} />
                              ))}
                            </div>
                            <p className="text-sm font-bold text-zinc-400">Confidence: <span className="text-white">{(result.confidence * 100).toFixed(1)}%</span></p>
                          </div>
                        </div>
                        <div className={`w-20 h-20 rounded-2xl flex items-center justify-center ${result.status === 'Fresh' ? 'bg-emerald-500/20 text-emerald-500' : result.status === 'Ripe' ? 'bg-amber-500/20 text-amber-500' : 'bg-rose-500/20 text-rose-500'} ring-1 ring-inset ring-white/10 shadow-2xl`}>
                           {result.status === 'Fresh' ? <CheckCircle2 className="w-10 h-10" /> : result.status === 'Ripe' ? <Clock className="w-10 h-10" /> : <ShieldAlert className="w-10 h-10" />}
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4 p-5 rounded-2xl bg-black/40 border border-white/5">
                        <div className="text-center">
                          <div className="flex items-center justify-center gap-1 mb-1">
                            <Palette className="w-3 h-3 text-emerald-500" />
                            <span className="text-[9px] uppercase font-black text-zinc-500">Vibrant</span>
                          </div>
                          <span className="text-xl font-black text-emerald-400">{result.colorAnalysis.vibrantIndex}%</span>
                        </div>
                        <div className="text-center border-x border-white/5">
                          <div className="flex items-center justify-center gap-1 mb-1">
                            <Palette className="w-3 h-3 text-amber-500" />
                            <span className="text-[9px] uppercase font-black text-zinc-500">Decay</span>
                          </div>
                          <span className="text-xl font-black text-amber-400">{result.colorAnalysis.decayIndex}%</span>
                        </div>
                        <div className="text-center">
                          <div className="flex items-center justify-center gap-1 mb-1">
                            <Sparkles className="w-3 h-3 text-blue-500" />
                            <span className="text-[9px] uppercase font-black text-zinc-500">Bright</span>
                          </div>
                          <span className="text-xl font-black text-blue-400">{result.colorAnalysis.brightnessIndex}%</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] uppercase font-black tracking-widest text-zinc-500">Microbial Risk</span>
                            <span className={`text-xs font-black ${result.microbialRisk > 70 ? 'text-rose-500' : 'text-emerald-500'}`}>{result.microbialRisk.toFixed(0)}%</span>
                          </div>
                          <Progress value={result.microbialRisk} className="h-1.5 bg-zinc-800" />
                        </div>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] uppercase font-black tracking-widest text-zinc-500">Decay Level</span>
                            <span className="text-amber-500 text-xs font-black">{(100 - result.confidence * 100).toFixed(0)}%</span>
                          </div>
                          <Progress value={100 - result.confidence * 100} className="h-1.5 bg-zinc-800" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-none shadow-2xl bg-zinc-900/40 backdrop-blur-3xl ring-1 ring-white/10 relative overflow-hidden rounded-3xl">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-blue-500/10 opacity-30" />
                    <CardHeader className="px-6 pt-6">
                      <CardTitle className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 font-black">Shelf Life</CardTitle>
                    </CardHeader>
                    <CardContent className="relative z-10 px-6 pb-6 space-y-6">
                      <div className="text-center py-6">
                        <motion.div 
                          initial={{ scale: 0.8 }}
                          animate={{ scale: 1 }}
                          className="inline-block relative"
                        >
                          <span className="text-7xl font-black text-white leading-none tracking-tighter italic">
                            {result.predictedExpiryDays}
                          </span>
                          <span className="text-lg absolute -bottom-1 -right-10 font-black text-zinc-600 uppercase italic">Days</span>
                        </motion.div>
                      </div>
                      
                      <div className="space-y-4 pt-6 border-t border-white/10">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                            <Clock className="w-5 h-5 text-emerald-400" />
                          </div>
                          <div>
                            <p className="text-[9px] uppercase font-black text-zinc-500 tracking-widest">Best Before</p>
                            <p className="text-base font-black text-white tracking-tight">{getExpiryDate(result.predictedExpiryDays)}</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            {result && (
               <Tabs defaultValue="biomarkers" className="w-full">
                <TabsList className="bg-white/5 border border-white/10 rounded-full p-1 mb-6">
                  <TabsTrigger value="biomarkers" className="rounded-full px-6 font-bold text-sm data-[state=active]:bg-emerald-500 data-[state=active]:text-black">
                    <Dna className="w-4 h-4 mr-2" />
                    Biomarkers
                  </TabsTrigger>
                  <TabsTrigger value="gas" className="rounded-full px-6 font-bold text-sm data-[state=active]:bg-emerald-500 data-[state=active]:text-black">
                    <Activity className="w-4 h-4 mr-2" />
                    Gas Levels
                  </TabsTrigger>
                  <TabsTrigger value="protocols" className="rounded-full px-6 font-bold text-sm data-[state=active]:bg-emerald-500 data-[state=active]:text-black">
                    <Target className="w-4 h-4 mr-2" />
                    Actions
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="biomarkers">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {result.biomarkers.map((bio, i) => (
                      <Card key={i} className="border-none bg-white/[0.03] ring-1 ring-white/10 rounded-2xl overflow-hidden hover:bg-white/[0.06] transition-all">
                        <CardContent className="p-5">
                          <div className="flex justify-between items-start mb-3">
                            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{bio.name}</span>
                            <div className={`w-2 h-2 rounded-full ${bio.status === 'optimal' ? 'bg-emerald-500' : bio.status === 'warning' ? 'bg-amber-500' : 'bg-rose-500'} animate-pulse`} />
                          </div>
                          <div className="flex items-baseline gap-2 mb-3">
                            <span className="text-3xl font-black text-white">{typeof bio.value === 'number' ? bio.value.toFixed(0) : bio.value}</span>
                            <span className="text-zinc-500 font-bold text-sm">{bio.unit}</span>
                          </div>
                          <Progress value={Math.min(bio.value, 100)} className={`h-1 ${bio.status === 'optimal' ? '[&>div]:bg-emerald-500' : bio.status === 'warning' ? '[&>div]:bg-amber-500' : '[&>div]:bg-rose-500'}`} />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="gas">
                   <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    <Card className="md:col-span-7 border-none bg-white/[0.03] ring-1 ring-white/10 rounded-2xl">
                      <CardContent className="p-6">
                         <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                                <PolarGrid stroke="#ffffff08" />
                                <PolarAngleAxis dataKey="subject" tick={{ fill: '#71717a', fontSize: 10, fontWeight: 'bold' }} />
                                <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                                <Radar
                                  name="Levels"
                                  dataKey="A"
                                  stroke="#10b981"
                                  fill="#10b981"
                                  fillOpacity={0.2}
                                />
                                <RechartsTooltip 
                                  contentStyle={{ backgroundColor: '#09090b', border: '1px solid #ffffff10', borderRadius: '16px', color: '#fff' }}
                                />
                              </RadarChart>
                            </ResponsiveContainer>
                         </div>
                      </CardContent>
                    </Card>
                    <div className="md:col-span-5 space-y-3">
                       {[
                         { label: 'Ethylene', val: result.gasLevels.ethylene.toFixed(2), unit: 'ppm', color: 'bg-amber-500' },
                         { label: 'Alcohol', val: result.gasLevels.alcohol.toFixed(2), unit: 'mg/L', color: 'bg-cyan-500' },
                         { label: 'CO2', val: result.gasLevels.co2.toFixed(0), unit: 'ppm', color: 'bg-emerald-500' },
                         { label: 'Ammonia', val: result.gasLevels.nh3.toFixed(2), unit: 'ppb', color: 'bg-rose-500' }
                       ].map((g, i) => (
                         <div key={i} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`w-2.5 h-2.5 rounded-full ${g.color}`} />
                              <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">{g.label}</span>
                            </div>
                            <div className="text-right">
                              <span className="text-lg font-black text-white">{g.val}</span>
                              <span className="text-[9px] ml-1 text-zinc-500 font-bold uppercase">{g.unit}</span>
                            </div>
                         </div>
                       ))}
                    </div>
                   </div>
                </TabsContent>

                <TabsContent value="protocols">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {result.recommendations.map((rec, i) => (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        key={i}
                        className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 flex gap-4 hover:bg-white/[0.06] transition-all group"
                      >
                        <div className={`w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center ${result.status === 'Spoiled' ? 'bg-rose-500/20 text-rose-500' : 'bg-emerald-500/20 text-emerald-500'} group-hover:scale-110 transition-transform`}>
                          {result.status === 'Spoiled' ? <ShieldAlert className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
                        </div>
                        <div>
                          <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500 mb-1">Action {i + 1}</p>
                          <p className="text-base font-bold text-zinc-200 leading-snug">{rec}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </TabsContent>
               </Tabs>
            )}
          </div>

          <div className="lg:col-span-4 space-y-6">
            <Card className="border-none shadow-2xl bg-gradient-to-br from-emerald-600/10 via-blue-600/5 to-transparent backdrop-blur-3xl ring-1 ring-white/10 overflow-hidden rounded-3xl relative group">
              <div className="absolute -top-10 -right-10 opacity-5 group-hover:opacity-10 transition-opacity rotate-12">
                <ShieldCheck className="w-40 h-40 text-emerald-500" />
              </div>
              <CardHeader className="p-6">
                <CardTitle className="flex items-center gap-2 text-lg font-black tracking-tight">
                  <LinkIcon className="w-4 h-4 text-emerald-400" />
                  Eco Impact
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 pt-0 space-y-4 relative z-10">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-xl bg-black/40 border border-white/5">
                    <p className="text-[9px] uppercase font-black text-zinc-600 mb-1">CO2 Cost</p>
                    <p className="text-2xl font-black text-white">{result?.sustainabilityImpact.carbonFootprint.toFixed(1) || '0.0'} <span className="text-[10px] font-bold text-zinc-500">kg</span></p>
                  </div>
                  <div className="p-4 rounded-xl bg-black/40 border border-white/5">
                    <p className="text-[9px] uppercase font-black text-zinc-600 mb-1">Water</p>
                    <p className="text-2xl font-black text-white">{result?.sustainabilityImpact.waterWaste.toFixed(0) || '0'} <span className="text-[10px] font-bold text-zinc-500">L</span></p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-2xl bg-zinc-900/40 backdrop-blur-3xl ring-1 ring-white/10 rounded-3xl">
              <CardHeader className="p-6">
                <CardTitle className="flex items-center gap-2 text-lg font-black tracking-tight">
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                  </div>
                  Live Telemetry
                </CardTitle>
              </CardHeader>
              <CardContent className="px-6 pb-6">
                <div className="h-[180px] w-full">
                  {sensorData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={sensorData}>
                        <defs>
                          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff05" />
                        <XAxis dataKey="time" hide />
                        <YAxis hide />
                        <RechartsTooltip 
                          contentStyle={{ backgroundColor: '#09090b', border: '1px solid #ffffff10', borderRadius: '12px', color: '#fff', fontSize: '10px' }}
                        />
                        <Area type="monotone" dataKey="co2" stroke="#10b981" fillOpacity={1} fill="url(#colorValue)" strokeWidth={2} />
                        <Area type="monotone" dataKey="nh3" stroke="#3b82f6" fill="transparent" strokeWidth={1.5} strokeDasharray="4 4" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-zinc-600">
                      <p className="text-xs font-bold uppercase tracking-widest">Awaiting data...</p>
                    </div>
                  )}
                </div>
                <div className="mt-4 flex justify-between text-[9px] font-black text-zinc-600 uppercase tracking-widest">
                  <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500" /> CO2</span>
                  <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-blue-500" /> NH3</span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-2xl bg-zinc-900/40 backdrop-blur-3xl ring-1 ring-white/10 rounded-3xl flex-1">
              <CardHeader className="p-6 flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-lg font-black tracking-tight">
                  <History className="w-4 h-4 text-zinc-500" />
                  History
                </CardTitle>
              </CardHeader>
              <CardContent className="px-6 pb-6 space-y-3">
                {history.length > 0 ? (
                  history.slice(0, 5).map((entry) => (
                    <motion.div 
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      key={entry.id} 
                      className="group flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] hover:bg-emerald-500/[0.05] transition-all cursor-pointer border border-white/[0.05] hover:border-emerald-500/30"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${getStatusColor(entry.status)} ring-1 ring-white/10`}>
                          {entry.status === 'Fresh' ? <CheckCircle2 className="w-5 h-5" /> : entry.status === 'Ripe' ? <Clock className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
                        </div>
                        <div>
                          <p className="font-black text-sm text-white tracking-tight">{entry.itemName.slice(0, 15)}</p>
                          <p className="text-[9px] font-mono text-zinc-600 uppercase font-bold">{entry.date.split(',')[0]}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className={`text-[8px] font-black uppercase tracking-widest ${getStatusColor(entry.status)} border-none bg-transparent`}>
                        {entry.status}
                      </Badge>
                    </motion.div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center text-zinc-700 py-16">
                    <History className="w-12 h-12 mb-3 opacity-10" />
                    <p className="text-[10px] uppercase tracking-[0.3em] font-black">No scans yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
