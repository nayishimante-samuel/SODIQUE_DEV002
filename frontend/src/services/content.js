import api from './api';

export function hasDownload(item) {
  return Boolean(item.fileUrl || item.paperFileUrl);
}

export async function downloadResource(item, format = 'file') {
  const previewWindow = window.open('', '_blank');
  try {
    const response = await api.post('/public/downloads', {
      resourceType: item.resourceType,
      resourceId: item.id,
      format
    });
    if (response.data.url && previewWindow) {
      previewWindow.location.href = response.data.url;
    } else if (response.data.url) {
      window.location.href = response.data.url;
    } else if (previewWindow) {
      previewWindow.close();
    }
    return response.data;
  } catch (error) {
    if (previewWindow) previewWindow.close();
    throw error;
  }
}

export async function shareResource(item) {
  const url = window.location.href;
  const text = `${item.title} — SAMUEL EDUCATION HUB`;
  if (navigator.share) {
    await navigator.share({ title: text, text: item.description || text, url });
    return 'shared';
  }
  await navigator.clipboard.writeText(url);
  return 'copied';
}
