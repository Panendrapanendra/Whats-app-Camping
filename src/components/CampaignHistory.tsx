import { BarChart3, Download, Trash2 } from 'lucide-react';

export interface ReportData {
  date: string;
  total: number;
  successCount: number;
  failedNumbers: string[];
}

interface CampaignHistoryProps {
  history: ReportData[];
  handleDeleteSet: (index: number) => void;
  handleClearAllHistory: () => void;
  triggerDownload: () => void;
}

// --- THE RESTORED EXCEL THEME (Orange & Navy) ---
export const downloadExcelReport = (history: ReportData[]) => {
  const d = new Date();
  const formattedDate = `${d.getDate()}-${d.toLocaleString('default', { month: 'short' })}-${d.getFullYear()}`;
  let totalMembers = 0, totalDelivered = 0, totalNotDelivered = 0, rowsHtml = '';

  // Calculate Data Rows
  history.forEach((run, index) => {
    const setNo = `Set ${index + 1}`;
    const rate = run.total > 0 ? Math.round((run.successCount / run.total) * 100) + '%' : '0%';
    const notDelivered = run.total - run.successCount;
    rowsHtml += `
      <tr>
        <td style="text-align: center; border: 1px solid #dddddd; height: 25px;">${setNo}</td>
        <td style="text-align: center; border: 1px solid #dddddd;">${run.total}</td>
        <td style="text-align: center; border: 1px solid #dddddd;">${run.successCount}</td>
        <td style="text-align: center; border: 1px solid #dddddd;">${notDelivered}</td>
        <td style="text-align: center; border: 1px solid #dddddd;">${rate}</td>
      </tr>`;
    totalMembers += run.total; 
    totalDelivered += run.successCount; 
    totalNotDelivered += notDelivered;
  });

  const overallRate = totalMembers > 0 ? Math.round((totalDelivered / totalMembers) * 100) + '%' : '0%';

  const htmlContent = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="utf-8" /><style>table { border-collapse: collapse; font-family: Arial, sans-serif; } td, th { font-family: Arial, sans-serif; font-size: 12px; border: 1px solid #dddddd; }</style></head>
    <body>
      <table border="0" cellpadding="4" cellspacing="0" width="750">
        <tr><th colspan="5" style="background-color: #e36111; color: #ffffff; font-size: 20px; font-weight: bold; text-align: center; height: 40px; border: none;">VANAMAMALAI CAMPAIGN</th></tr>
        
        <tr><th colspan="5" style="background-color: #e36111; color: #ffffff; font-size: 14px; text-align: center; height: 30px; border: none;">Sri Vaanamaamalai Vidyapeetam – Admissions 2026 WhatsApp Campaign Report</th></tr>
        
        <tr><td colspan="5" style="font-weight: bold; text-align: left; height: 35px; font-size: 14px; border: none;">Report Date: ${formattedDate}</td></tr>
        
        <tr>
          <th width="120" style="background-color: #1a252f; color: #ffffff; font-weight: bold; text-align: center; height: 35px; border: 1px solid #ffffff;">Set No</th>
          <th width="150" style="background-color: #1a252f; color: #ffffff; font-weight: bold; text-align: center; border: 1px solid #ffffff;">Total Members</th>
          <th width="150" style="background-color: #1a252f; color: #ffffff; font-weight: bold; text-align: center; border: 1px solid #ffffff;">Delivered</th>
          <th width="150" style="background-color: #1a252f; color: #ffffff; font-weight: bold; text-align: center; border: 1px solid #ffffff;">Not Delivered</th>
          <th width="150" style="background-color: #1a252f; color: #ffffff; font-weight: bold; text-align: center; border: 1px solid #ffffff;">Delivery Rate</th>
        </tr>

        ${rowsHtml}

        <tr>
          <td style="background-color: #e36111; color: #ffffff; font-weight: bold; text-align: center; border: 1px solid #ffffff; height: 35px;">Total</td>
          <td style="background-color: #e36111; color: #ffffff; font-weight: bold; text-align: center; border: 1px solid #ffffff;">${totalMembers}</td>
          <td style="background-color: #e36111; color: #ffffff; font-weight: bold; text-align: center; border: 1px solid #ffffff;">${totalDelivered}</td>
          <td style="background-color: #e36111; color: #ffffff; font-weight: bold; text-align: center; border: 1px solid #ffffff;">${totalNotDelivered}</td>
          <td style="background-color: #e36111; color: #ffffff; font-weight: bold; text-align: center; border: 1px solid #ffffff;">${overallRate}</td>
        </tr>

        <tr><td colspan="5" style="border: none; height: 20px;"></td></tr>

        <tr><th colspan="5" style="background-color: #1a252f; color: #ffffff; font-weight: bold; text-align: center; height: 35px; border: 1px solid #ffffff;">SUMMARY</th></tr>
        
        <tr><td colspan="3" style="background-color: #fdf2e9; font-weight: bold; text-align: left; height: 30px; border: 1px solid #dddddd;">Total Sets</td><td colspan="2" style="background-color: #fdf2e9; font-weight: bold; text-align: center; border: 1px solid #dddddd;">${history.length}</td></tr>
        <tr><td colspan="3" style="background-color: #fdf2e9; font-weight: bold; text-align: left; height: 30px; border: 1px solid #dddddd;">Total Members Reached</td><td colspan="2" style="background-color: #fdf2e9; font-weight: bold; text-align: center; border: 1px solid #dddddd;">${totalMembers}</td></tr>
        <tr><td colspan="3" style="background-color: #fdf2e9; font-weight: bold; text-align: left; height: 30px; border: 1px solid #dddddd;">Total Delivered</td><td colspan="2" style="background-color: #fdf2e9; font-weight: bold; text-align: center; border: 1px solid #dddddd;">${totalDelivered}</td></tr>
        <tr><td colspan="3" style="background-color: #fdf2e9; font-weight: bold; text-align: left; height: 30px; border: 1px solid #dddddd;">Total Not Delivered</td><td colspan="2" style="background-color: #fdf2e9; font-weight: bold; text-align: center; border: 1px solid #dddddd;">${totalNotDelivered}</td></tr>
        <tr><td colspan="3" style="background-color: #fdf2e9; font-weight: bold; text-align: left; height: 30px; border: 1px solid #dddddd;">Overall Delivery Rate</td><td colspan="2" style="background-color: #fdf2e9; font-weight: bold; text-align: center; border: 1px solid #dddddd;">${overallRate}</td></tr>
      </table>
    </body></html>
  `;

  const blob = new Blob([htmlContent], { type: 'application/vnd.ms-excel' });
  const link = document.createElement('a'); 
  link.href = URL.createObjectURL(blob);
  link.download = `Vanamamalai_Campaign_Report_${formattedDate}.xls`; 
  link.click();
};

export default function CampaignHistory({ history, handleDeleteSet, handleClearAllHistory, triggerDownload }: CampaignHistoryProps) {
  return (
    <div className="bg-[#040d08]/90 backdrop-blur-xl p-8 md:p-10 rounded-[2.5rem] shadow-[0_0_40px_rgba(16,185,129,0.05)] border border-emerald-900/50">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <BarChart3 className="w-8 h-8 text-emerald-400" />
          <h3 className="text-3xl font-bold text-white">Campaign History</h3>
        </div>
        <div className="flex items-center gap-4">
          {history.length > 0 && (
            <button onClick={handleClearAllHistory} className="flex items-center gap-2 text-rose-500 hover:text-white bg-rose-500/10 hover:bg-rose-600 px-4 py-3 rounded-xl font-bold transition-all shadow-lg">
              <Trash2 className="w-5 h-5" /> Clear All
            </button>
          )}
          <button onClick={triggerDownload} disabled={history.length === 0} className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg disabled:opacity-50">
            <Download className="w-5 h-5" /> Download Report (.xls)
          </button>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="text-center py-12 text-emerald-100/40">No campaign history found yet. Run your first campaign!</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-emerald-50 border-collapse">
            <thead>
              <tr className="border-b border-emerald-900/30 bg-emerald-950/30">
                <th className="p-4 rounded-tl-xl font-semibold text-emerald-400">Set No</th>
                <th className="p-4 font-semibold text-emerald-400">Total Members</th>
                <th className="p-4 font-semibold text-emerald-400">Delivered</th>
                <th className="p-4 font-semibold text-emerald-400">Not Delivered</th>
                <th className="p-4 font-semibold text-emerald-400">Delivery Rate</th>
                <th className="p-4 rounded-tr-xl font-semibold text-emerald-400 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {history.map((run, index) => {
                const notDelivered = run.total - run.successCount;
                const rate = run.total > 0 ? Math.round((run.successCount / run.total) * 100) : 0;
                return (
                  <tr key={index} className="border-b border-emerald-900/20 hover:bg-emerald-900/10 transition-colors">
                    <td className="p-4 font-bold text-white">Set {index + 1}</td>
                    <td className="p-4">{run.total}</td>
                    <td className="p-4 text-emerald-400 font-semibold">{run.successCount}</td>
                    <td className="p-4 text-rose-400 font-semibold">{notDelivered}</td>
                    <td className="p-4 text-emerald-300 font-semibold">{rate}%</td>
                    <td className="p-4 text-center">
                      <button onClick={() => handleDeleteSet(index)} className="text-emerald-100/40 hover:text-rose-500 transition-colors p-2" title={`Delete Set ${index + 1}`}>
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}