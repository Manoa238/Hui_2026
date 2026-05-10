import axios from 'axios';

// On Android Emulator, localhost is 10.0.2.2. On iOS or Web, it's localhost.
// If using a real device, you must use your computer's local IP (e.g., 192.168.1.XX)
const AI_URL = "http://10.103.187.76:8080/completion";

/**
 * Clean AI response to remove repetitive words at the end
 */
const cleanAIResponse = (text: string) => {
  if (!text) return "";
  let cleaned = text.trim();
  const words = cleaned.split(/\s+/);
  
  if (words.length > 3) {
    const lastWord = words[words.length - 1];
    let count = 0;
    for (let i = words.length - 1; i >= 0; i--) {
      if (words[i].toLowerCase() === lastWord.toLowerCase()) {
        count++;
      } else {
        break;
      }
    }
    // If the last word is repeated more than 2 times, clean it up
    if (count > 2) {
      const escapedWord = lastWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(\\s*${escapedWord})+$`, 'gi');
      cleaned = cleaned.replace(regex, '').trim() + " " + lastWord;
    }
  }
  return cleaned;
};

export const fetchAIResponse = async (messages: any[]) => {
  const lastMessage = messages[messages.length - 1].text;
  
  const prompt = `[CAT] chat [USER] ${lastMessage} [AI]`;

  try {
    const response = await axios.post(AI_URL, {
      prompt: prompt,
      n_predict: 200,
      stop: ["[USER]", "[CAT]"]
    });

    return cleanAIResponse(response.data.content);
  } catch (error) {
    console.error("AI Error:", error);
    return "Désolé, une erreur est survenue lors de la connexion à l'IA.";
  }
};

/**
 * Specifically for the dashboard AI search
 */
export const fetchDashboardAIResponse = async (query: string, category: string = "business_idea") => {
  const prompt = `[CAT] ${category} [USER] ${query} [AI]`;

  try {
    const response = await axios.post(AI_URL, {
      prompt: prompt,
      n_predict: 250,
      stop: ["[USER]", "[CAT]"]
    });

    return cleanAIResponse(response.data.content);
  } catch (error) {
    console.error("Dashboard AI Error:", error);
    throw error;
  }
};
