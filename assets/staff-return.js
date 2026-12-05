const libraryRoot = new URL('../', import.meta.url);

export function staffReturnUrl(value, root = libraryRoot) {
  if (!value?.startsWith('/') || value.startsWith('//') || value.startsWith('/\\') || /[\u0000-\u001f\u007f]/.test(value)) return null;
  try {
    const url = new URL(value, root);
    if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) return null;
    const path = decodeURIComponent(url.pathname.slice(root.pathname.length));
    if (/[\\\u0000-\u001f\u007f]/.test(path) || path.split('/').some(part => part === '.' || part === '..')) return null;
    return /^(?:grade-\d+|Apps for IELTS)\/.+\.html$/i.test(path) ? url : null;
  } catch {
    return null;
  }
}

export function staffLoginUrl(current = location.href, root = libraryRoot) {
  const login = new URL('index.html', root);
  const page = new URL(current);
  if (page.origin === root.origin) {
    const returnTo = page.href.slice(page.origin.length);
    if (staffReturnUrl(returnTo, root)) login.searchParams.set('returnTo', returnTo);
  }
  return login;
}
