export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { readJsonBlob, writeJsonBlob, hasBlobToken } from '../../lib/blobJson'

const KEY = 'yard-loop-rep-portal.json'
function getPassword(){ return process.env.ADMIN_PASSWORD || '' }
function passwordIsConfigured(){ return Boolean(process.env.ADMIN_PASSWORD) }

const SECRET_INTEGRATION_KEYS = new Set(['clientId','clientSecret','redirectUrl','authorizationUrl','accessToken','refreshToken','webhookSecret','publishableKey','secretKey','mapsApiKey','analyticsMeasurementId','tagManagerId','oauthClientId','oauthClientSecret','resendApiKey','accountSid','authToken','companyId','priceIdMonthly','driveFolderId'])
function clone(obj){ return JSON.parse(JSON.stringify(obj || {})) }
function sanitizeRepData(raw){
  const safe = clone(raw)
  const integrations = safe?.settings?.integrations
  if(integrations){
    Object.keys(integrations).forEach(provider=>{
      Object.keys(integrations[provider]||{}).forEach(key=>{
        if(SECRET_INTEGRATION_KEYS.has(key)) delete integrations[provider][key]
      })
    })
  }
  return safe
}

const starter = {
  schemaVersion: 'rep-portal-v1',
  savedAt: null,
  users: [
    {id:'kevin', name:'Kevin Kucks', role:'Owner', email:'', phone:'', pin:'0000', active:true, fullAccess:true},
    {id:'jamie', name:'Jamie Kucks', role:'Owner', email:'', phone:'', pin:'0000', active:true, fullAccess:true},
    {id:'kohen', name:'Kohen Kucks', role:'Owner', email:'', phone:'', pin:'0000', active:true, fullAccess:true}
  ],
  customers: [], leads: [], estimates: [], contracts: [], tasks: [], referrals: [], reviews: [], gallery: [], activity: [], settings: {}
}

export async function GET(req){
  if(!passwordIsConfigured()) return NextResponse.json({ ...starter, cloudLocked:true, note:'ADMIN_PASSWORD is not configured. Add it in Vercel before cloud Rep Portal data can load or save.' }, { headers: { 'Cache-Control':'no-store, no-cache, must-revalidate' } })
  const pass = req.headers.get('x-admin-password')
  if(pass !== getPassword()) return NextResponse.json({ error:'Wrong admin password. Cloud Rep Portal data was not loaded.' }, { status:401, headers: { 'Cache-Control':'no-store, no-cache, must-revalidate' } })
  const data = await readJsonBlob(KEY, starter)
  return NextResponse.json(data || starter, { headers: { 'Cache-Control':'no-store, no-cache, must-revalidate' } })
}

export async function POST(req){
  const pass = req.headers.get('x-admin-password')
  if(!passwordIsConfigured()) return NextResponse.json({ error:'ADMIN_PASSWORD is not configured in Vercel. Add it in Environment Variables before cloud/admin saves are allowed.' },{ status:500 })
  if(pass !== getPassword()) return NextResponse.json({ error:'Wrong admin password.' }, { status:401 })
  if(!hasBlobToken()) return NextResponse.json({ error:'Vercel Blob is not connected. Add BLOB_READ_WRITE_TOKEN in Vercel. The Rep Portal will still work locally in the browser during testing.' }, { status:500 })
  try{
    const body = await req.json()
    const next = sanitizeRepData({ ...starter, ...body, schemaVersion:'rep-portal-v1', savedAt:new Date().toISOString() })
    await writeJsonBlob(KEY, next)
    return NextResponse.json({ ok:true, savedAt: next.savedAt })
  }catch(e){
    return NextResponse.json({ error:'Rep Portal save failed: '+e.message }, { status:500 })
  }
}
