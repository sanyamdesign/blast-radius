// Renders Blade's real components twice: with today's corners and with the new ones.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BladeProvider, Box, Button, Chip, ChipGroup, TextInput } from '@razorpay/blade/components';
import { bladeTheme, createTheme } from '@razorpay/blade/tokens';

// build.mjs points each component's 8px sizes at its own key, so one can change alone.
// A brand colour goes through createTheme, Blade's own way to rebrand.
const themes = {};
const branded = (brand) => (brand ? (themes[brand] ??= createTheme({ brandColor: brand }).theme) : bladeTheme);
const themeWith = ({ shared, Button, Input, Chip, brand }) => ({
  ...branded(brand),
  border: {
    ...bladeTheme.border,
    radius: { ...bladeTheme.border.radius, small: shared, brButton: Button, brInput: Input, brChip: Chip },
  },
});

const Form = ({ radii, name, scheme }) => (
  <BladeProvider themeTokens={themeWith(radii)} colorScheme={scheme}>
    <Box display="flex" flexDirection="column" gap="spacing.4">
      <ChipGroup accessibilityLabel={`Payment method, ${name}`} defaultValue="upi" selectionType="single" size="small">
        <Chip value="upi">UPI</Chip>
        <Chip value="card">Card</Chip>
      </ChipGroup>
      <TextInput label="Amount" defaultValue="500" prefix="₹" />
      <Button isFullWidth>Pay now</Button>
    </Box>
  </BladeProvider>
);

const roots = {};
window.BladePreview = {
  colours(brand) {
    const c = branded(brand).colors.onLight;
    return { fill: c.interactive.background.primary.default, text: c.interactive.text.onPrimary.normal, error: c.interactive.background.negative.default, success: c.interactive.background.positive.default };
  },
  render(id, radii, name, scheme = 'light') {
    roots[id] ??= createRoot(document.getElementById(id));
    roots[id].render(<Form radii={radii} name={name} scheme={scheme} />);
  },
};
window.dispatchEvent(new Event('blade-ready'));
