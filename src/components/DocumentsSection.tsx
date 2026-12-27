import React, { useState } from 'react';
import {
  CheckCircle2,
  Upload,
  Minimize2,
  Download,
  AlertCircle,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import { UserProfile } from '../types';
import { ragService } from '../backend/services/ragService';

interface DocumentsSectionProps {
  user: UserProfile;
  initialSchemeId?: string;
  docStatusMap: Record<
    string,
    { status: 'available' | 'missing' | 'uploaded'; file?: { name: string; sizeKB: number; uploadedAt: string } }
  >;
  onUpdateDocStatus: (
    key: string,
    status: 'available' | 'missing' | 'uploaded',
    file?: { name: string; sizeKB: number; uploadedAt: string }
  ) => void;
}

export const DocumentsSection: React.FC<DocumentsSectionProps> = ({
  user,
  initialSchemeId,
  docStatusMap,
  onUpdateDocStatus,
}) => {
  const lang = user.language;
  const t = (en: string, hi: string) => (lang === 'hi' ? hi : en);
  const schemes = ragService.getAllSchemes();
  const [selectedSchemeId, setSelectedSchemeId] = useState(
    initialSchemeId || schemes[0].id
  );
  const scheme = ragService.getSchemeById(selectedSchemeId) || schemes[0];

  const [maxTargetKB, setMaxTargetKB] = useState<number>(200);
  const [compFile, setCompFile] = useState<File | null>(null);
  const [compError, setCompError] = useState('');
  const [compResult, setCompResult] = useState<{
    originalKB: number;
    compressedKB: number;
    targetMet: boolean;
    url: string;
    name: string;
    note: string;
  } | null>(null);
  const [compressing, setCompressing] = useState(false);

  const handleUploadChecklistFile = (
    docId: string,
    maxKB: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKB = Math.max(1, Math.round(file.size / 1024));
    const key = `${scheme.id}_${docId}`;
    onUpdateDocStatus(key, 'uploaded', {
      name: file.name,
      sizeKB,
      uploadedAt: new Date().toISOString(),
    });
    if (sizeKB > maxKB) {
      alert(
        t(
          `File uploaded (${sizeKB} KB), which exceeds the ${maxKB} KB portal limit. Please use the File Compression Tool below.`,
          `फ़ाइल अपलोड हो गई (${sizeKB} KB), जो ${maxKB} KB की सीमा से अधिक है। कृपया नीचे दिए गए कंप्रेसर का उपयोग करें।`
        )
      );
    }
  };

  const handleCompress = async () => {
    setCompError('');
    setCompResult(null);
    if (!compFile) {
      setCompError(
        t(
          'Please select an image (JPG/PNG) or PDF file first.',
          'कृपया पहले एक छवि (JPG/PNG) या PDF फ़ाइल चुनें।'
        )
      );
      return;
    }

    const allowed = ['image/jpeg', 'image/png', 'application/pdf'];
    if (!allowed.includes(compFile.type)) {
      setCompError(
        t(
          'Unsupported file type. Upload JPG, PNG, or PDF.',
          'असमर्थित फ़ाइल प्रकार। JPG, PNG या PDF अपलोड करें।'
        )
      );
      return;
    }

    setCompressing(true);
    const originalKB = Math.max(1, Math.round(compFile.size / 1024));

    try {
      if (compFile.type.startsWith('image/')) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(compFile);
        });

        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = reject;
          image.src = dataUrl;
        });

        const canvas = document.createElement('canvas');
        const maxDim = maxTargetKB <= 50 ? 800 : 1280;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);

        let quality = maxTargetKB <= 50 ? 0.55 : 0.78;
        let blob: Blob | null = null;
        while (quality >= 0.25) {
          blob = await new Promise<Blob | null>((res) =>
            canvas.toBlob((b) => res(b), 'image/jpeg', quality)
          );
          if (blob && blob.size / 1024 <= maxTargetKB) break;
          quality -= 0.1;
        }

        if (blob) {
          const compressedKB = Math.max(1, Math.round(blob.size / 1024));
          const targetMet = compressedKB <= maxTargetKB;
          const url = URL.createObjectURL(blob);
          setCompResult({
            originalKB,
            compressedKB,
            targetMet,
            url,
            name: `compressed_${compFile.name.replace(/\.[^.]+$/, '')}.jpg`,
            note: targetMet
              ? t(
                  `Successfully compressed to ${compressedKB} KB (within your ${maxTargetKB} KB target).`,
                  `सफलतापूर्वक ${compressedKB} KB तक कंप्रेस किया गया (${maxTargetKB} KB सीमा के भीतर)।`
                )
              : t(
                  `Could not reach ${maxTargetKB} KB without unacceptable quality loss. Best readable size achieved is ${compressedKB} KB. Try cropping whitespace or choosing a larger target.`,
                  `स्वीकार्य गुणवत्ता खोए बिना ${maxTargetKB} KB तक पहुँचना संभव नहीं था। सर्वोत्तम पठनीय आकार ${compressedKB} KB है।`
                ),
          });
        }
      } else {
        const url = URL.createObjectURL(compFile);
        const targetMet = originalKB <= maxTargetKB;
        setCompResult({
          originalKB,
          compressedKB: originalKB,
          targetMet,
          url,
          name: compFile.name,
          note: targetMet
            ? t(
                `Your PDF is already ${originalKB} KB, which is within your ${maxTargetKB} KB target.`,
                `आपकी PDF पहले से ही ${originalKB} KB की है।`
              )
            : t(
                `Cannot safely re-compress PDFs below ${maxTargetKB} KB purely inside the browser without losing document legibility. Original file (${originalKB} KB) is preserved for download; please re-scan at lower DPI or use an authorised server-side PDF optimizer.`,
                `केवल ब्राउज़र में दस्तावेज़ की पठनीयता खोए बिना इस PDF को ${maxTargetKB} KB से नीचे कंप्रेस नहीं किया जा सकता। मूल फ़ाइल (${originalKB} KB) सुरक्षित रखी गई है।`
              ),
        });
      }
    } catch {
      setCompError(t('Failed to process file. Please try another file.', 'फ़ाइल प्रोसेस करने में विफल।'));
    } finally {
      setCompressing(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-charcoal-900">
          {t('Document Assistance & File Compression', 'दस्तावेज़ सहायता और फ़ाइल कंप्रेसर')}
        </h2>
        <p className="text-sm text-charcoal-700 mt-1">
          {t(
            'Generate scheme-specific checklists, mark documents ready or missing, and compress files down to 50 KB or higher limits.',
            'योजना के अनुसार दस्तावेज़ चेकलिस्ट देखें, स्थिति अपडेट करें और फ़ाइलें 50 KB या अन्य सीमाओं तक कंप्रेस करें।'
          )}
        </p>
      </div>

      {/* Checklist */}
      <div className="bg-white rounded-3xl border border-sage-200 shadow-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-bold text-charcoal-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-forest-700" />
            {t('Scheme Document Checklist', 'योजना दस्तावेज़ चेकलिस्ट')}
          </h3>
          <select
            value={selectedSchemeId}
            onChange={(e) => setSelectedSchemeId(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-sage-200 bg-ivory-50 text-sm"
          >
            {schemes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name[lang]}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-3">
          {scheme.requiredDocuments.map((doc) => {
            const key = `${scheme.id}_${doc.id}`;
            const entry = docStatusMap[key];
            const status = entry?.status || 'missing';
            return (
              <div
                key={doc.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border border-sage-200 bg-ivory-50/70"
              >
                <div className="space-y-0.5">
                  <div className="font-semibold text-charcoal-900 text-sm flex items-center gap-2">
                    {doc.name[lang]}
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sage-100 text-forest-800">
                      Max {doc.maxSizeKB} KB
                    </span>
                  </div>
                  <p className="text-xs text-charcoal-700">{doc.description[lang]}</p>
                  {entry?.file && (
                    <p className="text-xs text-forest-700 font-semibold">
                      {t('Uploaded:', 'अपलोड किया गया:')} {entry.file.name} ({entry.file.sizeKB} KB)
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={() =>
                      onUpdateDocStatus(
                        key,
                        status === 'available' ? 'missing' : 'available',
                        entry?.file
                      )
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                      status === 'available' || status === 'uploaded'
                        ? 'bg-forest-100 text-forest-800 border-forest-200'
                        : 'bg-white text-charcoal-700 border-sage-200 hover:bg-sage-50'
                    }`}
                  >
                    {status === 'available' || status === 'uploaded' ? (
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {t('Available', 'उपलब्ध')}
                      </span>
                    ) : (
                      t('Mark Available', 'उपलब्ध चिह्नित करें')
                    )}
                  </button>

                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest-700 hover:bg-forest-800 text-ivory-50 text-xs font-semibold transition">
                    <Upload className="w-3.5 h-3.5" />
                    {t('Upload', 'अपलोड')}
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="hidden"
                      onChange={(e) => handleUploadChecklistFile(doc.id, doc.maxSizeKB, e)}
                    />
                  </label>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Compression Tool */}
      <div className="bg-white rounded-3xl border border-sage-200 shadow-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Minimize2 className="w-5 h-5 text-forest-700" />
          <h3 className="font-bold text-charcoal-900">
            {t('File Compression Tool (PDF & Images)', 'फ़ाइल कंप्रेसर टूल (PDF और छवियाँ)')}
          </h3>
        </div>
        <p className="text-xs text-charcoal-700">
          {t(
            'Reduce large scanned documents to fit strict government portal upload limits including 50 KB.',
            'सरकारी पोर्टल की सख्त अपलोड सीमा (50 KB सहित) के लिए बड़े दस्तावेज़ों का आकार कम करें।'
          )}
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
              {t('Select PDF / JPG / PNG File', 'PDF / JPG / PNG फ़ाइल चुनें')}
            </label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => {
                setCompFile(e.target.files?.[0] || null);
                setCompResult(null);
                setCompError('');
              }}
              className="w-full text-xs text-charcoal-700 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-sage-100 file:text-forest-800 hover:file:bg-sage-200"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700 mb-1.5">
              {t('Maximum Target File Size (KB)', 'अधिकतम लक्ष्य फ़ाइल आकार (KB)')}
            </label>
            <select
              value={maxTargetKB}
              onChange={(e) => setMaxTargetKB(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sage-200 bg-ivory-50 text-sm"
            >
              <option value={50}>50 KB</option>
              <option value={100}>100 KB</option>
              <option value={200}>200 KB</option>
              <option value={250}>250 KB</option>
              <option value={300}>300 KB</option>
              <option value={500}>500 KB</option>
            </select>
          </div>
        </div>

        {compError && (
          <div className="flex items-center gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {compError}
          </div>
        )}

        <button
          onClick={handleCompress}
          disabled={compressing}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest-700 hover:bg-forest-800 text-ivory-50 text-sm font-semibold transition disabled:opacity-50"
        >
          <Minimize2 className="w-4 h-4" />
          {compressing ? t('Compressing...', 'कंप्रेस हो रहा है...') : t('Compress File', 'फ़ाइल कंप्रेस करें')}
        </button>

        {compResult && (
          <div
            className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              compResult.targetMet
                ? 'bg-forest-50 border-forest-200'
                : 'bg-mustard-50 border-mustard-200'
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-bold text-charcoal-900">
                {compResult.targetMet ? (
                  <CheckCircle2 className="w-4 h-4 text-forest-700 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-mustard-600 shrink-0" />
                )}
                <span>
                  {compResult.originalKB} KB → {compResult.compressedKB} KB
                </span>
              </div>
              <p className="text-xs text-charcoal-700">{compResult.note}</p>
            </div>
            <a
              href={compResult.url}
              download={compResult.name}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-700 hover:bg-forest-800 text-ivory-50 text-xs font-semibold shrink-0"
            >
              <Download className="w-4 h-4" />
              {t('Download File', 'डाउनलोड करें')}
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
