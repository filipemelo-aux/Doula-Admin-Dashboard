
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFinancialSummary = async (income: number, expenses: number, clientCount: number) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analise estes dados financeiros de uma profissional Doula:
      Receita Total: R$ ${income}
      Despesas Totais: R$ ${expenses}
      Total de Clientes Ativos: ${clientCount}
      
      Forneça um resumo executivo de 2 parágrafos com insights estratégicos para crescimento e saúde financeira.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return "Não foi possível gerar insights no momento. Verifique sua conexão.";
  }
};
