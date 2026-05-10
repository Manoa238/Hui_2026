import axios from 'axios';

// On Android Emulator, localhost is 10.0.2.2. On iOS or Web, it's localhost.
// If using a real device, you must use your computer's local IP (e.g., 192.168.1.XX)
const AI_URL = "http://10.103.187.76:8080/completion";

export const fetchAIResponse = async (messages: any[]) => {
  const lastMessage = messages[messages.length - 1].text;
  
  // Format for the local AI based on the curl example
  const prompt = `[CAT] chat [USER] ${lastMessage} [AI]`;

  try {
    const response = await axios.post(AI_URL, {
      prompt: prompt,
      n_predict: 200,
    });

    return response.data.content;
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
    });

    return response.data.content;
  } catch (error) {
    console.error("Dashboard AI Error:", error);
    throw error;
  }
};
