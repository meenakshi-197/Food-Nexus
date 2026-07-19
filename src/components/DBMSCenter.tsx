import React, { useState, useEffect } from 'react';
import { Database, FileCode, Network, Terminal, Copy, Check, Play, BookOpen, Layers, HelpCircle, Table, ArrowRight, Download } from 'lucide-react';
import { CodeFile } from '../types';

export default function DBMSCenter() {
  const [activeTab, setActiveTab] = useState<'erd' | 'normalization' | 'sql' | 'code' | 'xampp'>('sql');
  const [codeFiles, setCodeFiles] = useState<CodeFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<CodeFile | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  
  // SQL Playground State
  const [sqlQuery, setSqlQuery] = useState('SELECT * FROM vw_available_donations;');
  const [sqlResult, setSqlResult] = useState<{ columns: string[]; rows: any[][] } | null>(null);
  const [sqlError, setSqlError] = useState<string | null>(null);
  const [executing, setExecuting] = useState(false);

  useEffect(() => {
    // Fetch generated PHP/SQL code files from Express backend
    fetch('/api/code-files')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setCodeFiles(data);
          const sqlFile = data.find(f => f.name.endsWith('.sql'));
          setSelectedFile(sqlFile || data[0] || null);
        }
      })
      .catch(err => console.error('Error fetching code files:', err));
  }, []);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const executeQuery = (queryText = sqlQuery) => {
    setExecuting(true);
    setSqlError(null);
    setSqlResult(null);

    fetch('/api/sql-playground', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: queryText })
    })
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          setSqlError(data.error);
        } else {
          setSqlResult(data);
        }
      })
      .catch(() => setSqlError('Network error executing simulated query'))
      .finally(() => setExecuting(false));
  };

  const sqlPresets = [
    { label: 'View All Donors', sql: 'SELECT * FROM donor;' },
    { label: 'View All Receivers', sql: 'SELECT * FROM receiver;' },
    { label: 'View Available Food (View)', sql: 'SELECT * FROM vw_available_donations;' },
    { label: 'Total Postings by Category (Group By)', sql: 'SELECT category, COUNT(*) FROM food_donation GROUP BY category;' },
    { label: 'Review Requests logs (Joins)', sql: 'SELECT * FROM vw_request_history;' },
    { label: 'Donation Status Count', sql: 'SELECT status, COUNT(*) FROM food_donation GROUP BY status;' }
  ];

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen py-10 px-4 md:px-8 font-sans">
      <div className="max-w-7xl mx-auto">
        
        {/* Banner Section */}
        <div className="mb-10 text-center md:text-start border-b border-slate-800 pb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-2 inline-block">
                Academic Capstone Showcase
              </span>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white flex items-center justify-center md:justify-start gap-3">
                <Database className="text-emerald-400 w-9 h-9" />
                DBMS Capstone Workspace
              </h1>
              <p className="text-slate-400 mt-2 text-sm md:text-base max-w-2xl">
                Explore the complete MySQL schemas, entity relationship structures, 3NF normalization metrics, and copy or download the fully validated PHP/MySQL source code files.
              </p>
            </div>
            <div className="flex justify-center">
              <a 
                href="/foodnexus-php-mysql/foodnexus_db.sql" 
                download 
                className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/10 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Export Complete SQL Schema
              </a>
            </div>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4 mb-8">
          <button 
            onClick={() => setActiveTab('sql')} 
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${activeTab === 'sql' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/15' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'}`}
          >
            <Terminal className="w-4 h-4" /> SQL Playground Terminal
          </button>
          <button 
            onClick={() => setActiveTab('erd')} 
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${activeTab === 'erd' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/15' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'}`}
          >
            <Network className="w-4 h-4" /> ER Diagram Schema
          </button>
          <button 
            onClick={() => setActiveTab('normalization')} 
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${activeTab === 'normalization' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/15' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'}`}
          >
            <Layers className="w-4 h-4" /> 3NF Normalization
          </button>
          <button 
            onClick={() => setActiveTab('code')} 
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${activeTab === 'code' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/15' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'}`}
          >
            <FileCode className="w-4 h-4" /> PHP/MySQL Code Explorer
          </button>
          <button 
            onClick={() => setActiveTab('xampp')} 
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${activeTab === 'xampp' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/15' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'}`}
          >
            <BookOpen className="w-4 h-4" /> XAMPP Run Instructions
          </button>
        </div>

        {/* Tab 1: SQL Playground */}
        {activeTab === 'sql' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Presets Sidebar */}
            <div className="lg:col-span-4 bento-card-dark">
              <h3 className="text-md font-bold mb-3 text-green-400 flex items-center gap-2">
                <Table className="w-4 h-4" /> Prepared Capstone Queries
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Click any of the queries designed for the capstone evaluation to automatically populate the editor terminal and test real-time DBMS response parameters.
              </p>
              <div className="space-y-2">
                {sqlPresets.map((preset, idx) => (
                  <button 
                    key={idx}
                    onClick={() => {
                      setSqlQuery(preset.sql);
                      executeQuery(preset.sql);
                    }}
                    className="w-full text-left p-3 rounded-lg bg-slate-900 hover:bg-slate-750 border border-slate-700/60 transition-all text-xs text-slate-300 hover:text-white hover:border-emerald-500/40"
                  >
                    <div className="font-semibold text-emerald-400 mb-1 flex items-center justify-between">
                      {preset.label}
                      <Play className="w-2.5 h-2.5 text-slate-500" />
                    </div>
                    <code className="text-[11px] block text-slate-400 truncate bg-black/30 p-1.5 rounded">{preset.sql}</code>
                  </button>
                ))}
              </div>
            </div>

            {/* Terminal Panel */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-2xl">
                {/* Header terminal controls */}
                <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex items-center justify-between">
                  <div className="flex gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-rose-500/80"></span>
                    <span className="w-3 h-3 rounded-full bg-amber-500/80"></span>
                    <span className="w-3 h-3 rounded-full bg-emerald-500/80"></span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 tracking-wider">MYSQL PLAYGROUND (SANDBOX ENGINE)</span>
                  <button 
                    onClick={() => executeQuery()}
                    disabled={executing}
                    className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-700 text-slate-950 font-semibold px-3 py-1 rounded text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-current" /> {executing ? 'Executing...' : 'Run Query'}
                  </button>
                </div>
                {/* Query Input Box */}
                <div className="p-4 bg-slate-950">
                  <textarea 
                    value={sqlQuery}
                    onChange={(e) => setSqlQuery(e.target.value)}
                    className="w-full h-32 bg-transparent text-slate-200 font-mono text-sm border-0 focus:ring-0 p-0 resize-none outline-none"
                    placeholder="Enter SQL Query (e.g., SELECT * FROM donor;)"
                  />
                </div>
              </div>

              {/* Query Results Console */}
              <div className="bg-slate-950 rounded-xl border border-slate-800 p-5 overflow-hidden">
                <h4 className="text-xs font-mono tracking-wider text-slate-500 uppercase mb-4">Execution Output</h4>
                
                {sqlError && (
                  <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-lg text-sm font-mono">
                    ⚠️ {sqlError}
                  </div>
                )}

                {!sqlError && !sqlResult && !executing && (
                  <p className="text-sm text-slate-500 font-mono">Run a query to display output logs here...</p>
                )}

                {executing && (
                  <div className="flex items-center gap-2 text-sm text-emerald-400 font-mono py-4">
                    <span className="animate-pulse">●</span> Compiling query AST... executing relational joins...
                  </div>
                )}

                {!executing && sqlResult && (
                  <div className="space-y-4">
                    <div className="flex justify-between text-xs text-emerald-400 font-mono">
                      <span>Status: Query completed successfully</span>
                      <span>Rows fetched: {sqlResult.rows.length}</span>
                    </div>
                    
                    <div className="overflow-x-auto border border-slate-800 rounded-lg">
                      <table className="w-full text-left text-xs font-mono text-slate-300">
                        <thead className="bg-slate-900 border-b border-slate-800 text-slate-400">
                          <tr>
                            {sqlResult.columns.map((col, idx) => (
                              <th key={idx} className="p-3 uppercase tracking-wider">{col}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50 bg-slate-950">
                          {sqlResult.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-slate-900/40">
                              {row.map((val, cIdx) => (
                                <td key={cIdx} className="p-3 text-slate-200">{val?.toString() || 'NULL'}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: ER Diagram */}
        {activeTab === 'erd' && (
          <div className="space-y-6">
            <div className="bento-card-dark">
              <h3 className="text-lg font-bold mb-2 text-white flex items-center gap-2">
                <Network className="text-green-400 w-5 h-5" /> Relational Database Entity-Relationship Model
              </h3>
              <p className="text-slate-400 text-sm mb-6">
                This diagram maps the relations between our 5 central tables. Sub-schemas are linked via foreign keys with cascade constraints matching real-world normalization boundaries.
              </p>

              {/* Structural SVG Diagram */}
              <div className="bg-slate-950 rounded-xl p-8 border border-slate-800 overflow-x-auto flex justify-center">
                <div className="min-w-[800px] relative h-[420px] font-mono text-xs">
                  
                  {/* Entity 1: Donor */}
                  <div className="absolute top-[30px] left-[20px] w-[200px] bg-slate-900 border border-slate-700 rounded-lg overflow-hidden shadow-lg">
                    <div className="bg-emerald-500 text-slate-950 font-bold p-2 text-center text-xs uppercase tracking-wider">donor</div>
                    <div className="p-2 space-y-1 bg-slate-900 text-[11px]">
                      <div className="text-emerald-400 font-semibold">🔑 donor_id : INT</div>
                      <div>name : VARCHAR(100)</div>
                      <div>email : VARCHAR(100) [U]</div>
                      <div>phone : VARCHAR(15)</div>
                      <div>address : TEXT</div>
                      <div>password : VARCHAR(255)</div>
                    </div>
                  </div>

                  {/* Entity 2: Receiver */}
                  <div className="absolute top-[30px] right-[20px] w-[200px] bg-slate-900 border border-slate-700 rounded-lg overflow-hidden shadow-lg">
                    <div className="bg-emerald-500 text-slate-950 font-bold p-2 text-center text-xs uppercase tracking-wider">receiver</div>
                    <div className="p-2 space-y-1 bg-slate-900 text-[11px]">
                      <div className="text-emerald-400 font-semibold">🔑 receiver_id : INT</div>
                      <div>name : VARCHAR(100)</div>
                      <div>email : VARCHAR(100) [U]</div>
                      <div>phone : VARCHAR(15)</div>
                      <div>address : TEXT</div>
                      <div>password : VARCHAR(255)</div>
                    </div>
                  </div>

                  {/* Entity 3: Food Donation */}
                  <div className="absolute top-[200px] left-[280px] w-[240px] bg-slate-900 border border-slate-700 rounded-lg overflow-hidden shadow-lg">
                    <div className="bg-emerald-500 text-slate-950 font-bold p-2 text-center text-xs uppercase tracking-wider">food_donation</div>
                    <div className="p-2 space-y-1 bg-slate-900 text-[11px]">
                      <div className="text-emerald-400 font-semibold">🔑 donation_id : INT</div>
                      <div className="text-amber-400">🔗 donor_id : INT [FK]</div>
                      <div>food_name : VARCHAR(150)</div>
                      <div>category : VARCHAR(50)</div>
                      <div>quantity : VARCHAR(50)</div>
                      <div>expiry_date : DATE</div>
                      <div>pickup_address : TEXT</div>
                      <div>status : ENUM('Available'...)</div>
                    </div>
                  </div>

                  {/* Entity 4: Food Request */}
                  <div className="absolute top-[30px] left-[290px] w-[220px] bg-slate-900 border border-slate-700 rounded-lg overflow-hidden shadow-lg">
                    <div className="bg-amber-500 text-slate-950 font-bold p-2 text-center text-xs uppercase tracking-wider">food_request</div>
                    <div className="p-2 space-y-1 bg-slate-900 text-[11px]">
                      <div className="text-emerald-400 font-semibold">🔑 request_id : INT</div>
                      <div className="text-amber-400">🔗 donation_id : INT [FK]</div>
                      <div className="text-amber-400">🔗 receiver_id : INT [FK]</div>
                      <div>request_date : DATETIME</div>
                      <div>status : ENUM('Pending'...)</div>
                      <div>remarks : TEXT</div>
                    </div>
                  </div>

                  {/* Entity 5: Admin */}
                  <div className="absolute top-[280px] left-[20px] w-[200px] bg-slate-900 border border-slate-700 rounded-lg overflow-hidden shadow-lg">
                    <div className="bg-slate-700 text-white font-bold p-2 text-center text-xs uppercase tracking-wider">admin</div>
                    <div className="p-2 space-y-1 bg-slate-900 text-[11px]">
                      <div className="text-emerald-400 font-semibold">🔑 admin_id : INT</div>
                      <div>name : VARCHAR(100)</div>
                      <div>email : VARCHAR(100) [U]</div>
                      <div>password : VARCHAR(255)</div>
                    </div>
                  </div>

                  {/* SVG Overlay representing Foreign Keys Connections */}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ minWidth: '800px' }}>
                    {/* Line from donor.donor_id to food_donation.donor_id */}
                    <path d="M 220 100 L 250 100 L 250 260 L 280 260" fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 4" />
                    <text x="245" y="140" fill="#f59e0b" className="text-[9px]">1 : N</text>

                    {/* Line from food_donation.donation_id to food_request.donation_id */}
                    <path d="M 400 200 L 400 130" fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 4" />
                    <text x="410" y="170" fill="#f59e0b" className="text-[9px]">1 : N</text>

                    {/* Line from receiver.receiver_id to food_request.receiver_id */}
                    <path d="M 580 100 L 550 100 L 550 80 L 510 80" fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 4" />
                    <text x="545" y="115" fill="#f59e0b" className="text-[9px]">1 : N</text>
                  </svg>

                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Normalization Guide */}
        {activeTab === 'normalization' && (
          <div className="space-y-6">
            <div className="bento-card-dark">
              <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
                <Layers className="text-green-400 w-5 h-5" /> Academic DBMS Normalization Audit (Up to 3NF)
              </h3>
              
              <div className="space-y-4">
                <div className="p-5 bg-slate-900 border border-slate-800 rounded-lg">
                  <h4 className="text-emerald-400 font-bold mb-2 flex items-center gap-2">
                    <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold">1</span>
                    First Normal Form (1NF) Compliance
                  </h4>
                  <p className="text-sm text-slate-300">
                    <strong>Rule:</strong> All attributes contain atomic, indivisible values, and there are no repeating groups.
                  </p>
                  <p className="text-xs text-slate-400 mt-2">
                    <strong>FoodNexus implementation:</strong> Contact phone numbers, login emails, and dates are stored in singular discrete columns. Rather than storing food listings as comma-separated rows inside the user table, they are decoupled completely into their own relational tables.
                  </p>
                </div>

                <div className="p-5 bg-slate-900 border border-slate-800 rounded-lg">
                  <h4 className="text-amber-400 font-bold mb-2 flex items-center gap-2">
                    <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold">2</span>
                    Second Normal Form (2NF) Compliance
                  </h4>
                  <p className="text-sm text-slate-300">
                    <strong>Rule:</strong> Meets 1NF, and all non-key attributes are fully functionally dependent on the entire primary key (no partial dependencies).
                  </p>
                  <p className="text-xs text-slate-400 mt-2">
                    <strong>FoodNexus implementation:</strong> In our <code>food_donation</code> table, non-key parameters like <code>food_name</code>, <code>category</code>, and <code>quantity</code> rely directly on the primary key <code>donation_id</code>. There are no partial key dependencies.
                  </p>
                </div>

                <div className="p-5 bg-slate-900 border border-slate-800 rounded-lg">
                  <h4 className="text-emerald-400 font-bold mb-2 flex items-center gap-2">
                    <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold">3</span>
                    Third Normal Form (3NF) Compliance
                  </h4>
                  <p className="text-sm text-slate-300">
                    <strong>Rule:</strong> Meets 2NF, and no transitive dependencies exist (non-key fields should not rely on other non-key fields).
                  </p>
                  <p className="text-xs text-slate-400 mt-2">
                    <strong>FoodNexus implementation:</strong> There are no fields like "Donor Address" stored inside the <code>food_request</code> table. We store only the <code>donation_id</code> and <code>receiver_id</code>, allowing details to be gathered via standardized database <code>JOIN</code> operations. This prevents transitive modification anomalies completely.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Code Viewer */}
        {activeTab === 'code' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* File explorer panel */}
            <div className="md:col-span-4 bento-card-dark">
              <h3 className="text-sm font-bold mb-3 text-green-400 flex items-center gap-2">
                <FileCode className="w-4 h-4" /> PHP & SQL Source Files
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                These are the actual files stored in the <code>/foodnexus-php-mysql</code> directory. Selecting a file loads its complete source code in the reader window.
              </p>
              
              <div className="space-y-1.5 max-h-[500px] overflow-y-auto">
                {codeFiles.map((file, idx) => (
                  <button 
                    key={idx}
                    onClick={() => setSelectedFile(file)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-mono transition-all flex items-center justify-between ${selectedFile?.name === file.name ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold' : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'}`}
                  >
                    <span className="truncate">{file.name}</span>
                    {file.name.endsWith('.sql') ? (
                      <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider font-sans">MySQL</span>
                    ) : (
                      <span className="bg-sky-500/10 text-sky-400 border border-sky-500/20 px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider font-sans">PHP</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Code viewer panel */}
            <div className="md:col-span-8 flex flex-col">
              {selectedFile ? (
                <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-[580px] shadow-2xl">
                  {/* Tab header */}
                  <div className="bg-slate-900 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                    <span className="font-mono text-xs text-slate-300 font-semibold">{selectedFile.name}</span>
                    <button 
                      onClick={() => handleCopy(selectedFile.content, selectedFile.name)}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 border border-slate-700 cursor-pointer"
                    >
                      {copied === selectedFile.name ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" /> <span className="text-emerald-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> <span>Copy Code</span>
                        </>
                      )}
                    </button>
                  </div>
                  {/* Source Output */}
                  <div className="p-5 overflow-y-auto font-mono text-[11px] leading-relaxed text-slate-300 bg-slate-950 flex-1 select-all">
                    <pre className="whitespace-pre">{selectedFile.content}</pre>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-8 text-center h-[500px] flex flex-col justify-center items-center">
                  <FileCode className="w-12 h-12 text-slate-600 mb-3" />
                  <p className="text-slate-500 font-mono text-sm">Select a source code file to view contents.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 5: XAMPP Setup Guide */}
        {activeTab === 'xampp' && (
          <div className="space-y-6">
            <div className="bento-card-dark">
              <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
                <HelpCircle className="text-green-400 w-5 h-5" /> Local Deployment in XAMPP (Apache / MySQL)
              </h3>
              
              <div className="space-y-4 font-mono text-xs text-slate-300 bg-slate-950 p-6 rounded-lg border border-slate-800 leading-relaxed">
                <div>
                  <strong className="text-emerald-400 text-sm block mb-1">Step 1: Download XAMPP</strong>
                  Download the latest XAMPP stack containing PHP and MySQL from the Apache Friends official page (Windows or Mac).
                </div>
                <hr className="border-slate-800" />
                <div>
                  <strong className="text-emerald-400 text-sm block mb-1">Step 2: Relocate Code</strong>
                  Move the fully configured PHP folder <code>foodnexus</code> directly into your local XAMPP root htdocs container:
                  <code className="block bg-slate-900 border border-slate-800 p-2.5 rounded mt-2 text-[11px] text-slate-200">
                    Windows Path: C:\xampp\htdocs\foodnexus\<br />
                    macOS Path: /Applications/XAMPP/htdocs/foodnexus/
                  </code>
                </div>
                <hr className="border-slate-800" />
                <div>
                  <strong className="text-emerald-400 text-sm block mb-1">Step 3: Launch Services</strong>
                  Open your local XAMPP Control Panel GUI and click "Start" next to both the Apache server and MySQL database instances. Both labels should turn green.
                </div>
                <hr className="border-slate-800" />
                <div>
                  <strong className="text-emerald-400 text-sm block mb-1">Step 4: Create Database</strong>
                  Go to <span className="text-amber-400">http://localhost/phpmyadmin/</span>, create a database named <code className="text-emerald-400">foodnexus_db</code>, open it, click the "Import" tab, and choose the database setup file:
                  <code className="block bg-slate-900 border border-slate-800 p-2.5 rounded mt-2 text-[11px] text-slate-200">
                    C:\xampp\htdocs\foodnexus\foodnexus_db.sql
                  </code>
                </div>
                <hr className="border-slate-800" />
                <div>
                  <strong className="text-emerald-400 text-sm block mb-1">Step 5: Run Application</strong>
                  Your fully stateful PHP-MySQL portal is now running! Simply open your browser and navigate to:
                  <a href="http://localhost/foodnexus/" target="_blank" rel="noopener noreferrer" className="block text-amber-400 mt-1 hover:underline">
                    http://localhost/foodnexus/
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
