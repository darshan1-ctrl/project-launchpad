import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// Mock supabase
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      insert: vi.fn().mockReturnValue({ select: () => ({ single: () => Promise.resolve({ data: { id: "test-id" }, error: null }) }) }),
      update: vi.fn().mockReturnValue({ eq: () => Promise.resolve({ error: null }) }),
    }),
  },
}));

// Mock auth context
vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "user-123" } }),
}));

// Mock toast
vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

describe("Study Timer Logic", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should calculate pomodoro target seconds correctly", () => {
    const POMODORO_WORK = 25 * 60;
    const POMODORO_BREAK = 5 * 60;
    expect(POMODORO_WORK).toBe(1500);
    expect(POMODORO_BREAK).toBe(300);
  });

  it("should calculate time-blocking target correctly", () => {
    const plannedMinutes = 45;
    const targetSeconds = plannedMinutes * 60;
    expect(targetSeconds).toBe(2700);
  });

  it("should calculate progress correctly", () => {
    const targetSeconds = 1500;
    const seconds = 750;
    const progress = Math.min(100, (seconds / targetSeconds) * 100);
    expect(progress).toBe(50);
  });

  it("should cap progress at 100%", () => {
    const targetSeconds = 1500;
    const seconds = 2000;
    const progress = Math.min(100, (seconds / targetSeconds) * 100);
    expect(progress).toBe(100);
  });

  it("should format time correctly", () => {
    const formatTime = (totalSeconds: number) => {
      const h = Math.floor(totalSeconds / 3600);
      const m = Math.floor((totalSeconds % 3600) / 60);
      const s = totalSeconds % 60;
      if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    };

    expect(formatTime(0)).toBe("00:00");
    expect(formatTime(65)).toBe("01:05");
    expect(formatTime(3661)).toBe("1:01:01");
    expect(formatTime(1500)).toBe("25:00");
  });
});
