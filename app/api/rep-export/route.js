export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { readJsonBlob } from '../../lib/blobJson'

const KEY = 'yard-loop-rep-portal.json'
const starter = { users:[], customers:[], leads:[], estimates:[], contracts:[], tasks:[], referrals:[], reviews:[], gallery:[], activity:[] }
function getPassword(){ return process.env.ADMIN_PASSWORD || '' }
function passwordIsConfigured(){ return Boolean(process.env.ADMIN_PASSWORD) }

export async function GET(req){
  const pass = req.headers.get('x-admin-password')
  if(!passwordIsConfigured()) return NextResponse.json({ error:'ADMIN_PASSWORD is not configured in Vercel.' }, { status:500 })
  if(pass !== getPassword()) return NextResponse.json({ error:'Wrong admin password.' }, { status:401 })
  const data = await readJsonBlob(KEY, starter)
  return new NextResponse(JSON.stringify(data || starter, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="yard-loop-rep-portal-export-${new Date().toISOString().slice(0,10)}.json"`,
      'Cache-Control':'no-store'
    }
  })
}
