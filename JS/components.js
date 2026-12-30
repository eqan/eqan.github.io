/**
 * Portfolio Component Generators
 * Functional programming approach with pure template functions
 */

const Components = {
  // ============ UTILITY FUNCTIONS ============
  
  /**
   * Compose multiple functions from right to left
   */
  compose: (...fns) => x => fns.reduceRight((acc, fn) => fn(acc), x),

  /**
   * Pipe multiple functions from left to right
   */
  pipe: (...fns) => x => fns.reduce((acc, fn) => fn(acc), x),

  /**
   * Safely get nested property
   */
  get: (obj, path, defaultVal = '') => 
    path.split('.').reduce((acc, part) => acc?.[part] ?? defaultVal, obj),

  /**
   * Conditionally add attribute
   */
  attr: (name, value) => value ? `${name}="${value}"` : '',

  /**
   * Escape user-facing strings for safe HTML attribute insertion
   */
  escapeAttr: (value) => String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;'),

  /**
   * Conditionally add class
   */
  cls: (...classes) => classes.filter(Boolean).join(' '),

  // ============ CONTACT ICON COMPONENT ============
  
  contactIcon: ({ href, icon, label, tooltip, target, id, hiddenAddress }) => `
    <a ${id ? `id="${id}"` : ''} href="${href}" class="contact-icon" 
       ${target ? `target="${target}"` : ''} 
       ${tooltip ? `data-bs-toggle="tooltip" title="${tooltip}"` : ''}>
      <i class="fa ${icon}"></i>
      <span>${label}</span>
      ${hiddenAddress ? `<span class="hidden-address">${hiddenAddress}</span>` : ''}
    </a>`,

  contactIconsGroup: (icons) => `
    <div class="contact-icons">
      ${icons.map(Components.contactIcon).join('')}
    </div>`,

  // ============ NAVIGATION COMPONENT ============
  
  navItem: ({ id, num, label, icon }, isFirst = false) => `
    <li class="sections-nav-item">
      <a href="#${id}" class="nav-link sections-nav-link goto-section ${isFirst ? 'active' : ''}">
        <span class="sections-nav-counter">${num}</span>
        <i class="fa ${icon} sections-nav-icon"></i>
        <span class="sections-nav-label">${label}</span>
      </a>
    </li>`,

  navigation: (sections, contacts) => `
    <ul id="sections-nav" class="nav sections-nav sections-nav-animated">
      ${sections.map((s, i) => Components.navItem(s, i === 0)).join('')}
      <li class="sections-nav-item">
        <div class="sections-nav-info">
          ${Components.contactIconsGroup(contacts)}
        </div>
      </li>
    </ul>`,

  // ============ SERVICE/DOMAIN CARD COMPONENT ============
  
  serviceCard: ({ href, icon, label, target, modal, description, chips = [], cta, featured }) => `
    <div class="service-item ${featured ? 'service-item--featured' : ''}">
      <a href="${href}" ${modal ? 'data-bs-toggle="modal"' : ''} 
         ${target ? `target="${target}" rel="noopener"` : ''} 
         class="service-card">
        <i class="fa ${icon}" aria-hidden="true"></i>
        <div class="service-body">
          <h4>${label}</h4>
          ${description ? `<p>${description}</p>` : ''}
          <ul class="service-chips">${chips.map(chip => `<li>${chip}</li>`).join('')}</ul>
          ${cta ? `<span class="service-cta">${cta} <i class="fa fa-arrow-right" aria-hidden="true"></i></span>` : ''}
        </div>
        <span class="card-arrow" aria-hidden="true"></span>
      </a>
    </div>`,

  servicesSection: (services) => `
    <div class="services-grid animation-translate animation-item-2 mb-5">
      ${services.map(Components.serviceCard).join('')}
    </div>`,

  // ============ EXPERTISE CARD COMPONENT ============
  
  expertiseCard: ({ icon, label, duration, skills = [] }) => `
    <li class="expertise-item domain-card">
      <i class="fa ${icon}" aria-hidden="true"></i>
      <h4>${label}</h4>
      <small>${duration}</small>
      <ul class="expertise-skills">${skills.map((skill) => `<li>${skill}</li>`).join('')}</ul>
    </li>`,

  expertiseSection: (items) => `
    <ul class="expertise-grid animation-translate animation-item-2">
      ${items.map(Components.expertiseCard).join('')}
    </ul>`,

  // ============ PROJECT CARD COMPONENT ============
  
  /**
   * Format tags string into skill pills for project cards
   */
  formatSkillPills: (tags, maxPills = 6) => {
    if (!Array.isArray(tags)) return '';
    
    const displayTags = tags.slice(0, maxPills);
    const remaining = tags.length - maxPills;
    
    let html = displayTags.map(tag => `<span class="skill-pill">${tag}</span>`).join('');
    if (remaining > 0) {
      html += `<span class="skill-pill skill-more">+${remaining}</span>`;
    }
    return html;
  },

  MONTH_NAMES: {
    jan: 'January', feb: 'February', mar: 'March', apr: 'April',
    may: 'May', jun: 'June', jul: 'July', aug: 'August',
    sep: 'September', oct: 'October', nov: 'November', dec: 'December'
  },

  parseDatePart: (part) => {
    const value = String(part || '').trim();
    if (!value) return null;
    if (/present/i.test(value)) {
      const now = new Date();
      return { year: now.getFullYear(), month: now.getMonth(), present: true };
    }

    const monthMatch = value.match(/^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{4})$/i);
    if (monthMatch) {
      return {
        year: parseInt(monthMatch[2], 10),
        month: Object.keys(Components.MONTH_NAMES).indexOf(monthMatch[1].slice(0, 3).toLowerCase())
      };
    }

    const yearMatch = value.match(/^(\d{4})$/);
    if (yearMatch) {
      return { year: parseInt(yearMatch[1], 10), month: 0, yearOnly: true };
    }

    return null;
  },

  formatDateMeta: (dates, year) => {
    const raw = String(dates || year || '').trim();
    if (!raw) return null;

    const range = raw.replace(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/gi, (match) => {
      return Components.MONTH_NAMES[match.slice(0, 3).toLowerCase()] || match;
    });

    const parts = raw.split(/\s*[–—-]\s*/);
    const start = Components.parseDatePart(parts[0]);
    const end = Components.parseDatePart(parts[1] || parts[0]);
    let duration = '';

    if (start && end && !start.yearOnly && !end.yearOnly) {
      const months = (end.year * 12 + end.month) - (start.year * 12 + start.month) + 1;
      if (months > 0) {
        const years = Math.floor(months / 12);
        const leftover = months % 12;
        if (years && leftover) duration = `${years} yr${years > 1 ? 's' : ''} ${leftover} mo`;
        else if (years) duration = `${years} year${years > 1 ? 's' : ''}`;
        else duration = `${months} month${months > 1 ? 's' : ''}`;
      }
    } else if (start && end && start.yearOnly && end.yearOnly && end.year > start.year) {
      const span = end.year - start.year + 1;
      duration = `${span} year${span > 1 ? 's' : ''}`;
    }

    return { range, duration };
  },

  dateMetaHtml: (dates, year, className = 'project-dates') => {
    const meta = Components.formatDateMeta(dates, year);
    if (!meta) return '';
    const durationHtml = meta.duration
      ? `<span class="${className}-duration">${meta.duration}</span>`
      : '';
    return `
      <div class="${className}">
        <span class="${className}-range">${meta.range}</span>
        ${durationHtml}
      </div>`;
  },

  /* Card-sized copies live in Assets/cards/<name>-<width>.webp, one per entry in
     imgWidths. Projects without imgWidths fall back to the full-size image. */
  cardImageAttrs: (img, imgWidths, size) => {
    if (!Array.isArray(imgWidths) || !imgWidths.length) return `src="${img}"`;
    const name = img.split('/').pop().replace(/\.[^.]+$/, '');
    const url = (width) => `./Assets/cards/${name}-${width}.webp`;
    const srcset = imgWidths.map(width => `${url(width)} ${width}w`).join(', ');
    const isWide = size === 'full' || size === 'medium';
    const sizes = isWide
      ? '(min-width: 1740px) 620px, (min-width: 1200px) 36vw, (min-width: 992px) 50vw, 100vw'
      : '(min-width: 1740px) 420px, (min-width: 1200px) 25vw, (min-width: 992px) 35vw, (min-width: 576px) 60vw, 100vw';
    return `sizes="${sizes}" srcset="${srcset}" src="${url(imgWidths[imgWidths.length - 1])}"`;
  },

  projectCard: ({ id, img, imgWidths, title, subtitle, tags, priority, size, featured, category, year, dates, status, metrics }) => {
    const skillPillsHtml = Components.formatSkillPills(tags, featured ? 6 : 4);
    const dateHtml = Components.dateMetaHtml(dates, year);

    const metricsHtml = Array.isArray(metrics) && metrics.length
      ? `<div class="project-metrics">${metrics.map(m => `<span class="project-metric">${m}</span>`).join('')}</div>`
      : '';

    const statusHtml = status
      ? `<span class="project-badge project-badge--status">${status}</span>`
      : '';

    const featuredHtml = featured
      ? `<span class="project-badge project-badge--featured"><i class="fa fa-star"></i> Featured</span>`
      : '';

    const badgesHtml = (featured || status)
      ? `<div class="project-badges">${featuredHtml}${statusHtml}</div>`
      : '';

    const metaHtml = (category || dateHtml)
      ? `<div class="project-card-meta">
          ${category ? `<span class="project-category">${category}</span>` : ''}
          ${dateHtml}
        </div>`
      : '';

    const cardClass = Components.cls(
      'project-card',
      featured && 'project-card--featured',
      size === 'full' && 'project-card--full',
      size === 'medium' && 'project-card--medium'
    );

    return `
      <article class="project-item"
               data-id="${id}"
               data-category="${category || 'Other'}"
               data-priority="${priority || 99}"
               data-size="${size || 'small'}"
               data-year="${year || 0}"
               data-featured="${featured ? 'true' : 'false'}">
        <a class="${cardClass}" href="#${id}" data-bs-toggle="modal">
          <figure class="project-card-img">
            <img alt="${title}" loading="lazy" decoding="async" ${Components.cardImageAttrs(img, imgWidths, size)} />
            ${badgesHtml}
            <span class="card-arrow" aria-hidden="true"></span>
          </figure>
          <div class="project-card-content">
            ${metaHtml}
            <h3 class="project-card-title">${title}</h3>
            <p class="project-card-desc">${subtitle}</p>
            ${metricsHtml}
            <div class="project-card-tags">${skillPillsHtml}</div>
          </div>
        </a>
      </article>`;
  },

  projectsControls: (allProjects) => {
    const counts = allProjects.reduce((acc, p) => {
      const cat = p.category || 'Other';
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {});
    const orderedCats = ['Quantum', 'AI', 'Cloud', 'Robotics', 'Blockchain', 'Desktop Apps', 'Web', 'Tools', 'Other']
      .filter(c => counts[c]);

    const chips = [{ key: 'all', label: 'All', count: allProjects.length }]
      .concat(orderedCats.map(c => ({ key: c, label: c, count: counts[c] })));

    const filterHtml = chips.map((c, i) => `
      <button class="projects-filter ${i === 0 ? 'is-active' : ''}" data-filter="${c.key}" type="button">
        <span>${c.label}</span>
        <span class="projects-filter-count">${c.count}</span>
      </button>
    `).join('');

    return `
      <div class="projects-controls animation-translate animation-item-2">
        <div class="projects-filters" role="tablist" aria-label="Filter projects by category">
          ${filterHtml}
        </div>
        <div class="projects-sort" role="group" aria-label="Sort projects">
          <span class="projects-sort-label">Sort</span>
          <button class="projects-sort-btn is-active" data-sort="featured" type="button">Featured</button>
          <button class="projects-sort-btn" data-sort="recent" type="button">Recent</button>
        </div>
      </div>`;
  },

  projectsGrid: (featured, regular) => {
    const all = [
      ...featured.map(project => ({ ...project, featured: true })),
      ...regular.map(project => ({ ...project, featured: false }))
    ];
    return `
      ${Components.projectsControls(all)}
      <div class="projects-bento animation-translate animation-item-3">
        ${all.map(Components.projectCard).join('')}
      </div>
      <div class="projects-empty" hidden>
        <p>No projects match this filter yet.</p>
      </div>`;
  },

  // ============ PROJECT MODAL COMPONENT ============
  
  projectModalImage: ({ src, alt }, index, total) => {
    const imageAlt = alt || 'Project image';
    const imgHtml = `<img class="img-fluid project-modal-img" src="${src}" alt="${imageAlt}" loading="lazy"/>`;
    const expandLabel = `Expand image: ${imageAlt}`;

    return `
      <div
        class="project-img-wrapper project-gallery-slide${index === 0 ? ' is-active' : ''}"
        data-gallery-slide
        data-slide-index="${index}"
        aria-hidden="${index === 0 ? 'false' : 'true'}">
        <button
          type="button"
          class="project-img-trigger project-gallery-frame"
          data-image-src="${Components.escapeAttr(src)}"
          data-image-alt="${Components.escapeAttr(imageAlt)}"
          tabindex="${index === 0 ? '0' : '-1'}"
          aria-label="${Components.escapeAttr(expandLabel)}">
          ${imgHtml}
          <span class="project-img-expand" aria-hidden="true">
            <i class="fa fa-search-plus"></i>
          </span>
        </button>
        <span class="project-gallery-image-label">${index + 1} / ${total}</span>
      </div>`;
  },

  projectModalThumb: ({ src, alt }, index) => {
    const imageAlt = alt || `Project image ${index + 1}`;

    return `
      <button
        type="button"
        class="project-gallery-thumb${index === 0 ? ' is-active' : ''}"
        data-gallery-thumb
        data-slide-target="${index}"
        aria-label="Show ${Components.escapeAttr(imageAlt)}"
        aria-pressed="${index === 0 ? 'true' : 'false'}">
        <img src="${src}" alt="${Components.escapeAttr(imageAlt)} thumbnail" loading="lazy" />
      </button>`;
  },

  projectModalGallery: (id, images) => {
    const total = images.length;
    const hasMultiple = total > 1;
    const autoplaySeconds = 5;
    const slidesHtml = images.map((image, index) => Components.projectModalImage(image, index, total)).join('');
    const thumbsHtml = hasMultiple
      ? `
        <div class="project-gallery-thumbs" role="group" aria-label="Project gallery thumbnails">
          ${images.map((image, index) => Components.projectModalThumb(image, index)).join('')}
        </div>`
      : '';

    const controlsHtml = hasMultiple
      ? `
        <div class="project-gallery-controls">
          <button type="button" class="project-gallery-nav" data-gallery-prev aria-label="Previous project image">
            <i class="fa fa-arrow-left" aria-hidden="true"></i>
            <span>Previous</span>
          </button>
          <div class="project-gallery-status" aria-live="polite">
            <span class="project-gallery-counter" data-gallery-counter>1 / ${total}</span>
            <div class="project-gallery-timer" aria-hidden="true">
              <span class="project-gallery-timer-bar" data-gallery-progress></span>
            </div>
            <span class="project-gallery-countdown"><span data-gallery-countdown>${autoplaySeconds}</span>s auto-next</span>
          </div>
          <button type="button" class="project-gallery-nav" data-gallery-next aria-label="Next project image">
            <span>Next</span>
            <i class="fa fa-arrow-right" aria-hidden="true"></i>
          </button>
        </div>`
      : '';

    return `
      <div
        class="project-gallery ${hasMultiple ? 'gallery-slider' : 'gallery-single'}"
        data-gallery-root
        data-gallery-autoplay="${autoplaySeconds}">
        <div class="project-gallery-viewport">
          <div class="project-gallery-slides">
            ${slidesHtml}
          </div>
        </div>
        ${controlsHtml}
        ${thumbsHtml}
      </div>`;
  },

  /**
   * Format tags array into styled pill badges
   */
  formatTags: (tags) => {
    if (!Array.isArray(tags)) return '';
    return tags.map(tag => `<span class="tech-tag">${tag}</span>`).join('');
  },

  projectModal: (id, { title, subtitle, tags, content, images, link, links, dates, year }) => {
    const formattedTags = Components.formatTags(tags);
    const dateHtml = Components.dateMetaHtml(dates, year, 'project-modal-dates');
    // Each destination appears once, as a button that says where it goes. The first is the main one.
    const actions = links || (link ? [{ href: link, label: /github\.com/.test(link) ? 'View source' : 'Visit site' }] : []);
    const linkHtml = actions.length
      ? `<div class="project-modal-links">${actions.map((action, index) => `<a href="${action.href}" target="_blank" rel="noopener" class="project-modal-visit${index ? ' is-secondary' : ''}"><i class="fa ${/github\.com/.test(action.href) ? 'fa-github' : 'fa-external-link'}" aria-hidden="true"></i><span>${action.label}</span></a>`).join('')}</div>`
      : '';

    return `
    <div id="${id}" class="modal fade project-modal" tabindex="-1" role="dialog" aria-labelledby="${id}-label" style="display: none" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered modal-fluid">
        <div class="modal-content">
          <div class="project-modal-topbar">
            <div class="project-modal-topbar-info">
              <span class="project-modal-eyebrow">Project</span>
              <span class="project-modal-topbar-title">${title}</span>
            </div>
            <button type="button" class="modal-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <article class="project-article">
              <header class="project-modal-hero">
                <span class="project-modal-eyebrow project-modal-eyebrow--inline">Project Case Study</span>
                ${dateHtml}
                <h2 class="project-modal-title">${title}</h2>
                <p class="project-modal-subtitle" id="${id}-label">${subtitle}</p>
                <div class="project-modal-meta-row">
                  <div class="tech-tags-container">${formattedTags}</div>
                  ${linkHtml}
                </div>
              </header>

              <div class="project-modal-grid">
                <aside class="project-modal-gallery-col">
                  ${Components.projectModalGallery(id, images)}
                </aside>
                <section class="project-modal-content-col">
                  <div class="project-content">
                    ${content}
                  </div>
                </section>
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>`;
  },

  allProjectModals: (modals, projects = []) => {
    const extrasById = Object.fromEntries(
      projects
        .filter((project) => project.id)
        .map((project) => [project.id, { dates: project.dates, year: project.year }])
    );

    return Object.entries(modals).map(([id, data]) =>
      Components.projectModal(id, {
        ...data,
        dates: data.dates || extrasById[id]?.dates,
        year: data.year || extrasById[id]?.year
      })
    ).join('\n');
  },

  projectImageDialog: () => `
    <div class="project-image-dialog-overlay" id="project-image-dialog" aria-hidden="true">
      <div class="project-image-dialog" role="dialog" aria-modal="true" aria-labelledby="project-image-dialog-caption">
        <button class="project-image-dialog-close" id="project-image-dialog-close" type="button" aria-label="Close image preview">&times;</button>
        <img src="" class="project-image-dialog-img" id="project-image-dialog-img" alt="" loading="lazy" decoding="async" />
        <p class="project-image-dialog-caption" id="project-image-dialog-caption"></p>
      </div>
    </div>`,

  // ============ EXPERIENCE CARD COMPONENT (Modern) ============
  
  experienceCard: ({ date, title, role, icon, metrics, highlights, tech }, index) => {
    const metricsHtml = metrics 
      ? `<div class="exp-metrics">${metrics.map(m => `<span class="exp-metric">${m}</span>`).join('')}</div>`
      : '';
    
    const highlightsHtml = highlights 
      ? `<ul class="exp-highlights">${highlights.map(h => `<li>${h}</li>`).join('')}</ul>`
      : '';
    
    const techHtml = tech 
      ? `<div class="exp-tech">${tech.slice(0, 5).map(t => `<span class="tech-pill-sm">${t}</span>`).join('')}${tech.length > 5 ? `<span class="tech-pill-sm tech-more">+${tech.length - 5}</span>` : ''}</div>`
      : '';
    
    const animClass = `animation-translate animation-item-${Math.min(index + 2, 5)}`;
    
    return `
      <div class="exp-card info-card ${animClass}">
        <div class="exp-header">
          <div class="exp-icon"><i class="fa ${icon || 'fa-briefcase'}"></i></div>
          <div class="exp-info">
            <span class="exp-date">${date}</span>
            <h3 class="exp-title">${title}</h3>
            <span class="exp-role">${role}</span>
          </div>
        </div>
        ${metricsHtml}
        ${highlightsHtml}
        ${techHtml}
      </div>`;
  },

  experienceTimeline: (items) => `
    <div class="exp-timeline timeline-animated">
      ${items.map((item, i) => Components.experienceCard(item, i)).join('')}
    </div>`,

  // ============ HONOR CARD COMPONENT ============
  
  honorCard: ({ date, title, icon, metric, description, details }, index) => {
    const detailsHtml = details 
      ? `<ul class="honor-details">${details.map(d => `<li>${d}</li>`).join('')}</ul>`
      : '';
    
    const animClass = `animation-translate animation-item-${Math.min(index + 2, 5)}`;
    
    return `
      <div class="honor-card info-card ${animClass}">
        <div class="honor-icon"><i class="fa ${icon || 'fa-trophy'}"></i></div>
        <div class="honor-content">
          <span class="honor-date">${date}</span>
          <h3 class="honor-title">${title}</h3>
          ${metric ? `<span class="honor-metric">${metric}</span>` : ''}
          <p class="honor-desc">${description}</p>
          ${detailsHtml}
        </div>
      </div>`;
  },

  honorsSection: (items) => `
    <div class="honors-grid timeline-animated">
      ${items.map((item, i) => Components.honorCard(item, i)).join('')}
    </div>`,

  // ============ EDUCATION CARD COMPONENT ============
  
  educationCard: ({ date, title, icon, degree, institution, location }, index) => {
    const animClass = `animation-translate animation-item-${Math.min(index + 2, 5)}`;
    return `
      <div class="edu-card info-card ${animClass}">
        <div class="edu-icon"><i class="fa ${icon || 'fa-graduation-cap'}"></i></div>
        <div class="edu-content">
          <span class="edu-date">${date}</span>
          <h3 class="edu-title">${title}</h3>
          <span class="edu-degree">${degree}</span>
          <p class="edu-desc">${institution}${location ? ` • ${location}` : ''}</p>
        </div>
      </div>`;
  },

  educationSection: (items) => `
    <div class="edu-grid timeline-animated">
      ${items.map((item, i) => Components.educationCard(item, i)).join('')}
    </div>`,

  // ============ TESTIMONIAL COMPONENT (Modern) ============
  
  testimonialItem: ({ img, name, role, link, text }, index) => `
    <div class="carousel-item ${index === 0 ? 'active' : ''}">
      <div class="testimonial-card">
        <div class="testimonial-quote"><i class="fa fa-quote-left"></i></div>
        <p class="testimonial-text">${text}</p>
        <div class="testimonial-author">
          <img src="${img}" class="testimonial-avatar" alt="${name}" loading="lazy" decoding="async" />
          <div class="testimonial-info">
            <h4 class="testimonial-name">${name}</h4>
            <p class="testimonial-role">${role}</p>
            ${link ? `<a href="${link}" target="_blank" class="testimonial-link"><i class="fa fa-external-link"></i> View Profile</a>` : ''}
          </div>
        </div>
      </div>
    </div>`,

  testimonialIndicator: (_, index) => 
    `<button type="button" data-bs-target="#carousel" data-bs-slide-to="${index}" class="${index === 0 ? 'active' : ''}" aria-label="Slide ${index + 1}"></button>`,

  testimonialCarousel: (testimonials) => `
    <div id="carousel" class="carousel slide testimonial-carousel animation-translate animation-item-2" data-bs-ride="carousel" data-bs-interval="6000">
      <div class="carousel-inner">
        ${testimonials.map(Components.testimonialItem).join('')}
      </div>
      <div class="testimonial-nav">
        <button class="testimonial-arrow testimonial-prev" type="button" data-bs-target="#carousel" data-bs-slide="prev" aria-label="Previous">
          <i class="fa fa-chevron-left"></i>
        </button>
        <ol class="carousel-indicators testimonial-dots">
          ${testimonials.map(Components.testimonialIndicator).join('')}
        </ol>
        <button class="testimonial-arrow testimonial-next" type="button" data-bs-target="#carousel" data-bs-slide="next" aria-label="Next">
          <i class="fa fa-chevron-right"></i>
        </button>
      </div>
    </div>
    <div class="testimonial-more animation-translate animation-item-3">
      <a href="https://www.fiverr.com/eqanahmad" target="_blank" class="testimonial-more-link">
        <i class="fa fa-star"></i>
        <span>See 60+ Reviews on Fiverr</span>
        <i class="fa fa-external-link"></i>
      </a>
    </div>`,

  // ============ PROFILE MODAL COMPONENT ============
  
  profileCard: ({ href, icon, label, note, featured }) => `
    <a href="${href}" target="_blank" rel="noopener" class="profile-link-card${featured ? ' is-featured' : ''}">
      <span class="profile-link-icon"><i class="fa ${icon}" aria-hidden="true"></i></span>
      <span class="profile-link-text">
        <span class="profile-link-label">${label}</span>
        ${note ? `<span class="profile-link-note">${note}</span>` : ''}
      </span>
      <i class="fa fa-external-link profile-link-arrow" aria-hidden="true"></i>
    </a>`,

  profileModal: (id, title, profiles) => `
    <div id="${id}" class="modal fade profile-modal" tabindex="-1" role="dialog" aria-labelledby="${id}-title" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content profile-modal-content">
          <div class="profile-modal-header">
            <div>
              <h2 class="profile-modal-title" id="${id}-title">${title}</h2>
              <p class="profile-modal-subtitle">Each link opens in a new tab.</p>
            </div>
            <button type="button" class="modal-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="profile-modal-body">
            ${profiles.map(Components.profileCard).join('')}
          </div>
        </div>
      </div>
    </div>`,

  // ============ SECTION FOOTER COMPONENT ============
  
  sectionFooter: (current, total, nextId, animClass = 'animation-item-3') => 
    nextId ? `
      <div class="section-footer animation-translate ${animClass}">
        <a class="section-next goto-section" href="#${nextId}">
          <span class="section-next-counter">${String(current).padStart(2, '0')}/${total}</span>
          <span class="section-next-label">Next chapter</span>
          <span class="section-next-icon"></span>
        </a>
      </div>` : `
      <div class="section-footer animation-translate ${animClass}">
        <span class="section-next goto-section">
          <span class="section-next-counter">${String(current).padStart(2, '0')}/${total}</span>
        </span>
      </div>`,

  // ============ INITIALIZATION ============
  
  /**
   * Initialize all dynamic content
   */
  init: function() {
    const data = PORTFOLIO_DATA;
    
    // Render navigation
    const navContainer = document.querySelector('.sections-nav-container');
    if (navContainer) {
      navContainer.innerHTML = this.navigation(data.navSections, data.contacts);
    }

    // Render services
    const servicesContainer = document.getElementById('services-container');
    if (servicesContainer) {
      servicesContainer.innerHTML = this.servicesSection(data.services);
    }

    // Render expertise
    const expertiseContainer = document.getElementById('expertise-container');
    if (expertiseContainer) {
      expertiseContainer.innerHTML = this.expertiseSection(data.expertise);
    }

    // Render projects
    const projectsContainer = document.getElementById('projects-container');
    if (projectsContainer) {
      projectsContainer.innerHTML = this.projectsGrid(data.featuredProjects, data.projects);
    }

    // Render experiences (modern cards)
    const experiencesContainer = document.getElementById('experiences-container');
    if (experiencesContainer) {
      experiencesContainer.innerHTML = this.experienceTimeline(data.experiences);
    }

    // Render honors (modern cards)
    const honorsContainer = document.getElementById('honors-container');
    if (honorsContainer) {
      honorsContainer.innerHTML = this.honorsSection(data.honors);
    }

    // Render education (modern cards)
    const educationContainer = document.getElementById('education-container');
    if (educationContainer) {
      educationContainer.innerHTML = this.educationSection(data.education);
    }

    // Render testimonials
    const testimonialsContainer = document.getElementById('testimonials-container');
    if (testimonialsContainer) {
      testimonialsContainer.innerHTML = this.testimonialCarousel(data.testimonials);
    }

    // Render contact icons
    const contactStay = document.getElementById('contact-stay');
    if (contactStay) {
      contactStay.innerHTML = this.contactIconsGroup([data.contacts[0], data.contacts[2]]);
    }

    const contactSocial = document.getElementById('contact-social');
    if (contactSocial) {
      contactSocial.innerHTML = this.contactIconsGroup(data.socials);
    }

    const contactSupport = document.getElementById('contact-support');
    if (contactSupport) {
      contactSupport.innerHTML = this.contactIconsGroup(data.supports);
    }

    // Render project modals
    const modalsContainer = document.getElementById('modals-container');
    if (modalsContainer) {
      modalsContainer.innerHTML = this.allProjectModals(data.projectModals, [
        ...(data.featuredProjects || []),
        ...(data.projects || [])
      ]) + this.projectImageDialog();
    }

    // Render profile modals
    const profileModalsContainer = document.getElementById('profile-modals-container');
    if (profileModalsContainer) {
      profileModalsContainer.innerHTML = 
        this.profileModal('programming-profile-modal', 'Programming Profiles', data.programmingProfiles) +
        this.profileModal('freelance-profile-modal', 'Freelance Profiles', data.freelanceProfiles);
    }

    window.dispatchEvent(new CustomEvent('portfolio:content-ready'));
  }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => Components.init());
