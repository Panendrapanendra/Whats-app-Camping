import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Upload, Video as VideoIcon, MessageSquare, Send, Clock, Info, XOctagon, Type, Phone } from 'lucide-react';

interface CampaignInputsProps {
  file: File | null;
  setFile: (file: File | null) => void;
  media: File | null;
  setMedia: (media: File | null) => void;
  manualNumber: string;
  setManualNumber: (num: string) => void;
  message: string;
  setMessage: (msg: string) => void;
  btn1: string;
  setBtn1: (msg: string) => void;
  btn2: string;
  setBtn2: (msg: string) => void;
  btn3: string;
  setBtn3: (msg: string) => void;
  loading: boolean;
  progress: { percent: number; current: number; total: number };
  handleSubmit: (e: React.FormEvent) => void;
  scheduleDate: string;
  setScheduleDate: (val: string) => void;
  isWaitingToStart: boolean;
  countdownTimer: string;
  handleCancelSchedule: () => void;
}

export default function CampaignInputs({ 
  file, setFile, media, setMedia, manualNumber, setManualNumber, message, setMessage, 
  btn1, setBtn1, btn2, setBtn2, btn3, setBtn3,
  loading, progress, handleSubmit, scheduleDate, setScheduleDate, 
  isWaitingToStart, countdownTimer, handleCancelSchedule 
}: CampaignInputsProps) {

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isVideo, setIsVideo] = useState<boolean>(false);
  
  // THE FIX: Prevents React from prematurely destroying the image/video preview URL
  useEffect(() => {
    if (!media) {
      setPreviewUrl(null);
      setIsVideo(false);
      return;
    }
    
    const objectUrl = URL.createObjectURL(media);
    setPreviewUrl(objectUrl);
    setIsVideo(media.type.startsWith('video/'));

    // We intentionally let the browser garbage collect the URL instead of revoking it 
    // immediately, preventing the 'Broken Image' bug in React Strict Mode.
  }, [media]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
      
      {/* LEFT COLUMN: Input Forms */}
      <form onSubmit={handleSubmit} className="xl:col-span-2 bg-[#040d08]/80 backdrop-blur-xl p-8 md:p-10 rounded-[2.5rem] shadow-[0_0_40px_rgba(16,185,129,0.05)] border border-emerald-900/50">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2 text-white"><span className="bg-clip-text text-transparent bg-gradient-to-r from-[#4ade80] to-[#10b981]">Configure Payload</span></h2>
          <p className="text-emerald-100/50">Upload data, schedule times, and format your personalized message.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-[#4ade80] to-[#10b981] rounded-3xl blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
            <div className="relative flex flex-col items-center justify-center bg-[#020604] border border-emerald-900/50 rounded-3xl p-6 hover:bg-[#040d08] transition-colors h-full cursor-pointer overflow-hidden text-center">
              <input key={file ? file.name : 'empty-file'} type="file" accept=".xlsx, .xls, .csv" onChange={(e) => setFile(e.target.files?.[0] || null)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
              <Upload className="w-8 h-8 text-emerald-400 mb-3" />
              <span className="text-emerald-50 font-semibold text-sm truncate w-full px-2">{file ? file.name : "1. Data List (.xlsx)"}</span>
            </div>
          </div>

          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-[#22c55e] to-[#059669] rounded-3xl blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
            <div className="relative flex flex-col items-center justify-center bg-[#020604] border border-emerald-900/50 rounded-3xl p-6 hover:bg-[#040d08] transition-colors h-full cursor-pointer overflow-hidden text-center">
              <input key={media ? media.name : 'empty-media'} type="file" accept="image/*, video/*" onChange={(e) => setMedia(e.target.files?.[0] || null)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
              <VideoIcon className="w-8 h-8 text-emerald-500 mb-3" />
              <span className="text-emerald-50 font-semibold text-sm truncate w-full px-2">{media ? media.name : "2. Attach Media (Image/Video)"}</span>
            </div>
          </div>
        </div>

        <div className="mb-6 bg-[#020604] border border-emerald-900/50 rounded-2xl p-5">
          <label className="flex items-center gap-2 text-emerald-100/80 font-semibold mb-3 text-sm">
            <Phone className="w-4 h-4 text-emerald-400" /> Manual Target Number (Optional)
          </label>
          <input 
            type="text" value={manualNumber} onChange={(e) => setManualNumber(e.target.value)} 
            placeholder="e.g. 919876543210 (Use for quick tests without uploading an Excel file)"
            className="w-full bg-[#040d08] border border-emerald-900/50 rounded-xl px-4 py-3 text-emerald-50 focus:ring-1 focus:ring-emerald-500 outline-none placeholder:text-emerald-900/50"
          />
        </div>

        <div className="mb-6 bg-[#020604] border border-emerald-900/50 rounded-2xl p-5">
          <label className="flex items-center gap-2 text-emerald-100/80 font-semibold mb-3 text-sm">
            <Clock className="w-4 h-4 text-emerald-400" /> Schedule Campaign (Optional)
          </label>
          <input 
            type="datetime-local" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)}
            className="w-full bg-[#040d08] border border-emerald-900/50 rounded-xl px-4 py-3 text-emerald-50 focus:ring-1 focus:ring-emerald-500 outline-none [color-scheme:dark]"
          />
        </div>

        <div className="mb-6 relative">
          <div className="flex justify-between items-end mb-3 ml-1">
            <label className="flex items-center gap-2 text-emerald-100/80 font-semibold text-sm">
              <MessageSquare className="w-4 h-4 text-emerald-400" /> Message Text
            </label>
            <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              <Info className="w-3 h-3" /> Use {'{ColumnName}'} for variables!
            </div>
          </div>
          <textarea 
            value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Type your campaign message here..."
            className="w-full bg-[#020604] border border-emerald-900/50 rounded-3xl p-5 text-emerald-50 placeholder:text-emerald-900/80 focus:ring-1 focus:ring-emerald-500 transition-all outline-none resize-none h-40 shadow-inner"
          />
        </div>
        
        <div className="mb-8 bg-[#020604] border border-emerald-900/50 rounded-2xl p-5">
          <label className="flex items-center gap-2 text-emerald-100/80 font-semibold mb-3 text-sm">
            <Type className="w-4 h-4 text-emerald-400" /> Interactive Buttons (Optional)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
             <input type="text" maxLength={20} value={btn1} onChange={(e) => setBtn1(e.target.value)} placeholder="Button 1 (e.g. Like)" className="w-full bg-[#040d08] border border-emerald-900/50 rounded-xl px-4 py-2 text-emerald-50 text-sm focus:ring-1 focus:ring-emerald-500 outline-none placeholder:text-emerald-900/50"/>
             <input type="text" maxLength={20} value={btn2} onChange={(e) => setBtn2(e.target.value)} placeholder="Button 2 (e.g. Share)" className="w-full bg-[#040d08] border border-emerald-900/50 rounded-xl px-4 py-2 text-emerald-50 text-sm focus:ring-1 focus:ring-emerald-500 outline-none placeholder:text-emerald-900/50"/>
             <input type="text" maxLength={20} value={btn3} onChange={(e) => setBtn3(e.target.value)} placeholder="Button 3 (e.g. RSVP)" className="w-full bg-[#040d08] border border-emerald-900/50 rounded-xl px-4 py-2 text-emerald-50 text-sm focus:ring-1 focus:ring-emerald-500 outline-none placeholder:text-emerald-900/50"/>
          </div>
          <p className="text-emerald-100/40 text-[10px] mt-3">Note: To prevent server crashes on unofficial WhatsApp APIs, buttons will be safely appended as a text-menu at the bottom of the payload.</p>
        </div>

        {loading ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full bg-[#020604] border border-emerald-900/40 rounded-3xl p-8 flex flex-col items-center shadow-inner">
            
            {isWaitingToStart ? (
               <div className="text-center w-full">
                  <Clock className="w-10 h-10 text-amber-400 mx-auto mb-4 animate-pulse" />
                  <h3 className="text-emerald-50 text-xl font-bold mb-2">Campaign Scheduled</h3>
                  <p className="text-4xl font-mono tracking-wider text-amber-400 mb-4">{countdownTimer}</p>
                  <button type="button" onClick={handleCancelSchedule} className="w-full max-w-xs mx-auto flex justify-center py-3 rounded-xl font-bold bg-rose-900/40 text-rose-400 hover:bg-rose-800/60 border border-rose-500/30 transition-colors">
                    <XOctagon className="w-5 h-5 mr-2"/> Cancel Schedule
                  </button>
               </div>
            ) : (
               <div className="w-full text-center">
                  <div className="w-full h-1.5 bg-emerald-950/40 border border-emerald-900/50 rounded-full overflow-hidden">
                    <motion.div className="h-full bg-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.8)]" initial={{ width: 0 }} animate={{ width: `${progress.percent}%` }} transition={{ ease: "linear", duration: 0.5 }} />
                  </div>
                  <div className="mt-5 text-3xl tracking-widest text-emerald-400 font-mono">{progress.percent} %</div>
                  <div className="mt-2 text-sm text-emerald-100/50 font-medium tracking-wide">
                    {progress.total > 0 ? `Sending message ${progress.current} / ${progress.total}` : 'Parsing payload...'}
                  </div>
               </div>
            )}
          </motion.div>
        ) : (
          <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} type="submit" className="w-full relative group overflow-hidden rounded-2xl">
            <div className="absolute inset-0 bg-gradient-to-r from-[#4ade80] via-[#22c55e] to-[#10b981] transition-transform duration-300 group-hover:scale-105"></div>
            <div className="relative py-4 px-8 flex items-center justify-center gap-3 text-[#020604] font-bold text-lg">
              {scheduleDate ? "Schedule Campaign" : "Execute Campaign"} <Send className="w-5 h-5" />
            </div>
          </motion.button>
        )}
      </form>

      {/* RIGHT COLUMN: Updated WhatsApp Live Preview matched to the Mockup */}
      <div className="xl:col-span-1 flex flex-col items-center">
        <div className="w-full max-w-sm rounded-[2.5rem] bg-[#e1eed8] border-8 border-[#1f2c34] shadow-2xl overflow-hidden relative aspect-[9/19]">
          
          <div className="bg-[#0b5345] px-4 py-3 flex items-center gap-3 shadow-md z-10 relative">
             <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center overflow-hidden font-bold text-[#0b5345] text-xs">Org</div>
             <div>
                <p className="text-white font-bold text-sm leading-tight">Broadcast Office</p>
                <p className="text-white/70 text-[10px]">broadcast list</p>
             </div>
          </div>
          
          <div className="w-full h-full p-4 flex flex-col items-start overflow-y-auto" style={{ backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")', backgroundSize: 'cover', opacity: 0.95, paddingBottom: "80px" }}>
             
             {(message || previewUrl || btn1) ? (
                 <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-[#d4edda] w-full rounded-2xl rounded-tl-none p-1.5 shadow-sm text-[#0b5345] mb-4 border border-[#c3e6cb]">
                   
                   {previewUrl && !isVideo && ( <img src={previewUrl} alt="Preview" className="w-full rounded-xl mb-2 object-cover max-h-48" /> )}
                   {previewUrl && isVideo && ( <video src={previewUrl} className="w-full rounded-xl mb-2 object-cover max-h-48" controls /> )}
                   
                   {message && ( <p className="px-2 pb-2 pt-1 text-[14px] whitespace-pre-wrap font-sans leading-relaxed break-words">{message}</p> )}
                   
                   <div className="text-[10px] text-[#0b5345]/60 text-right pr-1 pb-1">12:00 PM ✓✓</div>

                   {/* Mock Buttons for the Visual Preview */}
                   {(btn1 || btn2 || btn3) && (
                     <div className="border-t border-[#c3e6cb]/60 pt-2 px-1 flex flex-wrap gap-2">
                        {btn1 && <button type="button" className="flex-1 bg-white/50 border border-[#b2dbbf] text-[#0b5345] rounded-lg py-1.5 text-xs font-semibold flex items-center justify-center gap-1 cursor-default">👍 {btn1}</button>}
                        {btn2 && <button type="button" className="flex-1 bg-white/50 border border-[#b2dbbf] text-[#0b5345] rounded-lg py-1.5 text-xs font-semibold flex items-center justify-center gap-1 cursor-default">💬 {btn2}</button>}
                        {btn3 && <button type="button" className="flex-1 bg-white/50 border border-[#b2dbbf] text-[#0b5345] rounded-lg py-1.5 text-xs font-semibold flex items-center justify-center gap-1 cursor-default">↗️ {btn3}</button>}
                     </div>
                   )}
                 </motion.div>
             ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-center opacity-40 px-4 pb-20">
                  <MessageSquare className="w-12 h-12 text-[#0b5345] mb-2" />
                  <p className="text-[#0b5345] text-xs font-medium">Live Preview Mode</p>
                </div>
             )}
          </div>
        </div>
      </div>

    </div>
  );
}