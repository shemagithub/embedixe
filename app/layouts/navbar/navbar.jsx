import { Icon } from '~/components/icon';
import { SiteLogo } from '~/components/site-logo';
import { useTheme } from '~/components/theme-provider';
import { useScrollToHash } from '~/hooks';
import { Link as RouterLink, useLocation } from '@remix-run/react';
import { useEffect, useRef, useState } from 'react';
import { ThemeToggle } from './theme-toggle';
import themeToggleStyles from './theme-toggle.module.css';
import { navLinks, bottomNavLinks, getSocialLinks } from './nav-data';
import config from '~/config.json';
import styles from './navbar.module.css';

export const Navbar = ({ siteConfig = config }) => {
  const [target, setTarget] = useState();
  const [scrolled, setScrolled] = useState(false);
  const { theme } = useTheme();
  const location = useLocation();
  const headerRef = useRef();
  const scrollToHash = useScrollToHash();

  useEffect(() => {
    const updateScrolled = () => {
      setScrolled(window.scrollY > 24);
    };

    updateScrolled();
    window.addEventListener('scroll', updateScrolled, { passive: true });
    return () => window.removeEventListener('scroll', updateScrolled);
  }, []);

  useEffect(() => {
    if (!target || location.pathname !== '/') return;
    scrollToHash(target, () => setTarget(null));
  }, [location.pathname, scrollToHash, target]);

  useEffect(() => {
    const navItems = document.querySelectorAll('[data-navbar-item]');
    const inverseTheme = theme === 'dark' ? 'light' : 'dark';
    const { innerHeight } = window;

    let inverseMeasurements = [];
    let navItemMeasurements = [];

    const isOverlap = (rect1, rect2, scrollY) => {
      return !(rect1.bottom - scrollY < rect2.top || rect1.top - scrollY > rect2.bottom);
    };

    const resetNavTheme = () => {
      for (const measurement of navItemMeasurements) {
        measurement.element.dataset.theme = '';
      }
    };

    const handleInversion = () => {
      const invertedElements = document.querySelectorAll(
        `[data-theme='${inverseTheme}'][data-invert]`
      );

      if (!invertedElements) return;

      inverseMeasurements = Array.from(invertedElements).map(item => ({
        element: item,
        top: item.offsetTop,
        bottom: item.offsetTop + item.offsetHeight,
      }));

      const { scrollY } = window;

      resetNavTheme();

      for (const inverseMeasurement of inverseMeasurements) {
        if (
          inverseMeasurement.top - scrollY > innerHeight ||
          inverseMeasurement.bottom - scrollY < 0
        ) {
          continue;
        }

        for (const measurement of navItemMeasurements) {
          if (isOverlap(inverseMeasurement, measurement, scrollY)) {
            measurement.element.dataset.theme = inverseTheme;
          } else {
            measurement.element.dataset.theme = '';
          }
        }
      }
    };

    if (theme === 'light') {
      navItemMeasurements = Array.from(navItems).map(item => {
        const rect = item.getBoundingClientRect();

        return {
          element: item,
          top: rect.top,
          bottom: rect.bottom,
        };
      });

      document.addEventListener('scroll', handleInversion);
      handleInversion();
    }

    return () => {
      document.removeEventListener('scroll', handleInversion);
      resetNavTheme();
    };
  }, [theme, location.key]);

  const getCurrent = (url = '') => {
    const path = location.pathname.endsWith('/')
      ? location.pathname.slice(0, -1) || '/'
      : location.pathname;
    const targetPath = url.endsWith('/') ? url.slice(0, -1) || '/' : url;

    if (targetPath === '/') {
      return path === '/' ? 'page' : '';
    }

    if (path === targetPath || path.startsWith(`${targetPath}/`)) {
      return 'page';
    }

    return '';
  };

  const handleNavItemClick = event => {
    const hash = event.currentTarget.href.split('#')[1];
    setTarget(null);

    if (hash && location.pathname === '/') {
      setTarget(`#${hash}`);
      event.preventDefault();
    }
  };

  return (
    <>
      <header
        className={styles.navbar}
        ref={headerRef}
        data-scrolled={scrolled || undefined}
      >
        <RouterLink
          unstable_viewTransition
          prefetch="intent"
          to={location.pathname === '/' ? '/#intro' : '/'}
          data-navbar-item
          className={styles.logo}
          aria-label={`${siteConfig.name || config.name}, ${siteConfig.role || config.role}`}
          onClick={handleNavItemClick}
        >
          <span className={styles.logoMark} aria-hidden>
            <SiteLogo
              highlight
              logoLight={siteConfig.logoLight}
              logoDark={siteConfig.logoDark}
            />
          </span>
          <span className={styles.brandText}>
            <span className={styles.brandName}>{siteConfig.name || config.name}</span>
            <span className={styles.brandTag}>Build · Host · Automate</span>
          </span>
        </RouterLink>
        <div className={styles.mobileHeaderActions}>
          <RouterLink
            unstable_viewTransition
            prefetch="intent"
            to="/quote"
            className={styles.mobileCta}
            onClick={handleNavItemClick}
          >
            Quote
          </RouterLink>
          <ThemeToggle
            className={`${themeToggleStyles.mobileThemeToggle} ${styles.mobileAction}`}
          />
        </div>
        <nav className={styles.nav} aria-label="Primary">
          <div className={styles.navList}>
            {navLinks.map(({ label, pathname }) => (
              <RouterLink
                unstable_viewTransition
                prefetch="intent"
                to={pathname}
                key={label}
                data-navbar-item
                className={styles.navLink}
                aria-current={getCurrent(pathname)}
                onClick={handleNavItemClick}
              >
                {label}
              </RouterLink>
            ))}
          </div>
          <NavbarIcons desktop siteConfig={siteConfig} />
        </nav>
        <ThemeToggle className={themeToggleStyles.desktopThemeToggle} data-navbar-item />
      </header>

      <nav className={styles.bottomNav} aria-label="Mobile">
        {bottomNavLinks.map(({ label, pathname, icon }) => (
          <RouterLink
            unstable_viewTransition
            prefetch="intent"
            to={pathname}
            key={pathname}
            className={styles.bottomNavLink}
            aria-current={getCurrent(pathname)}
            onClick={handleNavItemClick}
          >
            <Icon className={styles.bottomNavIcon} icon={icon} size={22} />
            <span className={styles.bottomNavLabel}>{label}</span>
          </RouterLink>
        ))}
      </nav>
    </>
  );
};

const NavbarIcons = ({ desktop, siteConfig = config }) => {
  const links = getSocialLinks(siteConfig);

  return (
    <div className={styles.navIcons}>
      {links.map(({ label, url, icon }) => (
        <a
          key={label}
          data-navbar-item={desktop || undefined}
          className={styles.navIconLink}
          aria-label={label}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon className={styles.navIcon} icon={icon} />
        </a>
      ))}
    </div>
  );
};
