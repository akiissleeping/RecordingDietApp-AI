export interface FoodEstimate {
  name: string;
  calories: number;
  protein: number;
  fat: number;
  carb: number;
}

const COMMON_FOODS: Record<string, FoodEstimate> = {
  'ご飯': { name: 'ご飯（1膳）', calories: 252, protein: 3.8, fat: 0.5, carb: 55.7 },
  '白米': { name: '白米（1膳）', calories: 252, protein: 3.8, fat: 0.5, carb: 55.7 },
  'サラダチキン': { name: 'サラダチキン', calories: 114, protein: 24.1, fat: 1.2, carb: 1.0 },
  'おにぎり': { name: 'おにぎり（1個）', calories: 180, protein: 3.5, fat: 0.8, carb: 39.4 },
  'プロテイン': { name: 'プロテイン（1杯）', calories: 120, protein: 24.0, fat: 1.5, carb: 3.0 },
  '卵': { name: '卵（1個）', calories: 91, protein: 7.4, fat: 6.2, carb: 0.2 },
  'ゆで卵': { name: 'ゆで卵（1個）', calories: 91, protein: 7.4, fat: 6.2, carb: 0.2 },
  '鶏むね肉': { name: '鶏むね肉（100g）', calories: 108, protein: 22.3, fat: 1.5, carb: 0.0 },
  '味噌汁': { name: '味噌汁（1杯）', calories: 40, protein: 3.0, fat: 1.2, carb: 4.0 },
  'バナナ': { name: 'バナナ（1本）', calories: 86, protein: 1.1, fat: 0.2, carb: 22.5 },
  '牛乳': { name: '牛乳（200ml）', calories: 134, protein: 6.6, fat: 7.6, carb: 9.6 },
  'ヨーグルト': { name: 'ヨーグルト（100g）', calories: 62, protein: 3.6, fat: 3.0, carb: 4.9 },
  '食パン': { name: '食パン（1枚）', calories: 158, protein: 5.6, fat: 2.6, carb: 28.0 },
  'パン': { name: 'パン（1個）', calories: 180, protein: 5.0, fat: 3.0, carb: 33.0 },
  'サラダ': { name: 'サラダ', calories: 30, protein: 1.5, fat: 0.2, carb: 5.0 },
  '納豆': { name: '納豆（1パック）', calories: 100, protein: 8.3, fat: 5.0, carb: 6.1 },
  '豆腐': { name: '豆腐（半丁）', calories: 80, protein: 7.0, fat: 4.2, carb: 2.0 },
  'カレーライス': { name: 'カレーライス', calories: 690, protein: 18.0, fat: 20.0, carb: 105.0 },
  'ラーメン': { name: 'ラーメン', calories: 500, protein: 18.0, fat: 15.0, carb: 70.0 },
  '唐揚げ': { name: '唐揚げ（5個）', calories: 350, protein: 25.0, fat: 20.0, carb: 15.0 },
  'ポテチ': { name: 'ポテトチップス（1袋60g）', calories: 336, protein: 3.0, fat: 22.0, carb: 32.0 },
  'ポテトチップス': { name: 'ポテトチップス（1袋60g）', calories: 336, protein: 3.0, fat: 22.0, carb: 32.0 },
  'コーヒー': { name: 'コーヒー（ブラック）', calories: 6, protein: 0.2, fat: 0.0, carb: 0.7 },
  'コーラ': { name: 'コーラ（500ml）', calories: 225, protein: 0.0, fat: 0.0, carb: 56.5 },
  'ビール': { name: 'ビール（350ml）', calories: 140, protein: 1.0, fat: 0.0, carb: 10.5 },
  'ハイボール': { name: 'ハイボール（350ml）', calories: 150, protein: 0.0, fat: 0.0, carb: 0.0 },
  'チャーハン': { name: 'チャーハン', calories: 580, protein: 15.0, fat: 18.0, carb: 85.0 },
  '牛丼': { name: '牛丼（並）', calories: 650, protein: 20.0, fat: 22.0, carb: 90.0 },
  '親子丼': { name: '親子丼', calories: 580, protein: 25.0, fat: 12.0, carb: 88.0 },
  'ハンバーガー': { name: 'ハンバーガー', calories: 260, protein: 13.0, fat: 10.0, carb: 30.0 },
  'パスタ': { name: 'パスタ', calories: 520, protein: 16.0, fat: 12.0, carb: 82.0 },
  'うどん': { name: 'うどん', calories: 340, protein: 8.5, fat: 1.5, carb: 72.0 },
  'そば': { name: 'そば', calories: 330, protein: 12.0, fat: 2.0, carb: 65.0 },
  '焼肉': { name: '焼肉（1人前）', calories: 600, protein: 35.0, fat: 40.0, carb: 15.0 },
  '寿司': { name: '寿司（8貫）', calories: 400, protein: 20.0, fat: 5.0, carb: 70.0 },
  'ピザ': { name: 'ピザ（2切れ）', calories: 500, protein: 15.0, fat: 20.0, carb: 60.0 },
  'サンドイッチ': { name: 'サンドイッチ', calories: 350, protein: 12.0, fat: 14.0, carb: 40.0 },
  '弁当': { name: '弁当', calories: 700, protein: 22.0, fat: 20.0, carb: 100.0 },
  'コンビニ弁当': { name: 'コンビニ弁当', calories: 700, protein: 22.0, fat: 20.0, carb: 100.0 },
};

export function estimateFromText(text: string): FoodEstimate[] {
  const results: FoodEstimate[] = [];
  const normalizedText = text.toLowerCase();

  for (const [keyword, estimate] of Object.entries(COMMON_FOODS)) {
    if (normalizedText.includes(keyword.toLowerCase())) {
      results.push({ ...estimate });
    }
  }

  return results;
}

export async function analyzeImageWithAI(
  imageBase64: string,
  apiKey: string
): Promise<FoodEstimate[]> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: 'image/jpeg',
                data: imageBase64,
              },
            },
            {
              type: 'text',
              text: `この食事の写真を分析して、含まれている料理を特定してください。
各料理について以下のJSON形式で回答してください。配列で返してください。
日本語の料理名を使ってください。推定値で構いません。

[{"name": "料理名", "calories": カロリー数, "protein": タンパク質g, "fat": 脂質g, "carb": 炭水化物g}]

JSONのみを返してください。説明は不要です。`,
            },
          ],
        },
      ],
    }),
  });

  const data = await response.json();
  const text = data.content?.[0]?.text || '[]';
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) return [];

  try {
    return JSON.parse(jsonMatch[0]);
  } catch {
    return [];
  }
}
