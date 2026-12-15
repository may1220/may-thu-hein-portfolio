
document.addEventListener("DOMContentLoaded", () => {

    const navLinks = document.querySelectorAll(".navlinks a");
    const header = document.querySelector("header");

    // Get sections from navigation links
    // IMPORTANT: Sort by actual HTML document position
    const sections = Array.from(navLinks)
        .map(link => {
            return document.querySelector(link.getAttribute("href"));
        })
        .filter(section => section !== null)
        .sort((a, b) => {
            return (
                a.getBoundingClientRect().top -
                b.getBoundingClientRect().top
            );
        });

    let isProgrammaticScroll = false;
    let scrollTimer = null;
    let ticking = false;

    // Header height
    function getHeaderHeight() {
        return header ? header.offsetHeight : 0;
    }

    // Set active navigation link
    function setActiveLink(sectionId) {

        navLinks.forEach(link => {

            const isActive =
                link.getAttribute("href") === `#${sectionId}`;

            link.classList.toggle("active", isActive);

        });

    }

    // Find current visible section
    function updateActiveSection() {

        if (isProgrammaticScroll) return;

        const marker = getHeaderHeight() + 20;

        let currentSection = sections[0];

        // Check sections in actual HTML order
        sections.forEach(section => {

            const sectionTop =
                section.getBoundingClientRect().top;

            if (sectionTop <= marker) {
                currentSection = section;
            }

        });

        // Handle bottom of page
        const isAtBottom =
            window.innerHeight + window.scrollY >=
            document.documentElement.scrollHeight - 5;

        if (isAtBottom) {
            currentSection = sections[sections.length - 1];
        }

        if (currentSection) {
            setActiveLink(currentSection.id);
        }

    }

    // Handle navigation clicks
    navLinks.forEach(link => {

        link.addEventListener("click", event => {

            event.preventDefault();

            const target = document.querySelector(
                link.getAttribute("href")
            );

            if (!target) return;

            clearTimeout(scrollTimer);

            // Lock active state during smooth scrolling
            isProgrammaticScroll = true;

            setActiveLink(target.id);

            // Calculate target position
            const targetPosition =
                window.scrollY +
                target.getBoundingClientRect().top -
                getHeaderHeight();

            // Smooth scroll
            window.scrollTo({
                top: Math.max(0, targetPosition),
                behavior: "smooth"
            });

            // Update URL
            history.replaceState(null, "", `#${target.id}`);

            // Fallback for scroll completion
            scrollTimer = setTimeout(() => {
                isProgrammaticScroll = false;
                updateActiveSection();
            }, 300);

        });

    });

    // Handle scrolling
    window.addEventListener("scroll", () => {

        if (isProgrammaticScroll) {

            clearTimeout(scrollTimer);

            scrollTimer = setTimeout(() => {
                isProgrammaticScroll = false;
                updateActiveSection();
            }, 250);

            return;
        }

        if (!ticking) {

            window.requestAnimationFrame(() => {
                updateActiveSection();
                ticking = false;
            });

            ticking = true;
        }

    }, { passive: true });

    // Browser scroll completion
    window.addEventListener("scrollend", () => {

        if (isProgrammaticScroll) {

            clearTimeout(scrollTimer);

            isProgrammaticScroll = false;

            updateActiveSection();
        }

    });

    // Initial navigation state
    const initialId = location.hash.substring(1);

    const initialSection = sections.find(
        section => section.id === initialId
    );

    if (initialSection) {
        setActiveLink(initialSection.id);
    } else {
        updateActiveSection();
    }

});
