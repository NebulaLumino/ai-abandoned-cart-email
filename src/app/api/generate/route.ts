import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { cartValue, productCategory, customerName, daysSinceAbandonment } = await req.json();
    if (!productCategory?.trim()) {
      return NextResponse.json({ error: "Product category is required." }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert e-commerce email marketer specializing in cart abandonment recovery sequences. Write emails that feel helpful, not desperate or manipulative.`,
        },
        {
          role: "user",
          content: `Create a 3-email abandoned cart recovery sequence:

**Cart Value:** ${cartValue || "Not specified"}
**Product Category:** ${productCategory}
**Customer Name Placeholder:** ${customerName || "[Customer First Name]"}
**Days Since Abandonment:** ${daysSinceAbandonment || "Sequence starts at Day 1"}

For each email provide:
- **Email Subject:** Primary subject line
- **Subject Line Variants:** 2 alternatives
- **Preview Text:** Email preview/snippet text
- **Body Copy:** Full email (2-4 paragraphs max)
- **CTA:** Primary call-to-action button text
- **Urgency Element:** What makes this email timely without being manipulative

Email sequence structure:
- **Email 1 (Day 1):** Friendly reminder, show the cart contents, no discount — just helpful
- **Email 2 (Day 3):** Add value — answer likely objections, social proof, slight incentive if appropriate
- **Email 3 (Day 7):** Last chance — convey scarcity authentically, make it easy to come back, final CTA

Write in a warm, human voice. No spammy all-caps, no false scarcity.`,
        },
      ],
      max_tokens: 1600,
      temperature: 0.6,
    });

    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Generation failed." }, { status: 500 });
  }
}
