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
  ['prahok-ktis', '9/9c/Prahok_ktis.jpg', 3000, 'Thomas Wanhoff', 'CC BY-SA 2.0'],
  ['stir-fried-bell-pepper', '9/9f/Neua_pad_prik.jpg', 640, 'Radman1', 'Public domain'],
  ['chicken-and-banana-flower-salad', '1/18/Thai_banana_blossom_salad_with_chicken.jpg', 3264, 'Ser Amantio di Nicolao', 'CC BY-SA 3.0'],
  ['fried-rice-with-river-prawns', '8/8e/DFC_5103_Shrimp_fried_rice_served_with_lime_sliced_cucumber_and_a_side_of_spicy_chili_sauce_-_a_classic_Thai_comfort_dish_from_Pattaya.jpg', 5568, 'PattayaPatrol', 'CC BY-SA 4.0'],
  ['pounded-shrimp-paste-dip', '8/80/Nam_phrik_kapi.JPG', 1920, 'Takeaway', 'CC BY-SA 3.0'],
  ['banh-canh-noodle-soup-with-pork-trotter', 'e/e6/B%C3%A1nh_canh_gi%C3%B2_heo.jpg', 3072, 'SauceSupreme', 'CC BY 2.0'],
  ['stir-fried-sea-crab-with-onion', '3/31/Stired-fried_Crab_with_Ginger_and_Spring_Onion.jpg', 2236, 'Kent Wong', 'CC BY-SA 2.0'],
  ['nam-ya-fish-curry-for-rice-noodles', 'e/e6/Khanom_Jeen_Nam_Yaa.jpg', 1600, 'Mattes', 'CC BY-SA 3.0'],
  ['stir-fried-bamboo-shoots-with-pork', '2/22/Khua_no_mai_sai_mu.jpg', 2500, 'Takeaway', 'CC BY-SA 3.0'],
  ['chhu-chhi-fried-fish-in-thick-curry', 'e/e2/Chuchi_pla_thu_sot.jpg', 4608, 'Takeaway', 'CC BY-SA 3.0'],
  ['fermented-soybean-and-coconut-dip', 'f/f4/Fermented_soy_beans_with_minced_pork_boiled_in_coconut_milk_%E0%B8%AB%E0%B8%A5%E0%B8%99%E0%B9%80%E0%B8%95%E0%B9%89%E0%B8%B2%E0%B9%80%E0%B8%88%E0%B8%B5%E0%B9%89%E0%B8%A2%E0%B8%A7_%2816748149756%29.jpg', 1316, 'Vee Satayamas', 'CC BY 2.0'],
  ['fried-salted-radish-with-egg-and-pork', 'a/a7/Preserved_radish_omelet-omelette.jpg', 1912, 'JeanneChang', 'CC BY-SA 4.0'],
  ['fried-fish-cakes-with-chilli-dip', 'e/ec/Thanin_market_tod_man_pla.jpg', 1600, 'Takeaway', 'CC BY-SA 3.0'],
  ['khmer-fried-chicken-with-garlic-and-pepper', 'c/c1/Gai_Kratiem_Prik_Thai_%28552572875%29.jpg', 1280, 'David Pursehouse', 'CC BY 2.0'],
  ['khmer-fried-pork-with-garlic', '9/95/Mu_thot_krathiam.jpg', 2500, 'Takeaway', 'CC BY-SA 3.0'],
  ['crispy-fried-frogs', '7/7d/PP_Central_Market-_fried_frogs_%2814271482113%29.jpg', 4288, 'shankar s.', 'CC BY 2.0'],
  ['simple-khmer-omelette', 'c/c9/Khai_Jiao.jpg', 6000, 'Vee Satayamas', 'CC BY 4.0'],
  ['river-prawn-salad-with-galangal-and-lime', 'f/f7/Phla_kung.jpg', 1272, 'Takeaway', 'CC BY-SA 3.0'],
  ['pig-s-ear-salad', '8/8e/Yam_hu_mu.jpg', 1920, 'Takeaway', 'CC BY-SA 3.0'],
  ['pomelo-salad-with-pork-and-toasted-coconut', '3/31/Yam_som-o.JPG', 1272, 'Takeaway', 'CC BY-SA 3.0'],
  ['nom-popeay-mung-bean-dumplings', 'e/e1/Thua_paep_-_Chiang_Mai_-_2017-07-10.jpg', 4032, 'Iudexvivorum', 'CC0'],
  ['bananas-in-brown-sugar-and-coconut-syrup', '0/0d/Kluai_Nam_Wa_Chueam.png', 1908, 'Anongnart.B', 'CC BY 4.0'],
  ['candied-winter-melon', '3/35/%E5%86%AC%E7%93%9C%E7%B3%96.jpg', 3072, 'Mx. Granger', 'CC0'],
  ['crispy-fried-pork-ribs-with-sour-dip', 'c/ce/Si_khrong_mu_thot_2.JPG', 1920, 'Takeaway', 'CC BY-SA 3.0'],
  ['russian-salad-with-beetroot', 'a/a7/Vinegret_cleaned.jpg', 2640, 'Loyna, edited by Off-shell', 'CC BY-SA 2.5'],
  ['water-chestnut-coconut-cups-nom-ko-haew', '1/11/Khanom_tako_sai.jpg', 1920, 'Takeaway', 'CC BY-SA 3.0'],
  ['fried-fish-with-tamarind-sauce', 'b/b8/Snapper_with_Tamarindsauce_%283677835199%29.jpg', 1152, 'nakhon100', 'CC BY 2.0'],
  ['sweet-corn-in-coconut-milk', '5/5f/Ch%C3%A8_B%E1%BA%AFp.jpg', 4928, 'Zxcvasdfqwer888', 'CC BY-SA 3.0'],
  ['stir-fried-morning-glory', '4/46/DFC_2102_Crispy_fried_pork_stir-fried_with_vibrant_morning_glory_and_chili_peppers_glistening_with_savory_sauce.jpg', 5568, 'PattayaPatrol', 'CC BY-SA 4.0'],
  ['tuk-kralok-fruit-shake', 'c/c3/Mango_Banana_Smoothie.jpg', 3000, 'Irma Sakul', 'CC BY-SA 4.0'],
  ['stir-fried-cabbage', '6/6f/Stir_Fried_Cabbage_and_Bacon_%E5%9F%B9%E6%A0%B9%E9%AB%98%E4%B8%BD%E8%8F%9C.jpg', 3568, 'Christopher', 'CC BY 2.0'],
  ['crispy-fried-shrimp', '1/13/Deep-Fried_Shrimp_%2816507010215%29.jpg', 3840, 'Kurt Bauschardt', 'CC BY-SA 2.0'],
  ['sweet-pork-sausage-with-star-anise', '3/39/Lapchong.JPG', 2592, 'Taman Renyah', 'CC BY 3.0'],
  ['mixed-vegetable-pickles', '0/05/Dua_gop_2.jpg', 1201, 'Yun Huang Yong, edited by Phó Nháy', 'CC BY 2.0'],
  ['tomatoes-stuffed-with-pork', '5/51/Tomates_farcies.jpg', 4000, 'Véronique Pagnier', 'CC BY-SA 3.0'],
  ['baked-cassava-coconut-cake-nom-bak-ben', '7/79/Khu_ngh%E1%BB%89_d%C6%B0%E1%BB%A1ng_%E1%BB%9F_C%C3%A1i_B%C3%A8_%28%C4%90%E1%BB%93_%C4%83n%2C_ti%E1%BB%87c_%C4%91%E1%BB%A9ng%2C_b%C3%A1nh_khoai_m%C3%AC_n%C6%B0%E1%BB%9Bng%29.jpg', 3024, 'Phương Huy', 'CC BY-SA 4.0'],
  ['lotus-seeds-in-syrup', '0/06/Ch%C3%A8_h%E1%BA%A1t_sen_%C4%90%C3%B4ng_H%C3%A0_nh%C3%A0_l%C3%A0m_v%C3%A0o_n%C4%83m_2016.jpg', 480, 'Phương Huy', 'CC BY-SA 4.0'],
  ['crispy-sugar-glazed-banana-chips', '0/01/Keripik_pisang_Lampung.JPG', 2592, 'Taman Renyah', 'CC BY-SA 3.0'],
  // Close to the recipe, not exact. Approved by Sean.
  ['winter-melon-soup', '5/52/Winter_melon_soup_in_home.jpg', 4000, 'Peachyeung316', 'CC BY-SA 4.0'],
  ['siu-mai-pork-meatballs', 'f/f1/Homemade_style_pork_shumai_in_Hong_Kong.jpg', 5184, 'Peachyeung316', 'CC BY-SA 4.0'],
  ['rice-porridge-with-pork-balls-liver-and-fish', 'f/f2/Jok_mu_sap.JPG', 1920, 'Takeaway', 'CC BY-SA 3.0'],
  ['kling-style-chicken-curry-with-potatoes', '1/1c/Cambodian_chicken_curry.jpg', 1760, 'stu_spivack', 'CC BY-SA 2.0'],
  ['sweet-and-sour-pork-with-carrot-and-pineapple', '2/2e/Sweet_and_sour_pork.jpg', 3920, 'ProjectManhattan', 'CC BY-SA 3.0'],
  ['braised-pork-ribs-with-ginger', 'c/c9/%E7%BA%A2%E7%83%A7%E6%8E%92%E9%AA%A8_Braised_Pork_Ribs_-_Dainty_Sichuan_%282283778476%29.jpg', 2048, 'Alpha', 'CC BY-SA 2.0'],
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
  ['stir-fried-kuy-teav', 'stuart_spivack', '2325/2101877665_78d5e9d653', 'stu_spivack', 'CC BY-SA 2.0'], // Shrimp, not pork. Approved by Sean.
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
