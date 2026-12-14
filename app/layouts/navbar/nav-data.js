import config from '~/config.json';

export const navLinks = [
  { label: 'Services', pathname: '/services', key: 'services', icon: 'grid' },
  { label: 'Portfolio', pathname: '/portfolio', key: 'portfolio', icon: 'folder' },
  { label: 'Packages', pathname: '/pricing', key: 'pricing', icon: 'tag' },
  { label: 'About', pathname: '/about', key: 'about', icon: 'users' },
  { label: 'Blog', pathname: '/articles', key: 'blog', icon: 'document' },
  { label: 'Contact', pathname: '/contact', key: 'contact', icon: 'mail' },
];

/** Primary destinations shown in the smartphone bottom bar */
export const bottomNavLinks = [
  { label: 'Home', pathname: '/', key: 'home', icon: 'home' },
  { label: 'Services', pathname: '/services', key: 'services', icon: 'grid' },
  { label: 'Work', pathname: '/portfolio', key: 'portfolio', icon: 'folder' },
  { label: 'Packages', pathname: '/pricing', key: 'pricing', icon: 'tag' },
  { label: 'Contact', pathname: '/contact', key: 'contact', icon: 'mail' },
];

export function getSocialLinks(siteConfig = config) {
  return [
    {
      label: 'Instagram',
      url: `https://www.instagram.com/${siteConfig.instagram || config.instagram}`,
      icon: 'instagram',
    },
  ].filter(link => Boolean(link.url));
}

/** @deprecated Use getSocialLinks(siteConfig) instead */
export const socialLinks = getSocialLinks();
