document.addEventListener('DOMContentLoaded', function() {
    const carousel = document.querySelector('.project-carousel');
    const viewport = carousel.querySelector('#finished-projects');
    const projects = Array.from(viewport.querySelectorAll('.project-card'));
    const position = carousel.querySelector('.project-position');
    let activeProject = 0;
    let isSliding = false;

    const wrap = index => (index + projects.length) % projects.length;
    const slideStyle = slot => ({
        transform: `translateX(${slot * 105}%) scale(${slot === 0 ? 1 : 0.88})`,
        opacity: slot === 0 ? 1 : 0.3
    });

    // Extra copies keep both previews filled, even with only two projects.
    function renderProjects() {
        viewport.replaceChildren();
        for (let slot = -2; slot <= 2; slot++) {
            const projectIndex = wrap(activeProject + slot + projects.length);
            const card = projects[projectIndex].cloneNode(true);
            card.dataset.slot = slot;
            card.inert = slot !== 0;
            card.setAttribute('aria-hidden', String(slot !== 0));
            card.setAttribute('role', 'group');
            card.setAttribute('aria-roledescription', 'slide');
            card.setAttribute('aria-label', `${projectIndex + 1} of ${projects.length}`);
            Object.assign(card.style, slideStyle(slot));
            viewport.appendChild(card);
        }
        position.textContent = `Project ${activeProject + 1} of ${projects.length}`;
    }

    async function showProject(direction) {
        if (isSliding) return;
        isSliding = true;
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            const animations = Array.from(viewport.children, card => {
                const slot = Number(card.dataset.slot);
                card.inert = true;
                return card.animate([slideStyle(slot), slideStyle(slot - direction)], {
                    duration: 450,
                    easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
                    fill: 'forwards'
                });
            });
            await Promise.allSettled(animations.map(animation => animation.finished));
        }
        activeProject = wrap(activeProject + direction);
        renderProjects();
        isSliding = false;
    }

    carousel.querySelector('.project-prev').addEventListener('click', () => showProject(-1));
    carousel.querySelector('.project-next').addEventListener('click', () => showProject(1));
    renderProjects();

    // --- Smooth Scrolling for Navigation Links ---
    const navLinks = document.querySelectorAll('nav a[href^="#"]');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            let target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // --- Typewriter Effect for subtitle ---
    const subtitleElement = document.getElementById('subtitle');
    const textToType = "A developer building creative solutions.";
    let index = 0;
    
    function typeWriter() {
        if (index < textToType.length) {
            subtitleElement.textContent += textToType.charAt(index);
            index++;
            setTimeout(typeWriter, 100); // Adjust typing speed here (in ms)
        } else {
            // Optional: Add a blinking cursor at the end
            subtitleElement.innerHTML += '<span class="cursor">|</span>';
        }
    }

    // Start the effect after a short delay
    setTimeout(typeWriter, 500);

});

// Add CSS for the blinking cursor (can also be in style.css)
const style = document.createElement('style');
style.innerHTML = `
    .cursor {
        animation: blink 0.7s infinite;
    }
    @keyframes blink {
        50% { opacity: 0; }
    }
`;
document.head.appendChild(style);
