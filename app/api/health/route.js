export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { hasBlobToken, readJsonBlob, writeJsonBlob } from '../../lib/blobJson'
import { emailConfigStatus } from '../../lib/leadEmail'

function getPassword(){ return process.env.ADMIN_PASSWORD || '' }
function passwordIsConfigured(){ return Boolean(process.env.ADMIN_PASSWORD) }

export async function GET(req) {
  if(!passwordIsConfigured()) return NextResponse.json({ error:'ADMIN_PASSWORD is not configured in Vercel.' }, { status:500, headers:{'Cache-Control':'no-store'} })
  const pass = req.headers.get('x-admin-password')
  if(pass !== getPassword()) return NextResponse.json({ error:'Wrong admin password.' }, { status:401, headers:{'Cache-Control':'no-store'} })
  const blobToken = hasBlobToken()
  let blobRead = false
  let blobWrite = false
  let error = null

  if (blobToken) {
    try {
      const key = 'yard-loop-health.json'
      const data = { ok: true, checkedAt: new Date().toISOString() }
      await writeJsonBlob(key, data)
      blobWrite = true
      const readBack = await readJsonBlob(key, null)
      blobRead = Boolean(readBack?.ok)
    } catch (e) {
      error = e.message
    }
  }

  const emailStatus = emailConfigStatus()

  return NextResponse.json({
    ok: blobToken && blobRead && blobWrite,
    vercelBlobTokenPresent: blobToken,
    blobRead,
    blobWrite,
    error,
    emailNotifications: { resendApiKeyPresent: emailStatus.resendApiKeyPresent, notifyEmailConfigured: Boolean(emailStatus.notifyEmail), fromEmailConfigured: Boolean(emailStatus.fromEmail) },
    message: blobToken ? 'Vercel Blob token found.' : 'Missing BLOB_READ_WRITE_TOKEN in Vercel Environment Variables.'
  })
}
