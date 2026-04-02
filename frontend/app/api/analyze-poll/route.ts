import { NextRequest, NextResponse } from "next/server";
import { openrouter } from "@openrouter/ai-sdk-provider";
import { generateText } from "ai";

interface AnalyzeRequest {
  question: string;
  options: { text: string; voteCount: number }[];
  totalVotes: number;
}

export async function POST(req: NextRequest) {
  try {
    const data: AnalyzeRequest = await req.json();

    if (!data.question || !data.options) {
      return NextResponse.json(
        { error: "Missing required poll data" },
        { status: 422 }
      );
    }

    const optionsSummary = data.options
      .map((opt, i) => {
        const pct =
          data.totalVotes > 0
            ? ((opt.voteCount / data.totalVotes) * 100).toFixed(1)
            : "0";
        return `  ${i + 1}. "${opt.text}" — ${opt.voteCount} votes (${pct}%)`;
      })
      .join("\n");

    const prompt = `You are an expert poll analyst for an on-chain voting platform. Analyze the following poll results and provide insights.

## Poll Question
"${data.question}"

## Results (${data.totalVotes} total votes)
${optionsSummary}

Provide your analysis in these sections:

**Summary**: 2-3 sentences summarizing the outcome — which option won, by how much, and what the results suggest.

**Patterns**: Note anything interesting — was it a landslide or close race? Low turnout? Any option that received zero votes?

**Suggested Follow-up**: Suggest 1-2 follow-up poll questions the community might find interesting based on these results.

Keep the tone concise and insightful. Write in plain language.`;

    const { text } = await generateText({
      model: openrouter(process.env.AI_ASSISTANT_MODEL ?? "meta-llama/llama-3.3-70b-instruct:free"),
      prompt,
      maxOutputTokens: 512,
    });

    return NextResponse.json({
      summary: text ?? "Unable to generate summary.",
    });
  } catch (error) {
    console.error("Poll analysis error:", error);
    return NextResponse.json(
      { error: "Analysis failed. Please try again." },
      { status: 500 }
    );
  }
}
