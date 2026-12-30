import pixel from "../assets/jersey-10-latin-400-normal.woff2";
import body from "../assets/chakra-petch-latin-600-normal.woff2";
import hand from "../assets/bubblegum-sans-latin-400-normal.woff2";
export const fonts = Promise.all(
  Object.entries({ Pixel: pixel, Room: body, Hand: hand }).map(
    async ([name, url]) => {
      const face = new FontFace(name, "url(" + url + ")");
      document.fonts.add(face);
      await face.load();
    },
  ),
);
