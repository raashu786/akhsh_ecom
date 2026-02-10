export interface HomeBannerUI {
  id: number;
  categoryId: string;
  categoryName: string;
  position: number;
  active: boolean;
  section: string;
  images: string[]; // ✅ blob URLs / base64
}
