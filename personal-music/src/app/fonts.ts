import localFont from "next/font/local";

export const robotoSlab = localFont({
  src: "./fonts/RobotoSlab-VariableFont_wght.ttf",
  weight: "100 900",
  style: "normal",
  variable: "--next-font-roboto-slab",
  display: "swap",
});

export const battambang = localFont({
  src: [
    {
      path: "./fonts/Battambang-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/Battambang-Bold.ttf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--next-font-battambang",
  display: "swap",
});
