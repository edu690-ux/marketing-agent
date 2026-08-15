import { GoogleDriveFile } from '../types/drive';

/**
 * Fetch files and folders from User's Google Drive via Google Apps Script Proxy
 * Uses GET request with action=list_drive_files which is 100% CORS-friendly in Google Apps Script.
 */
export async function fetchLiveDriveFiles(
  gasUrl: string, 
  query?: string,
  folderId?: string
): Promise<GoogleDriveFile[]> {
  if (!gasUrl || !gasUrl.startsWith('https://script.google.com')) {
    throw new Error('유효한 Google Apps Script Web App URL이 설정되지 않았습니다.');
  }

  const cleanUrl = gasUrl.split('?')[0];
  const params = new URLSearchParams({
    action: 'list_drive_files',
    query: query || '',
    folderId: folderId || ''
  });
  const targetUrl = `${cleanUrl}?${params.toString()}`;

  try {
    const response = await fetch(targetUrl, {
      method: 'GET'
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Google Drive API 호출 오류 (${response.status}): ${errText}`);
    }

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }

    return data.files || [];
  } catch (err: any) {
    // If GET fails, try POST fallback
    const postRes = await fetch(cleanUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        actionType: 'list_drive_files',
        query: query || '',
        folderId: folderId || ''
      })
    });

    if (!postRes.ok) {
      throw new Error(err.message || '드라이브 연동 응답 실패');
    }

    const postData = await postRes.json();
    if (postData.error) throw new Error(postData.error);
    return postData.files || [];
  }
}

/**
 * Fetch complete text content of a specific Google Drive file (Docs/Text/PDF)
 */
export async function fetchLiveDriveFileContent(gasUrl: string, fileId: string): Promise<{ name: string; content: string; mimeType: string }> {
  if (!gasUrl || !gasUrl.startsWith('https://script.google.com')) {
    throw new Error('유효한 Google Apps Script Web App URL이 설정되지 않았습니다.');
  }

  const cleanUrl = gasUrl.split('?')[0];
  const targetUrl = `${cleanUrl}?action=read_drive_file&fileId=${encodeURIComponent(fileId)}`;

  try {
    const response = await fetch(targetUrl, {
      method: 'GET'
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Google Drive 파일 읽기 오류 (${response.status}): ${errText}`);
    }

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }

    return {
      name: data.name || '구글 드라이브 문서',
      content: data.content || '',
      mimeType: data.mimeType || ''
    };
  } catch (err: any) {
    // POST Fallback
    const postRes = await fetch(cleanUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        actionType: 'read_drive_file',
        fileId
      })
    });

    if (!postRes.ok) throw new Error(err.message || '파일 본문 읽기 실패');
    const postData = await postRes.json();
    if (postData.error) throw new Error(postData.error);
    return {
      name: postData.name || '구글 드라이브 문서',
      content: postData.content || '',
      mimeType: postData.mimeType || ''
    };
  }
}

/**
 * Fetch all document contents inside an entire Google Drive folder at once
 */
export async function fetchLiveDriveFolderContent(
  gasUrl: string, 
  folderId: string
): Promise<{ folderName: string; combinedContent: string; filesCount: number }> {
  if (!gasUrl || !gasUrl.startsWith('https://script.google.com')) {
    throw new Error('유효한 Google Apps Script Web App URL이 설정되지 않았습니다.');
  }

  const cleanUrl = gasUrl.split('?')[0];
  const targetUrl = `${cleanUrl}?action=read_drive_folder&folderId=${encodeURIComponent(folderId)}`;

  try {
    const response = await fetch(targetUrl, {
      method: 'GET'
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Google Drive 폴더 읽기 오류 (${response.status}): ${errText}`);
    }

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }

    return {
      folderName: data.folderName || '구글 드라이브 폴더',
      combinedContent: data.combinedContent || '',
      filesCount: data.filesCount || 0
    };
  } catch (err: any) {
    // POST Fallback
    const postRes = await fetch(cleanUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        actionType: 'read_drive_folder',
        folderId
      })
    });

    if (!postRes.ok) throw new Error(err.message || '폴더 일괄 읽기 실패');
    const postData = await postRes.json();
    if (postData.error) throw new Error(postData.error);
    return {
      folderName: postData.folderName || '구글 드라이브 폴더',
      combinedContent: postData.combinedContent || '',
      filesCount: postData.filesCount || 0
    };
  }
}
