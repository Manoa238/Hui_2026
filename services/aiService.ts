// services/aiService.ts
const OPENROUTER_API_KEY = ""; 
export const fetchAIResponse = async (messages: any[]) => {
  const lastMessage = messages[messages.length - 1].text;

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://arenai.io", 
      "X-Title": "Arenai App",
    },
    body: JSON.stringify({
      model: "openai/gpt-4o-mini",
      messages: [{ role: "user", content: lastMessage }],
    }),
  });

  const data = await response.json();
  return data.choices[0].message.content;
};
