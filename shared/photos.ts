/**
 * Free-to-use photos from Wikimedia Commons and Flickr, shown straight from their servers (both allow this, and it needs
 * no photo storage of our own). In the database such a photo has the key "commons:<original width>:<path>" or
 * "flickr:<member>:<server>/<photo id>_<secret>", and a credit like "Stefan Fussan, CC BY-SA 3.0". Flickr asks that a photo
 * links back to its page there, which the credit does. Photos uploaded on the admin page have a plain id as their key.
 */
const COMMONS = /^commons:(\d+):([0-9a-f]\/[0-9a-f]{2})\/([^/]+)$/;
const FLICKR = /^flickr:([\w@-]+):(\d+)\/(\d+)_([0-9a-z]+)$/;

export function freePhotoUrl(key: string, size: 'full' | 'thumb'): string | null {
  const [, member, server, id, secret] = FLICKR.exec(key) ?? [];
  if (member) return `https://live.staticflickr.com/${server}/${id}_${secret}_${size === 'full' ? 'b' : 'z'}.jpg`; // 1024 and 640 pixels
  const [, width, folder, file] = COMMONS.exec(key) ?? [];
  if (!file) return null;
  const want = size === 'full' ? 960 : 500; // Sizes that Wikimedia keeps ready.
  return Number(width) > want
    ? `https://thumb.wikimedia.org/wikipedia/commons/thumb/${folder}/${file}/${want}px-${file}`
    : `https://upload.wikimedia.org/wikipedia/commons/${folder}/${file}`;
}

/** Who took the photo and under which licence, with the links that the licences ask for. */
export function photoCredit(key: string, credit: string) {
  const file = COMMONS.exec(key)?.[3];
  const [, member, , photo] = FLICKR.exec(key) ?? [];
  if (!file && !member) return { author: credit };
  const cut = credit.lastIndexOf(', ');
  const author = credit.slice(0, cut), licence = credit.slice(cut + 2);
  const [, kind, version] = /^CC (BY(?:-SA)?) (\d\.\d)$/.exec(licence) ?? [];
  return {
    author, licence, site: file ? 'Wikimedia Commons' : 'Flickr',
    source: file ? `https://commons.wikimedia.org/wiki/File:${file}` : `https://www.flickr.com/photos/${member}/${photo}/`,
    licenceUrl: kind ? `https://creativecommons.org/licenses/${kind.toLowerCase()}/${version}/`
      : licence === 'CC0' ? 'https://creativecommons.org/publicdomain/zero/1.0/' : undefined,
  };
}

/** Dish, path on Wikimedia Commons, original width, photographer, licence. Each one was looked at and matches the dish. */
export const COMMONS_PHOTOS: Array<[slug: string, path: string, width: number, author: string, licence: string]> = [
  ['fish-amok', '2/2c/Fish_Amok_with_Rice.jpg', 3456, 'sharonang', 'CC0'],
  ['beef-lok-lak', 'd/dd/Cambodian_Lok_Lak.jpg', 800, 'Stefan Fussan', 'CC BY-SA 3.0'],
  ['samlor-korko', '8/8a/Somlar_Kor_Ko.jpg', 640, 'Goomba King', 'CC BY 2.5'],
  ['pork-kuy-teav', 'e/e0/Kuyteav.jpg', 640, 'Goomba King', 'CC BY-SA 4.0'],
  ['nom-banh-chok', '6/61/Num_Banh_Chok.jpg', 2976, 'Thomas Wanhoff', 'CC BY-SA 2.0'],
  ['khmer-red-chicken-curry', 'f/f9/Cambodian_red_curry.jpg', 5472, 'Yolanda Rios', 'CC BY-SA 2.0'],
  ['ginger-chicken-stir-fry', '2/2f/Char_Kh%E2%80%99nhei_at_Khmer_Cuisine.jpg', 5152, 'Turaids', 'CC BY 4.0'],
  ['chicken-lime-soup', '2/2a/Elephant_Walk_S%27Ngao_Mouan.jpg', 2256, 'snowpea&bokchoi', 'CC BY 2.0'],
  ['sour-beef-soup-with-kroeung', '1/15/Samlor_machu_kroeung_served_at_Neary_Khmer%2C_2018-01-02.jpg', 3024, 'Saphabodi', 'CC0'],
  ['pork-natang-dip', 'd/d5/Rice_cakes_with_pork.jpg', 3008, 'stu_spivack', 'CC BY-SA 2.0'],
  ['khmer-beef-salad-with-lime-and-herbs', '1/16/Pleah.jpg', 640, 'Goomba King', 'CC BY-SA 3.0'],
  ['stir-fried-eggplant', '7/70/Cha_traop_dot.jpg', 3744, 'Sodanie Chea', 'CC BY 2.0'],
  ['chicken-rice-porridge', '4/42/Chicken_Bobar_Khmer.jpg', 2883, 'Maharaja45', 'CC BY-SA 4.0'],
  ['crab-with-green-pepper', 'f/f2/Kampot_pepper_crab.jpg', 1024, 'Black Palm', 'CC BY-SA 3.0'],
  ['stuffed-frogs-with-kroeung', '2/29/Stuffed_frogs.jpg', 1024, 'Hannah Steinacker', 'CC BY 2.5'],
  ['pumpkin-custard', '6/65/Sankya_lapov.jpg', 2592, 'Tadju', 'Public domain'],
  ['banh-chao-crispy-crepes', 'f/fb/%E1%9E%96%E1%9F%89%E1%9E%B6%E1%9E%89%E1%9F%8B%E1%9E%86%E1%9F%85.jpg', 640, 'Trilinguist', 'CC BY 2.5'],
  ['braised-pork-with-duck-eggs', '9/92/Khor%2C_cuisine_of_Cambodia.jpg', 640, 'Goomba King', 'CC BY-SA 3.0'],
  ['nom-plae-ai-palm-sugar-rice-balls', 'e/ed/Num_Plae_Ai.jpg', 641, 'Hyzuko', 'CC BY-SA 4.0'],
  ['folded-mung-bean-rice-cakes-nom-bot', '6/67/Num_bot.jpg', 3264, 'Engsamnang', 'CC BY-SA 3.0'],
  ['fried-bananas', '6/61/Noum_Chek_Chien.jpg', 5152, 'Turaids', 'CC BY-SA 4.0'],
  ['pork-and-mung-bean-rice-cake-ansom-chrouk', 'a/a2/Num_ansom_chrouk.jpg', 562, 'វ៉ង់ វណ្ណលីដា', 'CC BY-SA 3.0'],
  ['banana-sticky-rice-cake-ansom-chek', '0/05/Num_ansom_chek_Khmer_Cambodian_dessert_rice_cake.jpg', 1836, 'MoonsMoon', 'CC BY 4.0'],
  ['nom-kom-coconut-dumplings-in-banana-leaf', 'f/fd/Khmer_Cambodian_dessert_num_kom_palm_sugar_coconut_rice.jpg', 1836, 'MoonsMoon', 'CC BY 4.0'],
  ['green-papaya-salad', 'c/c2/Khmer-style_green_papaya_salad.jpg', 994, 'ssour', 'CC BY 2.0'],
  ['vietnamese-style-sour-soup', '6/63/Canh_chua_c%C3%A1_l%C3%B3c_%E1%BB%9F_Th%E1%BB%A7y_Tr%C3%BAc_Qu%C3%A1n%2C_%C4%91%C6%B0%E1%BB%9Dng_Nguy%E1%BB%85n_Nh%E1%BB%AF_L%C3%A3m_%282%29.jpg', 3120, 'Phương Huy', 'Public domain'],
  ['golden-egg-threads-foi-thong', '5/55/Foi_thong.jpg', 1920, 'Takeaway', 'CC BY-SA 3.0'],
  ['golden-egg-yolk-flowers-yip', 'a/a6/%E0%B8%97%E0%B8%AD%E0%B8%87%E0%B8%AB%E0%B8%A2%E0%B8%B4%E0%B8%9A.jpg', 2048, 'Praewdu', 'CC BY-SA 4.0'],
  ['pomegranate-seed-dessert-in-coconut-milk', 'e/ef/Crispy_rubies_-_Bangkok_-_2017-07-11_%28002%29.jpg', 4032, 'Iudexvivorum', 'CC0'],
  ['nom-krok-coconut-rice-cakes', 'f/fd/Khanom_krok_-_Thailand.jpg', 3072, 'Mattes', 'CC BY-SA 3.0'],
  ['tom-yum-chicken-soup', '4/47/Tom_yum_gai_%284149785579%29.jpg', 2592, 'Miia Ranta', 'CC BY-SA 2.0'],
  ['thai-style-herb-sausage', 'd/d6/Sai_ua.JPG', 1920, 'Takeaway', 'CC BY-SA 3.0'],
  ['crispy-noodles-with-sweet-and-sour-pork', '3/3f/Mee_krob_%28%E0%B8%AB%E0%B8%A1%E0%B8%B5%E0%B9%88%E0%B8%81%E0%B8%A3%E0%B8%AD%E0%B8%9A%29.jpg', 1600, 'Aron Danburg', 'CC BY-SA 2.0'],
  ['crispy-fried-crickets', '3/31/Fried_crickets_in_Cambodia.jpg', 2816, 'Thomas Schoch', 'CC BY-SA 2.5'],
  ['two-layer-coconut-cups-nom-tai-lai', 'f/fb/Khanom_thuay.jpg', 1729, 'Paul_012', 'CC BY-SA 3.0'],
  ['kaeng-phet-red-chicken-curry', '1/1a/Red_Curry_with_Chicken_-_Little_Thai%2C_Brighton_2024-03-01.jpg', 4032, 'Andy Li', 'CC0'],
];
export const commonsKey = (path: string, width: number) => `commons:${width}:${path}`;

/** Dish, Flickr member, photo on Flickr's server, photographer, licence. Each one was looked at and matches the dish. */
export const FLICKR_PHOTOS: Array<[slug: string, member: string, photo: string, author: string, licence: string]> = [
  ['bitter-melon-soup', 'camusa', '163/420646196_42d336c8b9', 'ssour', 'CC BY 2.0'],
  ['pork-rib-soup-with-pickled-mustard-greens', 'camusa', '132/416030925_3a46beb7ba', 'ssour', 'CC BY 2.0'],
  ['grilled-pork-ribs-with-garlic', 'camusa', '1223/941453109_2747e2166c', 'ssour', 'CC BY 2.0'],
  ['sweet-fried-dried-fish', 'camusa', '175/420646053_805c248886', 'ssour', 'CC BY 2.0'],
  ['crispy-fried-small-birds-with-lime-dip', 'camusa', '219/516392269_4d532d6e47', 'ssour', 'CC BY 2.0'],
  ['steamed-whole-fish-with-pork-and-glass-noodles', 'camusa', '1184/1351220094_aab864a464', 'ssour', 'CC BY 2.0'],
  ['coconut-agar-jelly', 'camusa', '1145/1308656036_f1a40d75c7', 'ssour', 'CC BY 2.0'],
  ['shrimp-lime-soup', 'camusa', '1329/1350335009_c8cbeeb5f8', 'ssour', 'CC BY 2.0'],
  ['durian-sticky-rice', 'insatiablemunchies', '700/23091046563_71bbc140cf', 'insatiablemunch', 'CC BY 2.0'],
];
export const flickrKey = (member: string, photo: string) => `flickr:${member}:${photo}`;

/** The sites a dish may link to when we have no photo of our own. Only a link is kept, never a copy of the photo. */
const POST_SITES: Record<string, string> = {
  'facebook.com': 'Facebook', 'fb.watch': 'Facebook', 'instagram.com': 'Instagram', 'tiktok.com': 'TikTok', 'youtube.com': 'YouTube', 'youtu.be': 'YouTube',
};
export function postSite(link: string): string | null {
  if (!URL.canParse(link)) return null;
  const { protocol, hostname, username, pathname } = new URL(link);
  if (protocol !== 'https:' || username || pathname === '/') return null;
  const host = Object.keys(POST_SITES).find((h) => hostname === h || hostname.endsWith(`.${h}`));
  return host ? POST_SITES[host] : null;
}
