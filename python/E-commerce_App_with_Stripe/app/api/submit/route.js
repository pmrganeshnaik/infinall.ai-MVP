export const runtime = "nodejs";
export async function POST(request) {
  try {
    const body = await request.json();
    body.created_at = new Date().toISOString();
    
    const res = await fetch("https://yqolsqaizlklnyogkzmm.supabase.co/rest/v1/submissions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": process.env.SUPABASE_SERVICE_ROLE_KEY,
        "Authorization": `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        "Prefer": "return=minimal"
      },
      body: JSON.stringify(body)
    });
    
    if (res.ok || res.status === 201) {
      return Response.json({ success: true });
    } else {
      throw new Error("Failed");
    }
  } catch (error) {
    return Response.json({ success: false }, { status: 500 });
  }
}