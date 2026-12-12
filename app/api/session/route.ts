import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { joinFloor, leaveFloor, ready } from '@/lib/store'
import { SESSION_COOKIE, errorResponse, readJson } from '@/lib/session'

export async function POST(req: Request) {
  try {
    await ready()
    const body = await readJson(req)
    const { sessionId } = joinFloor({ name: body.name, neighborhood: body.neighborhood, kind: body.kind, businessName: body.businessName, businessFocus: body.businessFocus })
    const jar = await cookies()
    jar.set(SESSION_COOKIE, sessionId, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    })
    return NextResponse.json({ ok: true })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function DELETE() {
  await ready()
  const jar = await cookies()
  const sessionId = jar.get(SESSION_COOKIE)?.value
  if (sessionId) leaveFloor(sessionId)
  jar.delete({ name: SESSION_COOKIE, path: '/', secure: true, sameSite: 'none' })
  return NextResponse.json({ ok: true })
}
