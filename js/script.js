/* ==========================================================================
   Catatan:
   - Tema awal sudah diterapkan oleh skrip kecil di <head> agar tidak terjadi kedipan tema.
   - Semua interaksi memakai JavaScript murni tanpa dependensi.
   - Tautan dengan atribut data-placeholder akan menampilkan toast, bukan tautan rusak.
   ========================================================================== */
(function () {
    'use strict';

    var root = document.documentElement;
    var THEME_KEY = 'mgf-theme';
    var reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    /* ---------------------------------------------------------------------
       Fungsi bantu untuk memantau media query (cadangan untuk browser lama)
       --------------------------------------------------------------------- */
    function addMediaListener(query, handler) {
        if (typeof query.addEventListener === 'function') {
            query.addEventListener('change', handler);
        } else if (typeof query.addListener === 'function') {
            query.addListener(handler);
        }
    }

    /* =====================================================================
       1. MODE GELAP / TERANG
       ===================================================================== */
    var themeToggle = document.getElementById('themeToggle');
    var themeColorMeta = document.getElementById('themeColorMeta');
    var themeTransitionTimer = null;

    function getStoredTheme() {
        try {
            var value = localStorage.getItem(THEME_KEY);
            return value === 'light' || value === 'dark' ? value : null;
        } catch (error) {
            return null;
        }
    }

    function storeTheme(theme) {
        try {
            localStorage.setItem(THEME_KEY, theme);
        } catch (error) {
            /* localStorage dapat diblokir pada mode privat; tema tetap berfungsi. */
        }
    }

    function syncThemeUI() {
        var isDark = root.getAttribute('data-theme') === 'dark';

        if (themeToggle) {
            themeToggle.setAttribute('aria-label', isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap');
            themeToggle.setAttribute('title', isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap');
        }

        if (themeColorMeta) {
            themeColorMeta.setAttribute('content', isDark ? '#09090F' : '#EDF1F7');
        }
    }

    function applyTheme(theme, persist) {
        root.setAttribute('data-theme', theme);
        syncThemeUI();

        if (persist) {
            storeTheme(theme);
        }
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            var nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';

            window.clearTimeout(themeTransitionTimer);
            root.classList.add('theme-transition');
            applyTheme(nextTheme, true);

            themeTransitionTimer = window.setTimeout(function () {
                root.classList.remove('theme-transition');
            }, 400);
        });
    }

    syncThemeUI();

    /* =====================================================================
       2. NAVIGASI MOBILE
       ===================================================================== */
    var siteHeader = document.getElementById('siteHeader');
    var menuToggle = document.getElementById('menuToggle');
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav-link]'));
    var desktopQuery = window.matchMedia('(min-width: 901px)');

    function setMenu(open, returnFocus) {
        if (!siteHeader || !menuToggle) {
            return;
        }

        siteHeader.classList.toggle('nav-open', open);
        document.body.classList.toggle('nav-open', open);
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');

        if (!open && returnFocus) {
            menuToggle.focus();
        }
    }

    if (menuToggle) {
        menuToggle.addEventListener('click', function () {
            setMenu(!siteHeader.classList.contains('nav-open'), false);
        });
    }

    navLinks.forEach(function (link) {
        link.addEventListener('click', function () {
            if (siteHeader && siteHeader.classList.contains('nav-open')) {
                setMenu(false, false);
            }
        });
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && siteHeader && siteHeader.classList.contains('nav-open')) {
            setMenu(false, true);
        }
    });

    document.addEventListener('click', function (event) {
        if (!siteHeader || !siteHeader.classList.contains('nav-open')) {
            return;
        }

        if (!siteHeader.contains(event.target)) {
            setMenu(false, false);
        }
    });

    addMediaListener(desktopQuery, function (event) {
        if (event.matches) {
            setMenu(false, false);
        }
    });

    /* =====================================================================
       3. SCROLL: STATUS HEADER, BILAH PROGRES, TAUTAN AKTIF, KEMBALI KE ATAS
       ===================================================================== */
    var backToTop = document.getElementById('backToTop');
    var scrollProgress = document.getElementById('scrollProgress');
    var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
    var ticking = false;

    function setActiveNav(id) {
        navLinks.forEach(function (link) {
            var isActive = link.getAttribute('href') === '#' + id;
            link.classList.toggle('is-active', isActive);

            if (isActive) {
                link.setAttribute('aria-current', 'location');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    function updateActiveSection() {
        if (!sections.length) {
            return;
        }

        var headerOffset = siteHeader ? siteHeader.offsetHeight : 0;
        var marker = window.scrollY + headerOffset + Math.min(window.innerHeight * 0.25, 180);
        var currentId = sections[0].id;

        sections.forEach(function (section) {
            if (section.offsetTop <= marker) {
                currentId = section.id;
            }
        });

        /* Saat halaman berada di dasar, aktifkan bagian terakhir. */
        var nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        if (nearBottom) {
            currentId = sections[sections.length - 1].id;
        }

        setActiveNav(currentId);
    }

    function updateScrollUI() {
        var scrollTop = window.scrollY || document.documentElement.scrollTop;
        var docHeight = document.documentElement.scrollHeight - window.innerHeight;

        if (siteHeader) {
            siteHeader.classList.toggle('is-scrolled', scrollTop > 8);
        }

        if (scrollProgress) {
            var progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
            scrollProgress.style.transform = 'scaleX(' + progress + ')';
        }

        if (backToTop) {
            backToTop.classList.toggle('is-visible', scrollTop > 600);
        }

        updateActiveSection();
    }

    function handleScroll() {
        if (ticking) {
            return;
        }

        ticking = true;
        window.requestAnimationFrame(function () {
            updateScrollUI();
            ticking = false;
        });
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    updateScrollUI();

    if (backToTop) {
        backToTop.addEventListener('click', function () {
            window.scrollTo({
                top: 0,
                behavior: reduceMotionQuery.matches ? 'auto' : 'smooth'
            });
        });
    }

    /* =====================================================================
       4. ANIMASI REVEAL
       ===================================================================== */
    var revealItems = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));

    if (!('IntersectionObserver' in window) || reduceMotionQuery.matches) {
        revealItems.forEach(function (item) {
            item.classList.add('is-visible');
        });
    } else {
        var revealObserver = new IntersectionObserver(function (entries, observer) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -50px 0px'
        });

        revealItems.forEach(function (item) {
            revealObserver.observe(item);
        });
    }

    /* =====================================================================
       5. TOAST UNTUK TAUTAN PLACEHOLDER
       ===================================================================== */
    var toast = document.getElementById('toast');
    var toastMessage = document.getElementById('toastMessage');
    var toastTimer = null;

    function showToast(message) {
        if (!toast || !toastMessage) {
            return;
        }

        window.clearTimeout(toastTimer);
        toastMessage.textContent = message;
        toast.classList.add('is-visible');

        toastTimer = window.setTimeout(function () {
            toast.classList.remove('is-visible');
        }, 3800);
    }

    Array.prototype.forEach.call(document.querySelectorAll('[data-placeholder]'), function (link) {
        link.addEventListener('click', function (event) {
            event.preventDefault();
            showToast(link.getAttribute('data-placeholder') || 'Tautan ini belum tersedia.');
        });
    });

    /* =====================================================================
       6. VALIDASI FORMULIR KONTAK
       ===================================================================== */
    var contactForm = document.getElementById('contactForm');
    var formStatus = document.getElementById('formStatus');

    if (contactForm && formStatus) {
        var fields = [
            {
                input: document.getElementById('name'),
                error: document.getElementById('nameError'),
                validate: function (value) {
                    return value.trim().length >= 2 ? '' : 'Masukkan minimal 2 karakter.';
                }
            },
            {
                input: document.getElementById('email'),
                error: document.getElementById('emailError'),
                validate: function (value) {
                    if (!value.trim()) {
                        return 'Masukkan alamat email Anda.';
                    }

                    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
                        ? ''
                        : 'Masukkan alamat email yang valid.';
                }
            },
            {
                input: document.getElementById('subject'),
                error: document.getElementById('subjectError'),
                validate: function (value) {
                    return value.trim().length >= 3 ? '' : 'Masukkan subjek (minimal 3 karakter).';
                }
            },
            {
                input: document.getElementById('message'),
                error: document.getElementById('messageError'),
                validate: function (value) {
                    return value.trim().length >= 10 ? '' : 'Tulis pesan minimal 10 karakter.';
                }
            }
        ].filter(function (field) {
            return field.input && field.error;
        });

        function validateField(field) {
            var message = field.validate(field.input.value);
            var wrapper = field.input.closest('.field');

            if (wrapper) {
                wrapper.classList.toggle('has-error', Boolean(message));
            }

            field.input.setAttribute('aria-invalid', message ? 'true' : 'false');
            field.error.textContent = message;

            return !message;
        }

        function setStatus(message, type) {
            formStatus.textContent = message;
            formStatus.className = 'form-status is-visible is-' + type;
        }

        fields.forEach(function (field) {
            field.input.addEventListener('blur', function () {
                validateField(field);
            });

            field.input.addEventListener('input', function () {
                var wrapper = field.input.closest('.field');

                if (wrapper && wrapper.classList.contains('has-error')) {
                    validateField(field);
                }

                if (formStatus.classList.contains('is-error')) {
                    formStatus.className = 'form-status';
                    formStatus.textContent = '';
                }
            });
        });

        contactForm.addEventListener('submit', async function (event) {
            event.preventDefault();

             var firstInvalid = null;

            // Validasi semua input
            fields.forEach(function (field) {
                var isValid = validateField(field);

                if (!isValid && !firstInvalid) {
                    firstInvalid = field.input;
                }
            });

            // Jika ada input yang tidak valid
            if (firstInvalid) {
                setStatus(
                    'Periksa kolom yang ditandai dan coba lagi.',
                    'error'
                );

                firstInvalid.focus();
                return;
            }

            // Ambil tombol submit
            var submitButton = contactForm.querySelector(
                'button[type="submit"]'
            );

            // Mencegah pengiriman berulang
            if (submitButton) {
                submitButton.disabled = true;
            }

            setStatus('Sedang mengirim pesan...', 'info');

            try {
                // Kirim data ke Formspree
                var response = await fetch(contactForm.action, {
                    method: 'POST',
                    body: new FormData(contactForm),
                    headers: {
                        Accept: 'application/json'
                    }
                });

                var result = await response.json();

                if (response.ok) {
                    setStatus(
                        'Pesan berhasil dikirim! Terima kasih sudah menghubungi saya.',
                        'success'
                    );

                    // Kosongkan formulir
                    contactForm.reset();

                    // Bersihkan validasi sebelumnya
                    fields.forEach(function (field) {
                        var wrapper = field.input.closest('.field');

                        if (wrapper) {
                            wrapper.classList.remove('has-error');
                        }

                        field.input.setAttribute('aria-invalid', 'false');
                        field.error.textContent = '';
                    });

                } else {
                    var errorMessage = result.errors
                        ? result.errors.map(function (error) {
                         return error.message;
                        }).join(', ')
                        : 'Pesan gagal dikirim. Silakan coba lagi.';

                    setStatus(errorMessage, 'error');
                }

            } catch (error) {
                setStatus(
                    'Terjadi kesalahan koneksi. Periksa internet dan coba lagi.',
                    'error'
                );

            } finally {
                // Aktifkan kembali tombol
                if (submitButton) {
                    submitButton.disabled = false;
                }
            }
        });
    }

    /* =====================================================================
       7. TAHUN KAKI HALAMAN OTOMATIS
       ===================================================================== */
    var year = document.getElementById('year');
    if (year) {
        year.textContent = String(new Date().getFullYear());
    }
})();
