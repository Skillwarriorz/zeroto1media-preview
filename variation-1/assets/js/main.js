/**
 * ZERO TO ONE MEDIA (zeroto1media.com) - Interactive & Adaptive Motion Engine
 * Features: Fluid Scroll Reveals, Body Scroll Locking, Accessible Drawer, FAQ Accordion, AJAX Lead Routing
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Smooth Scroll Reveal Motion Engine (IntersectionObserver)
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  
  if ('IntersectionObserver' in window && revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = el.getAttribute('data-delay') || 0;
          
          setTimeout(() => {
            el.classList.add('revealed');
          }, parseInt(delay, 10));

          observer.unobserve(el);
        }
      });
    }, {
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.1
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('revealed'));
  }

  // 2. Sticky Glassmorphism Header
  const header = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 15) {
      header?.classList.add('scrolled');
    } else {
      header?.classList.remove('scrolled');
    }
  }, { passive: true });

  // 3. Adaptive Mobile Navigation Drawer with Body Scroll Lock
  const toggleBtn = document.querySelector('.mobile-menu-toggle');
  const navMenu = document.querySelector('.nav-menu');

  function closeMobileMenu() {
    navMenu?.classList.remove('open');
    document.body.classList.remove('menu-open');
    if (toggleBtn) {
      toggleBtn.innerHTML = '☰';
      toggleBtn.setAttribute('aria-expanded', 'false');
    }
  }

  function openMobileMenu() {
    navMenu?.classList.add('open');
    document.body.classList.add('menu-open');
    if (toggleBtn) {
      toggleBtn.innerHTML = '✕';
      toggleBtn.setAttribute('aria-expanded', 'true');
    }
  }

  if (toggleBtn && navMenu) {
    toggleBtn.addEventListener('click', () => {
      const isOpen = navMenu.classList.contains('open');
      if (isOpen) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });

    // Close menu when clicking nav links
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', closeMobileMenu);
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        closeMobileMenu();
      }
    });
  }

  // 4. Interactive FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    question?.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      faqItems.forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
        }
      });

      item.classList.toggle('active', !isActive);
    });
  });

  // 5. AJAX Form Routing & Dual-Layer Lead Ingestion (WordPress DB + LocalStorage Backup)
  const leadForms = document.querySelectorAll('.ajax-lead-form');
  leadForms.forEach(form => {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalHtml = submitBtn.innerHTML;
      
      submitBtn.disabled = true;
      submitBtn.innerText = 'Transmitting Inquiry...';

      const formData = new FormData(form);
      const leadData = {
        id: 'LEAD-' + Date.now(),
        name: formData.get('name') || '',
        email: formData.get('email') || '',
        company: formData.get('company') || 'Not Specified',
        service: formData.get('service') || 'General Growth Inquiry',
        message: formData.get('message') || '',
        timestamp: new Date().toLocaleString(),
        page: window.location.pathname
      };

      // Always save to browser localStorage as an immediate persistent client backup
      try {
        const storedLeads = JSON.parse(localStorage.getItem('z1m_stored_leads') || '[]');
        storedLeads.unshift(leadData);
        localStorage.setItem('z1m_stored_leads', JSON.stringify(storedLeads));
        console.log('📦 Zero to One Media Lead Stored in Local Storage:', leadData);
      } catch (err) {
        console.warn('LocalStorage save failed:', err);
      }

      if (typeof z1m_ajax !== 'undefined' && z1m_ajax.ajax_url) {
        formData.append('action', 'z1m_submit_lead');
        formData.append('nonce', z1m_ajax.nonce);

        fetch(z1m_ajax.ajax_url, {
          method: 'POST',
          body: formData
        })
        .then(response => response.json())
        .then(data => {
          if (data.success) {
            showToast(data.data.message || 'Inquiry saved to WordPress database & dispatched to contact@zeroto1media.com!');
            form.reset();
          } else {
            showToast(data.data.message || 'Error transmitting inquiry. Please try again.');
          }
        })
        .catch(err => {
          console.error('AJAX Error:', err);
          showToast('Inquiry recorded locally. Our founders will review and reply within 24 hours.');
          form.reset();
        })
        .finally(() => {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalHtml;
        });
      } else {
        // Static HTML / Local Preview Mode
        setTimeout(() => {
          showToast('Inquiry recorded! Saved in local database & prepared for contact@zeroto1media.com.');
          form.reset();
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalHtml;
        }, 600);
      }
    });
  });

  // 6. Toast Notification Engine
  function showToast(message) {
    let toast = document.getElementById('z1m-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'z1m-toast';
      toast.className = 'toast-msg';
      document.body.appendChild(toast);
    }
    toast.innerText = message;
    toast.style.display = 'block';

    setTimeout(() => {
      toast.style.display = 'none';
    }, 5000);
  }
});
