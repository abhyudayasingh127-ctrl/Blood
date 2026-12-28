import { useState } from 'react';
import { Check, Copy, Database, Download, FileCode2, MessageCircle, Smartphone, Terminal } from 'lucide-react';
import { useBloodBank } from '../context/BloodBankContext';
import {
  ANDROID_PROJECT_FILES,
  downloadAndroidProjectZip,
} from '../utils/androidProjectGenerator';

export function AndroidExportView() {
  const { showToast } = useBloodBank();
  const [selectedPath, setSelectedPath] = useState(ANDROID_PROJECT_FILES[8].path);
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [copiedFile, setCopiedFile] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const selectedFile =
    ANDROID_PROJECT_FILES.find((f) => f.path === selectedPath) ?? ANDROID_PROJECT_FILES[0];

  const handleDownloadZip = async () => {
    setDownloading(true);
    try {
      await downloadAndroidProjectZip();
      showToast('KabirChauraBloodBank-Android.zip downloaded.', 'success');
    } catch {
      showToast('Failed to generate ZIP archive.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const copyText = async (text: string, which: 'cmd' | 'file') => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'cmd') {
        setCopiedCmd(true);
        window.setTimeout(() => setCopiedCmd(false), 1800);
      } else {
        setCopiedFile(true);
        window.setTimeout(() => setCopiedFile(false), 1800);
      }
      showToast('Copied to clipboard.', 'info');
    } catch {
      showToast('Unable to copy automatically.', 'warning');
    }
  };

  return (
    <div className="space-y-6 animate-kc-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Android Studio Kotlin Project
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Download the Kotlin, Jetpack Compose, Room Database, Material 3 starter project and APK build guide.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadZip}
          disabled={downloading}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[42px] rounded-xl bg-red-700 hover:bg-red-800 text-sm font-medium text-white disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          {downloading ? 'Preparing ZIP…' : 'Download Android Project (.zip)'}
        </button>
      </div>

      {/* Environment clarity note */}
      <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-sm text-amber-900 dark:text-amber-200 leading-relaxed">
        <strong>Note on APK compilation:</strong> This browser workspace runs the live interactive
        web app and cannot compile Android APKs directly because no Android SDK or Gradle daemon is
        installed here. Download the ZIP above, open it in Android Studio, and run{' '}
        <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50">
          ./gradlew assembleDebug
        </code>{' '}
        to build your APK locally.
      </div>

      {/* Key Specs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-semibold text-sm">
            <Terminal className="w-4 h-4 text-red-700 dark:text-red-400" />
            APK Build Command
          </div>
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-100 dark:bg-[#0D1117] font-mono text-xs text-slate-800 dark:text-slate-200">
            <code>./gradlew assembleDebug</code>
            <button
              type="button"
              onClick={() => copyText('./gradlew assembleDebug', 'cmd')}
              className="text-slate-500 hover:text-slate-900 dark:hover:text-white"
              aria-label="Copy build command"
            >
              {copiedCmd ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 break-all">
            Output: app/build/outputs/apk/debug/app-debug.apk
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-semibold text-sm">
            <Database className="w-4 h-4 text-red-700 dark:text-red-400" />
            Room Database Entities
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Donor · Donation (FK) · BloodStock (unique bloodGroup) · BloodRequest · StockTransaction
            with atomic <code className="font-mono">@Transaction</code> negative-stock guards.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-semibold text-sm">
            <MessageCircle className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            WhatsApp & Dialer Intents
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Uses official <code className="font-mono">wa.me</code> deep-links with all 4 templates
            plus <code className="font-mono">ACTION_DIAL</code>. Never sends silent messages or
            auto-places calls.
          </p>
        </div>
      </div>

      {/* File Browser & Code Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 overflow-hidden">
        <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 max-h-72 lg:max-h-[540px] overflow-y-auto">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <Smartphone className="w-3.5 h-3.5" />
            Included Project Files ({ANDROID_PROJECT_FILES.length})
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {ANDROID_PROJECT_FILES.map((file) => {
              const active = file.path === selectedFile.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`w-full text-left px-4 py-2.5 text-xs transition-colors ${
                    active
                      ? 'bg-red-50 dark:bg-red-950/35 text-red-800 dark:text-red-300 font-medium'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <FileCode2 className="w-3.5 h-3.5 shrink-0 opacity-70" />
                    <span className="font-mono truncate">{file.path.split('/').pop()}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate mt-0.5 pl-5">
                    {file.path}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="lg:col-span-8 flex flex-col min-w-0">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-[#10141B]">
            <div className="min-w-0">
              <p className="font-mono text-xs font-semibold text-slate-900 dark:text-white truncate">
                {selectedFile.path}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {selectedFile.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyText(selectedFile.content, 'file')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#141820] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0"
            >
              {copiedFile ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              Copy
            </button>
          </div>
          <pre className="p-4 text-xs leading-relaxed font-mono text-slate-800 dark:text-slate-200 bg-slate-50/30 dark:bg-[#0B0E14] overflow-auto max-h-[460px] whitespace-pre">
            <code>{selectedFile.content}</code>
          </pre>
        </div>
      </div>

      {/* Limitations & Credentials Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600 dark:text-slate-400">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 space-y-1.5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Demo Login Credentials
          </h3>
          <p className="font-mono">Username: admin · Password: admin123</p>
          <p>Change credentials and keystore signing config before any real deployment.</p>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 space-y-1.5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Known Limitations</h3>
          <p>
            Student/demo project only. Does not connect to e-RaktKosh or live hospital registries;
            local Room database operates offline per device.
          </p>
        </div>
      </div>
    </div>
  );
}
