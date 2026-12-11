// Mapping statique de toutes les images du catalogue vers les assets locaux Expo
const IMAGE_ASSETS = {
  'bag-man.png': require('../../assets/images/bag-man.png'),
  'bag-men-andwallet.png': require('../../assets/images/bag-men-andwallet.png'),
  'balrein-blanc.png': require('../../assets/images/balrein-blanc.png'),
  'basket-man.png': require('../../assets/images/basket-man.png'),
  'boot-beige.png': require('../../assets/images/boot-beige.png'),
  'boot-maron.png': require('../../assets/images/boot-maron.png'),
  'bootnoirwomen.jpg': require('../../assets/images/bootnoirwomen.jpg'),
  'brownwatche.jpg': require('../../assets/images/brownwatche.jpg'),
  'cartier.png': require('../../assets/images/cartier.png'),
  'chemise-beige-man.png': require('../../assets/images/chemise-beige-man.png'),
  'chemiseblanc-man.png': require('../../assets/images/chemiseblanc-man.png'),
  'chemise-bleue.png': require('../../assets/images/chemise-bleue.png'),
  'chemise-bleue-man.png': require('../../assets/images/chemise-bleue-man.png'),
  'chemise-courte-bleu.png': require('../../assets/images/chemise-courte-bleu.png'),
  'chemise-noir-man.png': require('../../assets/images/chemise-noir-man.png'),
  'classicfemmesheos.jpg': require('../../assets/images/classicfemmesheos.jpg'),
  'cravatte-noir.png': require('../../assets/images/cravatte-noir.png'),
  'cravatte-rouge.png': require('../../assets/images/cravatte-rouge.png'),
  'jupe-blanc.png': require('../../assets/images/jupe-blanc.png'),
  'logo.png': require('../../assets/images/logo.png'),
  'lunette-golden.png': require('../../assets/images/lunette-golden.png'),
  'lunette-golden-noir.png': require('../../assets/images/lunette-golden-noir.png'),
  'lunette-golden-ovale.png': require('../../assets/images/lunette-golden-ovale.png'),
  'lunette-noir.png': require('../../assets/images/lunette-noir.png'),
  'pntalon-beige.png': require('../../assets/images/pntalon-beige.png'),
  'ponta.noir.png': require('../../assets/images/ponta.noir.png'),
  'pontalon-beigeman2.png': require('../../assets/images/pontalon-beigeman2.png'),
  'pontalon-gris.png': require('../../assets/images/pontalon-gris.png'),
  'pontalon-man-beig.png': require('../../assets/images/pontalon-man-beig.png'),
  'pontalon-man-gris-beige.png': require('../../assets/images/pontalon-man-gris-beige.png'),
  'pontalon-maron.png': require('../../assets/images/pontalon-maron.png'),
  'sac-beig.png': require('../../assets/images/sac-beig.png'),
  'sac-maron.png': require('../../assets/images/sac-maron.png'),
  'sac-noir.png': require('../../assets/images/sac-noir.png'),
  'senture-maron.png': require('../../assets/images/senture-maron.png'),
  'senture-maron-man.png': require('../../assets/images/senture-maron-man.png'),
  'senture-noir.png': require('../../assets/images/senture-noir.png'),
  'senture-noir2.png': require('../../assets/images/senture-noir2.png'),
  'sheos-classic-plat-beige.png': require('../../assets/images/sheos-classic-plat-beige.png'),
  'sheos-man-beige.png': require('../../assets/images/sheos-man-beige.png'),
  'sheos-maron-man.png': require('../../assets/images/sheos-maron-man.png'),
  'sheos-noir.png': require('../../assets/images/sheos-noir.png'),
  'sheos-noir2.png': require('../../assets/images/sheos-noir2.png'),
  'talon-beig.png': require('../../assets/images/talon-beig.png'),
  'talon-noir.png': require('../../assets/images/talon-noir.png'),
  'talon-noir-rouge.png': require('../../assets/images/talon-noir-rouge.png'),
  'vest-courte-noirsansmanche.png': require('../../assets/images/vest-courte-noirsansmanche.png'),
  'veste-beige-blanc.png': require('../../assets/images/veste-beige-blanc.png'),
  'veste-beig-sansmanche.png': require('../../assets/images/veste-beig-sansmanche.png'),
  'veste-blanc.png': require('../../assets/images/veste-blanc.png'),
  'veste-classic-grisman.png': require('../../assets/images/veste-classic-grisman.png'),
  'veste-classic-manblue.png': require('../../assets/images/veste-classic-manblue.png'),
  'veste-classic-man-green.png': require('../../assets/images/veste-classic-man-green.png'),
  'veste-court-blanccasse.png': require('../../assets/images/veste-court-blanccasse.png'),
  'veste-creme.png': require('../../assets/images/veste-creme.png'),
  'veste-gris-courte.png': require('../../assets/images/veste-gris-courte.png'),
  'veste-noir.png': require('../../assets/images/veste-noir.png'),
  'wallet.png': require('../../assets/images/wallet.png'),
  'watchgolden.png': require('../../assets/images/watchgolden.png'),
  'watch-noir.png': require('../../assets/images/watch-noir.png'),
  'woman-red-hells.png': require('../../assets/images/woman-red-hells.png'),
};

export const FALLBACK_IMAGE = IMAGE_ASSETS['chemise-beige-man.png'];
export const BRAND_LOGO = IMAGE_ASSETS['logo.png'];

export const IMAGE_PRESETS = [
  '/images/chemise-beige-man.png',
  '/images/veste-noir.png',
  '/images/veste-classic-grisman.png',
  '/images/pontalon-beigeman2.png',
  '/images/sheos-maron-man.png',
  '/images/talon-beig.png',
  '/images/sac-noir.png',
  '/images/lunette-golden.png',
  '/images/watchgolden.png',
];

/**
 * Résout une source d'image React Native (<Image source={...} />)
 * à partir d'un chemin backend (/images/...) ou d'une URL http(s)://
 */
export function resolveProductImage(imagePath) {
  if (!imagePath || typeof imagePath !== 'string') {
    return FALLBACK_IMAGE;
  }

  const trimmed = imagePath.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return { uri: trimmed };
  }

  const filename = trimmed.split('/').pop();
  if (filename && IMAGE_ASSETS[filename]) {
    return IMAGE_ASSETS[filename];
  }

  return FALLBACK_IMAGE;
}
