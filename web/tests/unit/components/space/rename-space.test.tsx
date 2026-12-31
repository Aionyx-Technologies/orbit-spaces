import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SpaceMenu } from "@/components/space/space-menu";
import { jsonResponse, mockFetch } from "@/tests/unit/helpers/mock-fetch";
import { renderWithProviders } from "@/tests/unit/helpers/render";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/spaces/s1",
  useSearchParams: () => new URLSearchParams(),
}));

const template = {
  id: "general",
  name: "Blank",
  icon: "",
  description: "",
  facts: [],
  plan_sections: [],
  combine_hint: "",
  tips: [],
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function openRename() {
  const api = mockFetch({ "PATCH /api/spaces/s1": jsonResponse({ name: "Kerala trip" }) });
  const onRenamed = vi.fn();
  const { user } = renderWithProviders(
    <SpaceMenu
      spaceId="s1"
      spaceName="Goa trip"
      isCreator={false}
      template={template}
      onTemplateSaved={vi.fn()}
      onRenamed={onRenamed}
    />,
  );
  await user.click(screen.getByRole("button", { name: "Space options" }));
  await user.click(screen.getByRole("menuitem", { name: "Rename space" }));
  const input = screen.getByRole("textbox", { name: "Space name" });
  const save = screen.getByRole("button", { name: "Save" });
  return { user, input, save, api, onRenamed };
}

describe("Rename space", () => {
  it("lets a member who did not create the space rename it", async () => {
    const { user, input, save, api, onRenamed } = await openRename();
    expect(input).toHaveValue("Goa trip");

    await user.clear(input);
    await user.type(input, "Kerala trip");
    await user.click(save);

    await waitFor(() => expect(onRenamed).toHaveBeenCalledWith("Kerala trip"));
    expect(api.callsTo("PATCH", "/api/spaces/s1")[0].json).toEqual({ name: "Kerala trip" });
  });

  it("refuses an empty name with a clear message", async () => {
    const { user, input, save, api } = await openRename();

    fireEvent.change(input, { target: { value: "   " } });
    await user.click(save);

    expect(screen.getByText("Enter a name for the space.")).toBeInTheDocument();
    expect(api.calls).toHaveLength(0);
  });

  it("refuses a name over 100 characters with a clear message", async () => {
    const { user, input, save, api } = await openRename();

    fireEvent.change(input, { target: { value: "x".repeat(101) } });
    await user.click(save);

    expect(screen.getByText("Use 100 characters or fewer.")).toBeInTheDocument();
    expect(api.calls).toHaveLength(0);
  });
});
