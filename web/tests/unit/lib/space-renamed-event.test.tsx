import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useSpaceEvents } from "@/lib/use-space-events";
import { FakeEventSource } from "@/tests/unit/helpers/fake-event-source";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  FakeEventSource.reset();
});

describe("space rename event", () => {
  it("passes a space_renamed event on to the open space page", () => {
    vi.stubGlobal("EventSource", FakeEventSource);
    const onEvent = vi.fn();
    renderHook(() => useSpaceEvents("s1", { onEvent, onResync: vi.fn() }));

    FakeEventSource.latest.emit("space_renamed", {});

    expect(onEvent).toHaveBeenCalledWith({ type: "space_renamed", data: {} });
  });
});
