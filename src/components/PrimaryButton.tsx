import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'solid' | 'ghost';
};

function PrimaryButtonComponent({
  label,
  onPress,
  disabled = false,
  variant = 'solid',
}: PrimaryButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        variant === 'ghost' ? styles.ghostButton : styles.solidButton,
        pressed && styles.buttonPressed,
        disabled && styles.buttonDisabled,
      ]}>
      <Text
        style={[
          styles.label,
          variant === 'ghost' ? styles.ghostLabel : styles.solidLabel,
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

export const PrimaryButton = React.memo(PrimaryButtonComponent);

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: 26,
    justifyContent: 'center',
    minHeight: 58,
    width: '100%',
    paddingHorizontal: spacing.lg,
  },
  solidButton: {
    backgroundColor: colors.accent,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 6,
  },
  ghostButton: {
    backgroundColor: '#FFFFFFE8',
    borderColor: colors.border,
    borderWidth: 1,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  buttonPressed: {
    opacity: 0.96,
    transform: [{ scale: 0.985 }],
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  label: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  solidLabel: {
    color: colors.surface,
  },
  ghostLabel: {
    color: colors.textPrimary,
  },
});