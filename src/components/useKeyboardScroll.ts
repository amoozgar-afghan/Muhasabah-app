import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  Dimensions,
  Keyboard,
  Platform,
  TextInput,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';

const GAP = 24;

/**
 * Keeps the focused text field above the keyboard inside a ScrollView.
 * Android draws edge-to-edge, so the window no longer shrinks for the keyboard: we pad the
 * content by the keyboard height and scroll the focused field into view ourselves.
 */
export function useKeyboardScroll(scrollRef: RefObject<ScrollViewInstance | null>) {
  const [kb, setKb] = useState(0);
  const offset = useRef(0);

  useEffect(() => {
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const show = Keyboard.addListener(showEvt, (e) => {
      const height = e.endCoordinates.height;
      setKb(height);
      // wait one frame for the padding, then bring the field up
      setTimeout(() => {
        const input = TextInput.State.currentlyFocusedInput?.();
        if (!input || !scrollRef.current) return;
        input.measureInWindow((_x, y, _w, h) => {
          const visibleBottom = Dimensions.get('window').height - height - GAP;
          const fieldBottom = y + Math.min(h, 160);
          if (fieldBottom > visibleBottom) {
            scrollRef.current?.scrollTo({ y: offset.current + (fieldBottom - visibleBottom), animated: true });
          }
        });
      }, 60);
    });
    const hide = Keyboard.addListener(hideEvt, () => setKb(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, [scrollRef]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    offset.current = e.nativeEvent.contentOffset.y;
  };

  return { keyboardHeight: kb, onScroll };
}
