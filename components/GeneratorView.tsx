'use client';

import React, { useState, useRef } from 'react';
import {
  Sparkles,
  UploadCloud,
  Image as ImageIcon,
  Sun,
  Contrast,
  Crop as CropIcon,
  Layers,
  Download,
  CheckCircle2,
  PlusCircle,
  Edit3,
  X
} from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import ReactCrop, { type Crop, type PixelCrop } from 'react-image-crop';
import { useFirebase } from './FirebaseProvider';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function GeneratorView() {
  const { user } = useFirebase();
  const [baseImages, setBaseImages] = useState<string[]>([]);
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [stylePreset, setStylePreset] = useState('Cyberpunk Neon');
  const [generationModel, setGenerationModel] = useState('gemini-3.1-flash-image-preview');
  const [imageSize, setImageSize] = useState('1K');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  
  const [editPrompt, setEditPrompt] = useState('');
  const [editImages, setEditImages] = useState<string[]>([]);
  const [isEditing, setIsEditing] = useState(false);

  // Tool states
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [overlayImage, setOverlayImage] = useState<string | null>(null);
  const [overlayOpacity, setOverlayOpacity] = useState(100);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);
  const overlayInputRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const processFiles = async (files: FileList | null): Promise<string[]> => {
    if (!files) return [];
    const promises = Array.from(files).map(file => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
    });
    return Promise.all(promises);
  };

  const handleBaseFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const newImages = await processFiles(e.target.files);
    setBaseImages(prev => [...prev, ...newImages]);
  };

  const handleEditFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const newImages = await processFiles(e.target.files);
    setEditImages(prev => [...prev, ...newImages]);
  };

  const getProcessedImage = async (): Promise<string | null> => {
    if (!generatedImage || !imgRef.current) return null;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const image = imgRef.current;
    
    // Calculate scale between natural size and displayed size
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    // Use crop dimensions if available, otherwise use full image
    const cropX = completedCrop?.x ? completedCrop.x * scaleX : 0;
    const cropY = completedCrop?.y ? completedCrop.y * scaleY : 0;
    const cropWidth = completedCrop?.width ? completedCrop.width * scaleX : image.naturalWidth;
    const cropHeight = completedCrop?.height ? completedCrop.height * scaleY : image.naturalHeight;

    canvas.width = cropWidth;
    canvas.height = cropHeight;

    // Apply filters
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
    
    ctx.drawImage(
      image,
      cropX,
      cropY,
      cropWidth,
      cropHeight,
      0,
      0,
      cropWidth,
      cropHeight
    );

    // Draw overlay if exists
    if (overlayImage) {
      const overlay = new Image();
      overlay.src = overlayImage;
      await new Promise(resolve => { overlay.onload = resolve; });
      
      ctx.globalAlpha = overlayOpacity / 100;
      // Draw overlay scaled to fit the canvas
      ctx.drawImage(overlay, 0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1.0;
    }

    return canvas.toDataURL('image/png');
  };

  const handleEnhancePrompt = async () => {
    if (!prompt) return;
    setIsEnhancing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Based on this thumbnail idea: "${prompt}", use Google Search to find current trends, popular styles, or relevant details for this topic. Rewrite the prompt to be a highly detailed, engaging image generation prompt for a YouTube thumbnail. Return ONLY the rewritten prompt without any conversational text or quotes.`,
        config: {
          tools: [{ googleSearch: {} }],
        }
      });
      
      if (response.text) {
        setPrompt(response.text.trim());
      }
    } catch (error: any) {
      console.error("Enhance error:", error);
      alert("Failed to enhance prompt. Please try again.");
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleGenerate = async () => {
    if (!prompt && baseImages.length === 0) return;
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });
      const fullPrompt = stylePreset !== 'None' && prompt ? `${prompt}, in ${stylePreset} style` : prompt;
      
      const parts: any[] = [];
      baseImages.forEach(img => {
        parts.push({
          inlineData: {
            data: img.split(',')[1],
            mimeType: img.split(';')[0].split(':')[1],
          }
        });
      });
      
      if (fullPrompt) {
        parts.push({ text: fullPrompt });
      } else if (baseImages.length > 0) {
        parts.push({ text: 'Enhance this image' });
      }

      const response = await ai.models.generateContent({
        model: generationModel,
        contents: { parts },
        config: baseImages.length > 0 ? undefined : {
          imageConfig: {
            aspectRatio: aspectRatio,
            imageSize: imageSize,
          }
        }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          const imgData = `data:image/png;base64,${part.inlineData.data}`;
          setGeneratedImage(imgData);
          
          if (user) {
            try {
              await addDoc(collection(db, 'thumbnails'), {
                uid: user.uid,
                prompt: fullPrompt || 'Image enhancement',
                imageUrl: imgData,
                createdAt: serverTimestamp()
              });
            } catch (e) {
              console.error("Error saving to Firestore:", e);
            }
          }

          // Reset tools on new generation
          setBrightness(100);
          setContrast(100);
          setCrop(undefined);
          setCompletedCrop(undefined);
          setOverlayImage(null);
          setActiveTool(null);
          break;
        }
      }
    } catch (error: any) {
      console.error("Generation error:", error);
      alert("Failed to generate image. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEdit = async () => {
    if (!editPrompt && editImages.length === 0) return;
    if (!generatedImage) return;
    
    setIsEditing(true);
    try {
      const processedBase64 = await getProcessedImage();
      if (!processedBase64) return;

      const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });
      
      const parts: any[] = [
        {
          inlineData: {
            data: processedBase64.split(',')[1],
            mimeType: processedBase64.split(';')[0].split(':')[1],
          }
        }
      ];

      editImages.forEach(img => {
        parts.push({
          inlineData: {
            data: img.split(',')[1],
            mimeType: img.split(';')[0].split(':')[1],
          }
        });
      });

      if (editPrompt) {
        parts.push({ text: editPrompt });
      } else if (editImages.length > 0) {
        parts.push({ text: 'Apply the style or elements from the reference images to the main image.' });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-image-preview',
        contents: { parts },
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          const imgData = `data:image/png;base64,${part.inlineData.data}`;
          setGeneratedImage(imgData);
          
          if (user) {
            try {
              await addDoc(collection(db, 'thumbnails'), {
                uid: user.uid,
                prompt: editPrompt || 'Image edit',
                imageUrl: imgData,
                createdAt: serverTimestamp()
              });
            } catch (e) {
              console.error("Error saving to Firestore:", e);
            }
          }

          setEditPrompt('');
          setEditImages([]);
          // Reset tools after AI edit
          setBrightness(100);
          setContrast(100);
          setCrop(undefined);
          setCompletedCrop(undefined);
          setOverlayImage(null);
          setActiveTool(null);
          break;
        }
      }
    } catch (error: any) {
      console.error("Edit error:", error);
      alert("Failed to edit image. Please try again.");
    } finally {
      setIsEditing(false);
    }
  };

  const handleDownload = async () => {
    if (generatedImage) {
      const dataUrl = await getProcessedImage();
      if (dataUrl) {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = 'thumbnail.png';
        a.click();
      }
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 max-w-[1600px] mx-auto h-full">
      
      {/* Left Column: Create Thumbnail */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2 text-white font-semibold text-lg">
          <PlusCircle className="w-5 h-5 text-purple-400" />
          Create Thumbnail
        </div>
        
        <div className="bg-[#150a1d] border border-[#2a1b3d] rounded-2xl p-6 flex-1 flex flex-col shadow-lg">
          
          {/* Dropzone - Reduced Size & Multi-file */}
          <div 
            className="border-2 border-dashed border-[#3b2854] rounded-xl p-4 flex flex-col items-center justify-center text-center bg-[#1a1124]/50 hover:bg-[#1a1124] transition-colors cursor-pointer relative overflow-hidden group min-h-[100px]"
            onClick={() => fileInputRef.current?.click()}
          >
            {baseImages.length > 0 ? (
              <div className="flex flex-wrap gap-3 w-full z-10 justify-center">
                {baseImages.map((img, idx) => (
                  <div key={idx} className="relative w-16 h-16 rounded-lg overflow-hidden border border-white/10 shadow-sm group/img">
                    <img src={img} alt={`Base ${idx}`} className="w-full h-full object-cover" />
                    <button 
                      onClick={(e) => { e.stopPropagation(); setBaseImages(prev => prev.filter((_, i) => i !== idx)); }}
                      className="absolute top-1 right-1 p-1 bg-black/60 hover:bg-red-500 rounded text-white opacity-0 group-hover/img:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                <div className="w-16 h-16 rounded-lg border border-dashed border-purple-500/50 flex items-center justify-center text-purple-400 hover:bg-purple-500/20 transition-colors">
                  <PlusCircle className="w-5 h-5" />
                </div>
              </div>
            ) : (
              <div className="relative z-10 flex flex-col items-center py-2">
                <UploadCloud className="w-6 h-6 text-purple-400 mb-2" />
                <h3 className="text-white text-sm font-medium mb-1">Drop base images here</h3>
                <p className="text-gray-400 text-xs">or click to browse multiple files</p>
              </div>
            )}
            <input type="file" multiple ref={fileInputRef} className="hidden" accept="image/*" onChange={handleBaseFileChange} />
          </div>

          {/* Textarea */}
          <div className="mt-6 flex-1 flex flex-col">
            <label className="block text-sm font-medium text-gray-300 mb-2">Describe your thumbnail</label>
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full flex-1 min-h-[120px] bg-[#1a1124] border border-[#3b2854] rounded-xl p-4 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 resize-none transition-colors"
              placeholder="e.g. A high-energy gaming setup with neon lighting, cinematic depth of field, 4k hyperrealistic style..."
            />
          </div>

          {/* Selects */}
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Model</label>
              <div className="relative">
                <select 
                  value={generationModel}
                  onChange={(e) => setGenerationModel(e.target.value)}
                  className="w-full bg-[#1a1124] border border-[#3b2854] rounded-xl p-3.5 text-white focus:outline-none focus:border-purple-500/50 appearance-none transition-colors"
                >
                  <option value="gemini-3.1-flash-image-preview">Nano Banana 2 (Fast)</option>
                  <option value="gemini-3-pro-image-preview">Nano Banana Pro (High Quality)</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Image Size</label>
              <div className="relative">
                <select 
                  value={imageSize}
                  onChange={(e) => setImageSize(e.target.value)}
                  className="w-full bg-[#1a1124] border border-[#3b2854] rounded-xl p-3.5 text-white focus:outline-none focus:border-purple-500/50 appearance-none transition-colors"
                >
                  <option value="1K">1K (Standard)</option>
                  <option value="2K">2K (High Res)</option>
                  <option value="4K">4K (Ultra Res)</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Aspect Ratio</label>
              <div className="relative">
                <select 
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value)}
                  className="w-full bg-[#1a1124] border border-[#3b2854] rounded-xl p-3.5 text-white focus:outline-none focus:border-purple-500/50 appearance-none transition-colors"
                >
                  <option value="16:9">YouTube (16:9)</option>
                  <option value="1:1">Instagram (1:1)</option>
                  <option value="9:16">TikTok (9:16)</option>
                  <option value="4:3">Standard (4:3)</option>
                  <option value="3:4">Portrait (3:4)</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Style Preset</label>
              <div className="relative">
                <select 
                  value={stylePreset}
                  onChange={(e) => setStylePreset(e.target.value)}
                  className="w-full bg-[#1a1124] border border-[#3b2854] rounded-xl p-3.5 text-white focus:outline-none focus:border-purple-500/50 appearance-none transition-colors pl-10"
                >
                  <option value="Cyberpunk Neon">Cyberpunk Neon</option>
                  <option value="Cinematic">Cinematic</option>
                  <option value="Anime">Anime</option>
                  <option value="Minimalist">Minimalist</option>
                  <option value="3D Render">3D Render</option>
                  <option value="None">None</option>
                </select>
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <Layers className="w-4 h-4" />
                </div>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Generate Buttons */}
          <div className="flex gap-4 mt-6">
            <button 
              onClick={handleEnhancePrompt}
              disabled={isEnhancing || !prompt}
              className="flex-1 py-4 rounded-xl bg-[#1a1124] border border-[#3b2854] text-white font-semibold flex items-center justify-center gap-2 hover:bg-[#251833] transition-colors disabled:opacity-50 disabled:hover:bg-[#1a1124]"
            >
              {isEnhancing ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Sparkles className="w-5 h-5 text-purple-400" />
              )}
              {isEnhancing ? 'Enhancing...' : 'Enhance Prompt'}
            </button>
            <button 
              onClick={handleGenerate}
              disabled={isGenerating || (!prompt && baseImages.length === 0)}
              className="flex-[2] py-4 rounded-xl bg-gradient-to-r from-[#b026ff] to-[#8b26ff] text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 shadow-[0_4px_20px_rgba(176,38,255,0.3)]"
            >
              {isGenerating ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <ImageIcon className="w-5 h-5" />
              )}
              {isGenerating ? 'Generating...' : 'Generate Thumbnail'}
            </button>
          </div>
        </div>
      </div>

      {/* Right Column: Edit Thumbnail */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2 text-white font-semibold text-lg">
          <Edit3 className="w-5 h-5 text-purple-400" />
          Edit Thumbnail
        </div>
        
        <div className="bg-[#150a1d] border border-[#2a1b3d] rounded-2xl p-6 flex-1 flex flex-col shadow-lg">
          
          {/* Preview Area */}
          <div className="aspect-video bg-gradient-to-br from-[#3b1d68] to-[#221042] rounded-xl flex items-center justify-center relative overflow-hidden border border-[#3b2854] shadow-inner">
            {generatedImage ? (
              <div className="relative w-full h-full flex items-center justify-center">
                {activeTool === 'crop' ? (
                  <ReactCrop
                    crop={crop}
                    onChange={(_, percentCrop) => setCrop(percentCrop)}
                    onComplete={(c) => setCompletedCrop(c)}
                    className="max-h-full max-w-full"
                  >
                    <img 
                      ref={imgRef}
                      src={generatedImage} 
                      alt="Generated" 
                      className="max-h-full max-w-full object-contain"
                      style={{ filter: `brightness(${brightness}%) contrast(${contrast}%)` }}
                      crossOrigin="anonymous"
                    />
                  </ReactCrop>
                ) : (
                  <img 
                    ref={imgRef}
                    src={generatedImage} 
                    alt="Generated" 
                    className="max-h-full max-w-full object-contain"
                    style={{ filter: `brightness(${brightness}%) contrast(${contrast}%)` }}
                    crossOrigin="anonymous"
                  />
                )}
                
                {overlayImage && (
                  <img 
                    src={overlayImage} 
                    alt="Overlay" 
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                    style={{ opacity: overlayOpacity / 100 }}
                  />
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center text-purple-300/40">
                <ImageIcon className="w-12 h-12 mb-3 opacity-50" />
                <p className="text-sm font-medium italic">Generated preview will appear here</p>
              </div>
            )}
          </div>

          {/* Toolbar */}
          <div className="flex items-center justify-center gap-4 sm:gap-8 mt-6">
            <div onClick={() => setActiveTool(activeTool === 'brightness' ? null : 'brightness')} className={`flex flex-col items-center gap-2 cursor-pointer group ${activeTool === 'brightness' ? 'text-purple-400' : ''}`}>
              <div className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-all shadow-sm ${activeTool === 'brightness' ? 'bg-[#251833] border-purple-500' : 'bg-[#1a1124] border-[#3b2854] group-hover:border-purple-500/50 group-hover:bg-[#251833]'}`}>
                <Sun className={`w-5 h-5 ${activeTool === 'brightness' ? 'text-purple-400' : 'text-gray-400 group-hover:text-purple-300'}`} />
              </div>
              <span className="text-[9px] font-bold tracking-wider">BRIGHT</span>
            </div>
            <div onClick={() => setActiveTool(activeTool === 'contrast' ? null : 'contrast')} className={`flex flex-col items-center gap-2 cursor-pointer group ${activeTool === 'contrast' ? 'text-purple-400' : ''}`}>
              <div className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-all shadow-sm ${activeTool === 'contrast' ? 'bg-[#251833] border-purple-500' : 'bg-[#1a1124] border-[#3b2854] group-hover:border-purple-500/50 group-hover:bg-[#251833]'}`}>
                <Contrast className={`w-5 h-5 ${activeTool === 'contrast' ? 'text-purple-400' : 'text-gray-400 group-hover:text-purple-300'}`} />
              </div>
              <span className="text-[9px] font-bold tracking-wider">CONTRAST</span>
            </div>
            <div onClick={() => setActiveTool(activeTool === 'crop' ? null : 'crop')} className={`flex flex-col items-center gap-2 cursor-pointer group ${activeTool === 'crop' ? 'text-purple-400' : ''}`}>
              <div className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-all shadow-sm ${activeTool === 'crop' ? 'bg-[#251833] border-purple-500' : 'bg-[#1a1124] border-[#3b2854] group-hover:border-purple-500/50 group-hover:bg-[#251833]'}`}>
                <CropIcon className={`w-5 h-5 ${activeTool === 'crop' ? 'text-purple-400' : 'text-gray-400 group-hover:text-purple-300'}`} />
              </div>
              <span className="text-[9px] font-bold tracking-wider">CROP</span>
            </div>
            <div onClick={() => setActiveTool(activeTool === 'overlays' ? null : 'overlays')} className={`flex flex-col items-center gap-2 cursor-pointer group ${activeTool === 'overlays' ? 'text-purple-400' : ''}`}>
              <div className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-all shadow-sm ${activeTool === 'overlays' ? 'bg-[#251833] border-purple-500' : 'bg-[#1a1124] border-[#3b2854] group-hover:border-purple-500/50 group-hover:bg-[#251833]'}`}>
                <Layers className={`w-5 h-5 ${activeTool === 'overlays' ? 'text-purple-400' : 'text-gray-400 group-hover:text-purple-300'}`} />
              </div>
              <span className="text-[9px] font-bold tracking-wider">OVERLAYS</span>
            </div>
          </div>

          {/* Tool Controls */}
          {activeTool === 'brightness' && (
            <div className="mt-4 px-4 py-3 bg-[#1a1124] border border-[#3b2854] rounded-xl flex items-center gap-4">
              <Sun className="w-4 h-4 text-gray-400" />
              <input type="range" min="0" max="200" value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="flex-1 accent-purple-500" />
              <span className="text-xs text-gray-300 w-8 text-right">{brightness}%</span>
            </div>
          )}
          {activeTool === 'contrast' && (
            <div className="mt-4 px-4 py-3 bg-[#1a1124] border border-[#3b2854] rounded-xl flex items-center gap-4">
              <Contrast className="w-4 h-4 text-gray-400" />
              <input type="range" min="0" max="200" value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="flex-1 accent-purple-500" />
              <span className="text-xs text-gray-300 w-8 text-right">{contrast}%</span>
            </div>
          )}
          {activeTool === 'crop' && (
            <div className="mt-4 px-4 py-3 bg-[#1a1124] border border-[#3b2854] rounded-xl flex items-center justify-between">
              <span className="text-xs text-gray-300">Drag on the image to crop.</span>
              <button onClick={() => { setCrop(undefined); setCompletedCrop(undefined); }} className="text-xs text-red-400 hover:text-red-300">Reset Crop</button>
            </div>
          )}
          {activeTool === 'overlays' && (
            <div className="mt-4 px-4 py-3 bg-[#1a1124] border border-[#3b2854] rounded-xl flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-300">Upload an overlay image (PNG recommended)</span>
                <button onClick={() => overlayInputRef.current?.click()} className="text-xs bg-purple-500/20 text-purple-300 px-3 py-1.5 rounded-lg hover:bg-purple-500/30">Choose Image</button>
                <input type="file" ref={overlayInputRef} className="hidden" accept="image/*" onChange={async (e) => {
                  if (e.target.files?.[0]) {
                    const reader = new FileReader();
                    reader.onload = () => setOverlayImage(reader.result as string);
                    reader.readAsDataURL(e.target.files[0]);
                  }
                }} />
              </div>
              {overlayImage && (
                <div className="flex items-center gap-4">
                  <span className="text-xs text-gray-400">Opacity</span>
                  <input type="range" min="0" max="100" value={overlayOpacity} onChange={(e) => setOverlayOpacity(Number(e.target.value))} className="flex-1 accent-purple-500" />
                  <span className="text-xs text-gray-300 w-8 text-right">{overlayOpacity}%</span>
                  <button onClick={() => setOverlayImage(null)} className="text-xs text-red-400 hover:text-red-300 ml-2"><X className="w-4 h-4"/></button>
                </div>
              )}
            </div>
          )}

          {/* Edit Textarea & Reference Upload */}
          <div className="mt-6 flex-1 flex flex-col relative">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-300">What would you like to change?</label>
              <button 
                onClick={() => editFileInputRef.current?.click()}
                className="flex items-center gap-1.5 text-xs text-purple-400 hover:text-purple-300 bg-purple-500/10 hover:bg-purple-500/20 px-3 py-1.5 rounded-lg border border-purple-500/20 transition-colors"
              >
                <UploadCloud className="w-3.5 h-3.5" /> 
                Add Reference Image
              </button>
              <input type="file" multiple ref={editFileInputRef} className="hidden" accept="image/*" onChange={handleEditFileChange} />
            </div>
            
            {editImages.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {editImages.map((img, idx) => (
                  <div key={idx} className="relative w-12 h-12 rounded-lg overflow-hidden border border-white/10 shadow-sm group/img">
                    <img src={img} alt={`Edit Ref ${idx}`} className="w-full h-full object-cover" />
                    <button 
                      onClick={() => setEditImages(prev => prev.filter((_, i) => i !== idx))}
                      className="absolute top-0.5 right-0.5 p-0.5 bg-black/60 hover:bg-red-500 rounded text-white opacity-0 group-hover/img:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <textarea 
              value={editPrompt}
              onChange={(e) => setEditPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  handleEdit();
                }
              }}
              className="w-full flex-1 min-h-[100px] bg-[#1a1124] border border-[#3b2854] rounded-xl p-4 pb-8 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 resize-none transition-colors"
              placeholder="e.g. Make the text bigger, replace the background with the uploaded image..."
            />
            <div className="absolute bottom-3 right-4 text-[10px] text-gray-500 font-medium">
              Press ⌘ + Enter to apply
            </div>
          </div>

          {/* Edit Buttons */}
          <div className="grid grid-cols-2 gap-4 mt-6">
            <button 
              onClick={handleDownload}
              disabled={!generatedImage}
              className="py-4 rounded-xl bg-[#1a1124] border border-[#3b2854] text-white font-semibold flex items-center justify-center gap-2 hover:bg-[#251833] transition-colors disabled:opacity-50 disabled:hover:bg-[#1a1124]"
            >
              <Download className="w-5 h-5" />
              Download
            </button>
            <button 
              onClick={handleEdit}
              disabled={isEditing || !generatedImage || (!editPrompt && editImages.length === 0)}
              className="py-4 rounded-xl bg-gradient-to-r from-[#b026ff] to-[#8b26ff] text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 shadow-[0_4px_20px_rgba(176,38,255,0.3)]"
            >
              {isEditing ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <CheckCircle2 className="w-5 h-5" />
              )}
              {isEditing ? 'Applying...' : 'Apply Changes'}
            </button>
          </div>

        </div>
      </div>

    </div>
  );
}
