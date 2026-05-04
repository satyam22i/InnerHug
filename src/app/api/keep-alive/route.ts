import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';

export async function GET() {
  try {
    // This simply connects to the database to keep the Mongoose connection pooled 
    // and keeps the Vercel serverless function warm on the edge.
    await dbConnect();
    return NextResponse.json({ status: 'warm', message: 'Database and function are kept alive' }, { status: 200 });
  } catch (error) {
    console.error('Keep-alive failed:', error);
    return NextResponse.json({ error: 'Keep-alive failed' }, { status: 500 });
  }
}
