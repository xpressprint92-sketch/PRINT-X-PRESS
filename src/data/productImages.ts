import heroFlexImage from '../assets/images/hero_flex_printing_press_1791205783493.jpg';
import glowSignImage from '../assets/images/glow_sign_board_led_1791205796398.jpg';
import businessCardsImage from '../assets/images/business_cards_banners_1791205834047.jpg';
import customMerchImage from '../assets/images/custom_merchandise_print_1791205820487.jpg';

export const PRODUCT_IMAGE_MAP: Record<string, string> = {
  'flex-printing': heroFlexImage,
  'glow-sign-boards': glowSignImage,
  'vinyl-sunboard': businessCardsImage,
  'standee-roll-up': businessCardsImage,
  'visiting-cards': businessCardsImage,
  'custom-tshirts': customMerchImage,
  'custom-mugs': customMerchImage,
  'pvc-id-cards': customMerchImage,
  'posters-pamphlets': heroFlexImage,
  'canopy-tents': heroFlexImage,
  'one-way-vision': businessCardsImage,
  'bill-books': businessCardsImage,
  'rubber-stamps': businessCardsImage,
  'carry-bags': customMerchImage,
  p1: heroFlexImage,
  p2: glowSignImage,
  p3: businessCardsImage,
  p4: businessCardsImage,
  p5: customMerchImage,
};

export function resolveProductImage(idOrSlug: string, fallbackPath: string): string {
  return PRODUCT_IMAGE_MAP[idOrSlug] || fallbackPath;
}
