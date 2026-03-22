import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { requestType, approverChain, conditions, sla, description } = await req.json();
    if (!requestType?.trim() || !description?.trim()) {
      return NextResponse.json({ error: "Request type and description are required." }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert in business process design and approval workflows. Generate comprehensive, clear approval workflow definitions.`,
        },
        {
          role: "user",
          content: `Create a detailed multi-step approval workflow based on the following inputs:

**Request Type:** ${requestType}
**Description:** ${description}
**Approver Chain:** ${approverChain || "Not specified — suggest appropriate approvers"}
**Conditions:** ${conditions || "None specified"}
**SLA:** ${sla || "Standard business days"}

Generate a comprehensive response including:

## Workflow Overview
- Request type and purpose
- Key stakeholders
- Entry criteria

## Step-by-Step Approval Flow
List each approval step with:
- Step number and name
- Approver role
- Action required
- Time limit (SLA)
- Conditions that trigger escalation

## Approval Logic (JSON)
Provide a structured JSON representation:
\`\`\`json
{
  "workflow": {
    "name": "...",
    "version": "1.0",
    "steps": [
      {
        "id": 1,
        "name": "...",
        "approver_role": "...",
        "type": "sequential|parallel",
        "sla_days": N,
        "conditions": [...],
        "escalation": "..."
      }
    ],
    "delegation_rules": "...",
    "escalation_rules": "..."
  }
}
\`\`\`

## Flowchart Description (ASCII)
Draw an ASCII flowchart showing the approval flow with decision nodes, approvers, and paths.

## SLA & Timing
- Normal processing time
- Escalation timeline
- Total end-to-end duration

## Edge Cases & Exception Handling
- What happens if an approver is on leave?
- What if budget is exceeded?
- What if conditions are not met?

Format everything clearly with ### headers.`,
        },
      ],
      max_tokens: 1200,
      temperature: 0.7,
    });

    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Generation failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
