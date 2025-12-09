import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Download, Printer } from "lucide-react";

export const NadiValayaBlueprint = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [dimensions, setDimensions] = useState({
    lat: searchParams.get('lat') || '26.9',
    radius: searchParams.get('radius') || '8',
    length: searchParams.get('length') || '30',
  });

  useEffect(() => {
    const iframe = document.getElementById('blueprint-iframe');
    if (iframe) {
      const url = `/nadi_valaya_blueprint.html?lat=${dimensions.lat}&radius=${dimensions.radius}&length=${dimensions.length}`;
      iframe.src = url;
    }
  }, [dimensions]);

  const handlePrint = () => {
    const iframe = document.getElementById('blueprint-iframe');
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.print();
    }
  };

  const handleDownloadPDF = async () => {
    try {
      const html2canvas = (await import('html2canvas')).default;
      const jsPDF = (await import('jspdf')).jsPDF;
      
      const iframe = document.getElementById('blueprint-iframe');
      if (!iframe || !iframe.contentWindow) {
        alert('Blueprint not loaded yet. Please wait...');
        return;
      }

      const iframeDoc = iframe.contentWindow.document;
      
      await new Promise((resolve) => {
        if (iframe.contentWindow.document.readyState === 'complete') {
          setTimeout(resolve, 500);
        } else {
          iframe.addEventListener('load', () => setTimeout(resolve, 500), { once: true });
        }
      });

      const container = iframeDoc.querySelector('.container');
      if (!container) {
        alert('Blueprint content not found. Please refresh and try again.');
        return;
      }

      const loadingMsg = document.createElement('div');
      loadingMsg.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#2D3E5F;color:white;padding:20px;border-radius:8px;z-index:10000;';
      loadingMsg.textContent = 'Generating PDF... Please wait';
      document.body.appendChild(loadingMsg);

      try {
        const canvas = await html2canvas(container, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff',
          width: container.scrollWidth,
          height: container.scrollHeight,
        });

        const imgData = canvas.toDataURL('image/png');
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const pdfWidth = 210;
        const pdfHeight = (imgHeight * pdfWidth) / imgWidth;
        
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pageHeight = 297;
        let heightLeft = pdfHeight;
        let position = 0;
        
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;
        
        while (heightLeft > 0) {
          position = heightLeft - pdfHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
          heightLeft -= pageHeight;
        }
        
        const filename = `nadi_valaya_blueprint_${dimensions.lat}deg_${dimensions.radius}cm_${dimensions.length}cm.pdf`;
        pdf.save(filename);
        
        document.body.removeChild(loadingMsg);
      } catch (error) {
        document.body.removeChild(loadingMsg);
        throw error;
      }
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try using the Print option and save as PDF instead.');
    }
  };

  const handleDimensionChange = (key, value) => {
    setDimensions(prev => ({
      ...prev,
      [key]: value
    }));
  };

  return (
    <div className="min-h-screen bg-[#2D3E5F] text-white relative z-10">
      <div className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-[#2D3E5F]/90 backdrop-blur-md sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-2xl font-serif font-bold text-white">
              Nadi Valaya Yantra Blueprint Generator
            </h2>
            <p className="text-xs text-[#D4A574] uppercase tracking-widest mt-1 font-bold">
              Equinoctial Dial Papercraft Builder
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleDownloadPDF}
            className="px-5 py-2.5 bg-[#d4af37] hover:bg-[#b5952f] text-[#0f172a] rounded-lg transition-all flex items-center gap-2 font-bold text-sm shadow-lg hover:shadow-xl hover:scale-105"
            title="Download blueprint as PDF file"
          >
            <Download size={18} />
            Download PDF
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-[#1E293B] hover:bg-[#2D3E5F] border border-white/10 text-white rounded-lg transition-all flex items-center gap-2 font-semibold text-sm"
            title="Print blueprint"
          >
            <Printer size={16} />
            Print
          </button>
        </div>
      </div>

      <div className="bg-[#1E293B]/50 border-b border-white/5 p-4">
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-white/50 uppercase tracking-widest mb-2 block font-bold">
              Latitude (°)
            </label>
            <input
              type="number"
              value={dimensions.lat}
              onChange={(e) => handleDimensionChange('lat', e.target.value)}
              step="0.1"
              className="w-full bg-[#0f172a] border border-white/10 rounded-lg p-2.5 text-sm font-mono text-[#06B6D4] outline-none focus:border-[#06B6D4] transition-all"
            />
          </div>
          <div>
            <label className="text-xs text-white/50 uppercase tracking-widest mb-2 block font-bold">
              Drum Radius (cm)
            </label>
            <input
              type="number"
              value={dimensions.radius}
              onChange={(e) => handleDimensionChange('radius', e.target.value)}
              step="0.5"
              className="w-full bg-[#0f172a] border border-white/10 rounded-lg p-2.5 text-sm font-mono text-[#06B6D4] outline-none focus:border-[#06B6D4] transition-all"
            />
          </div>
          <div>
            <label className="text-xs text-white/50 uppercase tracking-widest mb-2 block font-bold">
              Drum Length (cm)
            </label>
            <input
              type="number"
              value={dimensions.length}
              onChange={(e) => handleDimensionChange('length', e.target.value)}
              step="1"
              className="w-full bg-[#0f172a] border border-white/10 rounded-lg p-2.5 text-sm font-mono text-[#06B6D4] outline-none focus:border-[#06B6D4] transition-all"
            />
          </div>
        </div>
      </div>

      <div className="w-full" style={{ height: 'calc(100vh - 180px)' }}>
        <iframe
          id="blueprint-iframe"
          src={`/nadi_valaya_blueprint.html?lat=${dimensions.lat}&radius=${dimensions.radius}&length=${dimensions.length}`}
          className="w-full h-full border-0"
          title="Nadi Valaya Yantra Blueprint"
        />
      </div>
    </div>
  );
};

