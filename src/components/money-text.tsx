import { Text, type TextProps } from 'react-native';

export function MoneyText(props: TextProps) {
  return (
    <Text
      selectable
      maxFontSizeMultiplier={1.35}
      {...props}
      style={[{ fontVariant: ['tabular-nums'] }, props.style]}
    />
  );
}
