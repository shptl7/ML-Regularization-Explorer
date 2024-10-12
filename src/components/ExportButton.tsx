import React from 'react';
import { Download, Image, FileJson, Copy, Check } from 'lucide-react';

interface Props {
  canvasRef?: React.RefObject<HTMLCanvasElement>;
  data?: any;
  filename?: string;
}

export default function ExportButton({ canvasRef, data, filename = 'export' }: Props) {
  const [showMenu, setShowMenu] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const exportPNG = () => {
    if (!canvasRef?.current) return;
    const link = document.createElement('a');
    link.download = `${filename}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
    setShowMenu(false);
  };

  const exportJSON = () => {
    if (!data) return;
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `${filename}.json`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
    setShowMenu(false);
  };

  const copyJSON = async () => {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
    setShowMenu(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-dark-300 hover:text-white hover:bg-white/5 transition-colors"
      >
        <Download size={14} />
        Export
      </button>

      {showMenu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
          <div className="absolute right-0 top-full mt-1 w-40 glass-card rounded-xl p-1 z-50 shadow-xl">
            {canvasRef && (
              <button
                onClick={exportPNG}
                className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-xs text-dark-100 hover:bg-white/5 transition-colors"
              >
                <Image size={14} className="text-blue-400" />
                Save as PNG
              </button>
            )}
            {data && (
              <>
                <button
                  onClick={exportJSON}
                  className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-xs text-dark-100 hover:bg-white/5 transition-colors"
                >
                  <FileJson size={14} className="text-green-400" />
                  Save as JSON
                </button>
                <button
                  onClick={copyJSON}
                  className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-xs text-dark-100 hover:bg-white/5 transition-colors"
                >
                  {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} className="text-purple-400" />}
                  {copied ? 'Copied!' : 'Copy JSON'}
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
