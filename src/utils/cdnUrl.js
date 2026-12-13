import cdnManifest from '../cdnManifest.json';

export function cdnUrl(assetPath) {
  if (!assetPath) return '';
  if (assetPath.startsWith('http://') || assetPath.startsWith('https://')) {
    return assetPath;
  }

  // Match exact path, normalized path, or filename
  const normalized = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  const fileName = assetPath.split('/').pop()?.split('?')[0];

  return (
    cdnManifest[assetPath] ||
    cdnManifest[normalized] ||
    (fileName && cdnManifest[fileName]) ||
    assetPath
  );
}