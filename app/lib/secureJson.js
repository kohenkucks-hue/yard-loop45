const SECURE_OPTIONS = {
  access: 'private',
  addRandomSuffix: false,
  allowOverwrite: true,
  contentType: 'application/json; charset=utf-8',
  cacheControlMaxAge: 0,
}

export function secureBlobReady(){
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN)
}

export async function readSecureJson(key, fallback){
  if(!secureBlobReady()) return fallback
  try{
    const { list } = await import('@vercel/blob')
    const { blobs } = await list({ prefix:key, token:process.env.BLOB_READ_WRITE_TOKEN })
    const exact = blobs?.find(b=>b.pathname===key) || blobs?.[0]
    if(!exact?.url) return fallback
    const blobUrl = exact.downloadUrl || exact.url
    const sep = blobUrl.includes('?') ? '&' : '?'
    const res = await fetch(`${blobUrl}${sep}v=${Date.now()}`, { cache:'no-store', next:{ revalidate:0 } })
    if(!res.ok) return fallback
    return await res.json()
  }catch(e){
    console.error(`Secure blob read failed for ${key}:`, e)
    return fallback
  }
}

export async function writeSecureJson(key, data){
  if(!secureBlobReady()) throw new Error('Missing BLOB_READ_WRITE_TOKEN.')
  const { put } = await import('@vercel/blob')
  const blob = new Blob([JSON.stringify(data, null, 2)], { type:'application/json' })
  return put(key, blob, { ...SECURE_OPTIONS, token:process.env.BLOB_READ_WRITE_TOKEN })
}
