import { NextResponse } from 'next/server';
import { errorResponse, getAuth } from '@/lib/auth';
import { ROLE_LABELS } from '@/lib/permissions';

export async function GET() {
  try {
    const auth = await getAuth();
    if (!auth) return NextResponse.json({ utilisateur: null });

    const { user } = auth;
    return NextResponse.json({
      utilisateur: {
        id: user.id,
        nom: user.nom,
        email: user.email,
        role: user.role,
        roleLabel: ROLE_LABELS[user.role]
      }
    });
  } catch (error) {
    return errorResponse(error);
  }
}
