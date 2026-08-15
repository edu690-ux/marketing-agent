import React, { createContext, useContext, useState, useEffect } from 'react';
import { ContentFormatId, DirectorQuestion, AgentThinkingStep, TaskBrief, QAReport } from '../types/agent';
import { YouTubePostData } from '../types/youtube';
import { PresetBrandDoc, GoogleDriveFile } from '../types/drive';

interface ContentContextType {
  // Config & Keys
  apiKey: string;
  setApiKey: (key: string) => void;
  gasWebAppUrl: string;
  setGasWebAppUrl: (url: string) => void;
  imageModel: string;
  setImageModel: (model: string) => void;
  isApiKeyModalOpen: boolean;
  setIsApiKeyModalOpen: (open: boolean) => void;

  // Theme
  isDarkMode: boolean;
  toggleTheme: () => void;

  // Workflow Stage (1 to 5)
  currentStage: number;
  setCurrentStage: (stage: number) => void;
  maxReachedStage: number;
  setMaxReachedStage: (stage: number) => void;

  // Format & Multi-Knowledge Grounding
  selectedFormat: ContentFormatId;
  setSelectedFormat: (format: ContentFormatId) => void;
  selectedBrandDocs: PresetBrandDoc[];
  setSelectedBrandDocs: React.Dispatch<React.SetStateAction<PresetBrandDoc[]>>;
  toggleBrandDoc: (doc: PresetBrandDoc) => void;
  selectedBrandDoc: PresetBrandDoc | null; // Merged knowledge representation
  setSelectedBrandDoc: (doc: PresetBrandDoc | null) => void;
  connectedDriveFiles: GoogleDriveFile[];
  setConnectedDriveFiles: React.Dispatch<React.SetStateAction<GoogleDriveFile[]>>;
  isDriveModalOpen: boolean;
  setIsDriveModalOpen: (open: boolean) => void;

  // Input & Uploads
  briefText: string;
  setBriefText: (brief: string) => void;
  uploadedProductImage: string | null;
  setUploadedProductImage: (imgUrl: string | null) => void;
  includeImage: boolean;
  setIncludeImage: (include: boolean) => void;

  // Multi-Agent State
  isGenerating: boolean;
  setIsGenerating: (isGen: boolean) => void;
  thinkingSteps: AgentThinkingStep[];
  addThinkingStep: (step: Omit<AgentThinkingStep, 'id' | 'timestamp'>) => void;
  updateThinkingStepStatus: (id: string, status: AgentThinkingStep['status'], detail?: string) => void;
  clearThinkingSteps: () => void;

  // Director Interview
  directorQuestions: DirectorQuestion[];
  setDirectorQuestions: (questions: DirectorQuestion[]) => void;
  directorAnswers: Record<string, string>;
  setDirectorAnswer: (questionId: string, answer: string) => void;

  // Task Brief & QA
  taskBrief: TaskBrief | null;
  setTaskBrief: (brief: TaskBrief | null) => void;
  qaReport: QAReport | null;
  setQaReport: (report: QAReport | null) => void;

  // Final Output
  postData: YouTubePostData | null;
  setPostData: React.Dispatch<React.SetStateAction<YouTubePostData | null>>;
  
  // Reset
  resetWorkflow: () => void;
}

const ContentContext = createContext<ContentContextType | undefined>(undefined);

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [apiKey, setApiKeyState] = useState<string>(() => localStorage.getItem('google_ai_studio_key') || '');
  const [gasWebAppUrl, setGasWebAppUrlState] = useState<string>(() => localStorage.getItem('gas_web_app_url') || '');
  const [imageModel, setImageModel] = useState<string>('nano_banana_2_lite');
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState<boolean>(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);

  const [currentStage, setCurrentStageState] = useState<number>(1);
  const [maxReachedStage, setMaxReachedStage] = useState<number>(1);
  const [selectedFormat, setSelectedFormat] = useState<ContentFormatId>('single_product');

  const setCurrentStage = (stage: number) => {
    setCurrentStageState(stage);
    setMaxReachedStage(prev => Math.max(prev, stage));
  };
  
  // Multi-document selection array for Google Drive Grounding
  const [selectedBrandDocs, setSelectedBrandDocs] = useState<PresetBrandDoc[]>([]);
  const [connectedDriveFiles, setConnectedDriveFiles] = useState<GoogleDriveFile[]>([]);
  const [isDriveModalOpen, setIsDriveModalOpen] = useState<boolean>(false);

  const [briefText, setBriefText] = useState<string>('');
  const [uploadedProductImage, setUploadedProductImage] = useState<string | null>(null);
  const [includeImage, setIncludeImage] = useState<boolean>(true);

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [thinkingSteps, setThinkingSteps] = useState<AgentThinkingStep[]>([]);
  const [directorQuestions, setDirectorQuestions] = useState<DirectorQuestion[]>([]);
  const [directorAnswers, setDirectorAnswers] = useState<Record<string, string>>({});

  const [taskBrief, setTaskBrief] = useState<TaskBrief | null>(null);
  const [qaReport, setQaReport] = useState<QAReport | null>(null);
  const [postData, setPostData] = useState<YouTubePostData | null>(null);

  // Sync API Key to localStorage
  const setApiKey = (key: string) => {
    setApiKeyState(key);
    localStorage.setItem('google_ai_studio_key', key);
  };

  // Sync GAS Web App URL to localStorage
  const setGasWebAppUrl = (url: string) => {
    setGasWebAppUrlState(url);
    localStorage.setItem('gas_web_app_url', url);
  };

  // Multi-document toggle helper
  const toggleBrandDoc = (doc: PresetBrandDoc) => {
    setSelectedBrandDocs(prev => {
      const exists = prev.some(d => d.id === doc.id);
      if (exists) {
        // Remove if exists
        const remaining = prev.filter(d => d.id !== doc.id);
        return remaining;
      } else {
        // Add if not exists
        return [...prev, doc];
      }
    });
  };

  // Backward compatibility setter
  const setSelectedBrandDoc = (doc: PresetBrandDoc | null) => {
    if (doc) {
      setSelectedBrandDocs([doc]);
    } else {
      setSelectedBrandDocs([]);
    }
  };

  // Dynamic merged multi-doc representation for RAG Grounding
  const selectedBrandDoc: PresetBrandDoc | null = selectedBrandDocs.length === 0 
    ? null 
    : {
        id: 'merged_active_grounding_docs',
        title: selectedBrandDocs.length === 1 
          ? selectedBrandDocs[0].title 
          : `📚 통합 사내 지식 (${selectedBrandDocs.length}개 문서 결합)`,
        category: 'product_spec',
        description: `총 ${selectedBrandDocs.length}개의 구글 드라이브 문서가 실시간 연동되어 통합 주입됩니다.`,
        tags: Array.from(new Set(selectedBrandDocs.flatMap(d => d.tags))),
        content: selectedBrandDocs.map((d, idx) => `=== [문서 ${idx + 1}: ${d.title}] ===\n카테고리: ${d.category}\n내용:\n${d.content}\n`).join('\n\n')
      };

  // Sync Dark mode to document class
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(prev => !prev);

  const addThinkingStep = (step: Omit<AgentThinkingStep, 'id' | 'timestamp'>) => {
    const newStep: AgentThinkingStep = {
      ...step,
      id: `step-${Date.now()}-${Math.random()}`,
      timestamp: new Date().toLocaleTimeString('ko-KR', { hour12: false })
    };
    setThinkingSteps(prev => [...prev, newStep]);
  };

  const updateThinkingStepStatus = (id: string, status: AgentThinkingStep['status'], detail?: string) => {
    setThinkingSteps(prev =>
      prev.map(step => (step.id === id ? { ...step, status, detail: detail || step.detail } : step))
    );
  };

  const clearThinkingSteps = () => {
    setThinkingSteps([]);
  };

  const setDirectorAnswer = (questionId: string, answer: string) => {
    setDirectorAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const resetWorkflow = () => {
    setCurrentStageState(1);
    setMaxReachedStage(1);
    setBriefText('');
    setUploadedProductImage(null);
    setIncludeImage(true);
    setDirectorQuestions([]);
    setDirectorAnswers({});
    setThinkingSteps([]);
    setTaskBrief(null);
    setQaReport(null);
    setPostData(null);
  };

  return (
    <ContentContext.Provider
      value={{
        apiKey,
        setApiKey,
        gasWebAppUrl,
        setGasWebAppUrl,
        imageModel,
        setImageModel,
        isApiKeyModalOpen,
        setIsApiKeyModalOpen,
        isDarkMode,
        toggleTheme,
        currentStage,
        setCurrentStage,
        maxReachedStage,
        setMaxReachedStage,
        selectedFormat,
        setSelectedFormat,
        selectedBrandDocs,
        setSelectedBrandDocs,
        toggleBrandDoc,
        selectedBrandDoc,
        setSelectedBrandDoc,
        connectedDriveFiles,
        setConnectedDriveFiles,
        isDriveModalOpen,
        setIsDriveModalOpen,
        briefText,
        setBriefText,
        uploadedProductImage,
        setUploadedProductImage,
        includeImage,
        setIncludeImage,
        isGenerating,
        setIsGenerating,
        thinkingSteps,
        addThinkingStep,
        updateThinkingStepStatus,
        clearThinkingSteps,
        directorQuestions,
        setDirectorQuestions,
        directorAnswers,
        setDirectorAnswer,
        taskBrief,
        setTaskBrief,
        qaReport,
        setQaReport,
        postData,
        setPostData,
        resetWorkflow
      }}
    >
      {children}
    </ContentContext.Provider>
  );
};

export const useContent = () => {
  const context = useContext(ContentContext);
  if (!context) {
    throw new Error('useContent must be used within a ContentProvider');
  }
  return context;
};
