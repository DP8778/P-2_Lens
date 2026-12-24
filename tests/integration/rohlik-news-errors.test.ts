/** @jest-environment node */
import OpenAI from "openai";
import { classifyNewsError, newsRateIdentity } from "@/app/api/ai/rohlik-news/route";

const headers = new Headers();

describe("Rohlik news request failures", () => {
  test("separates the app allowance for a personal key from automatic loading", () => {
    const app = newsRateIdentity("127.0.0.1");
    const personal = newsRateIdentity("127.0.0.1", "sk-test-one");
    expect(personal).not.toBe(app);
    expect(newsRateIdentity("127.0.0.1", "sk-test-two")).not.toBe(personal);
    expect(personal).not.toContain("sk-test-one");
  });

  test("distinguishes exhausted API credit from temporary provider throttling", () => {
    const quota = new OpenAI.RateLimitError(
      429,
      { code: "credit_balance_exhausted" },
      "insufficient credits",
      headers,
    );
    const burst = new OpenAI.RateLimitError(
      429,
      { code: "rate_limit_exceeded" },
      "slow down",
      headers,
    );
    expect(classifyNewsError(quota)).toEqual({ code: "api_quota", status: 429 });
    expect(classifyNewsError(burst)).toEqual({ code: "provider_rate_limited", status: 429 });
  });

  test("gives actionable responses for invalid keys and inaccessible models", () => {
    expect(classifyNewsError(new OpenAI.AuthenticationError(401, {}, "invalid", headers))).toEqual({
      code: "invalid_key",
      status: 401,
    });
    expect(classifyNewsError(new OpenAI.NotFoundError(404, {}, "model", headers))).toEqual({
      code: "model_unavailable",
      status: 404,
    });
  });
});
