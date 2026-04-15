import { describe, it, expect, vi, beforeEach } from "vitest";
import { appRouter } from "../server/routers";
import { invokeLLM } from "../server/_core/llm";

// Mock the LLM module
vi.mock("../server/_core/llm", () => ({
  invokeLLM: vi.fn(),
}));

describe("Chat API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return a response from the AI assistant", async () => {
    // Mock the LLM responses: first call = intent classification, second call = response
    const mockIntentResponse = {
      choices: [
        {
          message: {
            content: JSON.stringify({ type: "general", query: "greeting" }),
          },
        },
      ],
    };
    const mockChatResponse = {
      choices: [
        {
          message: {
            content: "Hello! I can help you find affordable healthcare services.",
          },
        },
      ],
    };

    vi.mocked(invokeLLM)
      .mockResolvedValueOnce(mockIntentResponse as any)
      .mockResolvedValueOnce(mockChatResponse as any);

    const ctx = {
      user: null,
      req: {} as any,
      res: {} as any,
    };

    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat({
      messages: [
        {
          role: "user",
          content: "Hello",
        },
      ],
    });

    // Verify the response
    expect(result.message).toBe("Hello! I can help you find affordable healthcare services.");
    // Now 2 calls: intent classification + response generation
    expect(invokeLLM).toHaveBeenCalledTimes(2);

    // Verify the response call includes system prompt and user message
    const responseCallArgs = vi.mocked(invokeLLM).mock.calls[1][0];
    expect(responseCallArgs.messages[0].role).toBe("system");
    expect(responseCallArgs.messages[0].content).toContain("healthcare navigation assistant");
    expect(responseCallArgs.messages).toContainEqual(
      expect.objectContaining({
        role: "user",
        content: "Hello",
      })
    );
  });

  it("should include system prompt with capabilities in the conversation", async () => {
    const mockIntentResponse = {
      choices: [
        {
          message: {
            content: JSON.stringify({ type: "general", query: "help" }),
          },
        },
      ],
    };
    const mockChatResponse = {
      choices: [
        {
          message: {
            content: "I can help you compare insurance and cash prices.",
          },
        },
      ],
    };

    vi.mocked(invokeLLM)
      .mockResolvedValueOnce(mockIntentResponse as any)
      .mockResolvedValueOnce(mockChatResponse as any);

    const ctx = {
      user: null,
      req: {} as any,
      res: {} as any,
    };

    const caller = appRouter.createCaller(ctx);
    await caller.chat({
      messages: [
        {
          role: "user",
          content: "How can you help me?",
        },
      ],
    });

    // Verify system prompt is included in the response call (second call)
    const responseCallArgs = vi.mocked(invokeLLM).mock.calls[1][0];
    expect(responseCallArgs.messages[0].role).toBe("system");
    expect(responseCallArgs.messages[0].content).toContain("Drug Pricing");
    expect(responseCallArgs.messages[0].content).toContain("Virtual Care");
    expect(responseCallArgs.messages[0].content).toContain("cash");
  });

  it("should handle multiple messages in conversation", async () => {
    const mockIntentResponse = {
      choices: [
        {
          message: {
            content: JSON.stringify({ type: "general", query: "follow-up" }),
          },
        },
      ],
    };
    const mockChatResponse = {
      choices: [
        {
          message: {
            content: "Based on our previous conversation, I recommend checking the Price Transparency tool.",
          },
        },
      ],
    };

    vi.mocked(invokeLLM)
      .mockResolvedValueOnce(mockIntentResponse as any)
      .mockResolvedValueOnce(mockChatResponse as any);

    const ctx = {
      user: null,
      req: {} as any,
      res: {} as any,
    };

    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat({
      messages: [
        {
          role: "user",
          content: "I need an MRI",
        },
        {
          role: "assistant",
          content: "I can help you find affordable MRI providers.",
        },
        {
          role: "user",
          content: "Where should I look?",
        },
      ],
    });

    expect(result.message).toBeTruthy();
    // 2 calls: intent classification + response generation
    expect(invokeLLM).toHaveBeenCalledTimes(2);

    // Verify all user messages are passed to the response call
    const responseCallArgs = vi.mocked(invokeLLM).mock.calls[1][0];
    // system + 3 user messages = 4
    expect(responseCallArgs.messages.length).toBe(4);
  });

  it("should return intent and suggested actions", async () => {
    const mockIntentResponse = {
      choices: [
        {
          message: {
            content: JSON.stringify({ type: "drug_pricing", medication: "metformin" }),
          },
        },
      ],
    };
    const mockChatResponse = {
      choices: [
        {
          message: {
            content: "I found great prices for metformin near you!",
          },
        },
      ],
    };

    vi.mocked(invokeLLM)
      .mockResolvedValueOnce(mockIntentResponse as any)
      .mockResolvedValueOnce(mockChatResponse as any);

    const ctx = {
      user: null,
      req: {} as any,
      res: {} as any,
    };

    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat({
      messages: [
        {
          role: "user",
          content: "How much is metformin?",
        },
      ],
    });

    expect(result.intent).toBe("drug_pricing");
    expect(result.suggestedActions).toBeDefined();
    expect(result.suggestedActions!.length).toBeGreaterThan(0);
    expect(result.suggestedActions).toContainEqual(
      expect.objectContaining({ label: expect.any(String), action: expect.any(String) })
    );
  });

  it("should accept optional context with copay and insurance", async () => {
    const mockIntentResponse = {
      choices: [
        {
          message: {
            content: JSON.stringify({ type: "general" }),
          },
        },
      ],
    };
    const mockChatResponse = {
      choices: [
        {
          message: {
            content: "With your $10 copay, I can compare that against cash prices.",
          },
        },
      ],
    };

    vi.mocked(invokeLLM)
      .mockResolvedValueOnce(mockIntentResponse as any)
      .mockResolvedValueOnce(mockChatResponse as any);

    const ctx = {
      user: null,
      req: {} as any,
      res: {} as any,
    };

    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat({
      messages: [
        {
          role: "user",
          content: "What are my options?",
        },
      ],
      context: {
        copay: 10,
        insurancePlan: "Blue Cross PPO",
        zipCode: "75001",
      },
    });

    expect(result.message).toBeTruthy();

    // Verify copay context is included in system prompt
    const responseCallArgs = vi.mocked(invokeLLM).mock.calls[1][0];
    expect(responseCallArgs.messages[0].content).toContain("$10");
    expect(responseCallArgs.messages[0].content).toContain("Blue Cross PPO");
  });
});
