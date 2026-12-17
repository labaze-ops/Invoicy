import { NextRequest, NextResponse  } from 'next/server';


export async function OPTIONS() {
    return NextResponse.json({});
}

export async function POST(request: NextRequest) {
    const { email, password, firstName, lastName, statut} = await request.json();
    const res = await fetch(`${process.env.API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, firstName, lastName, statut }),
    });
    if (res.ok) {
        return NextResponse.json({ message: 'Inscription réussie' });

    } else {
        const error = await res.json();
        return NextResponse.json({ error: error.message }, { status: res.status });
    }
}

