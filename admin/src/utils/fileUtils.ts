/**
 * Download file from Cloudinary URL
 */
export const downloadFromCloudinary = async (url: string, filename: string): Promise<boolean> => {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const blob = await response.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
    return true;
  } catch (error) {
    console.error('Download error:', error);
    return false;
  }
};

/**
 * Get file extension from filename
 */
export const getFileExtension = (filename: string): string => {
  const parts = filename.split('.');
  return parts.length > 1 ? parts.pop()!.toLowerCase() : '';
};

/**
 * Check if file is an image based on mimetype
 */
export const isImageFile = (mimetype: string): boolean => {
  return mimetype.startsWith('image/');
};

/**
 * Check if file is a PDF based on mimetype
 */
export const isPdfFile = (mimetype: string): boolean => {
  return mimetype === 'application/pdf';
};

/**
 * Format file size to readable string
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Get optimized Cloudinary URL for display
 */
export const getOptimizedImageUrl = (url: string, width?: number, height?: number): string => {
  if (!width && !height) return url;
  
  try {
    const baseUrl = url.split('/upload/')[0];
    const path = url.split('/upload/')[1];
    
    let transformation = '';
    if (width && height) {
      transformation = `c_fill,w_${width},h_${height},q_auto`;
    } else if (width) {
      transformation = `w_${width},c_limit,q_auto`;
    } else if (height) {
      transformation = `h_${height},c_limit,q_auto`;
    }
    
    return `${baseUrl}/upload/${transformation}/${path}`;
  } catch (error) {
    console.error('Error optimizing image URL:', error);
    return url;
  }
};

/**
 * Create a download link for a blob
 */
export const downloadBlob = (blob: Blob, filename: string): void => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

/**
 * Get appropriate icon for file type
 */
export const getFileIcon = (mimetype: string): string => {
  if (mimetype.startsWith('image/')) return 'image';
  if (mimetype === 'application/pdf') return 'picture_as_pdf';
  if (mimetype.includes('word')) return 'description';
  if (mimetype.includes('excel')) return 'table_chart';
  if (mimetype.includes('zip') || mimetype.includes('compressed')) return 'folder_zip';
  return 'insert_drive_file';
};