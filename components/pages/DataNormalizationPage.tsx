import React, { useState, useRef } from 'react';
import type { DirectoryListing } from '../../types';
import { DatabaseIcon, UploadIcon, PlayIcon, CheckIcon, CpuIcon, AlertCircleIcon } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

// We map generic base properties out of the schema to focus on the business data
const targetSchema = `
interface DirectoryListing {
  search_term: string;
  position: number;
  url: string;
  title: string;
  description: string;
  rating: number;
  rating_count: string | number;
  date: string;
  page_number: number;
}
`;

interface DataNormalizationPageProps {
  directoryListings: DirectoryListing[];
  onImportListings: (listings: any[]) => void;
}

export const DataNormalizationPage: React.FC<DataNormalizationPageProps> = ({ onImportListings }) => {
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [parsedRawData, setParsedRawData] = useState<any>(null);
  
  const [mappingCode, setMappingCode] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  
  const [normalizedPreview, setNormalizedPreview] = useState<any[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setError(null);
    setNormalizedPreview(null);
    setMappingCode('');
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
         const content = event.target?.result as string;
         setFileContent(content);
         if (file.name.endsWith('.json')) {
             const parsed = JSON.parse(content);
             setParsedRawData(parsed);
             // Automatically trigger generation
             requestAnimationFrame(() => {
                 generateMappingLogic(parsed);
             });
         } else {
             setError("Currently only JSON is supported for auto-normalization.");
         }
      } catch (err: any) {
         setError("Failed to parse file: " + err.message);
      }
    };
    reader.readAsText(file);
  };

  const generateMappingLogic = async (dataToParse: any) => {
    if (!dataToParse) return;
    setIsGenerating(true);
    setError(null);
    
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
           throw new Error("Gemini API key is not configured.");
        }
        const ai = new GoogleGenAI({ apiKey });

        // Grab sample data for the prompt
        let sampleData = dataToParse;
        if (Array.isArray(dataToParse) && dataToParse.length > 2) {
            sampleData = dataToParse.slice(0, 2);
        }

        const prompt = `
You are an expert data engineer. I have an array of JSON objects (or a single object) that I need to transform into a flat array of 'DirectoryListing' objects.

Target Schema:
${targetSchema}

Source Data Sample:
${JSON.stringify(sampleData, null, 2)}

Task:
Write a JavaScript function body that takes a single variable data (which holds the full parsed Source Data) and returns the flat array of objects matching the Target Schema. 
Do not include the function(data) { or } wrapper, ONLY the code inside the function.
Also, do not use markdown code blocks in your response, just the raw code text. If you must use markdown, I will strip it, but prefer not to.
If the source data has a nested array (like 'results') for each item, map over the outer array, then map over the inner array, and flatten the result (e.g. data.flatMap(...)).
Handle missing properties gracefully with fallback values (null or undefined or '').

Example response:
return data.flatMap(page => 
  page.results.map(result => ({
    search_term: page.search_term,
    position: result.position,
    url: result.url,
    title: result.title,
    description: result.description,
    rating: result.rating,
    rating_count: result.rating_count,
    date: result.date,
    page_number: page.page_number
  }))
);
`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.1
            }
        });

        let code = response.text || '';
        // Clean up markdown if any
        code = code.replace(/^```(javascript|js)?|```$/gm, '').trim();
        
        setMappingCode(code);
        testMappingCode(code, dataToParse);

    } catch (err: any) {
        setError("AI Mapping Error: " + err.message);
    } finally {
        setIsGenerating(false);
    }
  };

  const testMappingCode = (code: string, data: any) => {
      try {
          // eslint-disable-next-line no-new-func
          const transformFn = new Function('data', code);
          const result = transformFn(data);
          if (!Array.isArray(result)) {
              throw new Error("Transformed result is not an array.");
          }
          setNormalizedPreview(result.slice(0, 5));
          setError(null);
      } catch(err: any) {
          setError("Mapping Code Error: " + err.message);
          setNormalizedPreview(null);
      }
  };

  const handleApplyMapping = () => {
    try {
        // eslint-disable-next-line no-new-func
        const transformFn = new Function('data', mappingCode);
        const fullNormalizedData = transformFn(parsedRawData);
        onImportListings(fullNormalizedData);
        alert(`Successfully imported ${fullNormalizedData.length} records!`);
        // Reset
        setFileContent(null);
        setFileName('');
        setParsedRawData(null);
        setMappingCode('');
        setNormalizedPreview(null);
    } catch(err: any) {
        setError("Failed to import: " + err.message);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <DatabaseIcon className="w-8 h-8 text-sky-500" /> Data Normalization & Import
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Upload raw data files and let AI automatically parse and map them to your schema.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Upload & Setup */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-slate-200 dark:border-dark-border p-6">
            <h2 className="text-xl font-semibold mb-4 text-slate-800 dark:text-white flex items-center gap-2">
              <UploadIcon className="w-5 h-5 text-sky-500"/> 1. Upload Source File
            </h2>
            
            <div 
              className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg p-8 text-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept=".json"
                className="hidden" 
              />
              <UploadIcon className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <p className="text-slate-700 dark:text-slate-300 font-medium">Click to select JSON file</p>
              <p className="text-slate-500 text-sm mt-1">{fileName || "No file selected"}</p>
            </div>
          </div>

          <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-slate-200 dark:border-dark-border p-6">
             <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                  <CpuIcon className="w-5 h-5 text-sky-500"/> 2. AI Auto-Mapper
                </h2>
                <button
                   onClick={() => generateMappingLogic(parsedRawData)}
                   disabled={!parsedRawData || isGenerating}
                   className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-4 py-2 rounded shadow disabled:opacity-50 transition-colors"
                >
                   {isGenerating ? 'Analyzing...' : 'Generate Auto-Map'}
                </button>
             </div>
             <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
               The AI will analyze the shape of your provided JSON and generate JavaScript transformation code to convert it into the correct format.
             </p>
             
             <div className="relative">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Generated Transformation Logic (Editable)
                </label>
                <textarea 
                  className="w-full h-48 p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded font-mono text-sm dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  value={mappingCode}
                  onChange={(e) => {
                      setMappingCode(e.target.value);
                      testMappingCode(e.target.value, parsedRawData);
                  }}
                  placeholder="return data.map(item => ({ ... }));"
                />
             </div>
          </div>
        </div>

        {/* Right Column: Preview & Execute */}
        <div className="space-y-6">
           <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-slate-200 dark:border-dark-border p-6 h-full flex flex-col">
              <h2 className="text-xl font-semibold mb-4 text-slate-800 dark:text-white flex items-center gap-2">
                <PlayIcon className="w-5 h-5 text-sky-500"/> 3. Preview & Import
              </h2>
              
              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-md flex items-start gap-3 mb-4">
                    <AlertCircleIcon className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                        <p className="font-medium">Error</p>
                        <p className="text-sm whitespace-pre-wrap">{error}</p>
                    </div>
                </div>
              )}

              <div className="flex-grow bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-4 overflow-auto min-h-[300px]">
                  {!normalizedPreview && !error && (
                      <div className="h-full flex items-center justify-center text-slate-500">
                          Configure mapping to see preview here
                      </div>
                  )}
                  {normalizedPreview && (
                      <div>
                          <p className="text-sm text-slate-500 mb-3">Previewing first 5 normalized records:</p>
                          <pre className="text-xs font-mono text-slate-700 dark:text-slate-300 w-full overflow-x-auto">
                              {JSON.stringify(normalizedPreview, null, 2)}
                          </pre>
                      </div>
                  )}
              </div>

              <button
                 onClick={handleApplyMapping}
                 disabled={!normalizedPreview || error !== null}
                 className="mt-6 w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-3 rounded-lg shadow font-medium disabled:opacity-50 transition-colors"
              >
                 <CheckIcon className="w-5 h-5" /> Import Data
              </button>
           </div>
        </div>
        
      </div>
    </div>
  );
};
