export async function analyzeMoodAndBody(mood: string, body: string) {
  const prompt = `
  今日の感情は「${mood}」、体調は「${body}」です。
  この心と体の関係を100文字以内で分析し、
  「今日の心身バランス指数」を0〜100で出してください。
  出力形式：
  分析コメント: ○○○
  バランス指数: ○○
  `;

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.EXPO_PUBLIC_OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const data = await res.json();
    return data.choices?.[0]?.message?.content || "AI解析に失敗しました。";
  } catch (error) {
    console.error("AI解析エラー:", error);
    return "AI解析に失敗しました。";
  }
}
