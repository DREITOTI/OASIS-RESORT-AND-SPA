(function () {
  const config = window.OASIS_CONFIG;
  const select = (selector) => document.querySelector(selector);
  const formatPrice = (amount) => '₱' + amount.toLocaleString('en-PH');
  const pad = (value) => String(value).padStart(2, '0');

  function toDateInputValue(date) {
    return [
      date.getFullYear(),
      pad(date.getMonth() + 1),
      pad(date.getDate())
    ].join('-');
  }

  function dateOffset(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date;
  }

  function updateContactDetails() {
    document.querySelectorAll('[data-whatsapp]').forEach((link) => {
      link.href = 'https://wa.me/' + config.contact.whatsapp;
    });

    document.querySelectorAll('[data-phone]').forEach((link) => {
      link.href = 'tel:' + config.contact.whatsapp;
      link.textContent = config.contact.phone;
    });

    document.querySelectorAll('[data-email]').forEach((link) => {
      link.href = 'mailto:' + config.contact.email;
      link.textContent = config.contact.email;
    });
  }

  function configureBookingDates() {
    const checkin = select('#a');
    const checkout = select('#d');
    const today = toDateInputValue(dateOffset(0));
    const tomorrow = toDateInputValue(dateOffset(1));

    checkin.min = today;
    checkin.value = today;
    checkout.min = tomorrow;
    checkout.value = tomorrow;

    checkin.addEventListener('change', function () {
      const nextDay = new Date(checkin.value + 'T00:00:00');
      nextDay.setDate(nextDay.getDate() + 1);
      const earliestCheckout = toDateInputValue(nextDay);

      checkout.min = earliestCheckout;
      if (checkout.value <= checkin.value) {
        checkout.value = earliestCheckout;
      }
    });
  }

  function renderAvailability(event) {
    event.preventDefault();

    const checkin = select('#a').value;
    const checkout = select('#d').value;
    const guests = Number(select('#g').value);
    const breakfastIncluded = select('#p').value === '1';
    const nights = Math.round(
      (new Date(checkout + 'T00:00:00') - new Date(checkin + 'T00:00:00')) /
        86400000
    );
    const results = select('#res');

    results.style.display = 'block';

    if (nights < 1) {
      results.innerHTML = '<b>Check-out must be after check-in.</b>';
      return;
    }

    const message = encodeURIComponent(
      `Hi Oasis Resort, I’d like to book ${checkin} to ${checkout} for ${guests} guest(s)${
        breakfastIncluded ? ' with breakfast + free shuttle' : ''
      }.`
    );
    const roomResults = config.rooms.map((room) => {
      const canAccommodate = guests <= room.guests;
      const total =
        (room.price +
          (breakfastIncluded ? config.breakfastPerGuest * guests : 0)) *
        nights;
      const price = canAccommodate
        ? `<b>${formatPrice(total)}</b> total`
        : '<span class="mu">Too many guests for this room</span>';

      return `<div class="r"><span><b>${room.name}</b> <span class="mu">up to ${room.guests} guests</span></span><span>${price}</span></div>`;
    });
    const bookingUrl = `https://wa.me/${config.contact.whatsapp}?text=${message}`;

    results.innerHTML =
      `<b>${nights} night${nights === 1 ? '' : 's'} · ${guests} guest${
        guests === 1 ? '' : 's'
      }</b> <span class="mu">(estimates — final price is confirmed in the booking engine)</span>` +
      roomResults.join('') +
      `<div class="r"><span class="mu">Ready to continue?</span><a class="btn alt" href="${bookingUrl}" target="_blank" rel="noopener">Book via WhatsApp</a></div>`;
  }

  function setupMobileNavigation() {
    const menuButton = select('#mb');
    const navigation = select('#nav');

    menuButton.addEventListener('click', function () {
      const isOpen = navigation.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
    });

    navigation.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', function () {
        navigation.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function setupInquiryForm() {
    const form = select('#inquiryForm');
    const status = select('#inquiryStatus');

    function buildInquiryMessage() {
      const values = new FormData(form);
      const name = values.get('name');
      const email = values.get('email');
      const phone = values.get('phone') || 'Not provided';
      const room = values.get('room') || 'Not selected';
      const message = values.get('message') || 'No additional message';

      return [
        'Hello Oasis Resort & Spa, I have a booking inquiry.',
        '',
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone / WhatsApp: ${phone}`,
        `Interested in: ${room}`,
        `Message: ${message}`
      ].join('\n');
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      const subject = encodeURIComponent('Booking inquiry - Oasis Resort & Spa');
      const body = encodeURIComponent(buildInquiryMessage());

      status.textContent = 'Opening your email app to send the inquiry.';
      window.location.href = `mailto:${config.contact.email}?subject=${subject}&body=${body}`;
    });

    select('#inquiryWhatsApp').addEventListener('click', function () {
      if (!form.reportValidity()) {
        return;
      }

      const message = encodeURIComponent(buildInquiryMessage());
      const url = `https://wa.me/${config.contact.whatsapp}?text=${message}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  function setupGroupInquiry() {
    const form = select('#groupInquiry');
    const status = select('#groupInquiryStatus');

    function buildMessage() {
      const values = new FormData(form);
      return [
        'Hello Oasis Resort & Spa, I have a group booking inquiry.',
        '',
        `Contact name: ${values.get('name')}`,
        `Email: ${values.get('email')}`,
        `Phone / WhatsApp: ${values.get('phone')}`,
        `Approximate group size: ${values.get('groupSize')}`,
        `Program or accommodation needs: ${values.get('notes') || 'Not provided'}`
      ].join('\n');
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      const subject = encodeURIComponent('Group booking inquiry - Oasis Resort & Spa');
      const body = encodeURIComponent(buildMessage());

      status.textContent = 'Opening your email app to send the group inquiry.';
      window.location.href = `mailto:${config.contact.email}?subject=${subject}&body=${body}`;
    });

    select('#groupWhatsApp').addEventListener('click', function () {
      if (!form.reportValidity()) {
        return;
      }

      const message = encodeURIComponent(buildMessage());
      window.open(
        `https://wa.me/${config.contact.whatsapp}?text=${message}`,
        '_blank',
        'noopener,noreferrer'
      );
    });
  }

  function setupGallery() {
    const gallery = select('#gal');
    const lightbox = select('#lightbox');
    const lightboxImage = select('#lightboxImage');
    const lightboxCaption = select('#lightboxCaption');
    const closeButton = select('#lightboxClose');
    const previousButton = select('#lightboxPrev');
    const nextButton = select('#lightboxNext');
    let activeImage = null;
    let activeImages = [];
    let touchStartX = null;

    document.querySelectorAll('.gallery-filter').forEach((button) => {
      button.addEventListener('click', function () {
        const filter = button.dataset.filter;

        document.querySelectorAll('.gallery-filter').forEach((filterButton) => {
          const isActive = filterButton === button;
          filterButton.classList.toggle('is-active', isActive);
          filterButton.setAttribute('aria-pressed', String(isActive));
        });

        gallery.querySelectorAll('figure').forEach((figure) => {
          figure.hidden =
            filter !== 'all' && figure.dataset.category !== filter;
        });
      });
    });

    function showImage(image) {
      activeImage = image;
      lightboxImage.src = image.currentSrc || image.src;
      lightboxImage.alt = image.alt;
      lightboxCaption.textContent =
        image.closest('figure').querySelector('figcaption')?.textContent || image.alt;
      activeImages = [...gallery.querySelectorAll('figure:not([hidden]) img')];
      const currentIndex = activeImages.indexOf(image);
      previousButton.disabled = activeImages.length < 2;
      nextButton.disabled = activeImages.length < 2;
      lightbox.setAttribute(
        'aria-label',
        `Photo viewer, image ${currentIndex + 1} of ${activeImages.length}`
      );
    }

    function openLightbox(image) {
      showImage(image);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      closeButton.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      lightboxImage.removeAttribute('src');
      activeImages = [];
      document.body.style.overflow = '';
      activeImage?.focus();
    }

    function moveImage(direction) {
      if (activeImages.length < 2) {
        return;
      }

      const index = activeImages.indexOf(activeImage);
      const nextIndex = (index + direction + activeImages.length) % activeImages.length;
      showImage(activeImages[nextIndex]);
    }

    gallery.querySelectorAll('img').forEach((image) => {
      image.tabIndex = 0;
      image.setAttribute('role', 'button');
      image.setAttribute('aria-haspopup', 'dialog');
      image.setAttribute('aria-label', `View larger: ${image.alt}`);
      image.addEventListener('click', () => openLightbox(image));
      image.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openLightbox(image);
        }
      });
    });

    closeButton.addEventListener('click', closeLightbox);
    previousButton.addEventListener('click', () => moveImage(-1));
    nextButton.addEventListener('click', () => moveImage(1));
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });
    document.addEventListener('keydown', (event) => {
      if (!lightbox.classList.contains('is-open')) {
        return;
      }

      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        moveImage(-1);
      } else if (event.key === 'ArrowRight') {
        moveImage(1);
      }
    });
    lightbox.addEventListener(
      'touchstart',
      (event) => {
        touchStartX = event.changedTouches[0].clientX;
      },
      { passive: true }
    );
    lightbox.addEventListener(
      'touchend',
      (event) => {
        if (touchStartX === null) {
          return;
        }

        const distance = event.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(distance) > 50) {
          moveImage(distance > 0 ? -1 : 1);
        }
      },
      { passive: true }
    );
  }

  function setupThemeToggle() {
    const root = document.documentElement;
    const button = select('#themeToggle');
    const icon = select('#themeIcon');
    const label = button.querySelector('.theme-label');
    const storedTheme = localStorage.getItem('oasis-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    function applyTheme(theme) {
      const isDark = theme === 'dark';
      root.dataset.theme = theme;
      root.style.colorScheme = theme;
      button.setAttribute('aria-pressed', String(isDark));
      button.setAttribute(
        'aria-label',
        isDark ? 'Switch to light theme' : 'Switch to dark theme'
      );
      icon.textContent = isDark ? '☀' : '☾';
      label.textContent = isDark ? 'Light' : 'Dark';
    }

    applyTheme(storedTheme || (prefersDark ? 'dark' : 'light'));

    button.addEventListener('click', function () {
      const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('oasis-theme', nextTheme);
      applyTheme(nextTheme);
    });
  }

  select('#ci').textContent = document.querySelector('.ci2').textContent =
    config.checkin;
  select('#co').textContent = document.querySelector('.co2').textContent =
    config.checkout;
  select('#f').addEventListener('submit', renderAvailability);
  updateContactDetails();
  configureBookingDates();
  setupMobileNavigation();
  setupInquiryForm();
  setupGroupInquiry();
  setupGallery();
  setupThemeToggle();
  select('#year').textContent = new Date().getFullYear();
})();
