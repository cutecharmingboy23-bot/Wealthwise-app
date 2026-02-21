
import { GoogleGenAI } from "@google/genai";
import { Transaction, Currency } from "../types";

export async function getFinancialAdvice(transactions: Transaction[], currency: Currency): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const transactionsContext = transactions.map(t => ({
    date: t.date,
    amount: t.amount,
    category: t.category,
    type: t.type,
    description: t.description
  }));

  const prompt = `
    I am a self-taught financial literacy student. Here is my recent spending history in ${currency.code} (${currency.symbol}):
    ${JSON.stringify(transactionsContext, null, 2)}

    Please analyze my spending habits. Focus on:
    1. The balance between "Needs" and "Wants".
    2. Specific categories where I am overspending.
    3. Actionable advice on how I can reduce expenses this month.
    4. An educational tip about financial literacy relevant to my context (e.g., the 50/30/20 rule, or small savings schemes).

    Provide your response in clear, encouraging Markdown format. Use bullet points and headers. Refer to currency as ${currency.symbol} or ${currency.code}.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.7,
        thinkingConfig: { thinkingBudget: 0 }
      },
    });

    return response.text || "I couldn't generate advice at this moment. Please check back later.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error generating financial advice. Please ensure your transactions are logged correctly.";
  }
}
