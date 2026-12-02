document.addEventListener("DOMContentLoaded", () => {
    // 1. Load Logged-In User Data into Dashboard
    const storedUser = localStorage.getItem("nikeUser");
    let user = storedUser ? JSON.parse(storedUser) : null;

    if (user) {
        updateUIUserData(user);
    }

    function updateUIUserData(currentUser) {
        const userName = currentUser.name || "Nike Member";
        const userEmail = currentUser.email || "member@nike.com";

        const sidebarName = document.getElementById("sidebarUserName");
        const sidebarEmail = document.getElementById("sidebarUserEmail");
        const detailName = document.getElementById("detailName");
        const detailEmail = document.getElementById("detailEmail");
        const avatarCircle = document.getElementById("userAvatar");

        if (sidebarName) sidebarName.textContent = userName;
        if (sidebarEmail) sidebarEmail.textContent = userEmail;
        if (detailName) detailName.textContent = userName;
        if (detailEmail) detailEmail.textContent = userEmail;
        if (avatarCircle) avatarCircle.textContent = userName.charAt(0).toUpperCase();
    }

    // 1.5. Edit Account Details Toggle & Save Handler
    const editBtn = document.getElementById("editDetailsBtn");
    const cancelBtn = document.getElementById("cancelEditBtn");
    const viewMode = document.getElementById("detailsViewMode");
    const editForm = document.getElementById("detailsEditForm");
    const editNameInput = document.getElementById("editNameInput");
    const editEmailInput = document.getElementById("editEmailInput");

    if (editBtn && cancelBtn && viewMode && editForm) {
        editBtn.addEventListener("click", () => {
            if (user) {
                editNameInput.value = user.name || "";
                editEmailInput.value = user.email || "";
            }
            viewMode.style.display = "none";
            editForm.style.display = "block";
            editBtn.style.display = "none";
        });

        cancelBtn.addEventListener("click", () => {
            editForm.style.display = "none";
            viewMode.style.display = "block";
            editBtn.style.display = "inline-block";
        });
    }

    if (editForm) {
        editForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (!user) user = {};

            const oldEmail = user.email;
            const newName = editNameInput.value.trim();
            const newEmail = editEmailInput.value.trim();

            try {
                const response = await fetch("http://localhost:3000/api/auth/update-profile", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ oldEmail, name: newName, email: newEmail })
                });

                const data = await response.json();

                if (response.ok && data.success) {
                    user.name = newName;
                    user.email = newEmail;
                    localStorage.setItem("nikeUser", JSON.stringify(user));
                    updateUIUserData(user);

                    editForm.style.display = "none";
                    viewMode.style.display = "block";
                    editBtn.style.display = "inline-block";
                    alert("Account details updated successfully!");
                } else {
                    alert(data.message || "Failed to update account details.");
                }
            } catch (err) {
                console.error("Update error:", err);
                alert("Server error while updating account details.");
            }
        });
    }

    // 2. Load Recent Orders dynamically with exact item details
    const ordersContainer = document.querySelector("#orders");
    if (ordersContainer) {
        const orders = JSON.parse(localStorage.getItem("nikeOrders") || "[]");
        const recentOrdersCountEl = document.querySelector(".overview-card .stat-number");
        
        if (recentOrdersCountEl) {
            recentOrdersCountEl.textContent = orders.length;
        }

        if (orders.length > 0) {
            let ordersHTML = `<h2>My Orders</h2><p>Here are your recent purchases.</p><div style="display: flex; flex-direction: column; gap: 1rem; margin-top: 1.5rem;">`;
            
            orders.forEach((order, index) => {
                let itemsListHTML = "";
                if (order.items && Array.isArray(order.items)) {
                    itemsListHTML = order.items.map(item => `
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.4rem 0; font-size: 0.9rem; border-bottom: 1px solid #f0ede6;">
                            <span>${item.name} (${item.size || 'US 9'}) x ${item.quantity || 1}</span>
                            <strong style="color: #111;">₱${(item.price * (item.quantity || 1)).toLocaleString()}</strong>
                        </div>
                    `).join("");
                } else {
                    itemsListHTML = `<p style="font-size: 0.9rem; color: #444;">${order.itemsSummary || 'Nike Shoes'}</p>`;
                }

                ordersHTML += `
                    <div style="background: #fff; border: 1px solid #e5e2da; border-radius: 12px; padding: 1.5rem;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.75rem; font-size: 0.85rem; color: #666;">
                            <span>Order #${index + 1}</span>
                            <span>${order.date || 'Recent'}</span>
                        </div>
                        <div style="margin-bottom: 0.75rem;">
                            ${itemsListHTML}
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #e5e2da; padding-top: 0.75rem; font-weight: 800;">
                            <span>Total Paid:</span>
                            <span style="font-size: 1.1rem; color: #111;">₱${order.total ? order.total.toLocaleString() : '0'}</span>
                        </div>
                    </div>
                `;
            });
            ordersHTML += `</div>`;
            ordersContainer.innerHTML = ordersHTML;
        } else {
            ordersContainer.innerHTML = `<h2>My Orders</h2><p>You have no recent orders placed yet.</p>`;
        }
    }

    // 3. Load Saved Items / Favorites dynamically
    const savedContainer = document.querySelector("#saved");
    if (savedContainer) {
        const favorites = JSON.parse(localStorage.getItem("nikeFavorites") || "[]");
        const savedCountEls = document.querySelectorAll(".overview-card .stat-number");
        const savedCountEl = savedCountEls.length > 1 ? savedCountEls[1] : null;
        
        if (savedCountEl) {
            savedCountEl.textContent = favorites.length;
        }

        if (favorites.length > 0) {
            let favHTML = `<h2>Saved Items</h2><p>Your favorite Nike shoes and wishlist.</p><div class="product-grid" style="margin-top: 1.5rem;">`;
            
            favorites.forEach((item) => {
                favHTML += `
                    <div class="product-card" style="text-align: left; padding: 1.2rem;">
                        <span class="cat-badge">${item.category}</span>
                        <img src="${item.image}" alt="${item.name}" style="height: 150px; object-fit: contain; margin-bottom: 0.75rem;">
                        <h3 style="font-size: 1rem; margin-bottom: 0.3rem;">${item.name}</h3>
                        <p class="price" style="font-size: 0.95rem; margin-bottom: 1rem;">₱${item.price.toLocaleString()}</p>
                    </div>
                `;
            });
            favHTML += `</div>`;
            savedContainer.innerHTML = favHTML;
        } else {
            savedContainer.innerHTML = `<h2>Saved Items</h2><p>Your wishlist is currently empty.</p>`;
        }
    }

    // 4. Sidebar Tab Switching Logic
    const tabButtons = document.querySelectorAll(".tab-btn");
    const tabPanels = document.querySelectorAll(".tab-panel");

    tabButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const targetTabId = button.getAttribute("data-tab");

            tabButtons.forEach((btn) => btn.classList.remove("active"));
            tabPanels.forEach((panel) => panel.classList.remove("active"));

            button.classList.add("active");

            const targetPanel = document.getElementById(targetTabId);
            if (targetPanel) {
                targetPanel.classList.add("active");
            }
        });
    });

    // 5. Global Logout Handler
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", (e) => {
            e.preventDefault();
            localStorage.removeItem("nikeUser");
            window.location.href = "login.html";
        });
    }

    // 6. Delete Account Handler
    const deleteBtn = document.getElementById("deleteAccountBtn");
    if (deleteBtn) {
        deleteBtn.addEventListener("click", async () => {
            if (!confirm("Are you sure you want to permanently delete your account?")) return;

            try {
                const currentUser = JSON.parse(localStorage.getItem("nikeUser"));
                if (!currentUser || !currentUser.email) return;

                const response = await fetch("http://localhost:3000/api/auth/delete-account", {
                    method: "DELETE",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email: currentUser.email })
                });

                const data = await response.json();
                if (response.ok && data.success) {
                    localStorage.removeItem("nikeUser");
                    alert("Account deleted successfully.");
                    window.location.href = "login.html";
                } else {
                    alert(data.message || "Failed to delete account.");
                }
            } catch (err) {
                console.error("Delete error:", err);
                alert("Server error while deleting account.");
            }
        });
    }
});