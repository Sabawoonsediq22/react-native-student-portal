import { fireEvent, render, screen } from "@testing-library/react-native";
import { Button } from "@/components/ui/button";

// lucide icons ship as ESM, so the Button's icon is stubbed for this test.
jest.mock("@/components/ui/app-icon", () => ({
  AppIcon: () => null,
}));

describe("Button", () => {
  it("renders its label and calls onPress once", async () => {
    const onPress = jest.fn();
    await render(<Button label="Continue" onPress={onPress} />);

    const button = screen.getByRole("button", { name: "Continue" });
    fireEvent.press(button);

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("exposes its disabled and busy state while loading", async () => {
    const onPress = jest.fn();
    await render(<Button label="Saving" onPress={onPress} loading />);

    const button = screen.getByRole("button", { name: "Saving" });
    expect(button.props.accessibilityState).toMatchObject({
      disabled: true,
      busy: true,
    });

    fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it("supports a non-interactive disabled state", async () => {
    const onPress = jest.fn();
    await render(<Button label="Unavailable" onPress={onPress} disabled />);

    const button = screen.getByRole("button", { name: "Unavailable" });
    fireEvent.press(button);

    expect(button.props.accessibilityState).toMatchObject({ disabled: true });
    expect(onPress).not.toHaveBeenCalled();
  });
});
