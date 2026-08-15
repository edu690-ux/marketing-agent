export interface GoogleDriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  iconUrl?: string;
  lastModified?: string;
  contentSnippet?: string;
  fullContent?: string;
  isFolder?: boolean;
  itemCount?: number;
  folderId?: string;
}

export interface PresetBrandDoc {
  id: string;
  title: string;
  category: 'persona' | 'compliance' | 'product_spec';
  description: string;
  tags: string[];
  content: string;
  isFolder?: boolean;
  containedFilesCount?: number;
}
