import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { query, conversation_id } = await request.json();

    // 这里是在服务端执行的，process.env.DIFY_API_KEY 是安全的
    const apiKey = process.env.DIFY_API_KEY;
    const apiUrl = process.env.DIFY_API_URL;

    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured' }, { status: 500 });
    }

    // 调用 Dify 官方接口
    const response = await fetch(`${apiUrl}/chat-messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: {},
        query: query,
        response_mode: "blocking", // 为了简单，先用阻塞模式(一次性返回)。进阶可用 streaming
        user: "web-user-001", // 简单区分用户，实际可换成 uuid
        conversation_id: conversation_id || "", // 传空代表新对话
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json({ error: data.message }, { status: response.status });
    }

    // 把 Dify 的结果返回给前端
    return NextResponse.json(data);

  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}