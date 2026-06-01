export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { requireAdmin } from '../../../lib/adminAuth'
import { jobberAuthorizeUrl, jobberConfigured } from '../../../lib/jobber'

export async function GET(req){
  const denied = requireAdmin(req)
  if(denied) return denied
  if(!jobberConfigured()) return NextResponse.json({ ok:false, error:'Missing JOBBER_CLIENT_ID, JOBBER_CLIENT_SECRET, or JOBBER_REDIRECT_URL in Vercel.' }, { status:400 })
  return NextResponse.json({ ok:true, authorizeUrl:jobberAuthorizeUrl(crypto.randomUUID()), note:'Open this URL while logged into Jobber, approve access, then return to the configured callback URL.' }, { headers:{'Cache-Control':'no-store'} })
}
