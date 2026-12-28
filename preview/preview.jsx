// Renders Blade's real components twice: with today's corners and with the new ones.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BladeProvider, Box, Button, Chip, ChipGroup, TextInput } from '@razorpay/blade/components';
import { bladeTheme } from '@razorpay/blade/tokens';

// build.mjs points each component's 8px sizes at its own key, so one can change alone.
const themeWith = ({ shared, Button, Input, Chip }) => ({
  ...bladeTheme,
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
  render(id, radii, name, scheme = 'light') {
    roots[id] ??= createRoot(document.getElementById(id));
    roots[id].render(<Form radii={radii} name={name} scheme={scheme} />);
  },
};
window.dispatchEvent(new Event('blade-ready'));
