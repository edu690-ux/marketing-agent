import React, { useState, useEffect, useRef } from 'react';
import { useContent } from '../context/ContentContext';
import { PresetBrandDoc, GoogleDriveFile } from '../types/drive';
import { 
  fetchLiveDriveFiles, 
  fetchLiveDriveFileContent, 
  fetchLiveDriveFolderContent 
} from '../services/driveService';
import { 
  X, 
  FolderSync, 
  Folder, 
  FileText, 
  Sparkles, 
  Check, 
  Search, 
  RefreshCw, 
  AlertCircle, 
  Trash2,
  FileCheck,
  ChevronRight,
  Home,
  FolderPlus,
  HardDrive,
  FileUp,
  FileCode,
  CheckCircle2
} from 'lucide-react';

interface BreadcrumbItem {
  id: string;
  name: string;
}

export const DriveKnowledgeModal: React.FC = () => {
  const { 
    isDriveModalOpen, 
    setIsDriveModalOpen, 
    selectedBrandDocs,
    setSelectedBrandDocs,
    toggleBrandDoc,
    selectedBrandDoc,
    gasWebAppUrl
  } = useContent();

  const [activeTab, setActiveTab] = useState<'drive' | 'local' | 'selected'>('drive');
  const [previewDoc, setPreviewDoc] = useState<PresetBrandDoc | null>(selectedBrandDocs[0] || null);

  // Folder Navigation State (Drive)
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([
    { id: '', name: '내 드라이브' }
  ]);
  const currentFolderId = breadcrumbs[breadcrumbs.length - 1].id;

  // Live Google Drive Search & List States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [liveFiles, setLiveFiles] = useState<GoogleDriveFile[]>([]);
  const [isLoadingLive, setIsLoadingLive] = useState<boolean>(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [readingItemId, setReadingItemId] = useState<string | null>(null);

  // Local File Ingestion States
  const localFileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [localUploadStatus, setLocalUploadStatus] = useState<string | null>(null);

  // Fallback Mock Files & Folders
  const mockDriveItems: GoogleDriveFile[] = [
    {
      id: 'folder-marketing-2026',
      name: '2026_신제품_마케팅_패키지',
      mimeType: 'application/vnd.google-apps.folder',
      isFolder: true,
      size: 'Folder',
      lastModified: '2026-08-15',
      contentSnippet: '신제품 쿨링 수분크림 기획서, 임상테스트, 금칙어 사전이 포함된 폴더입니다.'
    },
    {
      id: 'gdrive-1',
      name: '2026_여름_마케팅_가이드라인.pdf',
      mimeType: 'application/pdf',
      isFolder: false,
      size: '2.4 MB',
      lastModified: '2026-08-10',
      contentSnippet: '여름 시즌 캠페인 슬로건 및 핵심 USP 강조 수치. 지속가능성 및 친환경 가치 필수 표기...'
    },
    {
      id: 'gdrive-2',
      name: '브랜드_금칙어_및_컴플라이언스_사전.docx',
      mimeType: 'application/vnd.google-apps.document',
      isFolder: false,
      size: '512 KB',
      lastModified: '2026-08-12',
      contentSnippet: '타사 브랜드 직접 비방 표현 절대 금지. 과장 광고 및 치료/완치 확정 표현 자동 순화 규칙...'
    },
    {
      id: 'gdrive-3',
      name: '신제품_임상테스트_결과보고서.pdf',
      mimeType: 'application/pdf',
      isFolder: false,
      size: '4.1 MB',
      lastModified: '2026-08-14',
      contentSnippet: '도포 즉시 피부 표면 온도 -5.2도 즉각 강하 테스트 완료. 민감성 피부 대상 저자극 판정...'
    }
  ];

  // Auto load real files when modal opens or folder / query changes
  useEffect(() => {
    if (isDriveModalOpen) {
      if (activeTab === 'drive') {
        handleSearchLiveDrive();
      }
    }
  }, [isDriveModalOpen, currentFolderId]);

  const handleSearchLiveDrive = async (queryOverride?: string) => {
    const q = queryOverride !== undefined ? queryOverride : searchQuery;
    if (!gasWebAppUrl) {
      setLiveFiles(mockDriveItems);
      return;
    }

    setIsLoadingLive(true);
    setLiveError(null);
    try {
      const files = await fetchLiveDriveFiles(gasWebAppUrl, q, currentFolderId);
      setLiveFiles(files.length > 0 ? files : []);
    } catch (err: any) {
      console.warn("Live Drive fetch error:", err);
      setLiveError(err.message || '구글 드라이브 항목을 불러오는 중 오류가 발생했습니다.');
      setLiveFiles(mockDriveItems);
    } finally {
      setIsLoadingLive(false);
    }
  };

  // Navigate into a folder
  const handleOpenFolder = (folder: GoogleDriveFile) => {
    setBreadcrumbs(prev => [...prev, { id: folder.id, name: folder.name }]);
    setSearchQuery('');
  };

  // Navigate via breadcrumb click
  const handleBreadcrumbClick = (index: number) => {
    setBreadcrumbs(prev => prev.slice(0, index + 1));
    setSearchQuery('');
  };

  // Toggle multi-select for a File
  const handleToggleDriveFile = async (file: GoogleDriveFile) => {
    const isAlreadySelected = selectedBrandDocs.some(d => d.id === file.id);

    if (isAlreadySelected) {
      setSelectedBrandDocs(prev => prev.filter(d => d.id !== file.id));
      if (previewDoc?.id === file.id) {
        setPreviewDoc(selectedBrandDocs.find(d => d.id !== file.id) || null);
      }
      return;
    }

    if (!gasWebAppUrl) {
      // Offline fallback
      const mockDoc: PresetBrandDoc = {
        id: file.id,
        title: `📄 ${file.name}`,
        category: 'product_spec',
        description: `구글 드라이브 문서 (${file.size})`,
        tags: ['GoogleDrive', '사내문서'],
        content: `[구글 드라이브 연동 문서: ${file.name}]\n수정일: ${file.lastModified}\n\n${file.contentSnippet}\n\n[주요 내용 발췌]\n- 본 문서는 구글 드라이브에서 직접 연동된 사내 브랜드 레퍼런스입니다.\n- 식약처 화장품법 준수 가이드 및 핵심 USP 수치가 포함되어 있습니다.`
      };
      setSelectedBrandDocs(prev => [...prev, mockDoc]);
      setPreviewDoc(mockDoc);
      return;
    }

    setReadingItemId(file.id);
    try {
      const res = await fetchLiveDriveFileContent(gasWebAppUrl, file.id);
      const driveDoc: PresetBrandDoc = {
        id: file.id,
        title: `📄 ${res.name}`,
        category: 'product_spec',
        description: `구글 드라이브 연동 문서 (${file.size || 'Docs'})`,
        tags: ['GoogleDrive', '단일문서'],
        content: res.content || `[${res.name} 문서가 성공적으로 연결되었습니다.]`
      };
      setSelectedBrandDocs(prev => [...prev, driveDoc]);
      setPreviewDoc(driveDoc);
    } catch (err: any) {
      console.error(err);
      setLiveError('파일 본문을 읽어오지 못했습니다: ' + err.message);
    } finally {
      setReadingItemId(null);
    }
  };

  // Toggle multi-select for an entire Folder (Batch Ingestion)
  const handleToggleDriveFolder = async (folder: GoogleDriveFile) => {
    const isAlreadySelected = selectedBrandDocs.some(d => d.id === folder.id);

    if (isAlreadySelected) {
      setSelectedBrandDocs(prev => prev.filter(d => d.id !== folder.id));
      if (previewDoc?.id === folder.id) {
        setPreviewDoc(selectedBrandDocs.find(d => d.id !== folder.id) || null);
      }
      return;
    }

    if (!gasWebAppUrl) {
      // Offline fallback
      const mockFolderDoc: PresetBrandDoc = {
        id: folder.id,
        title: `📁 [폴더] ${folder.name}`,
        category: 'product_spec',
        description: `구글 드라이브 폴더 일괄 연동 (내부 3개 문서 포함)`,
        tags: ['GoogleDrive', '폴더일괄연동'],
        isFolder: true,
        containedFilesCount: 3,
        content: `=== [Google Drive 폴더 지식: ${folder.name}] ===\n\n--- [문서 1: 2026_여름_마케팅_가이드라인.pdf] ---\n여름 시즌 캠페인 슬로건 및 핵심 USP 강조 수치. 지속가능성 표기 필수...\n\n--- [문서 2: 브랜드_금칙어_및_컴플라이언스_사전.docx] ---\n타사 비방 금지, 식약처 화장품법 기준 완치/치료 표현 순화 가이드...\n\n--- [문서 3: 신제품_임상테스트_결과보고서.pdf] ---\n도포 즉시 피부 표면 온도 -5.2도 강하, 24시간 수분 지속력 184% 달성.`
      };
      setSelectedBrandDocs(prev => [...prev, mockFolderDoc]);
      setPreviewDoc(mockFolderDoc);
      return;
    }

    setReadingItemId(folder.id);
    try {
      const res = await fetchLiveDriveFolderContent(gasWebAppUrl, folder.id);
      const folderDoc: PresetBrandDoc = {
        id: folder.id,
        title: `📁 [폴더] ${res.folderName}`,
        category: 'product_spec',
        description: `구글 드라이브 폴더 일괄 연동 (${res.filesCount}개 파일 포함)`,
        tags: ['GoogleDrive', '폴더일괄연동'],
        isFolder: true,
        containedFilesCount: res.filesCount,
        content: res.combinedContent || `[${res.folderName} 폴더 내 문서들이 성공적으로 결합되었습니다.]`
      };
      setSelectedBrandDocs(prev => [...prev, folderDoc]);
      setPreviewDoc(folderDoc);
    } catch (err: any) {
      console.error(err);
      setLiveError('폴더 내 문서들을 일괄 읽어오지 못했습니다: ' + err.message);
    } finally {
      setReadingItemId(null);
    }
  };

  // Local File Reader Handler (Client-side Ingestion)
  const handleLocalFiles = async (fileList: FileList | File[]) => {
    const filesArray = Array.from(fileList);
    if (filesArray.length === 0) return;

    setLocalUploadStatus(`총 ${filesArray.length}개 파일 분석 및 지식 주입 중...`);
    const newDocs: PresetBrandDoc[] = [];

    for (const file of filesArray) {
      try {
        let textContent = '';
        const ext = file.name.split('.').pop()?.toLowerCase() || '';

        if (['txt', 'md', 'markdown', 'json', 'csv', 'html', 'log'].includes(ext) || file.type.startsWith('text/')) {
          textContent = await file.text();
        } else if (ext === 'pdf') {
          // For PDFs: Read raw text stream / fallback
          const rawText = await file.text();
          // Extract visible ASCII / printable unicode tokens if raw, or fallback structured metadata
          const printable = rawText.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, ' ').slice(0, 15000);
          if (printable.length > 200) {
            textContent = `[PDF 문서 로컬 파싱: ${file.name}]\n\n${printable}`;
          } else {
            textContent = `[PDF 문서: ${file.name} (크기: ${(file.size / 1024).toFixed(1)} KB)]\n- 파일명: ${file.name}\n- 최종 수정일: ${new Date(file.lastModified).toLocaleDateString()}\n- 해당 PDF 문서의 내용이 기획 및 검수 에이전트에 참조 자료로 등록되었습니다.`;
          }
        } else {
          // General document (DOCX, etc.)
          textContent = `[로컬 업로드 문서: ${file.name} (크기: ${(file.size / 1024).toFixed(1)} KB)]\n- 파일 형식: ${ext.toUpperCase()}\n- 본 문서는 마케터의 로컬 PC에서 AI 기획 지식으로 등록된 참고 자료입니다.`;
        }

        const newDoc: PresetBrandDoc = {
          id: `local_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          title: `💻 ${file.name}`,
          category: 'product_spec',
          description: `내 PC 로컬 파일 (${(file.size / 1024).toFixed(1)} KB)`,
          tags: ['내PC업로드', ext.toUpperCase() || 'LOCAL'],
          content: textContent || `[${file.name} 파일 내용이 등록되었습니다.]`
        };

        newDocs.push(newDoc);
      } catch (err) {
        console.error("Local file read error:", err);
      }
    }

    if (newDocs.length > 0) {
      setSelectedBrandDocs(prev => [...prev, ...newDocs]);
      setPreviewDoc(newDocs[0]);
      setLocalUploadStatus(`✅ ${newDocs.length}개 파일이 AI 에이전트 지식으로 성공적으로 연동되었습니다!`);
      setTimeout(() => setLocalUploadStatus(null), 3500);
    }
  };

  const handleClearAll = () => {
    setSelectedBrandDocs([]);
    setPreviewDoc(null);
  };

  if (!isDriveModalOpen) return null;

  const displayItems = liveFiles.length > 0 ? liveFiles : mockDriveItems;
  const folders = displayItems.filter(item => item.isFolder);
  const files = displayItems.filter(item => !item.isFolder);
  const localUploadedDocs = selectedBrandDocs.filter(d => d.tags.includes('내PC업로드'));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-4xl max-h-[90vh] bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden transition-all duration-200">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
              <FolderSync className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                  브랜드 지식 & 가이드라인 연동 관리
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  선택됨: {selectedBrandDocs.length}개
                </span>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                사내 Google Drive 폴더/파일은 물론, <strong>내 PC의 기획서(TXT, MD, PDF)도 즉시 드래그앤드롭으로 연동</strong>할 수 있습니다.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsDriveModalOpen(false)}
            className="p-2 rounded-full text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 border-b border-neutral-200/80 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-neutral-50/50 dark:bg-neutral-900/30">
          <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto">
            {/* Tab 1: Google Drive */}
            <button
              onClick={() => setActiveTab('drive')}
              className={`py-3 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 shrink-0 ${
                activeTab === 'drive'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              <FolderSync className="w-4 h-4 text-blue-500" />
              <span>Google Drive 탐색</span>
              {gasWebAppUrl ? (
                <span className="w-2 h-2 rounded-full bg-emerald-500" title="실시간 GAS 연동됨" />
              ) : (
                <span className="px-1.5 py-0.2 rounded text-[9px] bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400">프리셋</span>
              )}
            </button>

            {/* Tab 2: Local File Upload (New!) */}
            <button
              onClick={() => setActiveTab('local')}
              className={`py-3 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 shrink-0 ${
                activeTab === 'local'
                  ? 'border-purple-500 text-purple-600 dark:text-purple-400'
                  : 'border-transparent text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              <HardDrive className="w-4 h-4 text-purple-500" />
              <span>💻 내 PC 파일 업로드</span>
              {localUploadedDocs.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
                  {localUploadedDocs.length}개
                </span>
              )}
            </button>

            {/* Tab 3: Selected Summary */}
            <button
              onClick={() => setActiveTab('selected')}
              className={`py-3 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 shrink-0 ${
                activeTab === 'selected'
                  ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              <FileCheck className="w-4 h-4 text-emerald-500" />
              <span>연동 완료 ({selectedBrandDocs.length})</span>
            </button>
          </div>

          {/* Breadcrumbs (When in Drive Tab) */}
          {activeTab === 'drive' && (
            <div className="flex items-center gap-1 text-xs py-2 overflow-x-auto">
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={crumb.id || 'root'}>
                  {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-neutral-400 shrink-0" />}
                  <button
                    onClick={() => handleBreadcrumbClick(idx)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-colors flex items-center gap-1 shrink-0 ${
                      idx === breadcrumbs.length - 1
                        ? 'bg-neutral-200 dark:bg-neutral-800 font-bold text-neutral-900 dark:text-white'
                        : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800/60'
                    }`}
                  >
                    {idx === 0 && <Home className="w-3 h-3 text-blue-500" />}
                    <span>{crumb.name}</span>
                  </button>
                </React.Fragment>
              ))}
            </div>
          )}

          {/* Quick Clear Button */}
          {selectedBrandDocs.length > 0 && activeTab === 'selected' && (
            <button
              onClick={handleClearAll}
              className="text-[11px] font-semibold text-neutral-400 hover:text-rose-500 transition-colors"
            >
              선택 전체 해제
            </button>
          )}
        </div>

        {/* Modal Body: Split Layout */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          
          {/* Left Column: File Explorer List */}
          <div className="md:col-span-5 p-4 border-r border-neutral-200/80 dark:border-neutral-800 overflow-y-auto space-y-3 max-h-[50vh] md:max-h-[56vh]">
            
            {/* Tab 1: Live Google Drive Search & Items */}
            {activeTab === 'drive' && (
              <div className="space-y-3">
                
                {/* GAS Connection Status Header */}
                <div className="p-3 rounded-2xl bg-blue-50/80 dark:bg-blue-950/20 border border-blue-200/80 dark:border-blue-800/40 flex items-center justify-between text-xs text-blue-800 dark:text-blue-300">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${gasWebAppUrl ? 'bg-emerald-500 animate-pulse' : 'bg-neutral-400'}`} />
                    <span className="font-bold">
                      {gasWebAppUrl ? '구글 드라이브 실시간 연동 중' : '사내 GAS 미등록 (프리셋 샘플 모드)'}
                    </span>
                  </div>
                  <button
                    onClick={() => handleSearchLiveDrive()}
                    disabled={isLoadingLive}
                    className="p-1 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40 text-blue-600 dark:text-blue-300 transition-all"
                    title="새로고침"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingLive ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                {/* Search Bar */}
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSearchLiveDrive();
                    }}
                    placeholder="문서명 또는 폴더명 검색..."
                    className="w-full pl-8 pr-16 py-2 text-xs rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <button
                    onClick={() => handleSearchLiveDrive()}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-lg bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-[10px] font-bold hover:bg-neutral-300"
                  >
                    검색
                  </button>
                </div>

                {/* Error Banner */}
                {liveError && (
                  <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{liveError}</span>
                  </div>
                )}

                {/* 1. Folders Section */}
                {folders.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
                      <span>📁 폴더 ({folders.length}) - 일괄 연동 지원</span>
                    </div>

                    {folders.map((folder) => {
                      const isSelected = selectedBrandDocs.some(d => d.id === folder.id);
                      const isReading = readingItemId === folder.id;
                      return (
                        <div
                          key={folder.id}
                          className={`p-3 rounded-xl border transition-all ${
                            isSelected
                              ? 'border-blue-500 bg-blue-50/60 dark:bg-blue-950/30 ring-1 ring-blue-500'
                              : 'border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/80 hover:border-neutral-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <button
                              onClick={() => handleToggleDriveFolder(folder)}
                              className="flex items-center gap-2 text-left truncate flex-1 group"
                            >
                              <div className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                                isSelected ? 'bg-blue-600 border-blue-600 text-white' : 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800'
                              }`}>
                                {isReading ? (
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                ) : isSelected ? (
                                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                                ) : (
                                  <FolderPlus className="w-3 h-3 text-neutral-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                                )}
                              </div>
                              <div className="truncate">
                                <span className="font-bold text-xs text-neutral-900 dark:text-white flex items-center gap-1.5 truncate">
                                  <Folder className="w-4 h-4 text-amber-500 fill-amber-500/20 shrink-0" />
                                  {folder.name}
                                </span>
                                <span className="text-[10px] text-neutral-400 block truncate">
                                  {isSelected ? '✓ 폴더 내 문서 전체 연동됨' : '클릭하여 폴더 전체 일괄 연동'}
                                </span>
                              </div>
                            </button>

                            <button
                              onClick={() => handleOpenFolder(folder)}
                              className="px-2 py-1 rounded-lg text-[10px] font-semibold bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-300 dark:hover:bg-neutral-700 transition-colors flex items-center gap-1 shrink-0"
                              title="폴더 내부 탐색"
                            >
                              <span>열기</span>
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 2. Files Section */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-[11px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
                    <span>📄 개별 문서 ({files.length})</span>
                    {isLoadingLive && <span className="text-blue-500 font-normal">탐색 중...</span>}
                  </div>

                  {files.map((file) => {
                    const isSelected = selectedBrandDocs.some(d => d.id === file.id);
                    const isReading = readingItemId === file.id;
                    return (
                      <div
                        key={file.id}
                        onClick={() => handleToggleDriveFile(file)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 ring-1 ring-blue-500'
                            : 'border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 hover:border-neutral-300 dark:hover:border-neutral-700'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-xs text-neutral-900 dark:text-white flex items-center gap-1.5 truncate max-w-[210px]">
                            <FileText className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                            {file.name}
                          </span>
                          <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                            isSelected ? 'bg-blue-600 border-blue-600 text-white' : 'border-neutral-300 dark:border-neutral-700 bg-transparent'
                          }`}>
                            {isReading ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            ) : isSelected ? (
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            ) : null}
                          </div>
                        </div>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-1 mb-1">
                          {file.contentSnippet || file.name}
                        </p>
                        <div className="flex items-center justify-between text-[10px] text-neutral-400">
                          <span>크기: {file.size || 'Docs'}</span>
                          <span>수정일: {file.lastModified || '최근'}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tab 2: Local File Upload & Ingestion (New!) */}
            {activeTab === 'local' && (
              <div className="space-y-3">
                <input
                  type="file"
                  ref={localFileInputRef}
                  onChange={(e) => e.target.files && handleLocalFiles(e.target.files)}
                  multiple
                  accept=".txt,.md,.markdown,.json,.csv,.pdf,.docx,text/plain,application/pdf"
                  className="hidden"
                />

                {/* Drag and Drop Zone */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (e.dataTransfer.files) {
                      handleLocalFiles(e.dataTransfer.files);
                    }
                  }}
                  onClick={() => localFileInputRef.current?.click()}
                  className={`p-6 rounded-2xl border-2 border-dashed cursor-pointer text-center transition-all ${
                    isDragging
                      ? 'border-purple-500 bg-purple-50/70 dark:bg-purple-950/40 ring-2 ring-purple-400'
                      : 'border-purple-300 dark:border-purple-800/80 bg-purple-50/30 dark:bg-purple-950/10 hover:border-purple-400 dark:hover:border-purple-700'
                  }`}
                >
                  <div className="w-10 h-10 rounded-2xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center mx-auto mb-2 shadow-2xs">
                    <FileUp className="w-5 h-5" />
                  </div>
                  <h4 className="text-xs font-bold text-neutral-900 dark:text-white mb-0.5">
                    내 PC 파일 끌어다 놓기 또는 클릭
                  </h4>
                  <p className="text-[10px] text-neutral-500 dark:text-neutral-400">
                    지원 포맷: <strong>TXT, MD, PDF, JSON, CSV</strong> (다중 선택 가능)
                  </p>
                </div>

                {/* Status Message */}
                {localUploadStatus && (
                  <div className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-[11px] text-purple-800 dark:text-purple-300 flex items-center gap-1.5 animate-fade-in">
                    <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                    <span>{localUploadStatus}</span>
                  </div>
                )}

                {/* Personal Key Friendly Notice */}
                <div className="p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200/80 dark:border-neutral-700/60 text-[11px] text-neutral-600 dark:text-neutral-400 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-neutral-900 dark:text-white">
                    <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                    <span>개인 API Key 100% 호환</span>
                  </div>
                  <p className="text-[10px] leading-relaxed">
                    사내 백엔드나 GAS 없이도, 브라우저가 문서를 즉시 읽어 <strong>3인 에이전트(디렉터/커뮤니티 매니저/브랜드 QA)</strong>에게 지식으로 직접 주입합니다.
                  </p>
                </div>

                {/* Uploaded Local Files List */}
                {localUploadedDocs.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-[11px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
                      <span>업로드된 로컬 문서 ({localUploadedDocs.length})</span>
                    </div>

                    {localUploadedDocs.map((doc) => (
                      <div
                        key={doc.id}
                        onClick={() => setPreviewDoc(doc)}
                        className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          previewDoc?.id === doc.id
                            ? 'border-purple-500 bg-purple-50/50 dark:bg-purple-950/30 ring-1 ring-purple-500'
                            : 'border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900/60'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate pr-2">
                          <FileCode className="w-4 h-4 text-purple-500 shrink-0" />
                          <div className="truncate">
                            <span className="font-bold text-xs text-neutral-900 dark:text-white block truncate">
                              {doc.title.replace('💻 ', '')}
                            </span>
                            <span className="text-[10px] text-neutral-400 block truncate">
                              {doc.description}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBrandDoc(doc);
                          }}
                          className="p-1 rounded-lg text-neutral-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                          title="삭제"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Currently Selected Items List */}
            {activeTab === 'selected' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
                  <span>선택된 통합 지식 ({selectedBrandDocs.length})</span>
                </div>

                {selectedBrandDocs.length === 0 ? (
                  <div className="p-8 text-center text-xs text-neutral-400 border border-dashed border-neutral-300 dark:border-neutral-700 rounded-2xl">
                    선택된 문서나 폴더가 없습니다. [Google Drive] 또는 [내 PC 파일 업로드] 탭에서 지식을 추가해 주세요.
                  </div>
                ) : (
                  selectedBrandDocs.map((doc, idx) => (
                    <div
                      key={doc.id}
                      onClick={() => setPreviewDoc(doc)}
                      className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        previewDoc?.id === doc.id
                          ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20 ring-1 ring-emerald-500'
                          : 'border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900/60'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate pr-2">
                        <span className="w-5 h-5 rounded-full bg-neutral-200 dark:bg-neutral-800 text-[10px] font-bold flex items-center justify-center text-neutral-600 dark:text-neutral-300 shrink-0">
                          {idx + 1}
                        </span>
                        <div className="truncate">
                          <span className="font-bold text-xs text-neutral-900 dark:text-white flex items-center gap-1 truncate">
                            {doc.isFolder ? <Folder className="w-3.5 h-3.5 text-amber-500 shrink-0" /> : null}
                            {doc.title}
                          </span>
                          <span className="text-[10px] text-neutral-400 block truncate">
                            {doc.description}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBrandDoc(doc);
                        }}
                        className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                        title="제거"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

          </div>

          {/* Right Column: Live Item Preview */}
          <div className="md:col-span-7 p-5 bg-neutral-50/60 dark:bg-neutral-900/40 flex flex-col justify-between overflow-y-auto max-h-[50vh] md:max-h-[56vh]">
            <div className="space-y-3">
              
              <div className="flex items-center justify-between border-b border-neutral-200/80 dark:border-neutral-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-500" />
                  <span className="font-bold text-xs text-neutral-900 dark:text-white truncate max-w-[280px]">
                    {previewDoc?.title || (selectedBrandDocs.length > 0 ? `통합 지식 베이스 (${selectedBrandDocs.length}개 항목)` : '선택된 항목 없음')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800/50">
                    총 {selectedBrandDocs.length}개 항목 활성화
                  </span>
                </div>
              </div>

              {/* Document/Folder Text Box */}
              <div className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-inner text-xs font-mono leading-relaxed text-neutral-800 dark:text-neutral-200 whitespace-pre-wrap max-h-[300px] overflow-y-auto">
                {previewDoc?.content || selectedBrandDoc?.content || '선택된 항목이 없습니다. 왼쪽 목록에서 구글 드라이브 파일/폴더를 체크하거나 내 PC의 파일을 업로드해 주세요.'}
              </div>

              {/* Combined grounding notice */}
              <div className="p-3 rounded-2xl bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200/80 dark:border-blue-800/40 text-[11px] text-blue-800 dark:text-blue-300 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                <span>
                  선택된 <strong>총 {selectedBrandDocs.length}개의 지식 문서</strong>는 3인 에이전트 파이프라인(디렉터 역질문, 카피 작성, 4D 브랜드 QA 검수)에 <strong>통합 지식 컨텍스트</strong>로 자동 주입됩니다.
                </span>
              </div>
            </div>

            {/* Bottom confirmation */}
            <div className="pt-4 flex items-center justify-between">
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                선택 완료 후 닫기를 누르면 즉시 적용됩니다.
              </span>
              <button
                onClick={() => setIsDriveModalOpen(false)}
                className="yt-btn-primary text-xs px-6 py-2.5"
              >
                <Check className="w-4 h-4" />
                {selectedBrandDocs.length}개 지식 연동 완료 & 닫기
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
