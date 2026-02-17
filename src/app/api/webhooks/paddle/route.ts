import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Define the shape of our debug log to satisfy TS
interface DebugLog {
  steps: string[];
  env?: {
    hasUrl: boolean;
    hasServiceKey: boolean;
    keyLength: number;
  };
  dbError?: unknown;
  eventType?: string;
  userIdFound?: string;
}

export async function POST(req: NextRequest) {
  // 1. Fix: Use the interface instead of 'any'
  const debugLog: DebugLog = { steps: [] };

  try {
    debugLog.steps.push("1. Webhook triggered");

    // 1. Check Environment Variables
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZndHZ2bG9nZGhiY2xidGpiaWtvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODEzNzY3MSwiZXhwIjoyMDgzNzEzNjcxfQ.yDJ6jg7Dac4zl8o8FEQ4TfDufxow0VI056fX7uyYvx0";

    debugLog.env = {
      hasUrl: !!supabaseUrl,
      hasServiceKey: !!serviceKey,
      keyLength: serviceKey ? serviceKey.length : 0, 
    };

    if (!supabaseUrl || !serviceKey) {
      throw new Error("Missing Supabase Environment Variables");
    }

    // 2. Initialize Supabase
    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
    debugLog.steps.push("2. Supabase Client Initialized");

    // 3. Test Database Connection
    const { error: dbError } = await supabase.from('system_logs').insert({
      event: 'ECHO_TEST',
      message: 'Connection Verified from Paddle Echo'
    });

    if (dbError) {
      debugLog.dbError = dbError;
      throw new Error(`Database Write Failed: ${dbError.message}`);
    }
    debugLog.steps.push("3. Database Connection Successful");

    // 4. Parse Body
    const body = await req.text();
    const eventData = JSON.parse(body);
    debugLog.steps.push("4. Body Parsed");
    debugLog.eventType = eventData.event_type;

    // 5. Simulate Logic
    // We use a safe access here since we don't know the exact shape of eventData
    const userId = eventData.data?.custom_data?.userId;
    debugLog.userIdFound = userId || "NONE";

    // 6. Return Success Report
    return NextResponse.json({ 
      status: "Debug Complete", 
      report: debugLog 
    }, { status: 200 });

  } catch (error: unknown) { 
    // 2. Fix: Use 'unknown' and cast to Error safely
    const errorMessage = error instanceof Error ? error.message : "Unknown Error";
    
    return NextResponse.json({ 
      status: "CRASHED", 
      error: errorMessage,
      report: debugLog 
    }, { status: 200 });
  }
}