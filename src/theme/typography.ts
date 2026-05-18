import {Platform} from 'react-native';

const fontFamily = Platform.select({
  ios: 'System',
  android: 'Roboto',
});

export const typography = {
  h1: {fontSize: 24, fontWeight: '700' as const, fontFamily},
  h2: {fontSize: 20, fontWeight: '700' as const, fontFamily},
  h3: {fontSize: 18, fontWeight: '600' as const, fontFamily},
  body: {fontSize: 14, fontWeight: '400' as const, fontFamily},
  bodyBold: {fontSize: 14, fontWeight: '600' as const, fontFamily},
  caption: {fontSize: 12, fontWeight: '400' as const, fontFamily},
  button: {
    fontSize: 16,
    fontWeight: '600' as const,
    fontFamily,
    textTransform: 'uppercase' as const,
  },
  price: {fontSize: 16, fontWeight: '700' as const, fontFamily},
  priceSmall: {fontSize: 14, fontWeight: '600' as const, fontFamily},
};
