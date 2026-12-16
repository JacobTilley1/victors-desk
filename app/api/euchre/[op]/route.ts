import { handleRoomOp } from '@/app/api/rooms/core';
import { type NextRequest } from 'next/server';

/**
 * Private tables for Fourth Street Euchre.
 *
 * The game is a plain HTML file in /public and posts here with an ordinary
 * fetch, leaving its server field blank so the request stays same-origin.
 * All of the work lives in app/api/rooms/core.ts, which the other three
 * Fourth Street games share.
 */

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest, { params }: { params: { op: string } }) {
  const body = await request.json().catch(() => null);
  return handleRoomOp('euchre', params.op, body ?? {});
}
