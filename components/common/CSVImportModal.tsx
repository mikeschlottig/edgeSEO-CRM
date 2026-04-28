
import React, { useState, useCallback } from 'react';
import { Modal } from './Modal';

// Papa is loaded from CDN
declare const Papa: any;

interface CSVImportModalProps<T> {
  isOpen: boolean;
  onClose: () => void;
  onImport: (data: T[]) => void;
  targetFields: (keyof T)[];
}

export const CSVImportModal = <T extends object,>({ isOpen, onClose, onImport, targetFields }: CSVImportModalProps<T>) => {
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [previewData, setPreviewData] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<Record<string, keyof T | ''>>({});
  const [error, setError] = useState<string>('');

  const resetState = useCallback(() => {
    setFile(null);
    setHeaders([]);
    setPreviewData([]);
    setMapping({});
    setError('');
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    resetState();
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== 'text/csv') {
        setError('Please upload a valid CSV file.');
        return;
      }
      setFile(selectedFile);
      Papa.parse(selectedFile, {
        header: true,
        preview: 5,
        complete: (results: any) => {
          if (results.errors.length) {
              setError(`Error parsing CSV: ${results.errors[0].message}`);
              return;
          }
          const csvHeaders = results.meta.fields || [];
          setHeaders(csvHeaders);
          setPreviewData(results.data.map((row: any) => csvHeaders.map((h: string) => row[h])));
          
          const initialMapping: Record<string, keyof T | ''> = {};
          csvHeaders.forEach((header: string) => {
              const matchedField = targetFields.find(tf => 
                  String(tf).toLowerCase().replace(/_/g, ' ') === header.toLowerCase().replace(/_/g, ' ')
              );
              initialMapping[header] = matchedField || '';
          });
          setMapping(initialMapping);
        },
      });
    }
  };

  const handleMappingChange = (header: string, field: keyof T | '') => {
    setMapping(prev => ({ ...prev, [header]: field }));
  };

  const handleImport = () => {
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results: any) => {
        const importedData = results.data.map((row: any) => {
          const newObject: Partial<T> = {};
          Object.keys(mapping).forEach(header => {
            const targetField = mapping[header];
            if (targetField && row[header] !== undefined) {
              const value = row[header];
              // Basic type conversion
              if(typeof targetField === 'string' && (targetField.includes('score') || targetField.includes('ranking') || targetField.includes('clicks'))) {
                 (newObject as any)[targetField] = parseFloat(value) || 0;
              } else if (typeof targetField === 'string' && targetField.includes('competitors')) {
                 (newObject as any)[targetField] = value.split(',').map((s: string) => s.trim());
              }
              else {
                 (newObject as any)[targetField] = value;
              }
            }
          });
          return newObject as T;
        });

        onImport(importedData);
        onClose();
        resetState();
      },
    });
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Import Prospects from CSV">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            CSV File
          </label>
          <input
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"
          />
          {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
        </div>

        {headers.length > 0 && (
          <div>
            <h4 className="font-semibold mb-2">Map CSV Columns to Fields</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-60 overflow-y-auto p-2 border rounded dark:border-slate-600">
              {headers.map(header => (
                <div key={header} className="flex items-center gap-2">
                  <span className="font-mono text-sm p-2 bg-slate-100 dark:bg-slate-700 rounded w-1/2 truncate">{header}</span>
                  <select
                    // FIX: Explicitly cast value to string to satisfy the select element's value prop type, which does not accept symbols.
                    value={String(mapping[header] || '')}
                    onChange={(e) => handleMappingChange(header, e.target.value as keyof T | '')}
                    className="w-1/2 p-2 border rounded bg-white dark:bg-dark-card dark:border-slate-600"
                  >
                    <option value="">-- Ignore --</option>
                    {targetFields.map(field => (
                      <option key={String(field)} value={String(field)}>
                        {String(field).replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <h4 className="font-semibold mt-4 mb-2">Data Preview</h4>
            <div className="overflow-x-auto border rounded dark:border-slate-600">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-700">
                  <tr>
                    {headers.map(h => <th key={h} className="p-2 text-left font-medium truncate">{h}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-600">
                  {previewData.map((row, i) => (
                    <tr key={i}>
                      {row.map((cell, j) => <td key={j} className="p-2 truncate">{cell}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="flex justify-end gap-2 pt-4">
                <button onClick={handleClose} className="px-4 py-2 rounded bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500">Cancel</button>
                <button onClick={handleImport} className="px-4 py-2 rounded bg-sky-500 text-white hover:bg-sky-600">Import Data</button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
