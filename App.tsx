import React, { useState, useCallback } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { Infographic } from './components/Infographic';
import { AppState, GenerationState, InfographicData } from './types';
import { generateInfographicText, generateInfographicImage } from './services/geminiService';

const App: React.FC = () => {
  const [topic, setTopic] = useState<string>("Types of Atopic Dermatitis by Age");
  const [appState, setAppState] = useState<AppState>({
    topic: "",
    generationState: GenerationState.IDLE,
    data: null,
    error: null,
  });

  const handleGenerateText = useCallback(async () => {
    setAppState(prev => ({ ...prev, generationState: GenerationState.LOADING_TEXT, error: null }));
    
    try {
      const data = await generateInfographicText(topic);
      setAppState(prev => ({
        ...prev,
        data,
        generationState: GenerationState.READY_FOR_IMAGES
      }));
    } catch (error) {
      setAppState(prev => ({
        ...prev,
        generationState: GenerationState.IDLE,
        error: "Failed to generate text content. Please try again."
      }));
    }
  }, [topic]);

  const handleGenerateSingleImage = useCallback(async (rowId: string, prompt: string) => {
    if (!appState.data) return;

    // Set row to loading
    setAppState(prev => {
        if (!prev.data) return prev;
        const newRows = prev.data.rows.map(row => 
            row.id === rowId ? { ...row, isGeneratingImage: true } : row
        );
        return { ...prev, data: { ...prev.data, rows: newRows } };
    });

    try {
        const imageUrl = await generateInfographicImage(prompt);
        
        // Set image url
        setAppState(prev => {
            if (!prev.data) return prev;
            const newRows = prev.data.rows.map(row => 
                row.id === rowId ? { ...row, generatedImageUrl: imageUrl, isGeneratingImage: false } : row
            );
            return { ...prev, data: { ...prev.data, rows: newRows } };
        });

    } catch (e) {
        console.error(e);
        // Reset loading state on error
        setAppState(prev => {
            if (!prev.data) return prev;
            const newRows = prev.data.rows.map(row => 
                row.id === rowId ? { ...row, isGeneratingImage: false } : row
            );
            return { ...prev, data: { ...prev.data, rows: newRows } };
        });
    }
  }, [appState.data]);

  const handleGenerateAllImages = useCallback(async () => {
    if (!appState.data) return;
    
    setAppState(prev => ({ ...prev, generationState: GenerationState.GENERATING_IMAGES }));
    
    // Process strictly sequentially to avoid rate limits and allow user to see progress
    const rowsToGenerate = appState.data.rows.filter(r => !r.generatedImageUrl);
    
    for (const row of rowsToGenerate) {
         await handleGenerateSingleImage(row.id, row.visualPrompt);
    }

    setAppState(prev => ({ ...prev, generationState: GenerationState.IDLE }));

  }, [appState.data, handleGenerateSingleImage]);


  return (
    <div className="flex flex-col lg:flex-row min-h-screen text-derma-text">
      
      <ControlPanel 
        topic={topic}
        setTopic={setTopic}
        onGenerateText={handleGenerateText}
        onGenerateAllImages={handleGenerateAllImages}
        generationState={appState.generationState}
      />

      <main className="flex-1 overflow-y-auto p-4 lg:p-8">
        
        {appState.error && (
            <div className="bg-red-900/30 border-l-4 border-red-500 p-4 mb-8 mx-auto max-w-4xl backdrop-blur-sm rounded-r-lg">
                <p className="text-red-200 font-bold">{appState.error}</p>
            </div>
        )}

        {!appState.data && !appState.error && (
          <div className="h-full flex flex-col items-center justify-center opacity-30">
             <div className="w-24 h-24 mb-6 rounded-full border-4 border-teal-500/20 flex items-center justify-center">
                <svg className="w-10 h-10 text-teal-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
             </div>
            <p className="text-xl font-display text-teal-100 font-bold tracking-widest uppercase">Start by generating a layout</p>
          </div>
        )}

        {appState.data && (
            <Infographic 
                data={appState.data} 
                onGenerateSingleImage={handleGenerateSingleImage}
            />
        )}
      </main>
    </div>
  );
};

export default App;