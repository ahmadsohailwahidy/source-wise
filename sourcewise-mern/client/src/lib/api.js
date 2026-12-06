const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'sourcewise-token';
export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const setToken = (token) => token ? sessionStorage.setItem(TOKEN_KEY,token) : sessionStorage.removeItem(TOKEN_KEY);
export async function request(path, {method='GET',body,asBlob=false, auth=true}={}) {
  const headers = { ...(body !== undefined ? {'Content-Type':'application/json'} : {}), ...(auth && getToken() ? {Authorization:`Bearer ${getToken()}`} : {}) };
  let res;
  try { res = await fetch(`${BASE}${path}`,{method,headers,body: body!==undefined ? JSON.stringify(body) : undefined}); }
  catch {throw new Error('Cannot reach the API. Check that the backend and MongoDB are running.');}
  if(!res.ok) {
    let msg=`Request failed (${res.status})`;
    try { msg=(await res.json()).error || msg; } catch { /* non-JSON error */ }
    if(res.status===401 && auth && path!=='/auth/login') { setToken(null);window.dispatchEvent(new Event('sourcewise:unauthorized')); }
    throw new Error(msg);
  }
  return asBlob ? res.blob() : res.json();
}
export async function downloadReport(id,ext) {
  const blob=await request(`/reports/${id}/${ext}`,{asBlob:true});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=`sourcewise-comparison-${id}.${ext}`;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
}
