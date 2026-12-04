import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { IssueCategory } from '@prisma/client';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { isAllowedImageUrl } from '@/lib/validations';
import { CATEGORY_META } from '@/lib/constants';

export const dynamic = 'force-dynamic';

const VALID_CATEGORIES = Object.values(IssueCategory);

const AnalyzeRequestSchema = z.object({
  imageUrl: z
    .string()
    .url('A valid uploaded image URL is required.')
    .refine(isAllowedImageUrl, 'Image must be hosted on a trusted upload host.'),
  categoryHint: z.nativeEnum(IssueCategory).optional(),
  addressHint: z.string().trim().max(250).optional(),
});

interface AiSuggestion {
  category: IssueCategory;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
}

const SYSTEM_PROMPT = `You are a civic-issue reporting assistant for a municipal platform called MyCity.
Analyze the uploaded photograph of a local public-infrastructure or civic problem and return ONLY a JSON object with these exact keys:
{
  "category": one of [${VALID_CATEGORIES.join(', ')}],
  "title": concise issue title (8 to 85 characters, plain English, no trailing period),
  "description": clear, factual municipal report description (60 to 420 characters) describing what is visible in the image, how it affects pedestrians/commuters/residents, and why municipal attention is needed,
  "severity": "low" | "medium" | "high"
}
Rules:
- Only describe what is reasonably observable from the photo; do not invent street names or dates unless given in the prompt.
- If the image is unclear or not a standard road/civic issue, choose "OTHER" and still provide a polite, editable description draft.
- Output strictly valid JSON with no markdown fences.`;

function sanitizeSuggestion(raw: unknown, fallbackCategory: IssueCategory): AiSuggestion {
  const obj = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const category = VALID_CATEGORIES.includes(obj.category as IssueCategory)
    ? (obj.category as IssueCategory)
    : fallbackCategory;

  const rawTitle = typeof obj.title === 'string' ? obj.title.trim() : '';
  const rawDescription = typeof obj.description === 'string' ? obj.description.trim() : '';
  const severity =
    obj.severity === 'low' || obj.severity === 'medium' || obj.severity === 'high'
      ? obj.severity
      : 'medium';

  const meta = CATEGORY_META[category];

  return {
    category,
    title:
      rawTitle.length >= 5
        ? rawTitle.slice(0, 100)
        : `${meta.label} issue requiring municipal attention`,
    description:
      rawDescription.length >= 20
        ? rawDescription.slice(0, 1000)
        : `Reported ${meta.label.toLowerCase()} issue (${meta.hint.toLowerCase()}). Visible in the attached photograph and requires inspection and repair by local authorities.`,
    severity,
  };
}

function extractJson(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

async function analyzeWithGemini(
  imageUrl: string,
  apiKey: string,
  categoryHint?: IssueCategory,
  addressHint?: string
): Promise<AiSuggestion> {
  const imgRes = await fetch(imageUrl, { signal: AbortSignal.timeout(10000) });
  if (!imgRes.ok) throw new Error('Could not fetch uploaded photo for AI analysis.');

  const contentType = imgRes.headers.get('content-type') || 'image/jpeg';
  const mimeType = contentType.split(';')[0].trim();
  const buffer = Buffer.from(await imgRes.arrayBuffer());
  if (buffer.byteLength > 10 * 1024 * 1024) {
    throw new Error('Image is too large for AI analysis.');
  }

  const contextLines = [
    categoryHint ? `User selected category hint: ${categoryHint}` : null,
    addressHint ? `Approximate area: ${addressHint}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [
            { text: contextLines ? `${SYSTEM_PROMPT}\n\nContext:\n${contextLines}` : SYSTEM_PROMPT },
            {
              inlineData: {
                mimeType,
                data: buffer.toString('base64'),
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: 'application/json',
      },
    }),
  });

  const payload = await res.json();
  if (!res.ok) {
    throw new Error(payload?.error?.message ?? 'Gemini Vision request failed.');
  }

  const text: string | undefined = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini returned an empty response.');

  return sanitizeSuggestion(extractJson(text), categoryHint ?? 'OTHER');
}

async function analyzeWithOpenAI(
  imageUrl: string,
  apiKey: string,
  categoryHint?: IssueCategory,
  addressHint?: string
): Promise<AiSuggestion> {
  const contextLines = [
    categoryHint ? `User selected category hint: ${categoryHint}` : null,
    addressHint ? `Approximate area: ${addressHint}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: contextLines
                ? `Analyze this civic issue photo.\n${contextLines}`
                : 'Analyze this civic issue photo.',
            },
            { type: 'image_url', image_url: { url: imageUrl } },
          ],
        },
      ],
    }),
  });

  const payload = await res.json();
  if (!res.ok) {
    throw new Error(payload?.error?.message ?? 'OpenAI Vision request failed.');
  }

  const text: string | undefined = payload?.choices?.[0]?.message?.content;
  if (!text) throw new Error('OpenAI returned an empty response.');

  return sanitizeSuggestion(extractJson(text), categoryHint ?? 'OTHER');
}

const SMART_TEMPLATES: Record<IssueCategory, { title: string; description: string; severity: 'low' | 'medium' | 'high' }> = {
  POTHOLE: {
    title: 'Road surface pothole creating hazard for vehicles',
    description:
      'There is a noticeable pothole on the carriageway as shown in the attached photo. It poses a safety hazard for two-wheelers and cars, especially at night or during rain, and needs urgent patching.',
    severity: 'high',
  },
  GARBAGE: {
    title: 'Uncollected garbage pile near public road',
    description:
      'Uncollected waste has accumulated at this location as shown in the attached photo. It is causing unpleasant odour, unhygienic conditions, and partial obstruction for passers-by. Requesting prompt sanitation clearance.',
    severity: 'medium',
  },
  WATER_LEAK: {
    title: 'Active water pipeline leak causing wastage and waterlogging',
    description:
      'Continuous water leakage is occurring at this spot as seen in the photo, leading to drinking-water wastage and slippery road conditions. Requesting immediate inspection and pipe repair.',
    severity: 'high',
  },
  STREETLIGHT: {
    title: 'Non-functioning streetlight leaving stretch dark at night',
    description:
      'The streetlight at this location is not working properly as documented in the photo, reducing visibility after sunset and raising safety concerns for pedestrians and motorists.',
    severity: 'medium',
  },
  TRAFFIC_SIGNAL: {
    title: 'Malfunctioning traffic signal disrupting junction movement',
    description:
      'The traffic signal at this intersection is malfunctioning as captured in the photo, causing confusion and congestion for commuters. Requesting prompt technical maintenance.',
    severity: 'high',
  },
  BLOCKED_DRAIN: {
    title: 'Blocked roadside drain causing stagnant water',
    description:
      'The storm drain at this location is clogged with debris as shown in the attached photo, preventing proper water runoff and creating standing water along the road edge.',
    severity: 'medium',
  },
  ILLEGAL_DUMPING: {
    title: 'Illegal dumping of rubble and debris in public space',
    description:
      'Construction rubble and waste have been illegally dumped at this location as visible in the photo. It obstructs the area and needs removal along with preventive monitoring.',
    severity: 'medium',
  },
  BROKEN_FOOTPATH: {
    title: 'Damaged footpath slabs creating pedestrian trip hazard',
    description:
      'Paving slabs along this walkway are broken and uneven as shown in the photo, making it unsafe for pedestrians, children, and senior citizens.',
    severity: 'medium',
  },
  FALLEN_TREE: {
    title: 'Fallen tree or overhanging branch obstructing public way',
    description:
      'A fallen tree or hazardous overhanging branch is blocking or threatening the roadway as shown in the attached photo. Requesting urgent clearance by the civic team.',
    severity: 'high',
  },
  DAMAGED_PROPERTY: {
    title: 'Damaged public infrastructure requiring repair',
    description:
      'Public property at this spot is damaged as captured in the photo and poses an inconvenience or safety risk to local residents. Requesting timely maintenance.',
    severity: 'low',
  },
  STRAY_ANIMALS: {
    title: 'Stray or injured animal requiring municipal care',
    description:
      'Stray or distressed animals have been spotted at this location as documented in the photo. Requesting humane intervention and assistance from the municipal animal welfare team.',
    severity: 'medium',
  },
  OTHER: {
    title: 'Local civic issue requiring municipal inspection',
    description:
      'A civic maintenance issue is visible at this location in the attached photograph and is affecting residents and daily movement in the area. Requesting inspection and prompt resolution.',
    severity: 'medium',
  },
};

/**
 * POST /api/ai/analyze-issue
 * Inspects an uploaded issue photo via Gemini Vision (or OpenAI Vision) and
 * returns a structured category, title, description, and severity draft.
 * Falls back cleanly to a smart editable draft when no API key is configured.
 */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'You must be signed in to use AI assist.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = AnalyzeRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    const { imageUrl, categoryHint, addressHint } = parsed.data;
    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    const openaiKey = process.env.OPENAI_API_KEY?.trim();

    if (geminiKey) {
      try {
        const suggestion = await analyzeWithGemini(imageUrl, geminiKey, categoryHint, addressHint);
        return NextResponse.json({
          mode: 'ai-vision',
          provider: 'Gemini Vision',
          suggestion,
        });
      } catch (err) {
        console.error('[POST /api/ai/analyze-issue] Gemini failed:', err);
      }
    }

    if (openaiKey) {
      try {
        const suggestion = await analyzeWithOpenAI(imageUrl, openaiKey, categoryHint, addressHint);
        return NextResponse.json({
          mode: 'ai-vision',
          provider: 'OpenAI Vision',
          suggestion,
        });
      } catch (err) {
        console.error('[POST /api/ai/analyze-issue] OpenAI failed:', err);
      }
    }

    // Honest smart-draft fallback when no vision API key is set in .env yet.
    const category = categoryHint ?? 'OTHER';
    const template = SMART_TEMPLATES[category];
    const locationSuffix = addressHint ? ` Location reference: ${addressHint}.` : '';

    return NextResponse.json({
      mode: 'smart-assist',
      provider: 'Smart Draft',
      note: 'Add a free GEMINI_API_KEY in .env to enable live AI photo recognition.',
      suggestion: {
        category,
        title: template.title,
        description: `${template.description}${locationSuffix}`.slice(0, 1000),
        severity: template.severity,
      },
    });
  } catch (error) {
    console.error('[POST /api/ai/analyze-issue]', error);
    return NextResponse.json({ error: 'Could not analyze the photo right now.' }, { status: 500 });
  }
}
