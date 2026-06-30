import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart3, Download, CheckCircle, XCircle } from 'lucide-react';
import axios from 'axios';
import Hero from './Hero';
import Features from './Features';
import CampaignInputs from './CampaignInputs';
import CampaignHistory, { type ReportData, downloadExcelReport } from './CampaignHistory';

axios.defaults.withCredentials = true;

interface CampaignFormProps {
  showHistory: boolean;
}

export default function CampaignForm({ showHistory }: CampaignFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const [media, setMedia] = useState<File | null>(null); 
  const [manualNumber, setManualNumber] = useState(''); 
  const [message, setMessage] = useState('');
  
  const [btn1, setBtn1] = useState('');
  const [btn2, setBtn2] = useState('');
  const [btn3, setBtn3] = useState('');
  
  const [scheduleDate, setScheduleDate] = useState('');
  const [isWaitingToStart, setIsWaitingToStart] = useState(false);
  const [countdownTimer, setCountdownTimer] = useState('');
  const [pendingFormData, setPendingFormData] = useState<FormData | null>(null);

  const [loading, setLoading] = useState(false);
  const [isPolling, setIsPolling] = useState(false); 
  const [progress, setProgress] = useState({ percent: 0, current: 0, total: 0 });
  
  const [report, setReport] = useState<ReportData | null>(null);
  const [history, setHistory] = useState<ReportData[]>([]);

  useEffect(() => {
    axios.get('http://localhost:3000/api/history')
      .then(res => setHistory(res.data))
      .catch(err => console.error("Could not fetch history", err));
  }, []);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isPolling && !isWaitingToStart) {
      interval = setInterval(async () => {
        try {
          const res = await axios.get('http://localhost:3000/api/progress');
          if (res.data.isRunning) {
            setProgress({ percent: res.data.percent, current: res.data.current, total: res.data.total });
          } else if (res.data.finished) {
            setIsPolling(false);
            setProgress({ percent: 100, current: res.data.total, total: res.data.total });
            if (res.data.report) setReport(res.data.report);
            
            axios.get('http://localhost:3000/api/history')
              .then(histRes => setHistory(histRes.data))
              .catch(err => console.error("Could not fetch history", err));
            
            setFile(null); setMedia(null); setManualNumber(''); setMessage(''); setScheduleDate('');
            setBtn1(''); setBtn2(''); setBtn3('');
            setLoading(false);
          }
        } catch (error) { console.error("Error fetching progress", error); }
      }, 1000); 
    }
    return () => clearInterval(interval);
  }, [isPolling, isWaitingToStart]);

  useEffect(() => {
    let timerId: ReturnType<typeof setInterval>;
    if (isWaitingToStart && pendingFormData && scheduleDate) {
      timerId = setInterval(() => {
        const distance = new Date(scheduleDate).getTime() - Date.now();
        if (distance <= 0) {
          clearInterval(timerId);
          setIsWaitingToStart(false);
          executeApiCall(pendingFormData);
          setPendingFormData(null);
        } else {
          const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
          const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((distance % (1000 * 60)) / 1000);
          setCountdownTimer(`${hours}h ${minutes}m ${seconds}s`);
        }
      }, 1000);
    }
    return () => clearInterval(timerId);
  }, [isWaitingToStart, pendingFormData, scheduleDate]);

  const handleDeleteSet = async (index: number) => {
    try {
      const response = await axios.delete(`http://localhost:3000/api/history/${index}`);
      setHistory([...response.data]); 
    } catch (error) { console.error("Failed to delete set", error); }
  };

  const handleClearAllHistory = async () => {
    try {
      const response = await axios.delete('http://localhost:3000/api/history');
      setHistory([...response.data]); 
    } catch (error) { console.error("Failed to clear history", error); }
  };

  const executeApiCall = async (formData: FormData) => {
    try {
      await axios.post('http://localhost:3000/api/run-campaign', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setIsPolling(true);
    } catch (error) {
      console.error("Campaign Error:", error);
      alert("An error occurred. Please try again.");
      setLoading(false);
      setProgress({ percent: 0, current: 0, total: 0 });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // Prevents page reload!
    
    if (!file && !manualNumber) return alert("Please upload an Excel file OR enter a test number!");
    if (!message) return alert("Message text is required!");
    
    setLoading(true);
    setReport(null); 
    setProgress({ percent: 0, current: 0, total: 0 });
    
    const formData = new FormData();
    if (file) formData.append('contacts', file);
    if (manualNumber) formData.append('manualNumber', manualNumber);
    if (media) formData.append('media', media);
    
    formData.append('message', message);
    if (btn1) formData.append('btn1', btn1);
    if (btn2) formData.append('btn2', btn2);
    if (btn3) formData.append('btn3', btn3);

    if (scheduleDate) {
      const waitTime = new Date(scheduleDate).getTime() - Date.now();
      if (waitTime > 0) {
        setPendingFormData(formData);
        setIsWaitingToStart(true);
        return;
      }
    }

    executeApiCall(formData);
  };

  const handleCancelSchedule = () => {
    setIsWaitingToStart(false);
    setPendingFormData(null);
    setLoading(false);
    setScheduleDate('');
  };

  const handleTriggerDownload = () => downloadExcelReport(history);

  return (
    <section className={`relative w-full pb-40 bg-[#020604] ${showHistory ? 'pt-32 min-h-screen' : ''}`}>
      <div className="relative z-10 w-full">
        <AnimatePresence mode="wait">
          {!showHistory ? (
            
            <motion.div
              key="main-view"
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.4 }}
              className="w-full flex flex-col items-center"
            >
              <Hero />
              <Features />

              <div className="max-w-[95%] xl:max-w-7xl mx-auto px-6 w-full">
                
                <CampaignInputs 
                  file={file} setFile={setFile} 
                  media={media} setMedia={setMedia} 
                  manualNumber={manualNumber} setManualNumber={setManualNumber}
                  message={message} setMessage={setMessage}
                  btn1={btn1} setBtn1={setBtn1}
                  btn2={btn2} setBtn2={setBtn2}
                  btn3={btn3} setBtn3={setBtn3}
                  loading={loading} progress={progress} handleSubmit={handleSubmit} 
                  scheduleDate={scheduleDate} setScheduleDate={setScheduleDate}
                  isWaitingToStart={isWaitingToStart} countdownTimer={countdownTimer}
                  handleCancelSchedule={handleCancelSchedule}
                />

                {report && (
                  <motion.div
                    initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}
                    className="mt-10 bg-[#040d08]/90 backdrop-blur-xl p-8 md:p-10 rounded-[2.5rem] shadow-[0_0_40px_rgba(16,185,129,0.05)] border border-emerald-900/50"
                  >
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
                      <div className="flex items-center gap-3">
                        <BarChart3 className="w-8 h-8 text-emerald-400" />
                        <h3 className="text-3xl font-bold text-white">Campaign Report</h3>
                      </div>
                      <button onClick={handleTriggerDownload} disabled={history.length === 0} className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg disabled:opacity-50">
                        <Download className="w-5 h-5" /> Download Report (.csv)
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                      <div className="bg-[#020604]/80 p-6 rounded-2xl border border-emerald-900/30 flex flex-col items-center text-center">
                        <p className="text-emerald-100/50 font-medium mb-2">Total Contacts Found</p>
                        <p className="text-4xl font-black text-emerald-50">{report.total}</p>
                      </div>
                      <div className="bg-[#020604]/80 p-6 rounded-2xl border border-emerald-500/30 flex flex-col items-center text-center">
                        <p className="text-emerald-100/50 font-medium mb-2">Successfully Sent</p>
                        <p className="text-4xl font-black text-emerald-400 flex items-center gap-2">{report.successCount} <CheckCircle className="w-8 h-8" /></p>
                      </div>
                      <div className="bg-[#020604]/80 p-6 rounded-2xl border border-rose-900/50 flex flex-col items-center text-center">
                        <p className="text-emerald-100/50 font-medium mb-2">Failed Deliveries</p>
                        <p className="text-4xl font-black text-rose-500 flex items-center gap-2">{report.failedNumbers.length} <XCircle className="w-8 h-8" /></p>
                      </div>
                    </div>

                    {report.failedNumbers.length > 0 && (
                      <div className="bg-rose-950/20 border border-rose-900/30 p-6 rounded-2xl mt-4">
                        <p className="text-rose-400 font-semibold mb-4 text-lg">⚠️ Failed Numbers Log:</p>
                        <div className="flex flex-wrap gap-3">
                          {report.failedNumbers.map((num, idx) => (
                            <span key={idx} className="bg-rose-900/30 border border-rose-700/50 text-rose-300 px-4 py-1.5 rounded-lg text-sm font-mono shadow-sm">
                              {num}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </div>
            </motion.div>

          ) : (

            <motion.div
              key="history-view"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.4 }}
              className="max-w-5xl mx-auto px-6 w-full"
            >
              <CampaignHistory 
                history={history} 
                handleDeleteSet={handleDeleteSet} 
                handleClearAllHistory={handleClearAllHistory} 
                triggerDownload={handleTriggerDownload} 
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}