import React, { useState, useEffect } from 'react';
import {
  Play,
  Square,
  Download,
  Settings,
  Trash2,
  LayoutGrid,
  Table as TableIcon,
  ChevronRight,
  Database
} from 'lucide-react';
import { PRESETS } from '../utils/presets';
import type { Preset } from '../utils/presets';
import { exportToCSV } from '../utils/csv';

interface Column {
  id: string;
  name: string;
  selector: string;
}

const App: React.FC = () => {
  const [isSelecting, setIsSelecting] = useState(false);
  const [columns, setColumns] = useState<Column[]>([]);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'detector' | 'presets' | 'data'>('detector');

  const triggerExtraction = (cols: Column[]) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs: chrome.tabs.Tab[]) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, {
          type: 'EXTRACT_DATA',
          payload: { columns: cols }
        }, (response: { data: any[] }) => {
          if (response?.data) {
            setPreviewData(response.data);
          }
        });
      }
    });
  };

  useEffect(() => {
    // Listen for messages from content script
    const messageListener = (message: any) => {
      if (message.type === 'ELEMENT_SELECTED') {
        const { selector, suggestedName } = message.payload;
        const newCol: Column = {
          id: Math.random().toString(36).substr(2, 9),
          name: suggestedName || `Column ${columns.length + 1}`,
          selector
        };
        setColumns(prev => {
          const updated = [...prev, newCol];
          // Auto-trigger preview when columns change
          triggerExtraction(updated);
          return updated;
        });
      }
    };
    chrome.runtime.onMessage.addListener(messageListener);
    return () => chrome.runtime.onMessage.removeListener(messageListener);
  }, [columns, triggerExtraction]); // Added triggerExtraction to dependencies

  const toggleSelection = () => {
    const newState = !isSelecting;
    setIsSelecting(newState);

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, {
          type: newState ? 'START_SELECTION' : 'STOP_SELECTION'
        });
      }
    });
  };

  const applyPreset = (preset: Preset) => {
    const newCols = preset.columns.map(c => ({
      id: Math.random().toString(36).substr(2, 9),
      name: c.name,
      selector: c.selector
    }));
    setColumns(newCols);
    setActiveTab('detector');
    triggerExtraction(newCols);
  };

  const handleDownload = () => {
    if (previewData.length > 0) {
      exportToCSV(previewData);
    } else {
      // Mock data for demo if no data yet
      exportToCSV([{ message: "No data extracted yet. Start selecting elements on the page!" }]);
    }
  };

  return (
    <div className="w-[450px] min-h-[500px] bg-slate-900 text-white flex flex-col font-sans">
      {/* Header */}
      <header className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="bg-green-500 p-1.5 rounded-lg">
            <Database size={20} className="text-white" />
          </div>
          <h1 className="font-bold text-lg tracking-tight">Visual Grabber</h1>
        </div>
        <button className="text-white/60 hover:text-white transition-colors">
          <Settings size={20} />
        </button>
      </header>

      {/* Tabs */}
      <nav className="flex px-4 border-b border-white/10 bg-white/5">
        <button
          onClick={() => setActiveTab('detector')}
          className={`py-3 px-4 text-sm font-medium transition-colors relative ${activeTab === 'detector' ? 'text-green-500' : 'text-white/60 hover:text-white'}`}
        >
          Selector
          {activeTab === 'detector' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-green-500" />}
        </button>
        <button
          onClick={() => setActiveTab('presets')}
          className={`py-3 px-4 text-sm font-medium transition-colors relative ${activeTab === 'presets' ? 'text-green-500' : 'text-white/60 hover:text-white'}`}
        >
          Presets
          {activeTab === 'presets' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-green-500" />}
        </button>
        <button
          onClick={() => setActiveTab('data')}
          className={`py-3 px-4 text-sm font-medium transition-colors relative ${activeTab === 'data' ? 'text-green-500' : 'text-white/60 hover:text-white'}`}
        >
          Data Preview
          {activeTab === 'data' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-green-500" />}
        </button>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 max-h-[400px]">
        {activeTab === 'detector' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex flex-col items-center justify-center py-6 bg-white/5 rounded-2xl border border-white/10 border-dashed">
              <button
                onClick={toggleSelection}
                className={`flex items-center gap-2 px-8 py-3 rounded-full font-bold transition-all shadow-lg active:scale-95 ${isSelecting
                  ? 'bg-red-500 hover:bg-red-600 shadow-red-500/20'
                  : 'bg-green-500 hover:bg-green-600 shadow-green-500/20'
                  }`}
              >
                {isSelecting ? <Square size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
                {isSelecting ? 'Stop Selecting' : 'Start Selecting'}
              </button>
              <p className="text-white/40 text-xs mt-4 italic">
                {isSelecting ? 'Click elements on the page to pick data points' : 'Click to activate the visual picker on the current tab'}
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-semibold text-white/80 flex items-center gap-2">
                  <TableIcon size={16} className="text-green-500" />
                  Defined Columns ({columns.length})
                </h3>
                <button
                  onClick={() => setColumns([])}
                  className="text-[10px] uppercase tracking-wider text-white/40 hover:text-red-400 transition-colors"
                >
                  Clear All
                </button>
              </div>

              {columns.length === 0 ? (
                <div className="text-center py-8 text-white/20 text-sm">
                  No columns defined yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {columns.map((col, idx) => (
                    <div key={col.id} className="group bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl p-3 flex items-center justify-between transition-all">
                      <div className="flex flex-col">
                        <input
                          type="text"
                          value={col.name}
                          onChange={(e) => {
                            const newCols = [...columns];
                            newCols[idx].name = e.target.value;
                            setColumns(newCols);
                          }}
                          className="bg-transparent border-none p-0 text-sm font-medium focus:ring-0 w-32"
                        />
                        <span className="text-[10px] text-white/30 truncate w-48 font-mono">{col.selector}</span>
                      </div>
                      <button
                        onClick={() => setColumns(columns.filter(c => c.id !== col.id))}
                        className="text-white/20 hover:text-red-400 p-1 rounded-lg hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'presets' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
            <p className="text-xs text-white/60 px-1 mb-4">Choose a template for popular websites to auto-detect data.</p>
            <div className="grid grid-cols-1 gap-3">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => applyPreset(preset)}
                  className="group bg-white/5 hover:bg-green-500/10 border border-white/5 hover:border-green-500/30 rounded-xl p-4 flex items-center justify-between transition-all text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-white/5 group-hover:bg-green-500/20 p-2 rounded-lg transition-colors">
                      <LayoutGrid size={20} className="text-white/40 group-hover:text-green-500" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold">{preset.name}</h4>
                      <p className="text-[10px] text-white/40 mt-0.5">{preset.urlPattern || 'Works on any site'}</p>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-white/20 group-hover:text-green-500 group-hover:translate-x-1 transition-all" />
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'data' && (
          <div className="animate-in fade-in slide-in-from-left-4 duration-300">
            {previewData.length === 0 ? (
              <div className="text-center py-20">
                <div className="inline-flex items-center justify-center p-4 bg-white/5 rounded-full mb-4">
                  <Database size={32} className="text-white/10" />
                </div>
                <h3 className="text-sm font-medium text-white/60">No Data Extracted</h3>
                <p className="text-xs text-white/40 mt-2 max-w-[200px] mx-auto line-clamp-2">Start choosing elements or apply a preset to see results here.</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/10">
                    <tr>
                      {Object.keys(previewData[0] || {}).map(key => (
                        <th key={key} className="p-2 font-semibold border-b border-white/10">{key}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.slice(0, 5).map((row, i) => (
                      <tr key={i} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                        {Object.values(row).map((val: any, j) => (
                          <th key={j} className="p-2 font-normal text-white/60">{val}</th>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="p-4 border-t border-white/10 bg-white/5">
        <button
          disabled={columns.length === 0}
          onClick={handleDownload}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-white/5 disabled:text-white/20 disabled:cursor-not-allowed py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-600/20 active:scale-[0.98]"
        >
          <Download size={18} />
          Extract & Download CSV
        </button>
      </footer>
    </div>
  );
};

export default App;
