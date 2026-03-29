declare module 'react-native-deck-swiper' {
  import * as React from 'react';

  export type SwiperProps<T> = {
    animateOverlayLabelsOpacity?: boolean;
    animateCardOpacity?: boolean;
    backgroundColor?: string;
    cardIndex?: number;
    cards: T[];
    disableBottomSwipe?: boolean;
    disableTopSwipe?: boolean;
    infinite?: boolean;
    keyExtractor?: (card: T, cardIndex: number) => string;
    onSwiped?: (cardIndex: number) => void;
    onSwipedLeft?: (cardIndex: number) => void;
    onSwipedRight?: (cardIndex: number) => void;
    overlayLabels?: {
      left?: {
        title?: string;
        style?: {
          label?: object;
          wrapper?: object;
        };
      };
      right?: {
        title?: string;
        style?: {
          label?: object;
          wrapper?: object;
        };
      };
    };
    renderCard: (card: T | undefined, cardIndex: number) => React.ReactNode;
    stackSeparation?: number;
    stackSize?: number;
  };

  export default class Swiper<T> extends React.Component<SwiperProps<T>> {}
}