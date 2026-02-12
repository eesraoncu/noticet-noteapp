import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.GEMINI_API_KEY || "";

if (!API_KEY) {
  console.warn("⚠️ GEMINI_API_KEY not found in environment variables");
}

const genAI = new GoogleGenerativeAI(API_KEY);

export async function improveNote(
  title: string,
  content: string
): Promise<{ improvedTitle: string; improvedContent: string }> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `Sen profesyonel bir yazı editörüsün. Sana verilen notu iyileştirmen gerekiyor.

KRİTİK KURALLAR:
1. İçeriğin TAMAMINI koru. HİÇBİR cümleyi silme, kısaltma veya atlama.
2. Orijinal metnin uzunluğunu koru. İyileştirilmiş metin, orijinal metinle yaklaşık aynı uzunlukta olmalı.
3. Sadece şunları yap:
   - Yazım ve dilbilgisi hatalarını düzelt
   - Noktalama işaretlerini düzenle
   - Cümleleri daha akıcı ve anlaşılır hale getir
   - Daha profesyonel bir ton kullan
4. Kesinlikle yapma:
   - Metni kısaltma veya özetleme
   - Cümle silme
   - Konuyu değiştirme
   - Yeni bilgi ekleme

BAŞLIK: ${title}

İÇERİK:
${content}

Yanıtını SADECE aşağıdaki JSON formatında ver, başka hiçbir şey yazma:
{"improvedTitle": "iyileştirilmiş başlık buraya", "improvedContent": "iyileştirilmiş içeriğin TAMAMI buraya"}`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    console.log("🤖 Gemini Raw Response:", text); // Debug log

    // Try to parse JSON, if fails return text as content
    let improvedTitle = title;
    let improvedContent = content;

    try {
      const cleanedText = text
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();

      const json = JSON.parse(cleanedText);
      improvedTitle = json.improvedTitle || title;
      improvedContent = json.improvedContent || text; // Fallback to raw text if parsing works but content is missing
    } catch (e) {
      console.warn("⚠️ Failed to parse AI JSON response, using raw text");
      improvedContent = text; // Use the raw AI response as content
    }

    return {
      improvedTitle,
      improvedContent,
    };
  } catch (error: any) {
    console.error("❌ Gemini API Error Full Details:", JSON.stringify(error, null, 2));
    throw new Error(`AI Service Failed: ${error.message || "Unknown error"}`);
  }
}
