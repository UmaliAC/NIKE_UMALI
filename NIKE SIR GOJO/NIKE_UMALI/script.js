document.addEventListener("DOMContentLoaded", () => {
    const shopBtn = document.getElementById("shopCollectionBtn");
    const welcomeSection = document.getElementById("welcomeSection");
    const collectionSection = document.getElementById("collection");
    const headerCategories = document.getElementById("headerCategories");
    const productCards = document.querySelectorAll(".product-card");
    const filterButtons = document.querySelectorAll(".pill-btn");
    const navCatButtons = document.querySelectorAll(".nav-cat-btn");

    // Shared filter function
    const filterProducts = (category) => {
        const target = category.toLowerCase();

        productCards.forEach((card) => {
            const badge = card.querySelector(".cat-badge");
            const categoryText = badge ? badge.textContent.trim().toLowerCase() : "";

            if (target === "all" || categoryText.includes(target)) {
                card.style.display = "block";
            } else {
                card.style.display = "none";
            }
        });

        filterButtons.forEach((btn) => {
            btn.classList.toggle("active", btn.textContent.trim().toLowerCase() === target);
        });

        navCatButtons.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("data-category") === target);
        });
    };

    // 1. Click "Shop Collection" -> Hide Welcome, Show Categories in Navbar, Unlock Scroll
    if (shopBtn && collectionSection) {
        shopBtn.addEventListener("click", () => {
            if (welcomeSection) {
                welcomeSection.style.display = "none";
            }
            if (headerCategories) {
                headerCategories.style.display = "flex"; // Forces category navbar to appear
            }
            collectionSection.style.display = "block";
            document.documentElement.style.overflowY = "auto";
            document.body.style.overflowY = "auto";
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    // 2. Top Navbar Category Links Handler
    navCatButtons.forEach((link) => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            const targetCategory = link.getAttribute("data-category");
            filterProducts(targetCategory);
        });
    });

    // 3. Collection Filter Pills Handler
    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const filterValue = btn.textContent.trim().toLowerCase();
            filterProducts(filterValue);
        });
    });

    // 4. Update Cart Badge Count
    const updateCartCount = () => {
        const cart = JSON.parse(localStorage.getItem("nikeCart") || "[]");
        const countEl = document.getElementById("cartCount");
        if (countEl) {
            const total = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
            countEl.textContent = total;
        }
    };

    // 5. Add to Cart Handler
    const addButtons = document.querySelectorAll(".add-to-cart-btn");
    addButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const card = btn.closest(".product-card");
            if (!card) return;

            const name = card.querySelector("h3")?.textContent.trim();
            const price = Number(card.querySelector(".price")?.textContent.replace(/[^0-9]/g, ""));
            const image = card.querySelector("img")?.getAttribute("src") || "";
            const activeSizeBtn = card.querySelector(".size-btn.active");
            const size = activeSizeBtn ? activeSizeBtn.textContent.trim() : "US 9";

            let cart = JSON.parse(localStorage.getItem("nikeCart") || "[]");
            const existingIndex = cart.findIndex(
                (item) => item.name === name && item.size === size
            );

            if (existingIndex > -1) {
                cart[existingIndex].quantity = (cart[existingIndex].quantity || 1) + 1;
            } else {
                cart.push({ name, price, size, image, quantity: 1 });
            }

            localStorage.setItem("nikeCart", JSON.stringify(cart));
            updateCartCount();

            const originalText = btn.textContent;
            btn.textContent = `Added (${size}) ✓`;
            setTimeout(() => {
                btn.textContent = originalText;
            }, 1100);
        });
    });

    updateCartCount();

    // 6. Size Button Selector Toggle Handler
    const sizeButtons = document.querySelectorAll(".size-btn");
    sizeButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const card = btn.closest(".product-card");
            if (!card) return;
            card.querySelectorAll(".size-btn").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
        });
    });

    // 7. Favorite / Wishlist Handler
    const favButtons = document.querySelectorAll(".fav-btn");
    const favorites = JSON.parse(localStorage.getItem("nikeFavorites") || "[]");

    favButtons.forEach((btn) => {
        const card = btn.closest(".product-card");
        const name = card.querySelector("h3")?.textContent.trim();

        if (favorites.some((item) => item.name === name)) {
            btn.classList.add("active");
        }

        btn.addEventListener("click", () => {
            const price = Number(card.querySelector(".price")?.textContent.replace(/[^0-9]/g, ""));
            const image = card.querySelector("img")?.getAttribute("src") || "";
            const category = card.querySelector(".cat-badge")?.textContent.trim() || "";

            let currentFavs = JSON.parse(localStorage.getItem("nikeFavorites") || "[]");
            const existingIndex = currentFavs.findIndex((item) => item.name === name);

            if (existingIndex > -1) {
                currentFavs.splice(existingIndex, 1);
                btn.classList.remove("active");
            } else {
                currentFavs.push({ name, price, image, category });
                btn.classList.add("active");
            }

            localStorage.setItem("nikeFavorites", JSON.stringify(currentFavs));
        });
    });

    // 8. Global Logout Handler
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", (e) => {
            e.preventDefault();
            localStorage.removeItem("nikeUser");
            window.location.href = "login.html";
        });
    }
});